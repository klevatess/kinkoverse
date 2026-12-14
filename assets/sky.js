/* Kinkoverse landing: twinkling starfield with parallax and shooting stars, reveal on scroll, sticky bar. No libraries. */
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- sky ---------- */
  var c = document.getElementById("sky");
  if (c && c.getContext) {
    var ctx = c.getContext("2d"), W = 0, H = 0, dpr = 1, stars = [], sparks = [], meteors = [], nextMeteor = 0;
    var scrollY = window.scrollY, mx = 0, my = 0, tmx = 0, tmy = 0, running = true, last = 0;
    var TINTS = ["255,255,255", "255,255,255", "255,255,255", "255,214,236", "214,200,255", "255,236,214"];

    function rnd(a, b) { return a + Math.random() * (b - a); }
    function build() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(900, Math.round(W * H / 1900));
      stars = [];
      for (var i = 0; i < n; i++) {
        var depth = Math.random();                  // 0 far … 1 near
        stars.push({ x: Math.random() * W, y: Math.random() * H * 1.6, d: depth,
          r: depth < .75 ? rnd(.25, .8) : rnd(.8, 1.5), a: rnd(.25, .9), tw: rnd(.4, 2.2), ph: Math.random() * 6.28,
          k: Math.random() < .35 ? rnd(.35, .9) : rnd(.05, .25), c: TINTS[(Math.random() * TINTS.length) | 0] });
      }
      sparks = [];
      var m = Math.max(5, Math.min(14, Math.round(W * H / 110000)));
      for (var j = 0; j < m; j++) sparks.push({ x: Math.random() * W, y: Math.random() * H * 1.6, d: rnd(.6, 1),
        s: rnd(5, 11), tw: rnd(.35, .9), ph: Math.random() * 6.28, c: Math.random() < .5 ? "255,159,208" : "255,255,255" });
    }
    /* a four-pointed sparkle — the same shape as the Kinkoverse logo */
    function sparkle(x, y, s, a, col) {
      var g = ctx.createRadialGradient(x, y, 0, x, y, s * 2.4);
      g.addColorStop(0, "rgba(" + col + "," + (a * .45) + ")"); g.addColorStop(1, "rgba(" + col + ",0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s * 2.4, 0, 6.2832); ctx.fill();
      ctx.fillStyle = "rgba(" + col + "," + a + ")";
      ctx.beginPath(); ctx.moveTo(x, y - s);
      ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s);
      ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill();
    }
    function wrapY(y) { var span = H * 1.6; y = y % span; if (y < 0) y += span; return y - H * .3; }
    function frame(t) {
      if (!running) return;
      var dt = Math.min(64, t - last || 16); last = t;
      var time = t / 1000;
      mx += (tmx - mx) * .04; my += (tmy - my) * .04;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i], par = .04 + s.d * .22;
        var x = s.x + mx * s.d * 14, y = wrapY(s.y - scrollY * par + my * s.d * 10);
        if (y < -4 || y > H + 4) continue;
        var a = s.a * (1 - s.k + s.k * (.5 + .5 * Math.sin(time * s.tw + s.ph)));
        ctx.fillStyle = "rgba(" + s.c + "," + a.toFixed(3) + ")";
        if (s.r < .9) ctx.fillRect(x, y, s.r * 1.6, s.r * 1.6);
        else { ctx.beginPath(); ctx.arc(x, y, s.r, 0, 6.2832); ctx.fill(); }
      }
      for (var j = 0; j < sparks.length; j++) {
        var p = sparks[j], tw = .5 + .5 * Math.sin(time * p.tw + p.ph);
        var py = wrapY(p.y - scrollY * (.1 + p.d * .2) + my * 12);
        if (py < -30 || py > H + 30) continue;
        sparkle(p.x + mx * 16, py, p.s * (.55 + .45 * tw), .25 + .75 * tw * tw, p.c);
      }
      if (t > nextMeteor) {
        meteors.push({ x: rnd(W * .15, W * 1.05), y: rnd(-40, H * .45), v: rnd(.9, 1.5), len: rnd(110, 220), life: 0 });
        nextMeteor = t + rnd(14000, 30000);
      }
      for (var k = meteors.length - 1; k >= 0; k--) {
        var m = meteors[k]; m.life += dt;
        var dist = m.life * m.v, ang = 2.55, hx = m.x + Math.cos(ang) * dist, hy = m.y + Math.sin(ang) * dist;
        var tx = hx - Math.cos(ang) * m.len, ty = hy - Math.sin(ang) * m.len;
        var fade = Math.min(1, m.life / 200) * Math.max(0, 1 - m.life / 1100);
        if (fade <= 0 && m.life > 200) { meteors.splice(k, 1); continue; }
        var g = ctx.createLinearGradient(hx, hy, tx, ty);
        g.addColorStop(0, "rgba(255,240,250," + fade + ")"); g.addColorStop(.3, "rgba(255,159,208," + fade * .5 + ")"); g.addColorStop(1, "rgba(167,123,240,0)");
        ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255," + fade + ")"; ctx.beginPath(); ctx.arc(hx, hy, 1.4, 0, 6.2832); ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    function still() {          // reduced motion: one calm frame, no movement
      ctx.clearRect(0, 0, W, H);
      stars.forEach(function (s) { if (s.y > H) return; ctx.fillStyle = "rgba(" + s.c + "," + s.a * .8 + ")"; ctx.beginPath(); ctx.arc(s.x, s.y, Math.max(.5, s.r), 0, 6.2832); ctx.fill(); });
      sparks.forEach(function (p) { if (p.y < H) sparkle(p.x, p.y, p.s * .8, .7, p.c); });
    }
    build();
    var rt = 0;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { build(); if (reduce) still(); }, 150); });
    if (reduce) still();
    else {
      window.addEventListener("scroll", function () { scrollY = window.scrollY; }, { passive: true });
      window.addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse") return; tmx = e.clientX / W - .5; tmy = e.clientY / H - .5; }, { passive: true });
      document.addEventListener("visibilitychange", function () {
        running = !document.hidden;
        if (running) { last = 0; requestAnimationFrame(frame); }
      });
      nextMeteor = performance.now() + 6000;
      requestAnimationFrame(frame);
    }
  }

  /* ---------- spiral galaxy: drawn once, rotated by CSS ---------- */
  var gx = document.querySelector("canvas.galaxy");
  if (gx && gx.getContext) {
    var g = gx.getContext("2d"), S = gx.width, cx = S / 2, seed = 11;
    function rr() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var core = g.createRadialGradient(cx, cx, 0, cx, cx, S * .22);
    core.addColorStop(0, "rgba(255,230,245,.9)"); core.addColorStop(.25, "rgba(240,123,184,.35)"); core.addColorStop(1, "rgba(120,70,230,0)");
    g.fillStyle = core; g.beginPath(); g.arc(cx, cx, S * .22, 0, 6.2832); g.fill();
    for (var i = 0; i < 2600; i++) {
      var arm = i % 3, t2 = Math.pow(rr(), .7) * 3.4, ang = t2 * 1.9 + arm * 2.094 + (rr() - .5) * (.55 - t2 * .08);
      var rad = 12 + t2 * S * .13 + (rr() - .5) * 18, x = cx + Math.cos(ang) * rad, y = cx + Math.sin(ang) * rad;
      var a = (1 - t2 / 3.6) * (.35 + rr() * .6), col = rr() < .55 ? "255,255,255" : (rr() < .6 ? "255,170,215" : "185,150,255");
      g.fillStyle = "rgba(" + col + "," + a.toFixed(2) + ")"; var z = rr() < .08 ? 1.6 : .9; g.fillRect(x, y, z, z);
    }
  }

  /* ---------- asteroid belt: drawn once into the back canvas, copied into the front one ---------- */
  var belts = document.querySelectorAll(".belt canvas");
  if (belts.length && belts[0].getContext) {
    var bc = belts[0].getContext("2d"), BS = belts[0].width, bx = BS / 2, bs = 5;
    function br() { bs = (bs * 16807) % 2147483647; return bs / 2147483647; }
    var dust = bc.createRadialGradient(bx, bx, BS * .3, bx, bx, BS * .5);
    dust.addColorStop(0, "rgba(167,123,240,0)"); dust.addColorStop(.55, "rgba(240,123,184,.10)"); dust.addColorStop(1, "rgba(167,123,240,0)");
    bc.fillStyle = dust; bc.beginPath(); bc.arc(bx, bx, BS * .5, 0, 6.2832); bc.fill();
    for (var ai = 0; ai < 900; ai++) {
      var aa = br() * 6.2832, ar = BS * (.33 + Math.pow(br(), 1.3) * .16) + (br() - .5) * 10;
      var ax = bx + Math.cos(aa) * ar, ay = bx + Math.sin(aa) * ar, az = br() < .1 ? 2.6 + br() * 2.4 : .8 + br() * 1.4;
      var shade = br() < .25 ? "255,190,226" : (br() < .5 ? "205,185,255" : "235,225,240");
      bc.fillStyle = "rgba(" + shade + "," + (.45 + br() * .55).toFixed(2) + ")";
      bc.beginPath(); bc.ellipse(ax, ay, az, az * (.6 + br() * .4), br() * 3, 0, 6.2832); bc.fill();
    }
    for (var bi = 1; bi < belts.length; bi++) belts[bi].getContext("2d").drawImage(belts[0], 0, 0);
  }

  /* ---------- reveal on scroll ---------- */
  var items = document.querySelectorAll(".rv");
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    items.forEach(function (el) { io.observe(el); });
  } else items.forEach(function (el) { el.classList.add("in"); });

  /* ---------- top bar border + mobile «open» bar after the hero ---------- */
  var top = document.querySelector(".top"), mcta = document.querySelector(".mcta"), hero = document.querySelector(".hero"), fin = document.querySelector(".final");
  function onScroll() {
    var y = window.scrollY;
    if (top) top.classList.toggle("scrolled", y > 8);
    if (mcta && hero) {
      var past = y > hero.offsetTop + hero.offsetHeight - 120;
      var atEnd = fin && fin.getBoundingClientRect().top < window.innerHeight;
      mcta.classList.toggle("show", past && !atEnd);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- orbits: pause the SVG animation when motion is reduced ---------- */
  if (reduce) document.querySelectorAll("svg.orbits").forEach(function (s) { if (s.pauseAnimations) s.pauseAnimations(); });
})();
