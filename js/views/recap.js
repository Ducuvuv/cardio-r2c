/* CardioR2C — views/recap.js
 * « Indispensables du partiel » : un récap par matière (cardio / pneumo / dermato), items classés par fréquence
 * aux annales SU. Données : content/recap.js → CARDIO.registry.recap = {css, list: [{m, titre, pdf, html}]}
 * (généré par tools/_patches/_recap_partiel.py ; privé, chiffré sur le lien partagé).
 * Routes : #/recap (choix de la matière) · #/recap/:m (lecture, sommaire cliquable, PDF). */
(function () {
  'use strict';
  window.CARDIO = window.CARDIO || {};
  const C = window.CARDIO;
  C.views = C.views || {};
  function h() { return C.util.h.apply(null, arguments); }
  function reg() { return C.registry && C.registry.recap && Array.isArray(C.registry.recap.list) ? C.registry.recap : null; }
  const ICO = { cardio: '❤️', pneumo: '🫁', dermato: '🧴' };

  function renderList() {
    const page = h('div', { class: 'page' });
    page.appendChild(h('h1', {}, '📘 Indispensables du partiel'));
    page.appendChild(h('p', { class: 'secondary' }, 'Un récap par Collège : les items classés du plus tombé au moins tombé aux annales SU. Pour chacun : le film, les essentiels (rangs A/B), puis toutes les questions tombées avec les réponses attendues et les pièges.'));
    const r = reg();
    if (!r) { page.appendChild(h('p', {}, 'Récap pas encore chargé (lien partagé : débloque d’abord le contenu privé).')); return page; }
    r.list.forEach(function (x) {
      page.appendChild(h('a', { class: 'card', href: '#/recap/' + x.m, style: 'display:block;padding:14px 16px;margin:8px 0;text-decoration:none;color:inherit' },
        h('b', { style: 'font-size:1.1rem' }, (ICO[x.m] || '') + ' ' + x.titre),
        h('div', { class: 'secondary', style: 'font-size:.85rem;margin-top:2px' }, 'Lire le récap')));
    });
    return page;
  }

  function renderOne(x) {
    const r = reg();
    const page = h('div', { class: 'page page--wide' });
    const onClaude = !/github\.io$/.test(location.hostname);
    const bar = h('div', { class: 'cluster', style: 'gap:8px;flex-wrap:wrap' },
      x.pdf && onClaude ? h('a', { class: 'btn btn--sm btn--outline', href: x.pdf, target: '_blank', rel: 'noopener', download: 'Indispensables partiel - ' + x.titre + '.pdf' }, '⬇ PDF') : null,
      h('button', { type: 'button', class: 'btn btn--sm btn--ghost', on: { click: function () { host.scrollIntoView({ behavior: 'smooth' }); } } }, '↑ Sommaire'));
    page.appendChild(bar);
    const host = h('div', { style: 'padding:4px 2px' });
    const root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    // feuille de style propre à l'appli (couleurs du thème → lisible en clair comme en sombre)
    const css = [
      ':host{display:block;color:var(--ink);font:16px/1.65 var(--font-body);max-width:760px;margin:0 auto}',
      '*{box-sizing:border-box}b{font-weight:650;color:var(--ink)}',
      '.kick{font:700 .72rem var(--font-body);letter-spacing:.14em;text-transform:uppercase;color:var(--accent)}',
      'h1{font:700 2rem/1.1 var(--font-display);margin:6px 0 2px}.sub{color:var(--ink-2);margin-bottom:14px}',
      '.how{color:var(--ink-2);font-size:.92rem;line-height:1.6;margin:0 0 12px}.how.small{font-size:.8rem;color:var(--muted)}',
      '.rank{margin:14px 0 8px;display:grid;gap:6px}',
      '.rk{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;background:var(--surface-2);cursor:pointer}',
      '.rk:hover{filter:brightness(1.05)}.rk.hot{background:var(--accent-soft)}',
      '.rn{flex:none;width:28px;height:28px;border-radius:50%;background:var(--surface-3);color:var(--ink-2);font:700 .8rem/28px var(--font-body);text-align:center}',
      '.rk.hot .rn{background:var(--accent);color:var(--accent-ink,#fff)}',
      '.rt{flex:1;min-width:0;font-size:.92rem;line-height:1.35}',
      '.rbar{display:block;height:5px;background:var(--surface-3);border-radius:3px;margin-top:6px}.rbar i{display:block;height:100%;background:var(--accent);border-radius:3px}',
      '.rm{flex:none;font-size:.75rem;color:var(--muted);text-align:right;max-width:92px}',
      '.item{margin-top:34px;padding-top:24px;border-top:1px solid var(--line)}',
      '.ihead{display:flex;align-items:center;gap:12px;margin-bottom:12px}',
      '.num{flex:none;background:var(--accent);color:var(--accent-ink,#fff);border-radius:12px;padding:8px 11px;font:800 1.05rem/1 var(--font-display)}',
      'h2{font:700 1.3rem/1.2 var(--font-display);margin:0 0 5px}',
      '.badge{display:inline-block;font-size:.75rem;font-weight:600;color:var(--ink-2);background:var(--surface-2);border-radius:99px;padding:2px 10px}',
      '.badge.hotb{background:var(--accent);color:var(--accent-ink,#fff)}',
      '.tag{font-style:italic;color:var(--ink-2);margin:0 0 6px;padding:12px 14px;background:var(--surface-2);border-radius:14px}',
      'h3{font:700 1.02rem var(--font-display);margin:24px 0 10px}h3 span{margin-right:6px}',
      'ol.film{list-style:none;margin:0;padding:0;position:relative}',
      'ol.film li{display:flex;gap:12px;margin:0 0 12px;position:relative}',
      'ol.film li:not(:last-child)::before{content:"";position:absolute;left:13px;top:30px;bottom:-12px;width:2px;background:var(--line)}',
      '.st{flex:none;width:28px;height:28px;border-radius:50%;background:var(--accent-soft);color:var(--accent);font:800 .8rem/28px var(--font-body);text-align:center;position:relative;z-index:1}',
      'ol.film li>div{padding-top:2px}',
      '.ess{display:grid;gap:8px}.ess .e{padding:10px 14px;border-left:3px solid var(--accent);background:var(--surface-2);border-radius:0 12px 12px 0;font-size:.95rem}',
      '.rb{display:inline-block;background:var(--rankB);color:var(--rankB-ink,#fff);font-size:.68rem;font-weight:700;border-radius:4px;padding:0 5px;vertical-align:2px;margin-right:2px}',
      '.ann{display:grid;gap:10px}',
      '.q{padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:var(--surface-2)}',
      '.yr{font-size:.68rem;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px}',
      '.qq{font-weight:650;margin-bottom:8px;line-height:1.45}',
      '.as{display:grid;gap:4px}.a{display:flex;gap:8px;font-size:.93rem;line-height:1.45}',
      '.ok{flex:none;color:var(--ok);font-weight:900}',
      '.p{margin-top:10px;padding:8px 12px;background:var(--warn-soft);color:var(--ink);border-radius:10px;font-size:.88rem;line-height:1.45}.p b{color:var(--warn)}',
      '.muted{color:var(--muted)}',
      '@media (min-width:900px){.ann{grid-template-columns:1fr 1fr}}'
    ].join('');
    root.innerHTML = '<style>' + css + '</style>' + x.html;
    root.addEventListener('click', function (ev) {
      const tr = ev.target && ev.target.closest ? ev.target.closest('[data-go]') : null;
      if (!tr) return;
      const t = root.getElementById ? root.getElementById(tr.getAttribute('data-go')) : null;
      if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    page.appendChild(host);
    return page;
  }

  function render(params) {
    const m = params && params.m;
    const r = reg();
    const x = r && m ? r.list.filter(function (y) { return y.m === m; })[0] : null;
    if (x) return { el: renderOne(x), title: 'Indispensables · ' + x.titre, back: '#/recap' };
    return { el: renderList(), title: 'Indispensables du partiel' };
  }
  C.views.recap = { render: render, available: function () { return !!reg(); } };
})();
