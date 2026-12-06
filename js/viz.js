/* ТЖБ Алгебра — визуализациялар (SVG) */
const Viz = (function () {
  const W = 640, H = 380, PAD = 38;
  const COLORS = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626'];
  const fmt = v => {
    if (!isFinite(v)) return '—';
    const r = Math.round(v * 1000) / 1000;
    return String(r).replace('.', ',').replace('-', '−');
  };
  function niceStep(span, target = 8) {
    const raw = span / target, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
  }
  function autoY(fns, xr) {
    const ys = [];
    for (let i = 0; i <= 400; i++) {
      const x = xr[0] + (xr[1] - xr[0]) * i / 400;
      fns.forEach(f => { const y = f(x); if (isFinite(y)) ys.push(y); });
    }
    ys.sort((a, b) => a - b);
    if (!ys.length) return [-5, 5];
    let lo = ys[Math.floor(ys.length * .04)], hi = ys[Math.floor(ys.length * .96)];
    lo = Math.min(lo, 0); hi = Math.max(hi, 0);
    if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
    const pad = (hi - lo) * .14;
    return [lo - pad, hi + pad];
  }
  /* Функция графигі */
  function plot(fns, o) {
    const xr = o.xr, yr = o.yr || autoY(fns.map(f => f.f), xr);
    const X = x => PAD + (x - xr[0]) / (xr[1] - xr[0]) * (W - 2 * PAD);
    const Y = y => H - PAD - (y - yr[0]) / (yr[1] - yr[0]) * (H - 2 * PAD);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.aria || 'График'}">`;
    const xs = niceStep(xr[1] - xr[0], 10), ysS = niceStep(yr[1] - yr[0], 7);
    for (let x = Math.ceil(xr[0] / xs) * xs; x <= xr[1] + 1e-9; x += xs) {
      s += `<line x1="${X(x)}" y1="${PAD / 2}" x2="${X(x)}" y2="${H - PAD}" style="stroke:var(--line)" stroke-width="1"/>`;
      s += `<text x="${X(x)}" y="${H - PAD + 16}" text-anchor="middle" font-size="11" style="fill:var(--muted)">${fmt(x)}</text>`;
    }
    for (let y = Math.ceil(yr[0] / ysS) * ysS; y <= yr[1] + 1e-9; y += ysS) {
      s += `<line x1="${PAD}" y1="${Y(y)}" x2="${W - PAD / 2}" y2="${Y(y)}" style="stroke:var(--line)" stroke-width="1"/>`;
      s += `<text x="${PAD - 5}" y="${Y(y) + 4}" text-anchor="end" font-size="11" style="fill:var(--muted)">${fmt(y)}</text>`;
    }
    if (yr[0] < 0 && yr[1] > 0) s += `<line x1="${PAD}" y1="${Y(0)}" x2="${W - PAD / 2}" y2="${Y(0)}" style="stroke:var(--ink)" stroke-width="1.6"/>`;
    if (xr[0] < 0 && xr[1] > 0) s += `<line x1="${X(0)}" y1="${PAD / 2}" x2="${X(0)}" y2="${H - PAD}" style="stroke:var(--ink)" stroke-width="1.6"/>`;
    s += `<text x="${W - PAD / 2}" y="${Y(Math.max(yr[0], Math.min(0, yr[1]))) - 6}" text-anchor="end" font-size="13" font-style="italic" style="fill:var(--ink)">x</text>`;
    (o.vlines || []).forEach(v => {
      s += `<line x1="${X(v)}" y1="${PAD / 2}" x2="${X(v)}" y2="${H - PAD}" stroke="#dc2626" stroke-dasharray="5 5" stroke-width="1.4"/>`;
    });
    fns.forEach((fo, k) => {
      let d = '', pen = false, py = null;
      const N = 700;
      for (let i = 0; i <= N; i++) {
        const x = xr[0] + (xr[1] - xr[0]) * i / N, y = fo.f(x);
        const ok = isFinite(y) && y > yr[0] - (yr[1] - yr[0]) * 3 && y < yr[1] + (yr[1] - yr[0]) * 3;
        const jump = py !== null && Math.abs(y - py) > (yr[1] - yr[0]) * 2;
        if (!ok || jump) { pen = false; py = ok ? y : null; if (!ok) continue; }
        const yy = Math.max(-2000, Math.min(2000, Y(y)));
        d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + yy.toFixed(1);
        pen = true; py = y;
      }
      const c = fo.color || COLORS[k];
      s += `<clipPath id="cp${k}"><rect x="${PAD}" y="${PAD / 2}" width="${W - 1.5 * PAD}" height="${H - 1.5 * PAD}"/></clipPath>`;
      s += `<path d="${d}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round" clip-path="url(#cp${k})" class="${o.noAnim ? '' : 'draw'}"/>`;
    });
    (o.marks || []).forEach((m, k) => {
      if (m.x < xr[0] || m.x > xr[1]) return;
      const y = m.y === undefined ? 0 : m.y;
      s += `<g class="${o.noAnim ? '' : 'mark'}" style="animation-delay:${300 + k * 150}ms">
        <circle cx="${X(m.x)}" cy="${Y(y)}" r="7" fill="${m.color || '#dc2626'}" stroke="white" stroke-width="2.5"/>
        <text x="${X(m.x)}" y="${Y(y) - 13}" text-anchor="middle" font-size="12.5" font-weight="700" style="fill:var(--ink)">${m.label || fmt(m.x)}</text></g>`;
    });
    s += `<style>.draw{stroke-dasharray:4000;stroke-dashoffset:4000;animation:drawln 1.4s ease forwards}
      @keyframes drawln{to{stroke-dashoffset:0}}
      .mark{opacity:0;animation:mk .5s ease forwards}@keyframes mk{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}</style>`;
    return s + '</svg>';
  }

  /* ---------- 1-блок: комплекс жазықтық ---------- */
  function complex(el, o) {
    const pts = o.points; // [{re,im,label,color,at}]
    const m = Math.max(4, ...pts.map(p => Math.max(Math.abs(p.re), Math.abs(p.im)))) + 1;
    const S = 380, C = S / 2, k = (S / 2 - 26) / m;
    let s = `<svg viewBox="0 0 ${S} ${S}" style="max-width:420px;margin:auto" role="img" aria-label="Комплекс жазықтық">`;
    for (let t = -m; t <= m; t++) {
      s += `<line x1="${C + t * k}" y1="14" x2="${C + t * k}" y2="${S - 14}" style="stroke:var(--line)"/>`;
      s += `<line x1="14" y1="${C - t * k}" x2="${S - 14}" y2="${C - t * k}" style="stroke:var(--line)"/>`;
      if (t !== 0 && (m <= 7 || t % 2 === 0)) {
        s += `<text x="${C + t * k}" y="${C + 14}" font-size="10" text-anchor="middle" style="fill:var(--muted)">${t}</text>`;
        s += `<text x="${C - 6}" y="${C - t * k + 4}" font-size="10" text-anchor="end" style="fill:var(--muted)">${t}i</text>`;
      }
    }
    s += `<line x1="10" y1="${C}" x2="${S - 10}" y2="${C}" style="stroke:var(--ink)" stroke-width="1.6"/>`;
    s += `<line x1="${C}" y1="10" x2="${C}" y2="${S - 10}" style="stroke:var(--ink)" stroke-width="1.6"/>`;
    s += `<text x="${S - 14}" y="${C - 8}" font-size="12" text-anchor="end" style="fill:var(--ink)">Re</text>`;
    s += `<text x="${C + 8}" y="22" font-size="12" style="fill:var(--ink)">Im</text>`;
    pts.forEach((p, i) => {
      const x = C + p.re * k, y = C - p.im * k;
      s += `<g class="cpt" data-at="${p.at || 0}">
        <line x1="${C}" y1="${C}" x2="${x}" y2="${y}" stroke="${p.color}" stroke-width="2" stroke-dasharray="4 4"/>
        <line x1="${x}" y1="${C}" x2="${x}" y2="${y}" stroke="${p.color}" stroke-width="1" opacity=".5"/>
        <line x1="${C}" y1="${y}" x2="${x}" y2="${y}" stroke="${p.color}" stroke-width="1" opacity=".5"/>
        <circle cx="${x}" cy="${y}" r="8" fill="${p.color}" stroke="white" stroke-width="2.5"/>
        <text x="${x + (x < S * 0.55 ? 12 : -12)}" y="${y + (p.im >= 0 ? -10 : 22)}" font-size="13" font-weight="700" text-anchor="${x < S * 0.55 ? 'start' : 'end'}" fill="${p.color}" style="paint-order:stroke;stroke:var(--card);stroke-width:4px">${p.label}</text></g>`;
    });
    s += `<style>.cpt{opacity:0;transform:scale(.6);transform-origin:${C}px ${C}px;transition:all .6s cubic-bezier(.2,1.3,.4,1)}.cpt.show{opacity:1;transform:none}</style></svg>`;
    el.innerHTML = s + `<div class="viz-info">${o.info || ''}</div>`;
    const gs = [...el.querySelectorAll('.cpt')];
    const api = { step(n, total) { gs.forEach(g => g.classList.toggle('show', n >= +g.dataset.at || n === total)); } };
    requestAnimationFrame(() => api.step(0, -1));
    return api;
  }

  /* ---------- 2-блок: параметр сырғытпасы ---------- */
  function param(el, o) {
    const p = o.p || 'a';
    el.innerHTML = `
      <div class="viz-row"><b style="font-style:italic">${p}</b> =
        <input type="range" min="${o.min}" max="${o.max}" step="${o.step || 0.01}" value="${o.init}">
        <b class="pv" style="min-width:64px"></b></div>
      <div class="viz-row">Жауаптағы мәндерді қойып көріңіз: ${(o.marks || []).map(v => `<button class="chipbtn" data-v="${v[0]}">${p} = ${v[1]}</button>`).join(' ')}</div>
      <div class="pl"></div><div class="viz-info"></div>`;
    const inp = el.querySelector('input'), pv = el.querySelector('.pv'), pl = el.querySelector('.pl'), info = el.querySelector('.viz-info');
    const xr = o.xr || [-6, 6];
    let first = true;
    function draw() {
      const a = +inp.value;
      pv.textContent = fmt(a);
      const fns = [], marks = [];
      const lines = o.eqs.map((E, k) => {
        const [A, B, C] = E(a);
        fns.push({ f: x => A * x * x + B * x + C, color: COLORS[k] });
        const D = B * B - 4 * A * C;
        let st, roots = [];
        const eps = 1e-7;
        if (Math.abs(A) < eps) {
          if (Math.abs(B) < eps) st = Math.abs(C) < eps ? '<span class="pill g">кез келген x — шексіз көп түбір</span>' : '<span class="pill r">түбір жоқ</span>';
          else { roots = [-C / B]; st = '<span class="pill o">сызықтық теңдеу: 1 түбір</span>'; }
        } else if (Math.abs(D) < 1e-6) { roots = [-B / (2 * A)]; st = '<span class="pill g">D = 0: түбірлер тең</span>'; }
        else if (D > 0) { roots = [(-B - Math.sqrt(D)) / (2 * A), (-B + Math.sqrt(D)) / (2 * A)]; st = '<span class="pill o">D &gt; 0: екі түбір</span>'; }
        else st = '<span class="pill r">D &lt; 0: нақты түбір жоқ</span>';
        roots.forEach(r => marks.push({ x: r, color: COLORS[k], label: fmt(r) }));
        return `<div><b style="color:${COLORS[k]}">${o.eqs.length > 1 ? (k + 1) + '-теңдеу: ' : ''}</b>
          ${fmt(A)}x² ${B < 0 ? '−' : '+'} ${fmt(Math.abs(B))}x ${C < 0 ? '−' : '+'} ${fmt(Math.abs(C))} = 0 &nbsp; · D = ${fmt(D)} &nbsp; ${st}
          ${roots.length ? ' &nbsp; x = ' + roots.map(fmt).join('; ') : ''}</div>`;
      });
      pl.innerHTML = plot(fns, { xr, yr: o.yr, marks, noAnim: !first }); first = false;
      info.innerHTML = lines.join('') + (o.note ? `<div style="margin-top:4px;color:var(--muted)">${o.note}</div>` : '');
    }
    inp.oninput = draw;
    el.querySelectorAll('.chipbtn').forEach(b => b.onclick = () => { inp.value = b.dataset.v; draw(); });
    draw();
    return null;
  }

  /* ---------- 3-блок: функция графигі ---------- */
  function fplot(el, o) {
    const roots = o.roots || [];
    let xr = o.xr;
    if (!xr) {
      const lo = Math.min(-1, ...roots), hi = Math.max(1, ...roots);
      const pad = Math.max(1.5, (hi - lo) * .25);
      xr = [lo - pad, hi + pad];
    }
    el.innerHTML = plot([{ f: o.f }], {
      xr, yr: o.yr, vlines: o.poles,
      marks: roots.map(r => ({ x: r, label: o.labels ? o.labels[roots.indexOf(r)] : fmt(r) }))
    }) + `<div class="viz-info">${o.info || 'Қызыл нүктелер — графиктің Ox осімен қиылысуы, яғни теңдеудің нақты түбірлері.'}</div>`;
    return null;
  }

  /* ---------- 4-блок: Виет ағыны ---------- */
  function vieta(el, o) {
    el.innerHTML = `<div class="vflow">${o.nodes.map((n, i) => `<div class="vnode" data-at="${n.at}"><small>${n.t}</small><div>${n.b}</div></div>`).join('')}</div>
      ${o.check ? `<div class="viz-info">${o.check}</div>` : ''}`;
    if (window.renderMathInElement) renderMathInElement(el, { delimiters: [{ left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }], throwOnError: false });
    const ns = [...el.querySelectorAll('.vnode')];
    const api = { step(n, total) { ns.forEach(x => x.classList.toggle('lit', n >= +x.dataset.at || n === total)); } };
    api.step(0, -1);
    return api;
  }

  /* ---------- 5-блок: бірлескен жұмыс ---------- */
  const Viz_f = v => String(v).replace('.', '{,}');
  function work(el, o) {
    const tmax = Math.max(o.a, o.b);
    el.innerHTML = `
      <div class="viz-row"><span class="clock">t = <span class="tt">0</span> ${o.unit}</span>
        <button class="ctl primary go">▶ Іске қосу</button>
        <input type="range" min="0" max="${tmax}" step="${tmax / 400}" value="0" aria-label="Уақыт"></div>
      <div class="work-row"><b>${o.n1}</b><div class="tank"><div class="t1"></div><span></span></div><small>${fmt(o.a)} ${o.unit}</small></div>
      <div class="work-row"><b>${o.n2}</b><div class="tank"><div class="t2"></div><span></span></div><small>${fmt(o.b)} ${o.unit}</small></div>
      <div class="work-row"><b>Бірге</b><div class="tank"><div class="t3"></div><span></span></div><small>${fmt(o.T)} ${o.unit}</small></div>
      <div class="viz-info">Әр жолақ — бүкіл жұмыс (= 1). Бірінші ${fmt(o.a)} ${o.unit}та, екінші ${fmt(o.b)} ${o.unit}та бітіреді.
      Бірге істегенде 1 ${o.unit}та \\(\\tfrac{1}{${Viz_f(o.a)}}+\\tfrac{1}{${Viz_f(o.b)}}=${o.rateTex || '\\tfrac{1}{' + o.Ttex + '}'}\\) бөлігін орындайды, сондықтан жұмыс ${o.Tstr} бітеді.</div>`;
    const inp = el.querySelector('input'), tt = el.querySelector('.tt');
    const bars = [...el.querySelectorAll('.tank')];
    const rates = [1 / o.a, 1 / o.b, 1 / o.T];
    function set(t) {
      tt.textContent = fmt(t);
      bars.forEach((b, i) => {
        const v = Math.min(1, t * rates[i]);
        b.firstElementChild.style.width = (v * 100) + '%';
        b.lastElementChild.textContent = v >= 1 ? '✓ бітті' : Math.round(v * 100) + '%';
      });
    }
    let raf = null;
    el.querySelector('.go').onclick = () => {
      cancelAnimationFrame(raf);
      const t0 = performance.now(), dur = 6000;
      const tick = now => {
        const k = Math.min(1, (now - t0) / dur), t = k * tmax;
        inp.value = t; set(t);
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    inp.oninput = () => { cancelAnimationFrame(raf); set(+inp.value); };
    set(0);
    if (window.renderMathInElement) renderMathInElement(el, { delimiters: [{ left: '\\(', right: '\\)', display: false }], throwOnError: false });
    return null;
  }

  function make(el, o) {
    if (!el || !o) return null;
    const fn = { complex, param, plot: fplot, vieta, work }[o.type];
    if (!fn) return null;
    const api = fn(el, o);
    if (window.renderMathInElement && o.type !== 'param') renderMathInElement(el, { delimiters: [{ left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }], throwOnError: false });
    return api;
  }
  return { make, plot, fmt };
})();
