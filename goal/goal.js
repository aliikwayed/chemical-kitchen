(function () {
  var $ = function (id) { return document.getElementById(id); };
  var CANVA_URL = "recipe_card_template.pptx"; // template file: download it, then upload it in Canva (Create > Upload) to get an editable design
  var C = [
    { t: "عنوان للوصفة واسم الطاهي الصغير (التلميذ)", h: "أضف عنوانًا واسمك في أعلى البطاقة." },
    { t: "ثلاثة تغيّرات كيميائية صحيحة من المطبخ", h: "ارجع إلى مشهد الرف السحري واختر تغيّرًا تكوّنت فيه مادة جديدة." },
    { t: "دليل صحيح لكل تغيّر (ضوء وحرارة، أو غاز، أو تغيّر لون، أو رائحة جديدة)", h: "اكتب بجانب كل تغيّر دليله: ضوء وحرارة، أو غاز، أو تغيّر لون، أو رائحة جديدة." },
    { t: "صورة أو رسمة توضّح كل تغيّر", h: "ابحث في Canva عن صورة لكل تغيّر وأضفها." },
    { t: "لا تتضمن البطاقة تغيّرًا فيزيائيًا على أنه كيميائي", h: "احذف أي تقطيع أو ذوبان أو تجمّد من بطاقتك، فهذه تغيّرات فيزيائية." },
    { t: "تصميم مرتّب وواضح: خط مقروء وألوان متناسقة، وأُنجز خلال 15 دقيقة", h: "كبّر الخط واختر لونين أو ثلاثة متناسقة." }
  ];
  var MASTERY = 5, on = [];
  try { on = JSON.parse(localStorage.getItem("kitchen_goal") || "{}").on || []; } catch (e) {}

  if (CANVA_URL) { $("canva").href = CANVA_URL; $("canva").setAttribute("download", "قالب بطاقة وصفة.pptx"); $("canva").removeAttribute("target");
    $("canvanote").textContent = "١) افتح القالب في Canva لتراه. ٢) لتعدّل عليه: حمّل ملف القالب، ثم في Canva اضغط «إنشاء» ← «تحميل» واختر الملف؛ يفتح لك نسخة جاهزة خاصة بك تعدّل عليها."; }
  else { $("canva").removeAttribute("href"); $("canva").setAttribute("aria-disabled", "true"); $("canvanote").textContent = "سيرسل لك معلمك رابط قالب Canva في الصف."; }

  var box = $("crits");
  C.forEach(function (c, k) {
    var l = document.createElement("label"); l.className = "crit";
    var i = document.createElement("input"); i.type = "checkbox"; i.checked = on.indexOf(k) >= 0;
    var s = document.createElement("span"); s.textContent = (k + 1) + ". " + c.t;
    i.onchange = update; l.appendChild(i); l.appendChild(s); box.appendChild(l);
  });
  function update() {
    var ins = box.querySelectorAll("input"), n = 0, miss = []; on = [];
    ins.forEach(function (i, k) { i.parentNode.classList.toggle("on", i.checked); if (i.checked) { n++; on.push(k); } else miss.push(C[k].h); });
    $("bar").style.width = (n / C.length * 100) + "%";
    $("res").textContent = "حقّقت " + n + " من " + C.length + " معايير";
    var m = $("msg"); m.hidden = n === 0;
    if (n >= MASTERY) { m.className = "msg ok"; m.textContent = "🏅 أحسنت يا طاهي! أتقنت الهدف: بطاقتك جاهزة لتُرسلها إلى معلمك." + (miss.length ? " ولتكون كاملة: " + miss[0] : ""); }
    else { m.className = "msg no"; m.textContent = "ينقصك " + ({1: "معيار واحد", 2: "معياران"}[MASTERY - n] || (MASTERY - n) + " معايير") + " لتتقن الهدف. جرّب: " + miss.slice(0, 2).join(" · "); }
    try { localStorage.setItem("kitchen_goal", JSON.stringify({ on: on, score: n, mastered: n >= MASTERY, date: new Date().toISOString() })); } catch (e) {}
  }
  $("clear").onclick = function () { box.querySelectorAll("input").forEach(function (i) { i.checked = false; }); update(); };
  update();
})();
