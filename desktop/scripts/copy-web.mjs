// The app shows the same single-file page as the browser demo:
// prototype/demo/index.html (built by tools/make_demo.py) -> desktop/dist/.
// That page is a fragment (claude.ai adds the document around it), so the
// copy gets a doctype and an explicit UTF-8 charset: the app's webview would
// otherwise read the Chinese as Latin-1.
import { mkdirSync, readFileSync, writeFileSync, cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
// BUDDY_TRIAL=1: the 试玩版 page instead (tools/make_demo.py builds both)
const src = join(here, "..", "..", "prototype", "demo", process.env.BUDDY_TRIAL ? "trial.html" : "index.html");
const out = join(here, "..", "dist");
mkdirSync(out, { recursive: true });
// BUDDY_MINIFY=1 (release builds): squash the game script (no comments, short local names) so
// the shipped page is hard to read; the repo keeps the readable source. Globals keep their names.
async function squash(page) {
  if (!process.env.BUDDY_MINIFY) return page;
  const { minify } = await import("terser");
  const a = page.indexOf("<script>") + 8, b = page.indexOf("</script>", a);
  const r = await minify(page.slice(a, b), { compress: { passes: 1 }, mangle: true, format: { comments: false } });
  return page.slice(0, a) + r.code.replaceAll("</script", "<\\/script") + page.slice(b);
}
// the temporary test console never ships to players: hidden in the markup itself, so it stays hidden even where
// the script cannot run (owner 2026-11-03). Only the full web page used for testing keeps it.
const noConsole = page => page.replace('<details class="console">', '<details class="console" hidden>');
const head = '<!doctype html>\n<html lang="zh-CN">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n';
writeFileSync(join(out, "index.html"), head + await squash((process.env.BUDDY_TRIAL ? noConsole : x => x)(readFileSync(src, "utf8"))) + "\n</html>\n", "utf8");
// BUDDY_MOBILE=1: also the 手机版 page (prototype/demo/mobile.html, one file that works on its own) as dist/mobile.html
if (process.env.BUDDY_MOBILE) writeFileSync(join(out, "mobile.html"), head.replace("initial-scale=1", "initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover") + await squash(noConsole(readFileSync(join(dirname(src), "mobile.html"), "utf8"))) + "\n</html>\n", "utf8");
console.log("copied", src, "->", join(out, "index.html"));

// External audio is shared by Pages and the packaged app, so both work offline
// after installation without contacting any audio host.
const audioSource = join(here, "..", "..", "AUDIO_LIBRARY");
if (process.env.BUDDY_TRIAL) {
  // the 试玩版 ships only the sounds its page still lists (tools/make_demo.py slim_trial: no music, nothing from outside)
  const page = readFileSync(src, "utf8"), at = page.indexOf("const GAME_AUDIO_FILES = ") + "const GAME_AUDIO_FILES = ".length;
  const files = JSON.parse(page.slice(at, page.indexOf("]", at) + 1));
  // its one song is a lighter copy (desktop/trial-audio: 64 kbps mono, made with ffmpeg from the full one)
  const lite = f => join(here, "..", "trial-audio", f.split("/").pop());
  for (const f of files) { mkdirSync(dirname(join(out, "audio", f)), { recursive: true }); cpSync(f.startsWith("BGM/") && existsSync(lite(f)) ? lite(f) : join(audioSource, f), join(out, "audio", f)); }
} else for (const group of ["BGM", "SFX/game", "SFX/processed"]) {
  const source = join(audioSource, group);
  if (!existsSync(source)) throw new Error("Missing audio assets: " + source);
  cpSync(source, join(out, "audio", group), { recursive: true });
}
// owner 2026-11-07 (updates kept failing at ~90 MB): the music ships as 96 kbps copies (desktop/bgm-lite, same paths as
// AUDIO_LIBRARY; ffmpeg -b:a 96k from the 160-192 kbps originals, which stay untouched for re-encoding)
const lite = join(here, "..", "bgm-lite");
// 茵菲谷 (0.2, tools/make_season_game_test.py --release): its own music and sounds, only when the page uses them
if (!process.env.BUDDY_TRIAL && readFileSync(src, "utf8").includes("BGM/infei/")) {
  cpSync(join(audioSource, "INFEI", "BGM"), join(out, "audio", "BGM", "infei"), { recursive: true });
  cpSync(join(audioSource, "INFEI", "SFX"), join(out, "audio", "SFX", "game"), { recursive: true });
}
if (!process.env.BUDDY_TRIAL && readFileSync(src, "utf8").includes("BGM/liwei/")) {
  const cityAudio = join(audioSource, "LIWEI");
  const cityMusic = join(out, "audio", "BGM", "liwei");
  mkdirSync(cityMusic, { recursive: true });
  for (const track of ["lake-radio-polluted", "lake-radio-clean", "repair-after-hours"]) {
    cpSync(join(cityAudio, track + ".mp3"), join(cityMusic, track + ".mp3"));
  }
  for (const cue of ["broadcast", "fault", "open", "select", "success", "switch", "tick"]) {
    const name = "liwei-repair-" + cue + ".mp3";
    cpSync(join(cityAudio, name), join(out, "audio", "SFX", "game", name));
  }
}
if (!process.env.BUDDY_TRIAL && readFileSync(src, "utf8").includes('"BGM/orbit/launch-bay.mp3"')) {
  cpSync(join(audioSource, "ORBIT", "BGM"), join(out, "audio", "BGM", "orbit"), { recursive: true });
}
// Only the standalone PC test page references Cedar. Do not ship these in the regular app.
if (!process.env.BUDDY_TRIAL && readFileSync(src, "utf8").includes('"BGM/cedar/winter.mp3"')) {
  cpSync(join(audioSource, "CEDAR", "BGM"), join(out, "audio", "BGM", "cedar"), { recursive: true });
  cpSync(join(audioSource, "CEDAR", "SFX"), join(out, "audio", "SFX", "game"), { recursive: true });
}
if (!process.env.BUDDY_TRIAL && existsSync(lite)) {
  if (existsSync(join(lite, "BGM"))) cpSync(join(lite, "BGM"), join(out, "audio", "BGM"), { recursive: true });
  if (existsSync(join(out, "audio", "BGM", "infei")) && existsSync(join(lite, "INFEI", "BGM"))) cpSync(join(lite, "INFEI", "BGM"), join(out, "audio", "BGM", "infei"), { recursive: true });
}
