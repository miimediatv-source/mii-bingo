// Club voice recordings, kept on this device (IndexedDB). Nothing is uploaded.
// A person is { id, name, clips: { 88: { d: base64, t: type, s: start, e: end, g: volume } } }
var Voices = (function() {
  var db, ctx, node, turn = 0;
  function open() {
    return db || (db = new Promise(function(ok, no) {
      var r = indexedDB.open('mii-bingo-voices', 1);
      r.onupgradeneeded = function() { r.result.createObjectStore('people', { keyPath: 'id' }); };
      r.onsuccess = function() { ok(r.result); }; r.onerror = function() { db = null; no(r.error); };
    }));
  }
  function run(mode, fn) {
    return open().then(function(d) { return new Promise(function(ok, no) {
      var t = d.transaction('people', mode), q = fn(t.objectStore('people'));
      t.oncomplete = function() { ok(q.result); }; t.onerror = t.onabort = function() { no(t.error); };
    }); });
  }
  function audio() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); return ctx; }
  function toBytes(b64) { var s = atob(b64), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; }
  function toBase64(blob) { return new Promise(function(ok, no) { var r = new FileReader(); r.onload = function() { ok(r.result.split(',')[1]); }; r.onerror = no; r.readAsDataURL(blob); }); }
  // Finds where the talking starts and stops, and how much to turn it up
  function measure(buf) {
    var x = buf.getChannelData(0), w = Math.round(buf.sampleRate / 100), lev = [], peak = 0;
    for (var i = 0; i < x.length; i += w) { var m = 0; for (var j = i; j < Math.min(x.length, i + w); j++) m = Math.max(m, Math.abs(x[j])); lev.push(m); peak = Math.max(peak, m); }
    if (peak < .02) return null;
    var cut = Math.max(.012, peak * .08), a = 0, b = lev.length - 1;
    while (lev[a] < cut) a++; while (lev[b] < cut) b--;
    return { s: Math.max(0, a / 100 - .06), e: Math.min(buf.duration, (b + 1) / 100 + .15), g: Math.min(8, .9 / peak) };
  }
  function stop() { turn++; if (node) try { node.stop(); } catch (e) {} node = null; }
  return {
    audio: audio, stop: stop,
    all: function() { return run('readonly', function(s) { return s.getAll(); }); },
    put: function(p) { return run('readwrite', function(s) { return s.put(p); }); },
    del: function(id) { return run('readwrite', function(s) { return s.delete(id); }); },
    makeClip: async function(blob) { // null means it heard nothing
      var buf = await audio().decodeAudioData(await blob.arrayBuffer()), m = measure(buf);
      return m && { d: await toBase64(blob), t: blob.type, s: m.s, e: m.e, g: m.g };
    },
    play: async function(c) {
      stop(); var mine = turn, a = audio(), buf = await a.decodeAudioData(toBytes(c.d));
      if (mine !== turn) return; // something newer has started
      var g = a.createGain(), lim = a.createDynamicsCompressor(); node = a.createBufferSource();
      node.buffer = buf; g.gain.value = c.g; node.connect(g); g.connect(lim); lim.connect(a.destination);
      node.start(0, c.s, Math.max(.1, c.e - c.s));
    },
    file: function(p) { return new File([JSON.stringify({ app: 'mii-bingo-voice', v: 1, id: p.id, name: p.name, clips: p.clips })], 'bingo-voice-' + (p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'club') + '.txt', { type: 'text/plain' }); },
    // Fetches everyone in the repo's voices folder. Copies are kept on the device, so they
    // still work offline and only new or changed files are downloaded.
    sync: async function() {
      var m = location.hostname.match(/^([\w-]+)\.github\.io$/), repo = m ? m[1] + '/' + location.pathname.split('/')[1] : 'miimediatv-source/mii-bingo';
      var res = await fetch('https://api.github.com/repos/' + repo + '/contents/voices');
      if (!res.ok && res.status !== 404) throw new Error('GitHub ' + res.status);
      var files = res.ok ? (await res.json()).filter(function(f) { return f.type === 'file' && /\.txt$/i.test(f.name); }) : [];
      var have = await this.all(), changed = false, failed = 0;
      for (var f of files) {
        if (have.some(function(p) { return p.web === f.name && p.sha === f.sha; })) continue;
        try {
          var r = await fetch('voices/' + encodeURIComponent(f.name) + '?v=' + f.sha); if (!r.ok) throw new Error(r.status);
          var p = await this.read(await r.blob()), mine = have.filter(function(h) { return h.id === p.id; })[0];
          if (mine && !mine.web) continue; // recorded or added on this device: that copy wins
          p.web = f.name; p.sha = f.sha; await this.put(p); changed = true;
        } catch (e) { console.error(f.name, e); failed++; }
      }
      for (var h of have) if (h.web && !files.some(function(f) { return f.name === h.web; })) { await this.del(h.id); changed = true; }
      return { changed: changed, failed: failed };
    },
    // Files come from other people, so only keep what looks right
    read: async function(file) {
      if (file.size > 40e6) throw new Error('too big');
      var p = JSON.parse(await file.text()), out = {}, num = function(v, lo, hi) { v = Number(v); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo; };
      if (p.app !== 'mii-bingo-voice' || !p.clips) throw new Error('not a voice file');
      for (var n = 1; n <= 90; n++) {
        var c = p.clips[n];
        if (c && typeof c.d === 'string' && /^[A-Za-z0-9+/=]+$/.test(c.d)) out[n] = { d: c.d, t: String(c.t).slice(0, 60), s: num(c.s, 0, 20), e: num(c.e, 0, 20), g: num(c.g, .1, 8) };
      }
      if (!Object.keys(out).length) throw new Error('no recordings');
      return { id: String(p.id).slice(0, 40), name: String(p.name).slice(0, 30) || 'Club voice', clips: out };
    }
  };
})();
