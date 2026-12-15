(function () {
  var D = window.QUIZ, Q = D.questions, N = Q.length;
  var KEYS = ["أ", "ب", "ج", "د"], LV = { easy: "سهل", medium: "متوسط", hard: "صعب" };
  var ans = new Array(N).fill(null), i = 0;
  var $ = function (id) { return document.getElementById(id); };

  function show(id) { ["intro", "qbox", "result"].forEach(function (s) { $(s).hidden = s !== id; }); window.scrollTo(0, 0); }

  function render() {
    var q = Q[i];
    $("qcount").textContent = "السؤال " + (i + 1) + " من " + N;
    $("qlevel").textContent = LV[q.level]; $("qlevel").className = "tag " + q.level;
    $("bar").style.width = (i / N * 100) + "%";
    $("qstem").textContent = q.stem;
    var box = $("opts"); box.innerHTML = "";
    q.options.forEach(function (o, k) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "opt"; b.setAttribute("aria-pressed", ans[i] === k ? "true" : "false");
      b.innerHTML = '<span class="k">' + KEYS[k] + "</span><span></span>";
      b.lastChild.textContent = o;
      b.onclick = function () { ans[i] = k; render(); };
      box.appendChild(b);
    });
    $("prev").disabled = i === 0;
    $("next").disabled = ans[i] === null;
    $("next").textContent = i === N - 1 ? "أظهر نتيجتي ✔" : "التالي ◀";
  }

  function finish() {
    var score = 0, wrong = [];
    Q.forEach(function (q, k) { if (ans[k] === q.answer) score += q.points; else wrong.push(q.n); });
    var path = score < 25 ? "low" : (score <= 75 ? "mid" : "high");
    var P = D.paths[path];
    $("rscore").textContent = score;
    $("rright").textContent = "أجبت إجابة صحيحة عن " + (N - wrong.length) + " من " + N + " سؤالًا";
    $("rsay").textContent = P.say;
    $("rpname").textContent = P.name; $("rpdesc").textContent = P.desc;
    $("rpath").className = "card path " + path; $("rpgo").href = P.link;
    var bySkill = {};
    wrong.forEach(function (n) { var s = Q[n - 1].skill; (bySkill[s] = bySkill[s] || []).push(n); });
    var tb = $("rtable").querySelector("tbody"); tb.innerHTML = "";
    D.skills.forEach(function (s) {
      if (!bySkill[s.id]) return;
      var tr = document.createElement("tr");
      var a = document.createElement("td"); a.textContent = "المهارة " + s.n + ": " + s.text;
      var b = document.createElement("td"); b.textContent = bySkill[s.id].join("، ");
      tr.appendChild(a); tr.appendChild(b); tb.appendChild(tr);
    });
    $("rtable").hidden = wrong.length === 0; $("rnone").hidden = wrong.length !== 0;
    try {
      localStorage.setItem("kitchen_diag", JSON.stringify({ score: score, path: path, wrong: wrong, date: new Date().toISOString() }));
    } catch (e) {}
    show("result");
  }

  $("start").onclick = function () { show("qbox"); render(); };
  $("prev").onclick = function () { if (i > 0) { i--; render(); } };
  $("next").onclick = function () { if (ans[i] === null) return; if (i < N - 1) { i++; render(); } else finish(); };
  $("again").onclick = function () { ans = new Array(N).fill(null); i = 0; show("qbox"); render(); };
})();
