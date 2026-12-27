// Exercise the real frontend desktop bridge without a native window.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../prototype/demo/index.src.html'), 'utf8').replace(/\r\n?/g, '\n');
const start = source.indexOf('let lastWin = ""');
const end = source.indexOf('if (TAURI) {\n  const ro = new ResizeObserver', start);
assert.ok(start > 0 && end > start, 'Desktop bridge source not found');

function harness() {
  const calls = [], frames = [], intervals = [], timers = [], events = new Map();
  const box = { left: 10, top: 700, right: 350, bottom: 960 };
  const anchor = { left: 10, top: 700 };
  let finishDrag, failDrag, fitFailure, cursor = [20, 720];
  const fake = { getBoundingClientRect: () => ({ ...box }), addEventListener() {} };
  const context = vm.createContext({
    TAURI: { core: { invoke(name, args) {
      calls.push({ name, args });
      if (name === 'start_drag') return new Promise((resolve, reject) => { finishDrag = resolve; failDrag = reject; });
      if (name === 'fit_window') {
        if (fitFailure) { fitFailure = false; return Promise.reject(new Error('resize refused')); }
        return Promise.resolve([args.dx, args.dy]);
      }
      if (name === 'cursor_in_window') return Promise.resolve(cursor);
      return Promise.resolve();
    } } },
    document: {
      getElementById: () => fake, querySelector: () => fake,
      addEventListener(name, fn) { const k = 'document:' + name; events.set(k, [...(events.get(k) || []), fn]); },
      elementFromPoint: () => ({ matches: () => true }),
      documentElement: { style: {} },
    },
    window: {
      addEventListener(name, fn) { events.set(name, fn); },
      dispatchEvent(event) { events.get(event.type)?.(event); },
    },
    Event: class { constructor(type) { this.type = type; } },
    getComputedStyle: () => ({ paddingLeft: '0', paddingRight: '0', paddingTop: '700', paddingBottom: '0' }),
    setPop: { hidden: true }, guideEl: { hidden: true },
    moodrow: { getBoundingClientRect: () => ({ ...anchor }) },
    setTimeout: fn => timers.push(fn), setInterval: fn => intervals.push(fn), requestAnimationFrame: fn => frames.push(fn),
    view: fake, skyHit: {}, moodHover() {}, listOpen: false,
  });
  vm.runInContext(source.slice(start, end), context);
  return { calls, box, anchor, frames, intervals, timers, events, rejectFit: () => { fitFailure = true; },
    run: code => vm.runInContext(code, context),
    finish: () => finishDrag(), fail: () => failDrag(Error('native drag interrupted')),
    fits: () => calls.filter(c => c.name === 'fit_window'),
  };
}

(async () => {
  for (const scale of [0.25, 0.5, 0.75, 1]) {
    const h = harness();
    h.box.right = 10 + 340 * scale; h.box.bottom = 700 + 600 * scale;
    h.run('fitWindow()'); await Promise.resolve();
    const drag = h.run('dragWindow()');
    await h.run('dragWindow()'); // A second press must not start another loop.
    assert.equal(h.calls.filter(c => c.name === 'start_drag').length, 1);
    for (let i = 0; i < 3; i++) {
      h.anchor.top += 20; h.anchor.left += 10;
      h.box.bottom += 30; h.box.right += 15;
      h.run('fitWindow()');
    }
    assert.equal(h.fits().length, 1, 'Resize escaped the drag guard');
    assert.equal(h.run('lastTop'), 700, 'Drag changed the old anchor');
    await h.intervals[0]();
    assert.ok(!h.calls.some(c => c.name === 'cursor_in_window'), 'Click-through polling ran during drag');
    h.events.get('document:pointerdown').forEach(fn => fn({ button: 0, pointerType: 'mouse', target: {} })); // Release can happen outside WebView.
    h.finish(); await drag;
    assert.equal(h.run('desktopDragging'), false);
    assert.equal(h.frames.length, 1, 'Deferred layout not coalesced');
    h.frames.shift()(); await Promise.resolve();
    assert.equal(h.fits().length, 2);
    assert.equal(h.fits()[1].args.dx, 0, 'Deferred resize snapped horizontal position');
    assert.equal(h.fits()[1].args.dy, 0, 'Deferred resize snapped vertical position');
    assert.equal(h.fits()[1].args.height, h.box.bottom - h.box.top + 700);
    await h.intervals[0]();
    assert.ok(h.calls.some(c => c.name === 'cursor_in_window'), 'Pointer state remained held after native release');
  }
  const h = harness(); h.run('fitWindow()'); await Promise.resolve();
  let drag = h.run('dragWindow()'); h.finish(); await drag;
  assert.equal(h.frames.length, 0, 'Ordinary drag unexpectedly resized the window');
  drag = h.run('dragWindow()'); h.run('fitWindow()'); h.fail(); await drag;
  assert.equal(h.run('desktopDragging'), false, 'Failure left dragging stuck');
  assert.ok(h.calls.some(c => c.name === 'log_js'));
  h.frames.shift()();
  drag = h.run('dragWindow()'); h.finish(); await drag;
  assert.equal(h.calls.filter(c => c.name === 'start_drag').length, 3, 'Cannot drag again after interruption');
  {
    const u = harness(), on = id => ({ closest: s => s.includes(id) ? {} : null, scrollHeight: 0, clientHeight: 0 });
    const fire = (n, e) => { u.events.get(n)?.(e); u.events.get('document:' + n)?.forEach(fn => fn(e)); };
    const ev = (target, x) => ({ button: 0, buttons: 1, pointerType: 'mouse', target, clientX: x, clientY: 0, stopPropagation() { ev.eaten = true; }, preventDefault() {} });
    fire('pointerdown', ev(on('#settings'), 0)); fire('pointermove', ev(on('#settings'), 3));
    assert.ok(!u.calls.some(c => c.name === 'start_drag'), 'A small wobble started a drag');
    ev.eaten = false; fire('click', ev(on('#settings'), 3)); assert.ok(!ev.eaten, 'A plain click was swallowed');
    for (const event of ['pointercancel', 'blur']) {
      fire('pointerdown', ev(on('#settings'), 0));
      u.events.get(event)();
      fire('pointermove', ev(on('#settings'), 20));
      assert.ok(!u.calls.some(c => c.name === 'start_drag'), event + ' retained a stale press');
      const count = u.calls.length;
      await u.intervals[0]();
      assert.ok(u.calls.slice(count).some(c => c.name === 'cursor_in_window'), event + ' blocked click-through');
    }
    fire('pointerdown', ev(on('#festBanner'), 0)); fire('pointermove', ev(on('#festBanner'), 9));
    assert.ok(u.calls.some(c => c.name === 'start_drag'), 'Festival bar did not drag');
    ev.eaten = false; fire('click', ev(on('#festBanner'), 9)); assert.ok(ev.eaten, 'Click after a drag went through');
    u.finish(); await new Promise(r => setTimeout(r));
    const n = u.calls.filter(c => c.name === 'start_drag').length;
    fire('pointerdown', ev(on('.audio-volume'), 0)); fire('pointermove', ev(on('.audio-volume'), 30));
    assert.equal(u.calls.filter(c => c.name === 'start_drag').length, n, 'Volume slider dragged the window');
  }
  {
    const u = harness();
    u.rejectFit();
    u.run('fitWindow()');
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(u.timers.length, 1, 'Failed resize did not schedule a retry');
    u.timers.shift()();
    assert.equal(u.fits().length, 2, 'Retry skipped the failed window size');
    assert.equal(u.fits()[1].args.width, u.fits()[0].args.width);
    u.run('window.devicePixelRatio=1.25;fitWindow()');
    assert.equal(u.fits()[2].args.width, Math.ceil(u.fits()[1].args.width * 1.25));
    u.rejectFit();
    u.run('window.devicePixelRatio=1.5;fitWindow()');
    await new Promise(resolve => setImmediate(resolve));
    u.run('window.devicePixelRatio=2;fitWindow()');
    u.timers.shift()();
    assert.equal(u.fits().length, 5, 'An obsolete resize triggered another request');
  }
  console.log('PASS: window resize retry and physical DPI cache.');
  console.log('PASS: UI presses tell clicks from drags; slider excluded. ');
  console.log('PASS: all 4 scales defer/coalesce window resizing during drag, preserve both position axes, restore click-through/release state, prevent duplicate drags and recover from interruption.');
})().catch(error => { console.error(error); process.exitCode = 1; });
