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
    const css = (r.css || '').replace(/@page[^}]*\}/g, '').replace(/\bbody\s*\{/g, ':host{display:block;')
      .concat('.cover,.item{page-break-before:auto;page-break-after:auto}.item{margin-top:28px}.ann{column-count:1}@media (min-width:820px){.ann{column-count:2}}h1{font-size:2rem}.rank tr[data-go]{cursor:pointer}.rank tr[data-go]:hover td{background:#f3f1ff}:host{color:#17202b;background:#fff}');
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
