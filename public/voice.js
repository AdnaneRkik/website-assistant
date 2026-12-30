/* Sound for the chat and for the request conversation: reading aloud, the soft chord while it works, and recordings as small WAV files. */
(function () {
  "use strict";
  const PITCH = 24000, canSpeak = !!(window.AudioContext && window.ReadableStream), canHear = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder && window.AudioContext && window.OfflineAudioContext);
  const clips = new Map(), users = []; let air = null, voiceNow = null;
  // Phones only allow sound after a tap, so this runs in the tap itself.
  function unlock() { if (!canSpeak) return; if (!air) air = new AudioContext({ sampleRate: PITCH }); if (air.state !== "running") air.resume().catch(() => {}); }
  // iPhones: "playback" is heard with the silent switch on, "auto" lets the microphone work.
  const session = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) { /* not offered */ } };
  // Silent again: switch the sound off, otherwise a phone goes on showing that this page is playing something.
  const inUse = (busy) => { users.push(busy); return () => users.splice(users.indexOf(busy), 1); };
  function sleep() { if (!air || air.state !== "running" || users.some((busy) => busy())) return; air.suspend().catch(() => {}); session("auto"); }
  const quiet = () => voiceNow?.stop();

  /* /api/speak sends the sound while the voice is still being made, and it is played as it comes in. */
  function clip(text, code, keep = true) {
    const id = code + text; if (clips.has(id)) return clips.get(id);
    const c = { parts: [], length: 0, done: false, error: null, news: () => {} }; clips.set(id, c);
    (async () => {
      const r = await fetch("/api/speak", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, lang: code, ...(keep ? {} : { keep }) }), signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error(r.status);
      const from = r.body.getReader(); let left = new Uint8Array(0);
      for (;;) {
        const { value, done } = await from.read(); if (done) break;
        const all = new Uint8Array(left.length + value.length); all.set(left); all.set(value, left.length); const n = all.length >> 1; left = all.slice(n * 2); if (!n) continue;
        const v = new DataView(all.buffer), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = v.getInt16(i * 2, true) / 32768;
        c.parts.push(x); c.length += n; c.news();
      }
      if (!c.length) throw new Error("empty");
    })().catch((e) => { c.error = e; clips.delete(id); }).finally(() => { c.done = true; c.news(); });
    return c;
  }
  // Plays a clip while it is still arriving. Resolves when the last word is spoken or when it is stopped.
  async function play(c, begin) {
    unlock(); session("playback");
    const out = air.createGain(), me = voiceNow = { live: true, stop() { if (!me.live) return; me.live = false; out.gain.setValueAtTime(1, air.currentTime); out.gain.linearRampToValueAtTime(0, air.currentTime + .08); setTimeout(() => out.disconnect(), 150); me.wake(); c.news(); }, wake() {} }; out.connect(air.destination);
    let at = 0, next = 0, last = null; const more = () => new Promise((ok) => { c.news = ok; });
    // A phone can refuse to play (a call, no tap for a while). Then the clock of the sound stands still, and waiting would never end.
    let was = -1, stuck = false; const watch = setInterval(() => { if (air.currentTime === was) { stuck = true; me.stop(); } was = air.currentTime; }, 1500);
    while (me.live) {
      if (at < air.currentTime + .02) { // the start, or the connection was too slow: collect a little first
        let ready = 0; for (let i = next; i < c.parts.length; i++) ready += c.parts[i].length;
        if (!c.done && ready < PITCH * .35) { await more(); continue; }
        if (!last && c.length) begin?.(); at = air.currentTime + (last ? .03 : .3);
      }
      if (next < c.parts.length) { const x = c.parts[next++], b = air.createBuffer(1, x.length, PITCH); b.copyToChannel(x, 0); last = air.createBufferSource(); last.buffer = b; last.connect(out); last.start(at); at += b.duration; continue; }
      if (c.done) break; await more();
    }
    const none = me.live && !last; if (me.live && last) await new Promise((ok) => { me.wake = ok; last.onended = ok; if (air.currentTime > at) ok(); });
    clearInterval(watch); if (voiceNow === me) voiceNow = null; if (stuck || none) throw c.error || new Error("no sound");
  }

  /* One low, soft chord while it works. It starts from its quiet beginning, goes on without a break
     and fades away under the first word of the answer. Loaded when the microphone is tapped. */
  let chord = null, bed = null, wanted = false;
  function tune() { if (!chord) fetch("/assistant-thinking.wav").then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((b) => air.decodeAudioData(b)).then((b) => { chord = b; if (wanted) hum(); }).catch(() => {}); }
  function hum() {
    wanted = true; if (bed || !chord || !air) return; session("playback");
    const g = air.createGain(), s = air.createBufferSource(), t = air.currentTime; s.buffer = chord; s.loop = true; s.connect(g); g.connect(air.destination);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.85, t + .5); s.start(t); bed = { g, s };
  }
  function level(to, sec) { if (!bed) return; const p = bed.g.gain, t = air.currentTime, v = p.value; p.cancelScheduledValues(t); p.setValueAtTime(v, t); p.linearRampToValueAtTime(to, t + sec); }
  function calm(sec) { wanted = false; if (!bed) return; level(0, sec); bed.s.stop(air.currentTime + sec + .05); bed = null; }

  // The language of the text itself, because a Spanish question on the English page gets a Spanish answer.
  // Every small word counts, so one short sentence is enough. What the microphone heard only decides when nothing else does.
  const SMALL = {
    en: "the and is are was were this that these with can you your he his him has have had for of to in it on at by from not do does did my me we what where how who which when so an any please here there yes will would should or if be been out about",
    es: "el los las y con una uno unos unas para por puede puedes pueden esta este esto estos del al que en es son ha han su sus se lo no mi mis muy como cuando donde cual tu te le les sin sobre tambien aqui si o hace tiene trabaja ese esa eso ya mas pero horas anos",
    fr: "le les et avec une un pour par peut peuvent cette ce ces cet des du est sont au aux dans sur il elle ils ne pas que qui ou vous votre vos nous je tu mon ma mes son sa ses en a ont oui non plus mais comme quand quel quelle ici chez comment pendant d l qu c n s j",
  };
  const little = Object.fromEntries(Object.entries(SMALL).map(([l, w]) => [l, new Set(w.split(" "))]));
  function tongue(text, spare) {
    const t = text.toLowerCase(), words = t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z]+/g) || [], c = { en: 0, es: (t.match(/[¿¡ñáíóú]/g) || []).length, fr: (t.match(/[çœèêàùîôû]/g) || []).length };
    words.forEach((w) => { for (const l in little) if (little[l].has(w)) c[l]++; });
    const [top, next] = Object.keys(c).sort((a, b) => c[b] - c[a]); return c[top] > c[next] ? top : spare;
  }

  // A small WAV file (16 kHz, one channel). Null when nothing was said.
  async function wav(blob, max) {
    const ctx = new AudioContext(), sound = await ctx.decodeAudioData(await blob.arrayBuffer()).finally(() => ctx.close());
    const off = new OfflineAudioContext(1, Math.ceil(Math.min(sound.duration, max) * 16000), 16000), src = off.createBufferSource(); src.buffer = sound; src.connect(off.destination); src.start();
    const x = (await off.startRendering()).getChannelData(0); let loud = 0;
    for (let i = 0; i + 1600 <= x.length; i += 1600) { let n = 0; for (let k = i; k < i + 1600; k++) n += x[k] * x[k]; if (Math.sqrt(n / 1600) > .004) loud++; }
    return loud < 2 ? null : pcm(x);
  }
  function pcm(x) {
    const v = new DataView(new ArrayBuffer(44 + x.length * 2)), put = (at, t) => [...t].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
    put(0, "RIFF"); v.setUint32(4, 36 + x.length * 2, true); put(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); put(36, "data"); v.setUint32(40, x.length * 2, true);
    x.forEach((a, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, a)) * 32767, true)); return v.buffer;
  }

  window.Voice = { canSpeak, canHear, unlock, session, inUse, sleep, quiet, clip, play, tune, hum, calm, tongue, wav };
})();
