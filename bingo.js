// Mii-Bingo ticket engine, shared by every page.
// A ticket code (e.g. K7M-4Q2X-3) always rebuilds the same ticket, so the caller
// can check a win without any database. Codes also hold the minute they were made.
(function(root) {
  var ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // no 0, 1, I or O: easy to read out
  var EPOCH = Date.UTC(2026, 0, 1);

  // 35 bits = 22 for the minute + 13 random, scrambled so codes don't look alike
  var P = 34359738368n, MUL = 11400714819n, INV = (function() { // inverse of MUL mod 2^35
    var x = 1n; for (var i = 0; i < 6; i++) x = x * (2n - MUL * x) % P; return (x % P + P) % P;
  })();
  function encode(minute, rnd) {
    var v = (BigInt(minute) * 8192n + BigInt(rnd)) * MUL % P, s = '';
    for (var i = 0; i < 7; i++) { s = ABC[Number(v % 32n)] + s; v /= 32n; }
    return s.slice(0, 3) + '-' + s.slice(3);
  }
  function nowMinute() { return Math.max(0, Math.floor((Date.now() - EPOCH) / 60000)); }
  function random(n) { // unbiased secure random integer from 0 to n-1
    var lim = Math.floor(4294967296 / n) * n, a = new Uint32Array(1);
    do { crypto.getRandomValues(a); } while (a[0] >= lim);
    return a[0] % n;
  }
  function newStripCode() { return encode(nowMinute(), random(8192)); }

  // Accepts messy typing: lower case, spaces, missing dashes
  function parseCode(txt) {
    var s = String(txt || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!/^[2-9A-HJ-NP-Z]{7}[1-6]$/.test(s)) return null;
    var v = 0n;
    for (var i = 0; i < 7; i++) v = v * 32n + BigInt(ABC.indexOf(s[i]));
    var minute = Number((v * INV % P) / 8192n);
    return { strip: s.slice(0, 3) + '-' + s.slice(3, 7), n: +s[7], code: s.slice(0, 3) + '-' + s.slice(3, 7) + '-' + s[7], minute: minute };
  }

  function rng(str) { // seeded generator, so a code always gives the same numbers
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    function mix() { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return (h ^= h >>> 16) >>> 0; }
    var a = mix(), b = mix(), c = mix(), d = mix();
    return function() { // sfc32
      a |= 0; b |= 0; c |= 0; d |= 0;
      var t = (a + b | 0) + d | 0; d = d + 1 | 0; a = b ^ b >>> 9; b = c + (c << 3) | 0; c = c << 21 | c >>> 11; c = c + t | 0;
      return (t >>> 0) / 4294967296;
    };
  }
  function shuffle(a, r) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // A strip is 6 tickets that use every number from 1 to 90 once.
  // Each ticket is 3 rows of 9 with 5 numbers a row; 0 means blank.
  function makeStrip(code) {
    var r = rng('mii-bingo-1:' + code), counts;
    do { counts = tryCounts(r); } while (!counts);
    var tickets = counts.map(function() { return [0, 1, 2].map(function() { return Array(9).fill(0); }); });
    var pools = [];
    for (var c = 0; c < 9; c++) {
      var pool = [], lo = c ? c * 10 : 1, hi = c === 8 ? 90 : c * 10 + 9;
      for (var n = lo; n <= hi; n++) pool.push(n);
      pools.push(shuffle(pool, r));
    }
    tickets.forEach(function(t, ti) {
      var room = [5, 5, 5];
      var cols = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8], r).sort(function(a, b) { return counts[ti][b] - counts[ti][a]; });
      cols.forEach(function(col) {
        var k = counts[ti][col];
        var rows = shuffle([0, 1, 2], r).sort(function(a, b) { return room[b] - room[a]; }).slice(0, k).sort();
        var nums = pools[col].splice(0, k).sort(function(a, b) { return a - b; });
        rows.forEach(function(row, i) { t[row][col] = nums[i]; room[row]--; });
      });
    });
    return tickets;
  }
  function tryCounts(r) { // how many numbers each ticket has in each column
    var left = [3, 4, 4, 4, 4, 4, 4, 4, 5], out = [];
    for (var t = 0; t < 6; t++) {
      var row = Array(9).fill(1), need = 6;
      while (need) {
        var ok = [];
        for (var c = 0; c < 9; c++) if (left[c] > 0 && row[c] < 3) for (var w = 0; w < left[c]; w++) ok.push(c);
        if (!ok.length) return null;
        var pick = ok[Math.floor(r() * ok.length)];
        row[pick]++; left[pick]--; need--;
      }
      out.push(row);
    }
    return out;
  }
  function ticketFrom(code) { var p = parseCode(code); return p && makeStrip(p.strip)[p.n - 1]; }

  // Which call finished 1 line, 2 lines and the full house (null = not yet)
  function wonAt(ticket, calls) {
    var rows = ticket.map(function(row) {
      var at = row.filter(Boolean).map(function(n) { return calls.indexOf(n) + 1; });
      return at.indexOf(0) >= 0 ? Infinity : Math.max.apply(null, at);
    }).sort(function(a, b) { return a - b; });
    return rows.map(function(n) { return n === Infinity ? null : n; });
  }

  var NAMES = ["Kelly's eye","One little duck","Cup of tea","Knock at the door","Man alive","Half a dozen","Lucky seven","Garden gate","Doctor's orders","Number ten","Legs eleven","One dozen","Unlucky for some","Valentine's Day","Young and keen","Sweet sixteen","Dancing queen","Coming of age","Goodbye teens","One score","Key of the door","Two little ducks","Thee and me","Two dozen","Duck and dive","Pick and mix","Gateway to heaven","In a state","Rise and shine","Dirty Gertie","Get up and run","Buckle my shoe","All the threes","Ask for more","Jump and jive","Three dozen","More than eleven","Christmas cake","Steps","Life begins","Time for fun","Winnie the Pooh","Down on your knees","Droopy drawers","Halfway there","Up to tricks","Four and seven","Four dozen","PC","Half a century","Tweak of the thumb","Weeks in a year","Here comes Herbie","Clean the floor","Snakes alive","Shotts bus","Heinz varieties","Make them wait","Brighton line","Five dozen","Baker's bun","Turn the screw","Tickle me","Almost retired","Old age pension","Clickety click","Stairway to heaven","Saving grace","Either way up","Three score and ten","Bang on the drum","Six dozen","Queen bee","Candy store","Strive and strive","Trombones","Sunset strip","Thirty-nine more steps","One more time","Eight and blank","Stop and run","Straight on through","Time for tea","Seven dozen","Staying alive","Between the sticks","Torquay in Devon","Two fat ladies","Nearly there","Top of the shop"];

  root.Bingo = { newStripCode: newStripCode, parseCode: parseCode, makeStrip: makeStrip, ticketFrom: ticketFrom, wonAt: wonAt, random: random, nowMinute: nowMinute, encode: encode, NAMES: NAMES,
    // Browser storage can be blocked, so never let it break a page
    load: function(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } },
    save: function(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  if (typeof module !== 'undefined') module.exports = root.Bingo;
})(typeof window !== 'undefined' ? window : globalThis);
