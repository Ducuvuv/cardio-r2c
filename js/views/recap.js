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
    const host = h('div', { class: 'card', style: 'padding:12px 14px;overflow:hidden' });
    const root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    // couleurs du PDF → couleurs de l'appli (lisible en clair ET en sombre)
    const MAP = [[/#17202b|#141b24/gi, 'var(--ink)'], [/#3c4854/gi, 'var(--ink-2)'], [/#6b7784|#8a95a1/gi, 'var(--muted)'],
      [/#e2e6ec|#d5dce4/gi, 'var(--line)'], [/#eef0f4/gi, 'var(--surface-2)'], [/#efedff|#f3f1ff/gi, 'var(--accent-soft)'],
      [/#5b4bf0/gi, 'var(--accent)'], [/#1e8e5a/gi, 'var(--ok)'], [/#9a5b00/gi, 'var(--warn)'], [/#1f4e79/gi, 'var(--rankB)']];
    let css = (r.css || '').replace(/@page[^}]*\}/g, '').replace(/\bbody\s*\{/g, ':host{display:block;');
    MAP.forEach(function (p) { css = css.replace(p[0], p[1]); });
    css = css.replace(/"Segoe UI", Arial,? ?(sans-serif)?/g, 'var(--font-body)').replace(/"Segoe UI"/g, 'var(--font-body)')
      .concat(':host{color:var(--ink);font:15px/1.5 var(--font-body)}' +
        '.cover,.item{page-break-before:auto;page-break-after:auto}.item{margin-top:22px;padding-top:18px;border-top:1px solid var(--line)}' +
        'h1{font:700 1.9rem/1.1 var(--font-display);margin:4px 0}h2{font:700 1.3rem/1.2 var(--font-display);border-bottom-width:2px}h2 .num{font-size:1rem;color:#fff}' +
        '.sub{font-size:1rem}.how{font-size:.9rem}.kick{font-size:.75rem}h3{font-size:.8rem;margin-top:16px}' +
        'ol.film li,ul.ess li{margin-bottom:6px}.q{font-size:.85rem;margin-bottom:10px;padding-left:8px}.yr{font-size:.72rem}.p{font-size:.8rem}' +
        '.badge{font-size:.75rem}.badge.hotb{color:var(--accent-ink,#fff)}.rank{font-size:.85rem}.rank th{font-size:.68rem;border-bottom-color:var(--ink)}' +
        '.rank td{padding:6px}.ann{column-count:1}@media (min-width:820px){.ann{column-count:2;column-gap:24px}}' +
        '.rank tr[data-go]{cursor:pointer}.rank tr[data-go]:hover td{background:var(--surface-2)}.rb{background:var(--rankB);color:var(--rankB-ink,#fff)}' +
        '@media (max-width:560px){.rank th:nth-child(4),.rank td:nth-child(4){display:none}.rank td{padding:5px 4px}.ann{column-count:1}}');
    root.innerHTML = '<style>' + css + '</style>' + x.html;
    root.addEventListener('click', function (ev) {
      const tr = ev.target && ev.target.closest ? ev.target.closest('tr[data-go]') : null;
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
