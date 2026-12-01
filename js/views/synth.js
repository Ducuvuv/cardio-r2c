/* CardioR2C — views/synth.js
 * « ⚡ Fiches synthèse » : une fiche ultra-courte par virus / bactérie / parasite (style EDNi), tirée uniquement du poly
 * (rang A et B, 🟣 = rang B), ⭐ = notion déjà testée aux annales SU. Relues indépendamment avant publication.
 * Données : content/synth-micro.js → CARDIO.registry.synthMicro = {ficheId: markdown}.
 * Routes : #/synthese (liste par fréquence aux annales, filtre matière, lecture continue) · #/synthese/:id (une fiche).
 * « ✓ Revu » = +1 passage sur la fiche (CARDIO.passes « p:<id> »), compté dans le planning Aymen. */
(function () {
  'use strict';
  window.CARDIO = window.CARDIO || {};
  const CARDIO = window.CARDIO;
  CARDIO.views = CARDIO.views || {};
  const MAT = { viro: '🦠 Viro', bacterio: '🧫 Bactério', parasito: '🪱 Parasito' };

  function util() { return CARDIO.util || {}; }
  function h() { return util().h.apply(null, arguments); }
  function str(x) { return x == null ? '' : String(x); }
  function bank() { const r = CARDIO.registry && CARDIO.registry.synthMicro; return r && typeof r === 'object' ? r : {}; }
  function freq() {
    const F = CARDIO.annFreq && CARDIO.annFreq.spe, m = {};
    if (F) ['viro', 'bacterio', 'parasito'].forEach(function (k) { ((F[k] && F[k].top) || []).forEach(function (t) { m[t[0]] = t[2]; }); });
    return m;
  }
  function fiches(mat) {
    const r = CARDIO.registry || {}, fm = freq(), out = [];
    Object.keys(MAT).forEach(function (m) {
      if (mat && mat !== 'all' && mat !== m) return;
      (Array.isArray(r[m]) ? r[m] : []).forEach(function (f) { if (f && bank()[f.id]) out.push({ id: f.id, title: f.title, mat: m, pct: fm[f.id] || 0 }); });
    });
    out.sort(function (a, b) { return b.pct - a.pct; });
    return out;
  }
  let styled = false;
  function styles() {
    if (styled) return; styled = true;
    // mise en page façon fiches EDNi : grand titre, bandeaux de couleur par rubrique, encadrés, pastilles A/B, tableaux colorés
    document.head.appendChild(h('style', {}, [
      '.sy-card{border:1px solid #d6dbe6;border-radius:6px;padding:0;margin:0 0 14px;background:#fff;color:#1b1b1b;overflow:hidden}',
      '.sy-card .sy-meta,.sy-card .sy-row{padding:6px 10px}',
      '.sy-md{font-size:.9rem;line-height:1.38}',
      '.sy-title{text-align:center;color:#1f3a73;font-weight:800;font-size:1.15rem;text-transform:uppercase;letter-spacing:.02em;padding:10px 10px 6px;border-bottom:3px solid #1f3a73;margin:0 0 8px}',
      '.sy-ess{margin:0 10px 10px;padding:8px 10px;border:2px solid #c2185b;background:#fdecf3;border-radius:4px}',
      '.sy-ess p{margin:0}',
      '.sy-grid{display:grid;grid-template-columns:1fr;gap:8px;padding:0 10px 10px}',
      '@media (min-width:720px){.sy-grid{grid-template-columns:1fr 1fr}.sy-sec.wide{grid-column:1/-1}}',
      '.sy-sec{border:1.5px solid #1f3a73;border-radius:3px;overflow:hidden;background:#fff}',
      '.sy-sec>.sy-h{background:#1f3a73;color:#fff;font-weight:800;font-size:.82rem;text-transform:uppercase;text-align:center;padding:4px 8px;letter-spacing:.03em}',
      '.sy-sec.alt{border-color:#c2185b}', '.sy-sec.alt>.sy-h{background:#c2185b}',
      '.sy-sec.warn{border-color:#d84315}', '.sy-sec.warn>.sy-h{background:#d84315}',
      '.sy-sec>.sy-b{padding:6px 8px}',
      '.sy-md ul{margin:2px 0;padding-left:16px}', '.sy-md li{margin:2px 0}', '.sy-md li::marker{color:#1f3a73}',
      '.sy-md p{margin:3px 0}', '.sy-md strong{color:#1f3a73}',
      '.sy-md table{border-collapse:collapse;width:100%;font-size:.84rem;margin:4px 0;display:block;overflow-x:auto}',
      '.sy-md th{background:#1f3a73;color:#fff;font-weight:700;padding:4px 6px;border:1px solid #1f3a73;text-align:left}',
      '.sy-md td{border:1px solid #c9cfdc;padding:4px 6px;vertical-align:top}',
      '.sy-md td:first-child{background:#fbe3ee;font-weight:700;color:#7a0f3d}',
      '.sy-bB{display:inline-block;background:#1565c0;color:#fff;font-weight:800;font-size:.68rem;border-radius:3px;padding:0 4px;margin:0 2px;vertical-align:1px}',
      '.sy-star{color:#e65100}',
      '.sy-abbr{color:#5f6b85;font-size:.92em}',
      '.sy-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;border-top:1px solid #e3e7ef;background:#f7f8fb}', '.sy-row .btn{padding:4px 10px;font-size:.82rem}',
      '.sy-meta{font-size:.78rem;color:#5f6b85;background:#f7f8fb;border-bottom:1px solid #e3e7ef}',
      '.sy-done{opacity:.6}',
      '.sy-list{border:1px solid var(--line,#e5e7eb);border-radius:12px;background:var(--surface,#fff)}'
    ].join('\n')));
  }
  /* abréviations : nom complet entre parenthèses à la 1re apparition dans la fiche (si absent) */
  const ABBR = [
    ['ECBU', 'examen cytobactériologique des urines'], ['ECBC', 'examen cytobactériologique des crachats'], ['LCS', 'liquide cérébrospinal'], ['LCR', 'liquide céphalorachidien'],
    ['PCR', 'amplification génique'], ['RT-PCR', 'PCR après transcription inverse'], ['VIH', 'virus de l’immunodéficience humaine'], ['IST', 'infection sexuellement transmissible'],
    ['BGN', 'bacille à Gram négatif'], ['BGP', 'bacille à Gram positif'], ['CGP', 'cocci à Gram positif'], ['CGN', 'cocci à Gram négatif'], ['BAAR', 'bacille acido-alcoolo-résistant'],
    ['ATB', 'antibiotique'], ['C3G', 'céphalosporine de 3e génération'], ['C1G', 'céphalosporine de 1re génération'], ['FQ', 'fluoroquinolone'],
    ['SARM', 'S. aureus résistant à la méticilline'], ['BLSE', 'bêta-lactamase à spectre étendu'], ['BMR', 'bactérie multirésistante'], ['BHRe', 'bactérie hautement résistante émergente'],
    ['HSH', 'hommes ayant des rapports sexuels avec des hommes'], ['PVVIH', 'personnes vivant avec le VIH'], ['CV', 'charge virale'], ['TME', 'transmission mère-enfant'],
    ['INNTI', 'inhibiteur non nucléosidique de la transcriptase inverse'], ['INTI', 'inhibiteur nucléosidique de la transcriptase inverse'], ['AES', 'accident d’exposition au sang'],
    ['TPE', 'traitement post-exposition'], ['PrEP', 'prophylaxie pré-exposition'], ['EPS', 'examen parasitologique des selles'], ['NFS', 'numération formule sanguine'], ['CRP', 'protéine C réactive'],
    ['PNN', 'polynucléaires neutrophiles'], ['EI', 'endocardite infectieuse'], ['KT', 'cathéter'], ['IU', 'infection urinaire'], ['PNA', 'pyélonéphrite aiguë'],
    ['IUAS', 'infection urinaire associée aux soins'], ['TROD', 'test rapide d’orientation diagnostique'], ['VHA', 'virus de l’hépatite A'], ['VHB', 'virus de l’hépatite B'],
    ['VHC', 'virus de l’hépatite C'], ['VHD', 'virus de l’hépatite Delta'], ['VHE', 'virus de l’hépatite E'], ['CMV', 'cytomégalovirus'], ['EBV', 'virus d’Epstein-Barr'],
    ['HSV', 'virus herpès simplex'], ['VZV', 'virus de la varicelle et du zona'], ['HPV', 'papillomavirus humain'], ['VRS', 'virus respiratoire syncytial'], ['SA', 'semaines d’aménorrhée'],
    ['MNI', 'mononucléose infectieuse'], ['LBA', 'lavage broncho-alvéolaire'], ['PAC', 'pneumonie aiguë communautaire'], ['PAVM', 'pneumonie acquise sous ventilation mécanique'],
    ['TIAC', 'toxi-infection alimentaire collective'], ['SHU', 'syndrome hémolytique et urémique'], ['IRM', 'imagerie par résonance magnétique'], ['TDM', 'tomodensitométrie (scanner)'],
    ['IGRA', 'test de libération d’interféron gamma'], ['ITL', 'infection tuberculeuse latente'], ['IDR', 'intradermoréaction'], ['BCG', 'vaccin bilié de Calmette et Guérin'],
    ['DO', 'déclaration obligatoire'], ['ARS', 'agence régionale de santé'], ['OMS', 'Organisation mondiale de la santé'], ['ALAT', 'alanine aminotransférase'],
    ['ROR', 'vaccin rougeole-oreillons-rubéole'], ['AgHBs', 'antigène HBs'], ['IgM', 'immunoglobulines M'], ['IgG', 'immunoglobulines G'], ['SNC', 'système nerveux central'],
    ['MALDI-TOF', 'spectrométrie de masse'], ['CMI', 'concentration minimale inhibitrice'], ['TAAN', 'test d’amplification des acides nucléiques'], ['CTA', 'combinaison thérapeutique à base d’artémisinine'],
    ['G6PD', 'glucose-6-phosphate déshydrogénase'], ['HTLV', 'virus T-lymphotrope humain'], ['SIDA', 'syndrome d’immunodéficience acquise'], ['ARV', 'antirétroviraux'],
    ['IN', 'inhibiteur d’intégrase'], ['IP', 'inhibiteur de protéase'], ['DIV', 'dispositif intravasculaire'], ['SCN', 'staphylocoques à coagulase négative'], ['FV', 'formes végétatives'],
    ['ABPA', 'aspergillose broncho-pulmonaire allergique'], ['API', 'aspergillose pulmonaire invasive'], ['IIM', 'infection invasive à méningocoque'], ['DAA', 'antiviraux à action directe']
  ];
  /* médicaments : nom complet + classe à la 1re apparition (insensible à la casse) */
  const DRUGS = [
    ['AZT', 'zidovudine · INTI : inhibiteur nucléosidique de la transcriptase inverse'],
    ['3TC', 'lamivudine · INTI : inhibiteur nucléosidique de la transcriptase inverse'],
    ['FTC', 'emtricitabine · INTI : inhibiteur nucléosidique de la transcriptase inverse'],
    ['TDF', 'ténofovir disoproxil · INTI : inhibiteur nucléosidique de la transcriptase inverse'],
    ['NVP', 'névirapine · INNTI : inhibiteur non nucléosidique de la transcriptase inverse'],
    ['T20', 'enfuvirtide · inhibiteur de fusion'],
    ['INH', 'isoniazide · antituberculeux'],
    ['RIF', 'rifampicine · rifamycine, antituberculeux'],
    ['PZA', 'pyrazinamide · antituberculeux'],
    ['EMB', 'éthambutol · antituberculeux'],
    ['ACV', 'aciclovir · analogue nucléosidique anti-herpès'],
    ['GCV', 'ganciclovir · analogue nucléosidique anti-CMV'],
    ['SMX-TMP', 'sulfaméthoxazole-triméthoprime (cotrimoxazole) · sulfamide + diaminopyrimidine'],
    ['PEG-IFN', 'interféron pégylé · immunomodulateur antiviral'],
    ['IFN', 'interféron · immunomodulateur antiviral'],
    ['AINS', 'anti-inflammatoires non stéroïdiens'],
    ['amoxicilline-clavulanate', 'aminopénicilline + inhibiteur de β-lactamase · β-lactamine'],
    ['pipéracilline-tazobactam', 'uréidopénicilline + inhibiteur de β-lactamase · β-lactamine'],
    ['benzathine-pénicilline', 'pénicilline G retard · β-lactamine'],
    ['fosfomycine-trométamol', 'fosfomycine, dose unique orale'],
    ['amoxicilline', 'aminopénicilline · β-lactamine'],
    ['ampicilline', 'aminopénicilline · β-lactamine'],
    ['oxacilline', 'pénicilline M anti-staphylococcique · β-lactamine'],
    ['pipéracilline', 'uréidopénicilline · β-lactamine'],
    ['ceftriaxone', 'céphalosporine de 3e génération · β-lactamine'],
    ['céfotaxime', 'céphalosporine de 3e génération · β-lactamine'],
    ['ceftazidime', 'céphalosporine de 3e génération anti-Pseudomonas · β-lactamine'],
    ['céfazoline', 'céphalosporine de 1re génération · β-lactamine'],
    ['gentamicine', 'aminoside'],
    ['amikacine', 'aminoside'],
    ['vancomycine', 'glycopeptide'],
    ['teicoplanine', 'glycopeptide'],
    ['daptomycine', 'lipopeptide'],
    ['azithromycine', 'macrolide'],
    ['clarithromycine', 'macrolide'],
    ['spiramycine', 'macrolide'],
    ['pristinamycine', 'synergistine (streptogramine)'],
    ['clindamycine', 'lincosamide'],
    ['doxycycline', 'cycline (tétracycline)'],
    ['tétracycline', 'cycline'],
    ['ciprofloxacine', 'fluoroquinolone'],
    ['ofloxacine', 'fluoroquinolone'],
    ['lévofloxacine', 'fluoroquinolone'],
    ['métronidazole', 'nitro-imidazolé'],
    ['tinidazole', 'nitro-imidazolé'],
    ['secnidazole', 'nitro-imidazolé'],
    ['ornidazole', 'nitro-imidazolé'],
    ['rifampicine', 'rifamycine · antituberculeux'],
    ['isoniazide', 'antituberculeux'],
    ['pyrazinamide', 'antituberculeux'],
    ['éthambutol', 'antituberculeux'],
    ['fosfomycine', 'antibiotique de la famille des phosphonates'],
    ['nitrofurantoïne', 'nitrofurane'],
    ['cotrimoxazole', 'sulfaméthoxazole + triméthoprime · sulfamide'],
    ['triméthoprime', 'diaminopyrimidine'],
    ['colistine', 'polymyxine'],
    ['colimycine', 'polymyxine (colistine)'],
    ['chloramphénicol', 'phénicolé'],
    ['fidaxomicine', 'macrolide macrocyclique anti-C. difficile'],
    ['mupirocine', 'antibiotique local (acide pseudomonique)'],
    ['valaciclovir', 'promédicament de l’aciclovir · analogue nucléosidique anti-herpès'],
    ['aciclovir', 'analogue nucléosidique anti-herpès'],
    ['valganciclovir', 'promédicament du ganciclovir · anti-CMV'],
    ['ganciclovir', 'analogue nucléosidique anti-CMV'],
    ['foscarnet', 'analogue du pyrophosphate · antiviral'],
    ['cidofovir', 'analogue nucléotidique · antiviral'],
    ['maribavir', 'inhibiteur de la kinase UL97 · anti-CMV'],
    ['létermovir', 'inhibiteur du complexe terminase · anti-CMV'],
    ['oseltamivir', 'inhibiteur de la neuraminidase · antigrippal'],
    ['zanamivir', 'inhibiteur de la neuraminidase · antigrippal'],
    ['ribavirine', 'analogue nucléosidique · antiviral'],
    ['sofosbuvir', 'inhibiteur de la polymérase NS5B · antiviral à action directe anti-VHC'],
    ['entécavir', 'analogue nucléosidique · anti-VHB'],
    ['ténofovir', 'analogue nucléotidique · INTI : inhibiteur nucléosidique de la transcriptase inverse, aussi anti-VHB'],
    ['abacavir', 'INTI : inhibiteur nucléosidique de la transcriptase inverse'],
    ['lamivudine', 'INTI : inhibiteur nucléosidique de la transcriptase inverse'],
    ['emtricitabine', 'INTI : inhibiteur nucléosidique de la transcriptase inverse'],
    ['zidovudine', 'INTI : inhibiteur nucléosidique de la transcriptase inverse'],
    ['névirapine', 'INNTI : inhibiteur non nucléosidique de la transcriptase inverse'],
    ['éfavirenz', 'INNTI : inhibiteur non nucléosidique de la transcriptase inverse'],
    ['rilpivirine', 'INNTI : inhibiteur non nucléosidique de la transcriptase inverse'],
    ['dolutégravir', 'inhibiteur d’intégrase'],
    ['raltégravir', 'inhibiteur d’intégrase'],
    ['bictégravir', 'inhibiteur d’intégrase'],
    ['cabotégravir', 'inhibiteur d’intégrase'],
    ['darunavir', 'inhibiteur de protéase du VIH'],
    ['ritonavir', 'inhibiteur de protéase utilisé comme booster'],
    ['cobicistat', 'booster pharmacologique'],
    ['maraviroc', 'anti-CCR5 · inhibiteur d’entrée'],
    ['enfuvirtide', 'inhibiteur de fusion'],
    ['nirmatrelvir', 'inhibiteur de protéase anti-SARS-CoV-2'],
    ['fluconazole', 'antifongique azolé'],
    ['itraconazole', 'antifongique azolé'],
    ['kétoconazole', 'antifongique azolé'],
    ['miconazole', 'antifongique azolé'],
    ['éconazole', 'antifongique azolé'],
    ['voriconazole', 'antifongique azolé'],
    ['posaconazole', 'antifongique azolé'],
    ['isavuconazole', 'antifongique azolé'],
    ['micafungine', 'échinocandine (antifongique)'],
    ['caspofungine', 'échinocandine (antifongique)'],
    ['nystatine', 'polyène (antifongique)'],
    ['amphotéricine', 'polyène (antifongique)'],
    ['terbinafine', 'allylamine (antifongique)'],
    ['amorolfine', 'morpholine (vernis antifongique)'],
    ['ciclopiroxolamine', 'hydroxypyridone (antifongique)'],
    ['flucytosine', 'antifongique (analogue de pyrimidine)'],
    ['ivermectine', 'avermectine · antiparasitaire'],
    ['albendazole', 'benzimidazolé · antihelminthique'],
    ['flubendazole', 'benzimidazolé · antihelminthique'],
    ['praziquantel', 'antihelminthique'],
    ['paromomycine', 'aminoside amœbicide de contact'],
    ['perméthrine', 'pyréthrinoïde · scabicide et pédiculicide'],
    ['quinine', 'antipaludique (quinoléine)'],
    ['méfloquine', 'antipaludique (quinoléine)'],
    ['primaquine', 'antipaludique (8-aminoquinoléine)'],
    ['artésunate', 'dérivé de l’artémisinine · antipaludique'],
    ['artéméther-luméfantrine', 'combinaison à base d’artémisinine (CTA) · antipaludique'],
    ['arténimol-pipéraquine', 'combinaison à base d’artémisinine (CTA) · antipaludique'],
    ['atovaquone-proguanil', 'association antipaludique'],
    ['pyriméthamine', 'antifolinique · antiparasitaire'],
    ['sulfadiazine', 'sulfamide'],
    ['pentamidine', 'antiparasitaire (diamidine)'],
    ['lopéramide', 'ralentisseur du transit (opioïde périphérique)'],
    ['chlorhexidine', 'antiseptique'],
    ['paracétamol', 'antalgique et antipyrétique'],
    ['aspirine', 'acide acétylsalicylique · AINS']
  ];
  function expandAbbr(md) {
    let t = str(md);
    // remplace la 1re occurrence hors des explications déjà insérées (⟦…⟧), pour ne jamais les imbriquer
    const once = function (word, gloss, flags) {
      const esc = word.replace(/[-]/g, '\\-');
      const re = new RegExp('(^|[^A-Za-z0-9À-ÿ\\-])(' + esc + ')(?![A-Za-z0-9À-ÿ\\-])(?!\\s*[(⟦])', flags || '');
      const parts = t.split(/(⟦[^⟧]*⟧)/);
      for (let k = 0; k < parts.length; k += 2) {
        if (re.test(parts[k])) { parts[k] = parts[k].replace(re, function (m, pre, w) { return pre + w + ' ⟦' + gloss + '⟧'; }); t = parts.join(''); return; }
      }
    };
    ABBR.forEach(function (a) { once(a[0], a[1]); });
    DRUGS.forEach(function (d) { once(d[0], d[1], 'i'); });
    return t;
  }
  function mdEl(md) {
    const u = util(), conv = function (t) { return typeof u.md === 'function' ? u.md(t) : ''; };
    // markdown → titre, encadré « L'essentiel », puis une boîte à bandeau par rubrique (« ## … »)
    const raw = str(md), tm = /^#\s+.*$/m.exec(raw);
    const src = (tm ? tm[0] + '\n' + expandAbbr(raw.replace(tm[0], '')) : expandAbbr(raw)).replace(/🟣/g, '@@B@@');
    const lines = src.split('\n');
    let title = '', ess = [], secs = [], cur = null;
    lines.forEach(function (l) {
      if (/^#\s+/.test(l) && !title) { title = l.replace(/^#\s+/, ''); return; }
      if (/^>\s?/.test(l)) { ess.push(l.replace(/^>\s?/, '')); return; }
      if (/^##\s+/.test(l)) { cur = { h: l.replace(/^##\s+/, ''), body: [] }; secs.push(cur); return; }
      if (!cur) { if (l.trim()) { cur = { h: '', body: [] }; secs.push(cur); } else return; }
      cur.body.push(l);
    });
    const fix = function (html) { return html.replace(/⟦([^⟧]*)⟧/g, '<span class="sy-abbr">($1)</span>').replace(/@@B@@/g, '<span class="sy-bB">B</span>').replace(/⭐/g, '<span class="sy-star">⭐</span>'); };
    const root = h('div', { class: 'sy-md' });
    if (title) root.appendChild(h('div', { class: 'sy-title', html: fix(conv(title).replace(/^<p>|<\/p>$/g, '')) }));
    if (ess.length) root.appendChild(h('div', { class: 'sy-ess', html: fix(conv(ess.join('\n'))) }));
    const grid = h('div', { class: 'sy-grid' });
    secs.forEach(function (sc, k) {
      const body = sc.body.join('\n');
      const isWarn = /pi[eè]ge|⚠/i.test(sc.h);
      const wide = /\|/.test(body) || body.length > 900;
      grid.appendChild(h('div', { class: 'sy-sec' + (isWarn ? ' warn' : k % 2 ? ' alt' : '') + (wide ? ' wide' : '') },
        sc.h ? h('div', { class: 'sy-h', html: fix(sc.h.replace(/[*_]/g, '')) }) : null,
        h('div', { class: 'sy-b', html: fix(conv(body)) })));
    });
    root.appendChild(grid);
    return root;
  }
  function passN(id) { const P = CARDIO.passes; return P ? P.get('p:' + id) : 0; }
  function revuBtn(id, onDone) {
    const P = CARDIO.passes;
    if (!P) return null;
    const n = passN(id);
    return h('button', { type: 'button', class: 'btn btn--sm ' + (n ? 'btn--secondary' : 'btn--primary'), on: { click: function () { P.set('p:' + id, P.get('p:' + id) + 1); if (onDone) onDone(); } } },
      n ? '✓ Revu encore (' + n + ')' : '✓ Revu');
  }
  function card(f, compact, redraw) {
    return h('div', { class: 'sy-card' },
      compact ? h('div', { class: 'sy-meta' }, MAT[f.mat] + (f.pct ? ' · ' + Math.round(f.pct) + ' % des questions d’annales' : ' · peu tombé aux annales')) : null,
      mdEl(bank()[f.id]),
      h('div', { class: 'sy-row' }, revuBtn(f.id, redraw),
        h('a', { class: 'btn btn--sm btn--secondary', href: '#/parasito/' + encodeURIComponent(f.id) }, 'Fiche complète'),
        CARDIO.views.qcmmicro && CARDIO.views.qcmmicro.count && CARDIO.views.qcmmicro.count(f.id) ? h('a', { class: 'btn btn--sm btn--secondary', href: '#/qcm-micro/' + encodeURIComponent(f.id) }, 'QCM') : null));
  }

  function renderList(query) {
    const page = h('div', { class: 'page' });
    let mat = MAT[query.mat] ? query.mat : 'all';
    let mode = query.mode === 'lecture' ? 'lecture' : 'liste';
    const draw = function () {
      const fs = fiches(mat);
      page.replaceChildren(
        h('h1', {}, '⚡ Fiches synthèse'),
        h('p', { class: 'secondary' }, 'Une fiche ultra-courte par germe, tirée uniquement du poly (rang A et B). ⭐ = déjà tombé aux annales SU · 🟣 = rang B. Classées du plus au moins tombé. « ✓ Revu » compte dans ton planning Aymen.'),
        h('div', { class: 'sy-row' }, [['all', 'Tout']].concat(Object.keys(MAT).map(function (m) { return [m, MAT[m]]; })).map(function (x) {
          return h('button', { type: 'button', class: 'btn btn--sm ' + (mat === x[0] ? 'btn--primary' : 'btn--secondary'), on: { click: function () { mat = x[0]; draw(); } } }, x[1]);
        })),
        h('div', { class: 'sy-row' }, [['liste', '📋 Liste'], ['lecture', '📖 Lecture continue']].map(function (x) {
          return h('button', { type: 'button', class: 'btn btn--sm ' + (mode === x[0] ? 'btn--primary' : 'btn--ghost'), on: { click: function () { mode = x[0]; draw(); } } }, x[1]);
        }), h('span', { class: 'sy-meta' }, fs.length + ' fiches · ' + fs.filter(function (f) { return passN(f.id); }).length + ' revues')),
        h('div', { style: 'margin-top:10px' }, fs.length ? (mode === 'lecture'
          ? fs.map(function (f) { return card(f, true, draw); })
          : fs.map(function (f) {
            return h('a', { class: 'sy-card' + (passN(f.id) ? ' sy-done' : ''), href: '#/synthese/' + encodeURIComponent(f.id), style: 'display:flex;justify-content:space-between;align-items:center;gap:10px;text-decoration:none;color:inherit;padding:10px 14px' },
              h('div', {}, h('div', { style: 'font-weight:600;font-size:.92rem' }, f.title), h('div', { class: 'sy-meta' }, MAT[f.mat] + (f.pct ? ' · ' + Math.round(f.pct) + ' % des annales' : '') + (passN(f.id) ? ' · ✓ revu ×' + passN(f.id) : ''))),
              h('span', { style: 'font-weight:800;color:var(--accent,#2563eb)' }, '›'));
          })) : h('p', {}, 'Fiches en cours de préparation (relecture en cours).')));
    };
    draw();
    return page;
  }

  function renderOne(id) {
    const page = h('div', { class: 'page' });
    const draw = function () {
      const all = fiches('all'), i = all.findIndex(function (f) { return f.id === id; }), f = all[i];
      if (!f) { page.replaceChildren(h('p', {}, 'Fiche introuvable.')); return; }
      const prev = all[i - 1], next = all[i + 1];
      page.replaceChildren(
        h('a', { href: '#/synthese', class: 'secondary', style: 'text-decoration:none' }, '← Fiches synthèse'),
        h('div', { style: 'margin-top:8px' }, card(f, true, draw)),
        h('div', { class: 'sy-row', style: 'justify-content:space-between' },
          prev ? h('a', { class: 'btn btn--sm btn--ghost', href: '#/synthese/' + encodeURIComponent(prev.id) }, '‹ ' + prev.title.slice(0, 28)) : h('span', {}),
          next ? h('a', { class: 'btn btn--sm btn--primary', href: '#/synthese/' + encodeURIComponent(next.id) }, next.title.slice(0, 28) + ' ›') : null));
    };
    draw();
    return page;
  }

  function render(params, query) {
    styles();
    const id = params && params.id;
    const el = id && bank()[id] ? renderOne(id) : renderList(query || {});
    return { el: el, title: 'Fiches synthèse' };
  }
  CARDIO.views.synth = { render: render, available: function () { return Object.keys(bank()).length > 0; }, has: function (id) { return !!bank()[id]; } };
})();
