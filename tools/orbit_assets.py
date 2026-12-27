"""Internal airport annex. --release --orbit-test also exercises the native desktop host."""
import base64
import io
import json
import sys


def orbit_sources(root, page):
    sys.path.insert(0, str(root / 'art/src/concept'))
    import _orbit
    path = root / 'prototype/map-test/orbit'
    atlas = {}
    for name, sprite in _orbit.build().items():
        png = io.BytesIO()
        sprite.to_image().save(png, 'PNG')
        atlas[name] = 'data:image/png;base64,' + base64.b64encode(png.getvalue()).decode()
    script = 'const ORBIT_ART=' + json.dumps(atlas) + ';\n'
    script += 'const ORBIT_PAINTS=' + json.dumps(_orbit.PAINTS,ensure_ascii=False) + ';\n'
    music = "if(place==='park')return festival"
    assert page.count(music) == 1
    page = page.replace(music, "if(place==='orbit_test')return window.orbitPort?.flight.active?"
                        "'BGM/orbit/deep-orbit.mp3':'BGM/orbit/launch-bay.mp3';" + music)
    # During flight keep refreshing the frame timestamp but never run a world tick.
    # Returning to the ground must not replay elapsed wall time.
    tick = '  realClock += dt;'
    assert page.count(tick) == 1
    page = page.replace(tick, '''  if (window.orbitPort?.flight.active) {
    orbitPort.renderPort();
    gameAudio.orbitMusic();
    requestAnimationFrame(frame);
    return;
  }
''' + tick)
    script += '\n'.join((path / (name+'.js')).read_text() for name in
                        ('physics', 'sound', 'voices', 'outfit', 'trail', 'flight', 'center'))
    # Reuse the game's audio context and its existing mute, focus and gain controls.
    hook = 'return {setVolume,setEnabled,resetEmotion,'
    assert page.count(hook) == 1
    page = page.replace(hook, hook + 'orbitMusic:updateMusic,orbitBus:fn=>{if(prefs.sfx&&ready())fn(ctx,effectsBus);},')
    return page, script, (path / 'orbit.css').read_text()
