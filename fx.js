// Confetti for wins. Skipped for anyone who has asked for less motion.
function confetti(seconds) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return function() {};
  var c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight;
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99';
  document.body.append(c);
  var cols = ['#ff7a2b', '#ffc233', '#5fd04a', '#28c1b3', '#3f9bff', '#e061e8', '#ff5c93', '#fff'], u = Math.max(7, W / 130), bits = [];
  for (var i = 0; i < 170; i++) bits.push({ x: Math.random() * W, y: -Math.random() * H, v: H * (.22 + Math.random() * .3), s: Math.random() * 6, w: u * (.6 + Math.random()), c: cols[i % cols.length], r: Math.random() * 6 });
  var t0 = performance.now(), last = t0, on = true;
  (function step(now) {
    var dt = Math.min(.05, (now - last) / 1000), age = (now - t0) / 1000, alive = false; last = now;
    x.clearRect(0, 0, W, H);
    bits.forEach(function(b) {
      b.y += b.v * dt; b.r += 5 * dt;
      if (b.y > H + 20 && age < seconds) b.y = -20;
      if (b.y < H + 20) alive = true;
      x.save(); x.translate(b.x + Math.sin(age * 2 + b.s) * u * 3, b.y); x.rotate(b.r); x.scale(1, Math.cos(b.r * 1.6)); x.fillStyle = b.c; x.fillRect(-b.w / 2, -b.w / 3, b.w, b.w * .66); x.restore();
    });
    if (on && alive) requestAnimationFrame(step); else c.remove();
  })(t0);
  return function() { on = false; c.remove(); };
}
