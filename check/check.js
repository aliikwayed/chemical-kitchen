(function () {
  var C = window.CHECK, key = (new URLSearchParams(location.search).get("p") || "low");
  if (!C.checks[key]) key = "low";
  var T = C.checks[key], Q = T.questions, N = Q.length, KEYS = ["أ", "ب", "ج", "د"];
  var $ = function (id) { return document.getElementById(id); };
  var i = 0, picks = [];
  var SAY = {
    low: "هيا يا طاهينا! لنرَ ماذا تعلّمت في مخزن الطاهي 360°.",
    mid: "رجعت من المطبخ الافتراضي؟ أرني كيف تفرّق بين تغيّر الشكل والمادة الجديدة.",
    high: "يا شيف الثلاجة! هل تعرف أيّ التغيّرات مفيد وأيّها ضار؟",
    goal: "قبل أن تصمّم بطاقتك، تأكّد أنك تختار التغيّرات والدلائل الصحيحة."
  };

  // tiny original sound effects (Web Audio, generated in code)
  var ac;
  function tone(freqs, dur) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      freqs.forEach(function (f, k) {
        var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + k * dur;
        o.frequency.value = f; o.type = "triangle"; g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur);
      });
    } catch (e) {}
  }

  document.title = T.title + " — مطبخ التغيّرات الكيميائية";
  $("ttl").textContent = T.title;
  $("isay").textContent = SAY[key];
  $("irule").textContent = "عدد الأسئلة " + N + ". تتقن هذا الجزء إذا أجبت عن " + T.mastery + " أسئلة أو أكثر إجابة صحيحة. بعد كل إجابة سأقول لك لماذا.";

  function show(id) { ["intro", "qbox", "result"].forEach(function (s) { $(s).hidden = s !== id; }); window.scrollTo(0, 0); }

  function render() {
    var q = Q[i];
    $("qcount").textContent = "السؤال " + (i + 1) + " من " + N;
    $("qpts").textContent = "إجاباتك الصحيحة: " + picks.filter(function (p, k) { return p === Q[k].answer; }).length;
    $("bar").style.width = (i / N * 100) + "%";
    $("qstem").textContent = q.stem;
    $("fb").hidden = true; $("next").hidden = true;
    var box = $("opts"); box.innerHTML = "";
    q.options.forEach(function (o, k) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "opt";
      b.innerHTML = '<span class="k">' + KEYS[k] + "</span><span></span>"; b.lastChild.textContent = o;
      b.onclick = function () { answer(k); };
      box.appendChild(b);
    });
  }

  function answer(k) {
    var q = Q[i], ok = k === q.answer; picks[i] = k;
    var bs = $("opts").querySelectorAll(".opt");
    bs.forEach(function (b, j) { b.disabled = true; if (j === q.answer) b.classList.add("right"); else if (j === k) b.classList.add("wrong"); });
    var fb = $("fb"); fb.hidden = false; fb.className = "fb " + (ok ? "ok" : "no");
    fb.textContent = (ok ? "✔ " : "✘ ") + q.feedback[k] + (ok ? "" : " الإجابة الصحيحة: " + q.options[q.answer] + ". " + q.feedback[q.answer].replace(/^(صحيح|أحسنت|ممتاز|رائع)!\s*/, ""));
    tone(ok ? [523, 659, 784] : [330, 247], ok ? 0.11 : 0.18);
    $("next").hidden = false; $("next").textContent = i === N - 1 ? "أظهر نتيجتي ✔" : "التالي ◀"; $("next").focus();
  }

  function finish() {
    var right = 0, wrongSkills = {}, rightSkills = {};
    Q.forEach(function (q, k) { if (picks[k] === q.answer) { right++; rightSkills[q.skill] = 1; } else { (wrongSkills[q.skill] = wrongSkills[q.skill] || []).push(q.redo); } });
    var pct = Math.round(right / N * 100), mastered = right >= T.mastery;
    $("rstars").textContent = "★".repeat(right) + "☆".repeat(N - right);
    $("rstars").setAttribute("aria-label", right + " من " + N);
    $("rhead").textContent = "أجبت عن " + right + " من " + N + " (" + pct + "%)";
    $("rrule").textContent = "شرط الإتقان: " + T.mastery + " من " + N + ".";
    $("rsay").textContent = mastered ? "رائع! أتقنت هذا الجزء، أنت طاهٍ ماهر." : "لا بأس، كل طاهٍ يجرّب أكثر من مرة. أعد الأجزاء في الجدول ثم جرّب التقييم من جديد.";
    $("redo").hidden = mastered; $("next2").hidden = !mastered;
    var tb = $("redobody"); tb.innerHTML = "";
    Object.keys(wrongSkills).forEach(function (s) {
      var tr = document.createElement("tr"), a = document.createElement("td"), b = document.createElement("td");
      a.textContent = C.names[s] || s; b.textContent = wrongSkills[s].filter(function (v, k, arr) { return arr.indexOf(v) === k; }).join("، ");
      tr.appendChild(a); tr.appendChild(b); tb.appendChild(tr);
    });
    $("goact").href = C.links[key];
    $("nexttxt").textContent = key === "goal" ? "أنت جاهز لتصميم بطاقة الوصفة على Canva، ثم قيّمها بسلّم التقدير." : "الآن انتقل إلى نشاط الهدف: رفّ الطاهي السحري بالواقع المعزز، وصمّم بطاقة الوصفة.";
    if (key === "goal") $("gonext").href = "../goal/#rubric";
    // before / after
    var d = null; try { d = JSON.parse(localStorage.getItem("kitchen_diag")); } catch (e) {}
    $("bafter").textContent = pct + "%";
    if (d) {
      $("bbefore").textContent = d.score + "%";
      var fixed = [];
      (d.wrong || []).forEach(function (n) { var s = C.diagSkills[n]; if (rightSkills[s] && fixed.indexOf(s) < 0) fixed.push(s); });
      $("fixed").textContent = fixed.length ? "صحّحت أخطاءك في: " + fixed.map(function (s) { return C.names[s]; }).join(" · ") : (key === "high" || key === "goal" ? "هذا التقييم يقيس مهارات جديدة بنيتها فوق ما تعرفه." : "واصل التدريب لتصحّح أخطاء الاختبار التشخيصي.");
    } else {
      $("bbefore").textContent = "؟"; $("fixed").textContent = "لم أجد نتيجة الاختبار التشخيصي على هذا الجهاز. أدِّ الاختبار أولًا لتظهر المقارنة.";
    }
    try { localStorage.setItem("kitchen_check_" + key, JSON.stringify({ right: right, of: N, pct: pct, mastered: mastered, date: new Date().toISOString() })); } catch (e) {}
    tone(mastered ? [523, 659, 784, 1047] : [392, 330], 0.14);
    show("result");
  }

  $("start").onclick = function () { i = 0; picks = []; show("qbox"); render(); };
  $("next").onclick = function () { if (i < N - 1) { i++; render(); } else finish(); };
  $("again").onclick = function () { i = 0; picks = []; show("qbox"); render(); };
})();
