(function () {
  var $ = function (id) { return document.getElementById(id); };
  var flat = new URLSearchParams(location.search).get("mode") === "2d";

  // sprite placement: pixel centre on the 900x1200 target image
  var POS = { milk: [560, 560], iron: [250, 850], banana: [280, 580], cake: [560, 860] };
  var SIZE = 0.3;

  var M = [
    { id: "milk", name: "🥛 لغز الحليب", ask: "أين نترك علبة الحليب المفتوحة؟ جرّب المكانين، ثم قارن.",
      choices: ["🧊 في الثلاجة", "☀️ على الطاولة في الصيف"], time: "⏩ مرّ يومان",
      result: function (c) { return c === 0 ? ["milk_fresh", "بقي الحليب طازجًا تقريبًا: البرودة أبطأت التغيّر."] : ["milk_spoiled", "تغيّر لون الحليب وانبعثت منه رائحة كريهة! تكوّنت مواد جديدة."]; },
      need: 2,
      qs: [
        { q: "ما الدليل على أن حليب الطاولة تغيّر تغيّرًا كيميائيًا؟", o: ["رائحة كريهة وتغيّر في اللون", "صار باردًا", "بقيت العلبة كما هي"], a: 0,
          f: ["صحيح! الرائحة الجديدة وتغيّر اللون دليلان على مادة جديدة.", "البرودة لا تدل على مادة جديدة، وحليب الطاولة لم يبرد.", "العلبة لا تهمّنا، انظر إلى الحليب نفسه."] },
        { q: "فساد الحليب تغيّر كيميائي…", o: ["مفيد", "ضار"], a: 1,
          f: ["هل تشرب حليبًا فاسدًا؟ فكّر مرة أخرى.", "صحيح! ضار، ونُبطئه بحفظ الحليب في الثلاجة."] }
      ] },
    { id: "iron", name: "🚲 لغز العجلة", ask: "عجلتان من الحديد تُركتا في الخارج شهرًا. جرّب الاثنتين، ثم قارن.",
      choices: ["🎨 عجلة مطليّة", "🌧️ عجلة غير مطليّة تحت المطر"], time: "⏩ مرّ شهر",
      result: function (c) { return c === 0 ? ["iron_new", "الدهان منع الهواء والماء من الوصول إلى الحديد، فلم تصدأ."] : ["iron_rust", "ظهرت طبقة بنية حمراء هشّة: إنه الصدأ، مادة جديدة!"]; },
      need: 2,
      qs: [
        { q: "ما الدليل على تكوّن مادة جديدة على العجلة غير المطليّة؟", o: ["العجلة ما زالت مستديرة", "طبقة بنية حمراء هشّة بدل الحديد اللامع", "العجلة صارت مبلّلة"], a: 1,
          f: ["الشكل لم يتغيّر، والمهم هو المادة.", "ممتاز! الصدأ مادة جديدة لها لون وخواص مختلفة.", "البلل ماء فقط، والماء يجفّ."] },
        { q: "صدأ الحديد تغيّر كيميائي…", o: ["مفيد", "ضار"], a: 1,
          f: ["الصدأ يُتلف الحديد ويُضعفه.", "صحيح! ضار، ونُبطئه بالطلاء ومنع الماء والهواء."] }
      ] },
    { id: "banana", name: "🍌 لغز الموزة", ask: "موزة خضراء على الرف. قدّم الوقت مرتين، وراقب ماذا يحدث.",
      choices: null, time: "⏩ مرّ يومان", need: 2,
      qs: [
        { q: "ما الدليل على أن نضج الموز تغيّر كيميائي؟", o: ["تغيّر مكانها", "صار شكلها أطول", "تغيّر لونها وصار طعمها أحلى"], a: 2,
          f: ["الموزة بقيت على الرف نفسه.", "شكلها لم يتغيّر.", "أحسنت! تغيّر اللون والطعم دليل على مواد جديدة."] },
        { q: "نضج الموز تغيّر كيميائي…", o: ["مفيد", "ضار"], a: 0,
          f: ["صحيح! مفيد: يجعل الموز حلوًا طريًا نأكله. وإذا زاد كثيرًا يفسد.", "الموزة الناضجة لذيذة ومفيدة لنا."] }
      ] },
    { id: "cake", name: "🎂 لغز الكعكة", ask: "خلطنا البيض والطحين والسكّر. شغّل الفرن، ثم حاول أن تُرجع المكوّنات!",
      choices: null, time: "🔥 شغّل الفرن", need: 1,
      qs: [
        { q: "هل نستطيع أن نُرجع الكعكة إلى بيض وطحين؟", o: ["نعم، بالتبريد", "لا، لأنها صارت مادة جديدة", "نعم، بالتقطيع"], a: 1,
          f: ["التبريد لا يُرجع المكوّنات.", "صحيح! التغيّر الكيميائي يصنع مادة جديدة لا ترجع بسهولة.", "التقطيع يغيّر الشكل فقط."] },
        { q: "خَبز الكعكة تغيّر كيميائي…", o: ["مفيد", "ضار"], a: 0,
          f: ["صحيح! مفيد: صنع لنا طعامًا جديدًا لذيذًا.", "الكعكة طعام لذيذ، فكيف يكون خَبزها ضارًا؟"] }
      ] }
  ];
  var BANANA = [["banana_0", "موزة خضراء قاسية."], ["banana_1", "صارت صفراء طريّة وحلوة: نضجت!"], ["banana_2", "زاد نضجها: بقع بنية وطعم أحلى. لو تركناها أكثر لفسدت."]];

  var S = {}; M.forEach(function (m) { S[m.id] = { pick: null, tried: {}, steps: 0, ok: {}, won: false }; });
  var cur = 0;
  var START = { milk: "milk_fresh", iron: "iron_new", banana: "banana_0", cake: "cake_raw" };

  // --- sound
  var ac;
  function tone(fs, d) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    fs.forEach(function (f, k) { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + k * d; o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d); }); } catch (e) {} }

  // --- sprites (2D + AR)
  function setSprite(id, name) {
    var f = $("f-" + id); if (f) { f.src = "img/" + name + ".png"; f.classList.remove("pop"); void f.offsetWidth; f.classList.add("pop"); }
    var a = document.getElementById("ar-" + id);
    if (a) { a.setAttribute("src", "#a-" + name); a.removeAttribute("animation__pop");
      a.setAttribute("animation__pop", { property: "scale", from: "0.3 0.3 0.3", to: "1 1 1", dur: 500, easing: "easeOutBack" }); }
  }
  function focusSprite(id) { M.forEach(function (m) { var f = $("f-" + m.id); if (f) f.classList.toggle("focus", m.id === id); }); }

  // --- panel
  function stars() { var n = M.filter(function (m) { return S[m.id].won; }).length; $("stars").textContent = "★".repeat(n) + "☆".repeat(4 - n); return n; }
  function tabs() {
    var t = $("tabs"); t.innerHTML = "";
    M.forEach(function (m, k) { var b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.textContent = m.name;
      b.setAttribute("aria-selected", k === cur ? "true" : "false"); if (S[m.id].won) b.className = "won"; b.onclick = function () { cur = k; render(); }; t.appendChild(b); });
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function render() {
    tabs(); var m = M[cur], s = S[m.id], box = $("mission"); box.innerHTML = ""; focusSprite(m.id);
    box.appendChild(el("div", "mtitle", m.name));
    box.appendChild(el("p", null, m.ask));
    var ctl = el("div", "ctl"), obs = el("div", "obs");
    if (m.choices) {
      m.choices.forEach(function (c, k) { var b = el("button", null, c); b.type = "button"; b.setAttribute("aria-pressed", s.pick === k ? "true" : "false");
        b.onclick = function () { s.pick = k; setSprite(m.id, START[m.id]); render(); }; ctl.appendChild(b); });
    }
    var tb = el("button", "time", m.time); tb.type = "button";
    tb.disabled = (m.choices && s.pick === null) || (!m.choices && s.steps >= m.need);
    tb.onclick = function () {
      var r;
      if (m.choices) { r = m.result(s.pick); s.tried[s.pick] = r[1]; s.steps = Object.keys(s.tried).length; }
      else if (m.id === "banana") { s.steps++; r = BANANA[s.steps]; }
      else { s.steps = 1; r = ["cake_baked", "صار الخليط كعكة إسفنجية بنية، لها رائحة جديدة شهيّة."]; }
      setSprite(m.id, r[0]); s.last = r[1]; tone([440, 554, 659], .1); render();
    };
    ctl.appendChild(tb);
    if (m.id === "cake" && s.steps >= 1) { var ub = el("button", null, "↩ أرجعها بيضًا وطحينًا"); ub.type = "button";
      ub.onclick = function () { s.last = "حاولت… ولم تنجح! الكعكة مادة جديدة، لا ترجع إلى مكوّناتها."; tone([330, 247], .18); render(); }; ctl.appendChild(ub); }
    if (m.id === "banana" && s.steps > 0) { var rb = el("button", null, "↺ من البداية"); rb.type = "button"; rb.onclick = function () { s.steps = 0; s.last = null; setSprite("banana", "banana_0"); render(); }; ctl.appendChild(rb); }
    box.appendChild(ctl);
    if (m.choices) {
      var lines = Object.keys(s.tried).map(function (k) { return m.choices[k] + ": " + s.tried[k]; });
      obs.textContent = lines.length ? "ملاحظاتي — " + lines.join("  |  ") : "اختر الظرف، ثم اضغط زر الوقت.";
    } else obs.textContent = s.last || (m.id === "banana" ? BANANA[0][1] : "الخليط ما زال بيضًا وطحينًا وسكّرًا.");
    box.appendChild(obs);
    if (m.choices && s.steps === 1) box.appendChild(el("p", "note", "جرّب الظرف الآخر لتقارن بينهما."));
    if (s.steps >= m.need) m.qs.forEach(function (q, qi) {
      box.appendChild(el("p", "q", q.q)); var c2 = el("div", "ctl"), fb = el("div");
      q.o.forEach(function (o, k) { var b = el("button", null, o); b.type = "button";
        if (s.ok[qi] && k === q.a) b.className = "right";
        b.onclick = function () { var good = k === q.a; b.className = good ? "right" : "wrong"; fb.className = "fbk " + (good ? "ok" : "no"); fb.textContent = q.f[k];
          tone(good ? [523, 659, 784] : [311, 233], good ? .1 : .18);
          if (good) { s.ok[qi] = 1; if (Object.keys(s.ok).length === m.qs.length && !s.won) { s.won = true; tone([523, 659, 784, 1047], .12); setTimeout(function () { next(); }, 1400); } } };
        c2.appendChild(b); });
      box.appendChild(c2); box.appendChild(fb);
    });
    save();
  }
  function next() {
    if (stars() === 4) return win();
    for (var k = 1; k <= 4; k++) { var j = (cur + k) % 4; if (!S[M[j].id].won) { cur = j; break; } }
    render();
  }
  function win() {
    tabs(); var box = $("mission"); box.innerHTML = "";
    box.innerHTML = '<div class="win"><div class="medal" aria-hidden="true">🏅</div><h2>وسام شيف الثلاجة الذكي!</h2></div>' +
      "<table><thead><tr><th>التغيّر الكيميائي</th><th>مفيد أم ضار؟</th><th>كيف نتحكّم فيه؟</th></tr></thead><tbody>" +
      "<tr><td>فساد الحليب</td><td>ضار</td><td>الحفظ في الثلاجة يبطئه</td></tr>" +
      "<tr><td>صدأ الحديد</td><td>ضار</td><td>الطلاء يمنع الهواء والماء</td></tr>" +
      "<tr><td>نضج الموز</td><td>مفيد</td><td>نأكله قبل أن يزيد نضجه</td></tr>" +
      "<tr><td>خَبز الكعكة</td><td>مفيد</td><td>لا يمكن إرجاعه، فهو مادة جديدة</td></tr></tbody></table>" +
      '<p>اكتشفت أن الحرارة تسرّع التغيّر الكيميائي، وأن البرودة والطلاء يُبطئانه.</p><div class="row"><a class="btn" href="../check/?p=high">انتقل إلى تقييم المسار ◀</a><a class="btn ghost" href="../goal/">نشاط الهدف</a></div>';
    try { localStorage.setItem("kitchen_fridge", JSON.stringify({ done: true, date: new Date().toISOString() })); } catch (e) {}
  }
  function save() { try { localStorage.setItem("kitchen_fridge", JSON.stringify({ stars: stars(), date: new Date().toISOString() })); } catch (e) {} }

  // --- modes
  function startFlat(msg) {
    document.body.classList.add("flatmode"); $("flat").hidden = false; $("hint").hidden = true; $("arwrap").innerHTML = ""; document.querySelectorAll(".mindar-ui-overlay").forEach(function (o) { o.remove(); });
    Object.keys(POS).forEach(function (id) { var f = $("f-" + id); f.style.left = (POS[id][0] / 9) + "%"; f.style.top = (POS[id][1] / 12) + "%"; f.src = "img/" + START[id] + ".png"; f.alt = id; });
    if (msg) { var p = el("p", "note", msg); $("flat").insertBefore(p, $("flat").firstChild); }
    render();
  }
  function load(src) { return new Promise(function (ok, bad) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); }); }
  function startAR() {
    $("hint").hidden = false;
    load("https://aframe.io/releases/1.5.0/aframe.min.js")
      .then(function () { return load("https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-aframe.prod.js"); })
      .then(function () {
        var names = ["milk_fresh", "milk_spoiled", "iron_new", "iron_rust", "banana_0", "banana_1", "banana_2", "cake_raw", "cake_baked"];
        var assets = names.map(function (n) { return '<img id="a-' + n + '" src="img/' + n + '.png" crossorigin="anonymous">'; }).join("");
        var items = Object.keys(POS).map(function (id) { var x = ((POS[id][0] - 450) / 900).toFixed(3), y = ((600 - POS[id][1]) / 900).toFixed(3);
          return '<a-circle position="' + x + " " + y + ' 0.05" radius="' + (SIZE / 2) + '" color="#FFF8EC" opacity="0.95"></a-circle><a-ring position="' + x + " " + y + ' 0.051" radius-inner="' + (SIZE / 2 - 0.012) + '" radius-outer="' + (SIZE / 2) + '" color="#F2A541"></a-ring><a-image id="ar-' + id + '" src="#a-' + START[id] + '" position="' + x + " " + y + ' 0.06" width="' + (SIZE * 0.85) + '" height="' + (SIZE * 0.85) + '" transparent="true"></a-image>'; }).join("");
        $("arwrap").innerHTML = '<a-scene mindar-image="imageTargetSrc: targets.mind; uiScanning: no; filterMinCF: 0.0001; filterBeta: 0.001" color-space="sRGB" renderer="colorManagement: true" vr-mode-ui="enabled: false" device-orientation-permission-ui="enabled: false">' +
          "<a-assets>" + assets + '</a-assets><a-camera position="0 0 0" look-controls="enabled: false"></a-camera><a-entity id="tgt" mindar-image-target="targetIndex: 0">' + items + "</a-entity></a-scene>";
        var sc = document.querySelector("a-scene"), tg = $("tgt");
        tg.addEventListener("targetFound", function () { $("hint").hidden = true; tone([660, 880], .08); });
        tg.addEventListener("targetLost", function () { $("hint").hidden = false; });
        sc.addEventListener("arError", function () { startFlat("لم تعمل الكاميرا على هذا الجهاز، فانتقلنا إلى وضع «بدون كاميرا»."); });
        render();
      })
      .catch(function () { startFlat("تعذّر تحميل مكتبة الواقع المعزز (تحتاج اتصالًا بالإنترنت)، فانتقلنا إلى وضع «بدون كاميرا»."); });
  }
  if (flat || !(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) startFlat(flat ? null : "هذا المتصفح لا يدعم الكاميرا، فانتقلنا إلى وضع «بدون كاميرا»."); else startAR();
})();
