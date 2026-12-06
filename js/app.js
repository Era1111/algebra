/* ТЖБ Алгебра — негізгі қосымша */
(function () {
  const KATEX_MACROS = {
    '\\hb': '\\textcolor{royalblue}{#1}',
    '\\hr': '\\textcolor{crimson}{#1}',
    '\\hg': '\\textcolor{mediumseagreen}{#1}',
    '\\ho': '\\textcolor{darkorange}{#1}',
    '\\hp': '\\textcolor{mediumpurple}{#1}'
  };
  const $ = (s, el = document) => el.querySelector(s);
  const nav = $('#nav'), main = $('#main');
  const store = {
    get(k, d) { try { const v = localStorage.getItem('tjb-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('tjb-' + k, JSON.stringify(v)); } catch (e) { /* бос */ } }
  };
  let visited = store.get('visited', {});
  let playTimer = null;

  const BL = window.BLOCKS.sort((a, b) => a.num - b.num);

  function math(el) {
    if (window.renderMathInElement) {
      renderMathInElement(el, {
        delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }],
        macros: KATEX_MACROS, throwOnError: false, trust: true, strict: false
      });
    }
  }

  /* ---------------- Сол жақ мәзір ---------------- */
  function buildNav() {
    const open = store.get('open', { b1: true });
    nav.innerHTML = BL.map(b => `
      <div class="nav-block ${open[b.id] ? 'open' : ''}" data-block="${b.id}">
        <button class="nav-block-head" data-toggle="${b.id}">
          <span class="nb-num">${b.num}</span>
          <span class="nb-text"><b>${b.short}</b><small>${b.level} · ${b.problems.length} есеп</small></span>
          <span class="nb-caret">▾</span>
        </button>
        <div class="nav-items">
          <a class="nav-item theory" href="#${b.id}-0" data-key="${b.id}-0" data-search="${b.num}-блок теория ${b.short}">
            <span class="ni-n">📘</span><span class="ni-t">Тақырып теориясы</span></a>
          ${b.problems.map(p => `
          <a class="nav-item" href="#${b.id}-${p.n}" data-key="${b.id}-${p.n}" data-search="${b.num}-блок ${p.n} ${b.short} ${p.label}">
            <span class="ni-n">${String(p.n).padStart(2, '0')}</span><span class="ni-t">${p.label}</span>
            <span class="ni-ok" title="Өтілді">✓</span></a>`).join('')}
        </div>
      </div>`).join('');
    nav.addEventListener('click', e => {
      const t = e.target.closest('[data-toggle]');
      if (t) {
        const box = t.parentElement; box.classList.toggle('open');
        const o = store.get('open', {}); o[t.dataset.toggle] = box.classList.contains('open'); store.set('open', o);
      }
      if (e.target.closest('.nav-item')) closeDrawer();
    });
    markVisited();
  }
  function markVisited() {
    nav.querySelectorAll('.nav-item').forEach(a => a.classList.toggle('done', !!visited[a.dataset.key]));
  }
  $('#search').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    nav.querySelectorAll('.nav-block').forEach(bl => {
      let any = false;
      bl.querySelectorAll('.nav-item').forEach(a => {
        const words = q.split(/\s+/).filter(Boolean);
        const hay = a.dataset.search.toLowerCase();
        const hit = !q || words.every(w => hay.includes(w));
        a.style.display = hit ? '' : 'none'; if (hit) any = true;
      });
      bl.style.display = any ? '' : 'none';
      if (q) bl.classList.add('open');
    });
  });

  /* мобильді құрылғыда мәзір */
  const sidebar = $('#sidebar'), scrim = $('#scrim');
  function closeDrawer() { sidebar.classList.remove('show'); scrim.classList.remove('show'); }
  $('#menuBtn').onclick = () => { sidebar.classList.toggle('show'); scrim.classList.toggle('show'); };
  scrim.onclick = closeDrawer;

  /* мәтін өлшемі */
  let big = store.get('big', 0);
  const applyBig = () => document.documentElement.dataset.size = ['', 'l', 'xl'][big];
  applyBig();
  $('#fontBtn').onclick = () => { big = (big + 1) % 3; store.set('big', big); applyBig(); };

  /* ---------------- Беттер ---------------- */
  function home() {
    const wrong = BL.reduce((s, b) => s + b.problems.filter(p => p.key && p.key.ok === false).length, 0);
    main.innerHTML = `
      <section class="hero home-hero">
        <div class="chip">ТЖБ есептер базасы · Алгебра</div>
        <h1>100 есепті қадаммен түсіндіретін мұғалім құралы</h1>
        <p class="lead">Сол жақтан блок пен есепті таңдаңыз. Әр есепте: шарт, <b>негізгі ой</b>, визуализация,
        <b>қадаммен шешу</b> (бір-бірлеп ашылады), жауап және тексеру бар. Сабақты әр блоктың
        <b>«Тақырып теориясы»</b> бетінен бастаған ыңғайлы.</p>
        <div class="howto">
          <div><kbd>→</kbd> / <kbd>Space</kbd> келесі қадам</div>
          <div><kbd>←</kbd> алдыңғы қадам</div>
          <div><kbd>A±</kbd> проектор үшін ірі мәтін</div>
        </div>
      </section>
      <div class="block-grid">
        ${BL.map(b => `
          <a class="block-card" href="#${b.id}-0">
            <div class="bc-top"><span class="bc-num">${b.num}-блок</span><span class="bc-lvl">${b.level} · ${b.pts} балл</span></div>
            <h3>${b.title}</h3>
            <p>${b.ru}</p>
            <div class="bc-foot">${b.problems.length} есеп · теориясымен <span>→</span></div>
          </a>`).join('')}
      </div>
      <section class="card note-card">
        <h2>⚠️ Мұғалімге ескерту: базадағы кілт тексерілді</h2>
        <p>Барлық 100 есеп қайта шығарылып, компьютерлік алгебра жүйесімен (SymPy) тексерілді.
        Базаның соңындағы «Кілт» кестесінде <b>${wrong} жауап</b> шарттағы теңдеуге сәйкес келмейді
        (негізінен 3 және 4-блоктар). Сайтта әр есептің <b>шарттағы теңдеуге сай дұрыс шешімі</b> берілген, ал
        кілт қай жерде өзгеше екені әр есептің соңында «Базадағы кілтпен салыстыру» бөлімінде көрсетілген.</p>
      </section>`;
    math(main);
  }

  function theoryPage(b) {
    const idx = BL.indexOf(b);
    main.innerHTML = `
      <section class="hero">
        <div class="chip">${b.num}-блок · ${b.level} · ${b.pts} балл</div>
        <h1>${b.title}</h1>
        <p class="ru">${b.ru}</p>
        <p class="task"><b>Тапсырма:</b> ${b.task}</p>
      </section>
      ${b.theory.map((s, i) => `
        <section class="card theory-card" style="--d:${i * 60}ms">
          <h2><span class="tnum">${i + 1}</span>${s.h}</h2>
          <div class="tbody">${s.b}</div>
          ${s.viz ? `<div class="viz" id="tviz${i}"></div>` : ''}
        </section>`).join('')}
      <div class="pager">
        ${idx > 0 ? `<a class="pbtn" href="#${BL[idx - 1].id}-${BL[idx - 1].problems.length}">← Алдыңғы блок</a>` : '<span></span>'}
        <a class="pbtn primary" href="#${b.id}-1">1-есепке өту →</a>
      </div>`;
    math(main);
    b.theory.forEach((s, i) => { if (s.viz) Viz.make($('#tviz' + i), s.viz); });
  }

  function problemPage(b, p) {
    const i = b.problems.indexOf(p);
    const prev = i > 0 ? `#${b.id}-${b.problems[i - 1].n}` : `#${b.id}-0`;
    const bi = BL.indexOf(b);
    const next = i < b.problems.length - 1 ? `#${b.id}-${b.problems[i + 1].n}` : (bi < BL.length - 1 ? `#${BL[bi + 1].id}-0` : null);
    const steps = p.steps;
    main.innerHTML = `
      <section class="hero">
        <div class="chip">${b.num}-блок · ${b.level} · ${b.pts} балл</div>
        <h1>№${p.n} есеп</h1>
        <div class="statement">${p.st}</div>
      </section>

      <section class="card idea">
        <h2>💡 Негізгі ой</h2>
        <div>${p.idea}</div>
        ${p.remind ? `<details class="remind"><summary>Алдымен мынаны еске түсір</summary><div>${p.remind}</div></details>` : ''}
      </section>

      ${p.viz ? `<section class="card"><h2>🎞️ Визуализация</h2><div class="viz" id="viz"></div></section>` : ''}

      <section class="card lab">
        <div class="lab-head">
          <h2>🧭 Қадаммен шешу</h2>
          <span class="counter" id="counter"></span>
        </div>
        <div class="progress"><div id="bar"></div></div>
        <div class="controls">
          <button class="ctl" id="cReset" title="Басына">↺</button>
          <button class="ctl" id="cPrev" title="Алдыңғы қадам (←)">◀ Алдыңғы</button>
          <button class="ctl play" id="cPlay" title="Автоматты ойнату">▶ Ойнату</button>
          <button class="ctl primary" id="cNext" title="Келесі қадам (→)">Келесі қадам ▶</button>
          <button class="ctl" id="cAll">Барлығын ашу</button>
          <label class="speed">Жылдамдық
            <select id="speed"><option value="7000">баяу</option><option value="4500" selected>орташа</option><option value="2500">жылдам</option></select>
          </label>
        </div>
        <ol class="steps" id="steps">
          ${steps.map((s, k) => `
            <li class="step" data-k="${k}">
              <div class="step-n">${k + 1}</div>
              <div class="step-body">
                <h3>${s.h}</h3>
                ${s.ask ? `<div class="ask">🤔 <b>Оқушыға сұрақ:</b> ${s.ask}</div>` : ''}
                <div class="sb">${s.b}</div>
              </div>
            </li>`).join('')}
        </ol>
        <div class="hint-next" id="hintNext">Келесі қадамды ашу үшін <kbd>→</kbd> немесе «Келесі қадам» батырмасын басыңыз.</div>
      </section>

      <section class="card answer" id="answer">
        <h2>✅ Жауабы</h2>
        <div class="ans-body">${p.ans}</div>
        <button class="ctl reveal" id="cAns">Жауапты көрсету</button>
      </section>

      ${p.key ? `
      <section class="card key ${p.key.ok ? 'ok' : 'bad'}">
        <h2>${p.key.ok ? '🟢' : '🟠'} Базадағы кілтпен салыстыру</h2>
        <p><b>Кілтте берілгені:</b> ${p.key.txt}</p>
        <p>${p.key.ok ? 'Кілттегі жауап біздің шешіммен сәйкес келеді.' : (p.key.note || 'Кілттегі жауап шарттағы теңдеуге сәйкес келмейді. Жоғарыдағы шешім мен тексеруді қараңыз.')}</p>
      </section>` : ''}

      <div class="pager">
        <a class="pbtn" href="${prev}">← ${i > 0 ? 'Алдыңғы есеп' : 'Теория'}</a>
        ${next ? `<a class="pbtn primary" href="${next}">${i < b.problems.length - 1 ? 'Келесі есеп' : 'Келесі блок'} →</a>` : '<span></span>'}
      </div>`;
    math(main);

    const viz = p.viz ? Viz.make($('#viz'), p.viz) : null;
    const lis = [...main.querySelectorAll('.step')];
    const ansCard = $('#answer');
    let shown = 0;
    function update(scroll) {
      lis.forEach((li, k) => {
        li.classList.toggle('on', k < shown);
        li.classList.toggle('cur', k === shown - 1);
      });
      $('#counter').textContent = `Қадам ${shown} / ${lis.length}`;
      $('#bar').style.width = (100 * shown / lis.length) + '%';
      $('#hintNext').style.display = shown < lis.length ? '' : 'none';
      if (shown === lis.length) ansCard.classList.add('open');
      if (viz && viz.step) viz.step(shown, lis.length);
      if (scroll && shown > 0) {
        const el = lis[shown - 1];
        const r = el.getBoundingClientRect();
        if (r.bottom > window.innerHeight - 20 || r.top < 70) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (shown === lis.length) { visited[b.id + '-' + p.n] = 1; store.set('visited', visited); markVisited(); }
    }
    const nextStep = () => { if (shown < lis.length) { shown++; update(true); } else stop(); };
    const prevStep = () => { if (shown > 0) { shown--; ansCard.classList.remove('open'); update(true); } };
    function stop() { clearInterval(playTimer); playTimer = null; const b = $('#cPlay'); if (b) b.textContent = '▶ Ойнату'; }
    $('#cNext').onclick = () => { stop(); nextStep(); };
    $('#cPrev').onclick = () => { stop(); prevStep(); };
    $('#cReset').onclick = () => { stop(); shown = 0; ansCard.classList.remove('open'); update(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    $('#cAll').onclick = () => { stop(); shown = lis.length; update(false); };
    $('#cAns').onclick = () => ansCard.classList.add('open');
    $('#cPlay').onclick = () => {
      if (playTimer) { stop(); return; }
      if (shown >= lis.length) shown = 0;
      $('#cPlay').textContent = '⏸ Тоқтату';
      nextStep();
      playTimer = setInterval(nextStep, +$('#speed').value);
    };
    $('#speed').onchange = () => { if (playTimer) { stop(); $('#cPlay').click(); } };
    lis.forEach((li, k) => li.addEventListener('click', () => { if (k === shown) { stop(); nextStep(); } }));
    keyHandler = e => {
      if (e.target.matches('input, select, textarea')) return;
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); stop(); nextStep(); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); stop(); prevStep(); }
    };
    update(false);
  }

  let keyHandler = null;
  document.addEventListener('keydown', e => { if (keyHandler) keyHandler(e); });

  function route() {
    clearInterval(playTimer); playTimer = null; keyHandler = null;
    const h = (location.hash || '#home').slice(1);
    const m = h.match(/^(b\d)-(\d+)$/);
    nav.querySelectorAll('.nav-item').forEach(a => a.classList.toggle('active', a.dataset.key === h));
    if (!m) { home(); document.title = 'ТЖБ Алгебра — қадаммен шешу'; }
    else {
      const b = BL.find(x => x.id === m[1]);
      const n = +m[2];
      if (!b) { home(); return; }
      const blk = nav.querySelector(`[data-block="${b.id}"]`);
      if (blk && !blk.classList.contains('open')) blk.classList.add('open');
      if (n === 0) { theoryPage(b); document.title = `${b.num}-блок · Теория — ТЖБ Алгебра`; }
      else {
        const p = b.problems.find(x => x.n === n);
        if (!p) { theoryPage(b); return; }
        problemPage(b, p); document.title = `${b.num}-блок · №${n} — ТЖБ Алгебра`;
      }
      const act = nav.querySelector('.nav-item.active');
      if (act) act.scrollIntoView({ block: 'nearest' });
    }
    main.scrollTop = 0; window.scrollTo(0, 0);
  }

  buildNav();
  window.addEventListener('hashchange', route);
  route();
})();
