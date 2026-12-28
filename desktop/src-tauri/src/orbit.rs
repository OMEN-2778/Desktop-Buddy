// The flight uses the same transparent webview and tray/always-on-top state.
// Never persist the temporary spanning window as the normal game position.
use serde_json::{json, Value};
use std::sync::Mutex;
use tauri::{Monitor, PhysicalPosition, PhysicalSize, WebviewWindow};

pub fn is_preview(app: &tauri::AppHandle) -> bool {
    matches!(
        app.config().identifier.as_str(),
        "com.desktopbuddy.orbitpreview" | "com.desktopbuddy.pctest"
    )
}

type Rect = [i32; 4]; // left, top, right, bottom
struct Dock {
    pos: PhysicalPosition<i32>,
    size: PhysicalSize<u32>,
    home: Rect,
    applied: Option<Rect>,
}
static DOCK: Mutex<Option<Dock>> = Mutex::new(None);

pub fn position() -> Option<PhysicalPosition<i32>> {
    DOCK.lock().ok()?.as_ref().map(|d| d.pos)
}

// Cocoa uses a common coordinate space in points even for mixed Retina screens.
// Work areas are reported in each screen's own physical pixels.
fn units(sf: f64) -> f64 {
    if cfg!(target_os = "macos") {
        sf
    } else {
        1.
    }
}
fn area(m: &Monitor) -> Rect {
    let a = m.work_area();
    let u = units(m.scale_factor());
    [
        a.position.x,
        a.position.y,
        a.position.x + a.size.width as i32,
        a.position.y + a.size.height as i32,
    ]
    .map(|v| (v as f64 / u).round() as i32)
}
fn resize(
    w: &WebviewWindow,
    pos: PhysicalPosition<i32>,
    size: PhysicalSize<u32>,
) -> Result<(), String> {
    #[cfg(not(target_os = "macos"))]
    {
        super::FIT_GENERATION.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
        let _ = w.set_resizable(true);
    }
    let result = w
        .set_position(pos)
        .and_then(|_| w.set_size(size))
        .and_then(|_| w.set_position(pos));
    #[cfg(not(target_os = "macos"))]
    let _ = w.set_resizable(false);
    result.map_err(|e| e.to_string())
}

#[tauri::command]
pub fn orbit_end(window: WebviewWindow, offset: Option<[f64; 2]>) -> Result<(), String> {
    let mut dock = DOCK.lock().map_err(|e| e.to_string())?;
    if let Some(d) = dock.as_ref() {
        // The HUD moved inside a stationary spanning webview. Apply only
        // that physical-pixel displacement to the saved normal window.
        let mut pos = d.pos;
        if let Some([dx, dy]) = offset {
            pos.x = pos.x.saturating_add(dx.round() as i32);
            pos.y = pos.y.saturating_add(dy.round() as i32);
        }
        resize(&window, pos, d.size)?;
        if offset.is_some() {
            super::place_back(&window, pos.x, pos.y);
        }
        if let Ok(screens) = window.available_monitors() {
            if !screens.iter().any(|m| area(m) == d.home) {
                super::place_centred(&window);
            }
        }
        *dock = None;
    }
    Ok(())
}

#[tauri::command]
pub fn orbit_bounds(window: WebviewWindow, across: bool) -> Result<Value, String> {
    let mut dock = DOCK.lock().map_err(|e| e.to_string())?;
    // Preview status controls the updater, not desktop flight.
    if super::TRIAL {
        return Err("试玩版不支持航天飞行".into());
    }
    let mut rects: Vec<_> = window
        .available_monitors()
        .map_err(|e| e.to_string())?
        .iter()
        .map(area)
        .filter(|r| r[2] - r[0] >= 200 && r[3] - r[1] >= 150)
        .collect();
    if rects.is_empty() {
        return Err("没有可用的显示器".into());
    }
    let sf = units(window.scale_factor().map_err(|e| e.to_string())?);
    if dock.is_none() {
        *dock = Some(Dock {
            pos: window.outer_position().map_err(|e| e.to_string())?,
            size: window.outer_size().map_err(|e| e.to_string())?,
            home: window
                .current_monitor()
                .map_err(|e| e.to_string())?
                .as_ref()
                .map(area)
                .unwrap_or(rects[0]),
            applied: None,
        });
    }
    let d = dock.as_mut().unwrap();
    if let Some(k) = rects.iter().position(|r| *r == d.home) {
        rects.swap(0, k);
    }
    let count = rects.len();
    if !across {
        rects.truncate(1);
    }
    let bounds = rects.iter().fold(rects[0], |b, r| {
        [
            b[0].min(r[0]),
            b[1].min(r[1]),
            b[2].max(r[2]),
            b[3].max(r[3]),
        ]
    });
    if d.applied != Some(bounds) {
        let [x, y, r, b] = bounds.map(|v| (v as f64 * sf).round() as i32);
        resize(
            &window,
            PhysicalPosition::new(x, y),
            PhysicalSize::new((r - x) as u32, (b - y) as u32),
        )?;
        d.applied = Some(bounds);
    }
    let p = window.inner_position().map_err(|e| e.to_string())?;
    let scale = units(window.scale_factor().map_err(|e| e.to_string())?);
    let screens: Vec<_> = rects
        .iter()
        .map(|[x, y, r, b]| {
            [
                *x as f64 * scale - p.x as f64,
                *y as f64 * scale - p.y as f64,
                *r as f64 * scale - p.x as f64,
                *b as f64 * scale - p.y as f64,
            ]
        })
        .collect();
    Ok(json!({"screens":screens, "count":count, "origin":[d.pos.x-p.x, d.pos.y-p.y]}))
}
