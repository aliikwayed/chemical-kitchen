(function () {
  var $ = function (id) { return document.getElementById(id); };
  var pts = 0, stage = 0;

  var SAY = [
    "أهلًا بك في ركن المبتدئين! كل مكوّن في مطبخي له حالة: صلب أو سائل أو غاز. ساعدني أرتّبها على الرف.",
    "رائع! الآن نصف المكوّنات بخواصها: لونها وطعمها وملمسها ورائحتها.",
    "انتبه يا طاهي! سأغيّر المكوّنات. أخبرني: ماذا تغيّر؟ وهل بقيت المادة نفسها؟",
    "آخر مرحلة: تدرّب على أدوات التصميم، لأنك ستصمّم بطاقة وصفة على Canva.",
    "مبروك! أنهيت الرفّ كله. أنت الآن جاهز للتقييم."
  ];

  // Stage 1 data
  var ITEMS = [
    { e: "🧊", n: "مكعّب ثلج", k: "solid" }, { e: "🧃", n: "عصير", k: "liquid" }, { e: "♨️", n: "بخار القِدر", k: "gas" },
    { e: "🥛", n: "حليب", k: "liquid" }, { e: "🧀", n: "جبن", k: "solid" }, { e: "🎈", n: "هواء البالون", k: "gas" },
    { e: "🫒", n: "زيت زيتون", k: "liquid" }, { e: "🥄", n: "ملعقة", k: "solid" }, { e: "🧂", n: "ملح", k: "solid" }
  ];
  var WHY = { solid: "الصلب له شكل ثابت.", liquid: "السائل يأخذ شكل الإناء.", gas: "الغاز ينتشر ويملأ المكان." };
  // Stage 2 data
  var PROPS = [
    { e: "🍋", n: "ليمونة", q: "ما طعم الليمون؟", c: ["حامض", "حلو", "مالح"], a: 0 },
    { e: "🍯", n: "عسل", q: "كيف ملمس العسل؟", c: ["لزج", "خشن", "صلب"], a: 0 },
    { e: "🍞", n: "خبز طازج", q: "كيف ملمس الخبز الطازج؟", c: ["قاسٍ", "طريّ", "سائل"], a: 1 },
    { e: "🍅", n: "طماطم", q: "ما لون الطماطم الناضجة؟", c: ["أزرق", "أخضر", "أحمر"], a: 2 },
    { e: "🌿", n: "هيل", q: "ماذا نلاحظ عندما نشمّ الهيل؟", c: ["رائحة زكيّة", "لا رائحة له", "رائحة كريهة"], a: 0 }
  ];
  // Stage 3 data (all physical changes)
  var CHG = [
    { b: "🥒", bn: "خيارة", a: "🥗", an: "شرائح خيار", q: "قطّعنا الخيارة. ماذا تغيّر؟", c: ["الشكل والحجم فقط", "صارت مادة جديدة"], k: 0, w: "صحيح: ما زالت خيارًا، تغيّر شكلها فقط." },
    { b: "🧻", bn: "منديل", a: "📐", an: "منديل مطويّ", q: "طوينا المنديل. هل بقي منديلًا؟", c: ["نعم، تغيّر شكله فقط", "لا، صار مادة أخرى"], k: 0, w: "الطيّ تغيّر فيزيائي." },
    { b: "🧃", bn: "عصير", a: "🍧", an: "عصير مجمّد", q: "جمّدنا العصير. ماذا تغيّر؟", c: ["صار مادة جديدة", "حالته من سائلة إلى صلبة"], k: 1, w: "التجمّد يغيّر الحالة فقط." },
    { b: "🧈", bn: "زبدة", a: "🫕", an: "زبدة ذائبة", q: "سخّنا الزبدة فذابت. ماذا تغيّر؟", c: ["حالتها من صلبة إلى سائلة", "صارت ماءً"], k: 0, w: "الانصهار تغيّر فيزيائي، وبقيت زبدة." },
    { b: "🧂", bn: "ملح وماء", a: "🥤", an: "ماء مالح", q: "ذاب الملح في الماء. أين الملح؟", c: ["اختفى إلى الأبد", "موجود، ونستعيده بالتبخير"], k: 1, w: "الذوبان تغيّر فيزيائي، والماء صار مالحًا." },
    { b: "🍅🥬", bn: "طماطم وخسّ", a: "🥗", an: "سلطة", q: "خلطنا الخضار في سلطة. ما هي؟", c: ["مخلوط، كل خضار بقي كما هو", "مادة واحدة جديدة"], k: 0, w: "في المخلوط تحتفظ كل مادة بخواصها." }
  ];

  // --- sound (generated in code)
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
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2200); tone(ok ? [523, 659, 784] : [311, 233], ok ? .1 : .18); }
  function add(n) { pts += n; $("pts").textContent = pts; }

  function go(s) {
    stage = s;
    for (var k = 0; k <= 4; k++) $("st" + k).hidden = k !== s;
    document.querySelectorAll("#map li").forEach(function (li, k) { li.className = k < s ? "done" : (k === s ? "on" : ""); });
    $("stagechip").textContent = s < 4 ? "المرحلة " + (s + 1) + " من 4" : "أنهيت المراحل";
    $("say").textContent = SAY[s];
    try { localStorage.setItem("kitchen_game", JSON.stringify({ stage: s, pts: pts })); } catch (e) {}
    if (s === 0) s1(); if (s === 1) s2(0); if (s === 2) s3(0); if (s === 3) s4(); if (s === 4) fin();
    window.scrollTo(0, 0);
  }

  // Stage 1
  var sel = null, left = 0;
  function s1() {
    var tray = $("tray0"); tray.innerHTML = ""; sel = null; left = ITEMS.length;
    document.querySelectorAll(".jar .in").forEach(function (x) { x.innerHTML = ""; });
    ITEMS.slice().sort(function () { return Math.random() - .5; }).forEach(function (it) {
      var b = document.createElement("button"); b.className = "item"; b.type = "button";
      b.innerHTML = '<span class="e" aria-hidden="true">' + it.e + "</span><span></span>"; b.lastChild.textContent = it.n;
      b.onclick = function () { document.querySelectorAll(".item.sel").forEach(function (x) { x.classList.remove("sel"); }); b.classList.add("sel"); sel = { b: b, it: it }; };
      tray.appendChild(b);
    });
  }
  document.querySelectorAll(".jar").forEach(function (j) {
    j.onclick = function () {
      if (!sel) { toast("اختر مكوّنًا أولًا", false); return; }
      if (sel.it.k === j.dataset.k) {
        var s = document.createElement("span"); s.textContent = sel.it.e; s.title = sel.it.n; j.querySelector(".in").appendChild(s);
        sel.b.remove(); add(10); toast("صحيح! " + WHY[sel.it.k], true); j.classList.add("glow"); setTimeout(function () { j.classList.remove("glow"); }, 400);
        sel = null; if (--left === 0) setTimeout(function () { go(1); }, 900);
      } else { sel.b.classList.add("shake"); var b = sel.b; setTimeout(function () { b.classList.remove("shake"); }, 400); toast("فكّر مرة أخرى: " + WHY[j.dataset.k], false); }
    };
  });

  // Stage 2 & 3 generic chips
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
    chips($("pch"), p.c, p.a, function () { toast("أحسنت! هذه من خواص " + p.n + ".", true); setTimeout(function () { k + 1 < PROPS.length ? s2(k + 1) : go(2); }, 1100); }, "جرّب كلمة أخرى، تخيّل أنك تتذوّق أو تلمس أو تشمّ.");
  }
  function s3(k) {
    var c = CHG[k];
    $("cbefore").innerHTML = '<span aria-hidden="true">' + c.b + "</span><small></small>"; $("cbefore").lastChild.textContent = c.bn;
    $("cafter").innerHTML = '<span aria-hidden="true">' + c.a + "</span><small></small>"; $("cafter").lastChild.textContent = c.an;
    $("cq").textContent = c.q;
    chips($("cch"), c.c, c.k, function () { toast(c.w, true); setTimeout(function () { k + 1 < CHG.length ? s3(k + 1) : go(3); }, 1500); }, "انظر جيدًا: هل تغيّر نوع المادة، أم شكلها أو حالتها فقط؟");
  }

  // Stage 4 — design trainer
  var fs = 1.2, done = { t1: 0, t2: 0, t3: 0 };
  function mark(id) { if (done[id]) return; done[id] = 1; $(id).className = "ok"; $(id).textContent = "✅" + $(id).textContent.slice(1); add(10); toast("أنجزت مهمة!", true);
    if (done.t1 && done.t2 && done.t3) setTimeout(function () { go(4); }, 1300); }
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
    try { localStorage.setItem("kitchen_game", JSON.stringify({ stage: 4, pts: pts, done: true })); } catch (e) {}
  }
  $("replay").onclick = function () { pts = 0; $("pts").textContent = 0; go(0); };
  go(0);
})();
