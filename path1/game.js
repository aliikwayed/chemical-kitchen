/* لعبة رفّ الطاهي: مخزن الطاهي 360°
   The student stands inside a 360-degree pantry (cube map, A-Frame). Station 1 is played in 3D:
   ingredients float around the student, who looks around, picks one and drops it in the right jar.
   Stations 2-4 open from the cabinet, the stove table and the design board. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var pts = 0, stage = 0;

  var SAY = [
    "التفت حولك والتقط المكوّنات الطائرة، وضع كل مكوّن في برطمانه: صلب أو سائل أو غاز.",
    "أحسنت! انفتحت خزانة الخواص. التفت إليها واضغطها، لنصف المكوّنات بلونها وطعمها وملمسها ورائحتها.",
    "رائع! طاولة التغيّر جاهزة عند الموقد. التفت إليها: سأغيّر المكوّنات، وأنت تحكم.",
    "آخر محطة: لوح التصميم بجانب النافذة. تدرّب على أدوات التصميم قبل Canva.",
    "مبروك! رتّبت المخزن كله. أنت الآن جاهز للتقييم."
  ];

  // Station 1 data
  var ITEMS = [
    { e: "🧊", n: "مكعّب ثلج", k: "solid" }, { e: "🧃", n: "عصير", k: "liquid" }, { e: "♨️", n: "بخار القِدر", k: "gas" },
    { e: "🥛", n: "حليب", k: "liquid" }, { e: "🧀", n: "جبن", k: "solid" }, { e: "🎈", n: "هواء البالون", k: "gas" },
    { e: "🫒", n: "زيت زيتون", k: "liquid" }, { e: "🥄", n: "ملعقة", k: "solid" }, { e: "🧂", n: "ملح", k: "solid" }
  ];
  var WHY = { solid: "الصلب له شكل ثابت.", liquid: "السائل يأخذ شكل الإناء.", gas: "الغاز ينتشر ويملأ المكان." };
  // Station 2 data
  var PROPS = [
    { e: "🍋", n: "ليمونة", q: "ما طعم الليمون؟", c: ["حامض", "حلو", "مالح"], a: 0 },
    { e: "🍯", n: "عسل", q: "كيف ملمس العسل؟", c: ["لزج", "خشن", "صلب"], a: 0 },
    { e: "🍞", n: "خبز طازج", q: "كيف ملمس الخبز الطازج؟", c: ["قاسٍ", "طريّ", "سائل"], a: 1 },
    { e: "🍅", n: "طماطم", q: "ما لون الطماطم الناضجة؟", c: ["أزرق", "أخضر", "أحمر"], a: 2 },
    { e: "🌿", n: "هيل", q: "ماذا نلاحظ عندما نشمّ الهيل؟", c: ["رائحة زكيّة", "لا رائحة له", "رائحة كريهة"], a: 0 }
  ];
  // Station 3 data (all physical changes)
  var CHG = [
    { b: "🥒", bn: "خيارة", a: "🥗", an: "شرائح خيار", q: "قطّعنا الخيارة. ماذا تغيّر؟", c: ["الشكل والحجم فقط", "صارت مادة جديدة"], k: 0, w: "صحيح: ما زالت خيارًا، تغيّر شكلها فقط." },
    { b: "🧻", bn: "منديل", a: "📐", an: "منديل مطويّ", q: "طوينا المنديل. هل بقي منديلًا؟", c: ["نعم، تغيّر شكله فقط", "لا، صار مادة أخرى"], k: 0, w: "الطيّ تغيّر فيزيائي." },
    { b: "🧃", bn: "عصير", a: "🍧", an: "عصير مجمّد", q: "جمّدنا العصير. ماذا تغيّر؟", c: ["صار مادة جديدة", "حالته من سائلة إلى صلبة"], k: 1, w: "التجمّد يغيّر الحالة فقط." },
    { b: "🧈", bn: "زبدة", a: "🫕", an: "زبدة ذائبة", q: "سخّنا الزبدة فذابت. ماذا تغيّر؟", c: ["حالتها من صلبة إلى سائلة", "صارت ماءً"], k: 0, w: "الانصهار تغيّر فيزيائي، وبقيت زبدة." },
    { b: "🧂", bn: "ملح وماء", a: "🥤", an: "ماء مالح", q: "ذاب الملح في الماء. أين الملح؟", c: ["اختفى إلى الأبد", "موجود، ونستعيده بالتبخير"], k: 1, w: "الذوبان تغيّر فيزيائي، والماء صار مالحًا." },
    { b: "🍅🥬", bn: "طماطم وخسّ", a: "🥗", an: "سلطة", q: "خلطنا الخضار في سلطة. ما هي؟", c: ["مخلوط، كل خضار بقي كما هو", "مادة واحدة جديدة"], k: 0, w: "في المخلوط تحتفظ كل مادة بخواصها." }
  ];

  // ---------- sound (generated in code) ----------
  var ac;
  function tone(fs, d) {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      fs.forEach(function (f, k) { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + k * d;
        o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d); });
    } catch (e) {}
  }
  var toastT;
  function toast(msg, ok) { var t = $("toast"); t.textContent = msg; t.className = "toast " + (ok ? "ok" : "no"); t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2400); tone(ok ? [523, 659, 784] : [311, 233], ok ? .1 : .18); }
  function add(n) { pts += n; $("pts").textContent = pts; }
  function save() { try { localStorage.setItem("kitchen_game", JSON.stringify({ stage: stage, pts: pts, done: stage >= 4 })); } catch (e) {} }

  // ---------- canvas textures for the 3D objects (Arabic text is shaped by the browser) ----------
  var FONT = "Tajawal, system-ui, sans-serif";
  function canvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function rr(x, c, X, Y, W, H, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); }
  function drawItem(c, it, on) {
    var x = c.getContext("2d"); x.clearRect(0, 0, c.width, c.height);
    rr(x, c, 8, 8, c.width - 16, c.height - 16, 40); x.fillStyle = on ? "#F2A541" : "#FFFFFF"; x.fill(); x.lineWidth = 12; x.strokeStyle = "#0E4F4E"; x.stroke();
    x.textAlign = "center"; x.direction = "rtl"; x.textBaseline = "middle";
    x.font = "150px " + FONT; x.fillText(it.e, c.width / 2, c.height * 0.42);
    x.fillStyle = "#1F2D3D"; x.font = "800 44px " + FONT; x.fillText(it.n, c.width / 2, c.height * 0.83);
  }
  var JAR = { solid: { t: "🧱 صلب", col: "#FFE2C2" }, liquid: { t: "💧 سائل", col: "#D3EEFF" }, gas: { t: "💨 غاز", col: "#E6F6E8" } };
  function drawJar(c, k, got) {
    var x = c.getContext("2d"), W = c.width, H = c.height; x.clearRect(0, 0, W, H);
    rr(x, c, 70, 20, W - 140, 70, 18); x.fillStyle = "#D9482B"; x.fill(); x.lineWidth = 10; x.strokeStyle = "#0E4F4E"; x.stroke();
    rr(x, c, 24, 80, W - 48, H - 104, 70); x.fillStyle = JAR[k].col; x.globalAlpha = .93; x.fill(); x.globalAlpha = 1; x.lineWidth = 14; x.stroke();
    x.fillStyle = "rgba(255,255,255,.7)"; rr(x, c, 56, 120, 26, H - 220, 13); x.fill();
    x.textAlign = "center"; x.direction = "rtl"; x.textBaseline = "middle"; x.fillStyle = "#0E4F4E"; x.font = "800 64px " + FONT; x.fillText(JAR[k].t, W / 2, 150);
    x.font = "84px " + FONT;
    got.forEach(function (e, i) { x.fillText(e, W / 2 + (1 - i % 3) * 110, 280 + Math.floor(i / 3) * 110); });
  }
  function drawSign(c, title, state) {  // state: lock | open | done
    var x = c.getContext("2d"), W = c.width, H = c.height; x.clearRect(0, 0, W, H);
    rr(x, c, 8, 8, W - 16, H - 16, 36);
    x.fillStyle = state === "open" ? "#F2A541" : (state === "done" ? "#E3F4E8" : "#FFFFFF"); x.fill();
    x.lineWidth = 12; x.strokeStyle = state === "done" ? "#1F7A3A" : "#0E4F4E"; x.stroke();
    x.textAlign = "center"; x.direction = "rtl"; x.textBaseline = "middle"; x.fillStyle = "#1F2D3D";
    x.font = "800 66px " + FONT; x.fillText((state === "lock" ? "🔒 " : (state === "done" ? "✅ " : "✨ ")) + title, W / 2, H * 0.4);
    x.font = "700 40px " + FONT; x.fillText(state === "lock" ? "تُفتح بعد المحطة السابقة" : (state === "done" ? "أنجزتها" : "اضغط هنا لتبدأ"), W / 2, H * 0.76);
  }

  if (window.AFRAME) {
    AFRAME.registerComponent("ctex", {
      init: function () {
        var el = this.el, c = el.__canvas, apply = function () {
          var tex = new THREE.CanvasTexture(c); if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
          el.getObject3D("mesh").material = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
          el.__tex = tex;
        };
        if (el.getObject3D("mesh")) apply(); else el.addEventListener("object3dset", function f(ev) { if (ev.detail.type === "mesh") { el.removeEventListener("object3dset", f); apply(); } });
      }
    });
    AFRAME.registerComponent("face-me", {
      tick: function () { var cam = this.el.sceneEl.camera; if (!cam) return; var p = new THREE.Vector3(); cam.getWorldPosition(p); this.el.object3D.lookAt(p); }
    });
  }
  function refresh(el) { if (el && el.__tex) el.__tex.needsUpdate = true; }

  // ---------- 3D layout (metres; the camera stands at 0 1.6 0) ----------
  var things = $("things");
  function plane(w, h, pos, rot, c, cls) {
    var p = document.createElement("a-plane"); p.setAttribute("width", w); p.setAttribute("height", h);
    p.setAttribute("position", pos); if (rot) p.setAttribute("rotation", rot); if (cls) p.className = cls;
    p.__canvas = c; p.setAttribute("ctex", ""); things.appendChild(p); return p;
  }
  // Jars on the states shelf (front wall). Reading order right to left: solid, liquid, gas.
  var JARS = { solid: { x: 2.55 }, liquid: { x: 0 }, gas: { x: -2.55 } };
  // Stations: cabinet (right wall), stove table (back wall), design board (left wall).
  var ST = [
    null,
    { t: "خزانة الخواص", pos: "4.82 3.1 0", rot: "0 -90 0", at: [4.8, 0] },
    { t: "طاولة التغيّر", pos: "0 3.9 4.82", rot: "0 180 0", at: [0, 4.8] },
    { t: "لوح التصميم", pos: "-4.82 3.35 -2.18", rot: "0 90 0", at: [-4.8, -2.2] }
  ];
  var target = null;   // [x, z] the arrow points to
  var moved = false, downAt = null;
  window.addEventListener("pointerdown", function (e) { downAt = [e.clientX, e.clientY]; moved = false; });
  window.addEventListener("pointermove", function (e) { if (downAt && Math.abs(e.clientX - downAt[0]) + Math.abs(e.clientY - downAt[1]) > 8) moved = true; });
  function onTap(el, fn) { el.addEventListener("click", function () { if (moved) return; fn(); }); }

  var sel = null, left = 0, itemEls = [];
  function build3D() {
    things.innerHTML = ""; itemEls = [];
    Object.keys(JARS).forEach(function (k) {
      var c = canvas(420, 600); JARS[k].got = []; drawJar(c, k, []);
      var p = plane(1.62, 2.31, JARS[k].x + " 3.1 -4.8", null, c, "clk"); JARS[k].el = p; JARS[k].c = c;
      onTap(p, function () { dropIn(k); });
    });
    var ang = [-150, -112, -72, -38, 38, 72, 112, 150, 180], hs = [1.0, 1.7, 1.1, 2.0, 1.5, 0.9, 1.9, 1.2, 1.6];
    ITEMS.slice().sort(function () { return Math.random() - .5; }).forEach(function (it, i) {
      var a = ang[i] * Math.PI / 180, r = 3.1, x = (r * Math.sin(a)).toFixed(2), z = (-r * Math.cos(a)).toFixed(2), y = hs[i];
      var c = canvas(300, 340); drawItem(c, it, false);
      var p = plane(0.95, 1.08, x + " " + y + " " + z, null, c, "clk"); p.setAttribute("face-me", "");
      p.setAttribute("animation", "property: position; dir: alternate; loop: true; dur: " + (1500 + i * 120) + "; easing: easeInOutSine; to: " + x + " " + (y + 0.14).toFixed(2) + " " + z);
      var rec = { el: p, c: c, it: it, x: +x, z: +z }; p.__rec = rec; itemEls.push(rec);
      onTap(p, function () { pick(rec); });
    });
    ST.forEach(function (s, k) {
      if (!s) return; var c = canvas(760, 240); drawSign(c, s.t, "lock");
      s.el = plane(3.2, 1.01, s.pos, s.rot, c, "clk"); s.c = c;
      onTap(s.el, function () { openStation(k); });
    });
  }
  function pick(rec) {
    if (stage !== 0) return;
    itemEls.forEach(function (r) { if (r !== rec) { drawItem(r.c, r.it, false); refresh(r.el); r.el.setAttribute("scale", "1 1 1"); } });
    sel = rec; drawItem(rec.c, rec.it, true); refresh(rec.el); rec.el.setAttribute("scale", "1.15 1.15 1.15");
    $("hand").hidden = false; $("hand").textContent = "في يدك: " + rec.it.e + " " + rec.it.n + " — الآن التفت إلى رفّ الحالات واضغط البرطمان المناسب";
    target = [0, -4.8]; tone([700], .06);
  }
  function dropIn(k) {
    if (stage !== 0) return;
    if (!sel) { toast("التقط مكوّنًا أولًا: التفت حولك واضغط مكوّنًا طائرًا", false); nextTarget(); return; }
    if (sel.it.k === k) {
      JARS[k].got.push(sel.it.e); drawJar(JARS[k].c, k, JARS[k].got); refresh(JARS[k].el);
      sel.el.parentNode.removeChild(sel.el); itemEls = itemEls.filter(function (r) { return r !== sel; });
      add(10); toast("صحيح! " + WHY[k], true); sel = null; $("hand").hidden = true;
      if (--left === 0) setTimeout(function () { unlock(1); }, 700); else nextTarget();
    } else {
      toast("فكّر مرة أخرى: " + WHY[k], false);
    }
  }
  function nextTarget() {  // nearest remaining ingredient
    if (!itemEls.length) return; var best = itemEls[0];
    target = [best.x, best.z];
  }
  function unlock(s) {
    stage = s; save(); updMap();
    if (s <= 3) { drawSign(ST[s].c, ST[s].t, "open"); refresh(ST[s].el); ST[s].el.setAttribute("animation__pulse", "property: scale; dir: alternate; loop: true; dur: 700; to: 1.08 1.08 1.08");
      target = ST[s].at; tone([523, 659, 784, 1047], .1); }
  }
  function updMap() {
    document.querySelectorAll("#map li").forEach(function (li, k) { li.className = k < stage ? "done" : (k === stage ? "on" : ""); });
    $("stagechip").textContent = stage < 4 ? "المحطة " + (stage + 1) + " من 4" : "أنهيت المحطات";
    $("say").textContent = SAY[stage];
  }
  function openStation(k) {
    if (k > stage) { toast("هذه المحطة مقفلة: أنهِ المحطة " + stage + " أولًا", false); return; }
    if (k < stage) { toast("أنجزت هذه المحطة ✔", true); return; }
    show(k);
  }
  function show(k) {
    for (var i = 1; i <= 4; i++) $("st" + i).hidden = i !== k;
    $("panel").hidden = false; $("close").hidden = k === 4;
    if (k === 1) s2(0); if (k === 2) s3(0); if (k === 3) s4(); if (k === 4) fin();
  }
  function finishStation(k) {
    $("panel").hidden = true; drawSign(ST[k].c, ST[k].t, "done"); refresh(ST[k].el);
    ST[k].el.removeAttribute("animation__pulse"); ST[k].el.setAttribute("scale", "1 1 1");
    if (k < 3) unlock(k + 1); else { stage = 4; save(); updMap(); target = null; show(4); }
  }
  $("close").onclick = function () { $("panel").hidden = true; };

  // ---------- turn hint: which way is the next thing? ----------
  function loop() {
    var cam = $("cam"), t = $("turn");
    if (target && cam && cam.object3D && $("intro").hidden && $("panel").hidden) {
      var yaw = cam.object3D.rotation.y, want = Math.atan2(-target[0], -target[1]);
      var d = want - yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      if (Math.abs(d) < 0.5) t.hidden = true; else { t.hidden = false; t.textContent = d > 0 ? "⬅ التفت يسارًا" : "التفت يمينًا ➡"; }
    } else t.hidden = true;
    requestAnimationFrame(loop);
  }

  // ---------- stations 2-4 (panels) ----------
  function chips(box, choices, right, onRight, wrongMsg) {
    box.innerHTML = ""; var tried = false;
    choices.forEach(function (c, k) {
      var b = document.createElement("button"); b.className = "chip"; b.type = "button"; b.textContent = c;
      b.onclick = function () {
        if (k === right) { b.classList.add("right"); add(tried ? 5 : 10); box.querySelectorAll(".chip").forEach(function (x) { x.disabled = true; }); onRight(); }
        else { b.classList.add("wrong"); b.disabled = true; tried = true; toast(wrongMsg, false); }
      };
      box.appendChild(b);
    });
  }
  function s2(k) {
    var p = PROPS[k];
    $("pitem").innerHTML = '<span aria-hidden="true">' + p.e + "</span><small></small>"; $("pitem").lastChild.textContent = p.n;
    $("pq").textContent = p.q;
    chips($("pch"), p.c, p.a, function () { toast("أحسنت! هذه من خواص " + p.n + ".", true); setTimeout(function () { k + 1 < PROPS.length ? s2(k + 1) : finishStation(1); }, 1100); }, "جرّب كلمة أخرى، تخيّل أنك تتذوّق أو تلمس أو تشمّ.");
  }
  function s3(k) {
    var c = CHG[k];
    $("cbefore").innerHTML = '<span aria-hidden="true">' + c.b + "</span><small></small>"; $("cbefore").lastChild.textContent = c.bn;
    $("cafter").innerHTML = '<span aria-hidden="true">' + c.a + "</span><small></small>"; $("cafter").lastChild.textContent = c.an;
    $("cq").textContent = c.q;
    chips($("cch"), c.c, c.k, function () { toast(c.w, true); setTimeout(function () { k + 1 < CHG.length ? s3(k + 1) : finishStation(2); }, 1500); }, "انظر جيدًا: هل تغيّر نوع المادة، أم شكلها أو حالتها فقط؟");
  }
  var fs = 1.2, done = { t1: 0, t2: 0, t3: 0 };
  function mark(id) { if (done[id]) return; done[id] = 1; $(id).className = "ok"; $(id).textContent = "✅" + $(id).textContent.slice(1); add(10); toast("أنجزت مهمة!", true);
    if (done.t1 && done.t2 && done.t3) setTimeout(function () { finishStation(3); }, 1300); }
  function s4() {
    fs = 1.2; done = { t1: 0, t2: 0, t3: 0 };
    ["t1", "t2", "t3"].forEach(function (id) { $(id).className = ""; $(id).textContent = "⬜" + $(id).textContent.slice(1); });
    $("ctitle").textContent = "عنوان البطاقة"; $("ctitle").style.fontSize = fs + "rem"; $("cimg").textContent = ""; $("title").value = "";
    var pics = $("pics"); pics.innerHTML = ""; pics.hidden = true;
    ["🍎", "🍌", "🔥", "🎈", "🎂"].forEach(function (e) { var b = document.createElement("button"); b.type = "button"; b.textContent = e;
      b.setAttribute("aria-label", "صورة " + e); b.onclick = function () { $("cimg").textContent = e; pics.hidden = true; mark("t1"); }; pics.appendChild(b); });
  }
  $("addimg").onclick = function () { $("pics").hidden = !$("pics").hidden; };
  $("title").oninput = function () { var v = this.value.trim(); $("ctitle").textContent = v || "عنوان البطاقة"; if (v.length >= 3) mark("t2"); };
  $("fplus").onclick = function () { fs = Math.min(2.6, fs + .3); $("ctitle").style.fontSize = fs + "rem"; if (fs >= 1.5 && done.t2) mark("t3"); else if (!done.t2) toast("اكتب العنوان أولًا ثم كبّره", false); };
  $("fminus").onclick = function () { fs = Math.max(.9, fs - .3); $("ctitle").style.fontSize = fs + "rem"; };
  function fin() {
    var stars = pts >= 210 ? 3 : (pts >= 170 ? 2 : 1);
    $("fsum").textContent = "جمعت " + pts + " نقطة، وحصلت على " + "★".repeat(stars) + "☆".repeat(3 - stars) + ". تعلّمت حالات المادة وخواصها، وأن التغيّر الفيزيائي يغيّر الشكل أو الحالة وتبقى المادة نفسها.";
    tone([523, 659, 784, 1047, 1319], .12);
  }

  // ---------- start ----------
  function reset() {
    pts = 0; $("pts").textContent = 0; stage = 0; sel = null; left = ITEMS.length; $("hand").hidden = true;
    build3D(); updMap(); nextTarget(); save();
  }
  $("replay").onclick = function () { $("panel").hidden = true; reset(); };
  $("start").onclick = function () {
    tone([392, 523, 659], .12);
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") { DeviceOrientationEvent.requestPermission().catch(function () {}); }
    $("intro").hidden = true;
  };
  function boot() {
    if (!window.AFRAME) { $("say").textContent = "تعذّر تحميل الجولة (تحتاج اتصالًا بالإنترنت). أعد تحميل الصفحة."; return; }
    var go = function () { reset(); requestAnimationFrame(loop); };
    var sc = $("scene");
    var ready = function () { (document.fonts && document.fonts.load ? Promise.all([document.fonts.load("800 40px Tajawal"), document.fonts.load("700 40px Tajawal")]) : Promise.resolve()).then(go, go); };
    if (sc.hasLoaded) ready(); else sc.addEventListener("loaded", ready);
  }
  boot();
})();
