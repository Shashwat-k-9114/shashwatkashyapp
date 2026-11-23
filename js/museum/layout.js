/**
 * THE HALL OF FAME — a cathedral of systems.
 * Eight distinct spaces along one walk (−Z). No picture-on-wall gallery: every space has its own
 * architecture and its own way of showing the work. All content comes from js/data/profile.js.
 *
 * Exhibit mounts:
 *  strata    — the capabilities sculpture (three stacked glass layers)
 *  monolith  — freestanding edge-lit glass slab with painted content (experience)
 *  screen    — a live site floating on a beam of light above a brass label post
 *  hologram  — a system's architecture as a 3D node graph with data pulses, over a lab table
 *  lectern   — the paper, lying open
 *  metric    — a number floating in light (orbiting the research sculpture)
 *  card      — an archive card on the spiral of the Vault
 *  trophy    — gold on a plinth under the oculus
 *  stele     — a standing slab (degrees, certification, Trailhead, leadership, sports)
 *  books     — anthologies floating over the reading table
 *  parchment — a floating painted sheet
 */
import * as D from '../data/profile.js';

export const EYE = 1.65;

/** Spaces — each with a type that tells world.js how to build it. */
export const spaces = [
  { id: 'nave', line: 'Where the light begins', title: 'The Nave', numeral: '00', type: 'nave', z0: 6, z1: -24, width: 12, height: 9, color: '#f0cf8e', mood: 0.6 },
  { id: 'time', line: 'Every role, in the order it happened', title: 'The Corridor of Time', numeral: '01', type: 'corridor', z0: -24, z1: -54, width: 8, height: 5.2, color: '#f0cf8e', mood: 0.3 },
  { id: 'amphi', line: 'Twenty-plus systems, live, in a ring of light', title: 'The Amphitheatre', numeral: '02', type: 'rotunda', center: [0, -66], radius: 10, height: 6.5, gap: 22, color: '#7b9bff', mood: 0.2 },
  { id: 'lab', line: 'Five systems, projected as architecture', title: 'The Laboratory', numeral: '03', type: 'lab', z0: -78, z1: -100, width: 15, height: 5, color: '#5d86ff', mood: 0.4 },
  { id: 'orrery', line: 'A paper, set in motion', title: 'The Orrery', numeral: '04', type: 'dome', center: [0, -110], radius: 8, height: 8, gap: 28, color: '#f2a65a', mood: 0.8 },
  { id: 'vault', line: 'Fourteen projects, rising', title: 'The Vault', numeral: '05', type: 'tower', center: [0, -126], radius: 6, height: 13, gap: 44, color: '#9fb6ff', mood: 0.5 },
  { id: 'sanctum', line: 'Honours, under the oculus', title: 'The Sanctum', numeral: '06', type: 'sanctum', center: [0, -143], radius: 9, height: 11, gap: 24, color: '#ffd58a', mood: 1 },
  { id: 'scriptorium', line: 'The written word — and the way out', title: 'The Scriptorium', numeral: '07', type: 'scriptorium', z0: -153, z1: -168, width: 10, height: 5.5, color: '#ffcf96', mood: 0.2 },
];

// ── content helpers ───────────────────────────────────────────────────────
const I = D.identity, [MQ, AA] = D.experience, CAP = D.capabilities, R = D.research, E = D.earlier.items;
const C = (id) => D.clients.find((c) => c.id === id) || D.institutional.items.find((c) => c.id === id);
const TALL = new Set(['emv', 'travnexa', 'kashti-educare', 'kashti-adventures', 'dr-naman', 'careerspoc', 'campusgarh', 'vmm', 'palmist', 'driving', 'radiant', 'burgeon', 'bharat', 'sathi', 'ankit', 'iciem', 'tedx', 'mca', 'ctrl', 'pinaqtech', 'carbon', 'highland', 'regal', 'tristar']);
const site = (key) => ({ img: `assets/sites/${key}-1440.webp`, large: `assets/sites/${key}-1440.webp`, ...(TALL.has(key) ? { tall: `assets/sites/tall/${key}.webp` } : {}) });
const clientDetail = (c) => ({ kicker: `Client ${c.id} · ${c.sector}`, title: c.name,
  meta: [['Code', c.code], ...(c.status || []), ...(c.tags ? [['Scope', c.tags]] : [])], paras: Array.isArray(c.text) ? c.text : [c.text], links: [c.link, c.extra].filter(Boolean) });
const sysDetail = (s) => ({ kicker: `${s.year} · ${s.status}`, title: s.name, meta: [['Kind', s.kind], ['Stack', s.stack], ...(s.tags ? [['Features', s.tags]] : [])], bullets: s.bullets, flow: s.flow, figures: s.figures, links: s.link ? [s.link] : [] });
const researchDetail = () => ({ kicker: R.venue, title: R.title, meta: [['Conference', R.conference], ['Awards', R.awards.join(' · ')], ...R.metrics.map(([v, l]) => [l, v])], bullets: R.method, flow: R.flow, links: [R.app] });
const polar = (sp, deg, r, y = 0) => { const a = deg * Math.PI / 180; return [sp.center[0] + Math.sin(a) * r, y, sp.center[1] - Math.cos(a) * r]; };
const S = (id) => spaces.find((s) => s.id === id);

// ── The hang ─────────────────────────────────────────────────────────────
const amphi = S('amphi'), orrery = S('orrery'), vault = S('vault'), sanctum = S('sanctum');
const ring = [['01', 'emv'], ['01', 'travnexa', 'TravNexa Global — B2B portal'], ['02', 'kashti-educare'], ['03', 'kashti-adventures'], ['04', 'dr-naman'], ['05', 'careerspoc'], ['06', 'campusgarh'], ['07', 'vmm'], ['08', 'palmist'], ['09', 'driving'],
  ['10', 'radiant'], ['11', 'burgeon'], ['12', 'bharat'], ['13', 'sathi'], ['14', 'ankit'], ['I.01', 'iciem'], ['I.02', 'tedx'], ['I.03', 'mca'], ['I.04', 'ctrl']];
const ringAngle = (i) => (i < 10 ? -152 + i * 13.5 : 30 + (i - 10) * 13.5); // gap at 0° for the exit, at 180° for the entry

const mono = (o) => ({ mount: 'monolith', theme: 'glass', ...o });
const monoItem = (x, i, side, z) => mono({ id: `ex-${i}`, room: 'time', pos: [side * 2.3, 0, z], face: [side * 0.6, z + 3.2], w: 1.35, h: 2.0, title: `${x.org}`, kind: `${x.role} · ${x.period}`,
  poster: { kicker: x.period, title: x.org.replace(/, BIT Mesra$/, ''), sub: x.role, lines: [x.tag] },
  detail: { kicker: `${x.period} · ${x.tag}`, title: x.org, meta: [['Role', x.role]], paras: [x.text], links: x.link ? [x.link] : [] } });

export const exhibits = [
  // 00 · THE NAVE — name in light, capabilities as sculpture
  { id: 'capabilities', room: 'nave', mount: 'strata', pos: [0, 0, -19], title: 'Capabilities', kind: 'Applied · Application · Foundation',
    detail: { kicker: 'The Nave · Capabilities', title: 'Capabilities', paras: [CAP.note], groups: CAP.layers.map((L) => ({ name: `${L.name} layer`, items: L.codes.map((c) => [c, CAP.groups[c].title, CAP.groups[c].items]) })) } },

  // 01 · CORRIDOR OF TIME — monoliths along the years
  monoItem(E[4], 0, -1, -28.5), // CodSoft 2023
  monoItem(E[3], 1, 1, -30.5),  // DST app 2023–24
  monoItem(E[5], 2, -1, -32.5), // campus roles
  monoItem(E[2], 3, 1, -35.5),  // Furnish Me 2025
  monoItem(E[1], 4, -1, -37.5), // Oohr 2025
  { id: 'pinaqtech', room: 'time', mount: 'screen', pos: [2.3, 0, -39.6], face: [0.6, -36.4], w: 1.7, ...site('pinaqtech'), title: 'Pinaqtech — company website', kind: 'Full-Stack Developer Intern · May – Aug 2025', label: ['2025', 'Pinaqtech'],
    detail: { kicker: 'May 2025 – Aug 2025 · Remote · Full Stack', title: 'Pinaqtech', meta: [['Role', 'Full-Stack Developer Intern']], paras: [E[0].text], links: [E[0].link] } },
  mono({ id: 'aa2it', room: 'time', pos: [-2.25, 0, -43.4], face: [-0.4, -40], w: 1.9, h: 2.75, title: AA.org, kind: AA.role,
    poster: { kicker: `${AA.period} · ${AA.place}`, title: 'AA2IT India', sub: 'Intern → Full-time (PPO) → Consultant', lines: AA.roles.map((r) => [r.period, r.title]) },
    detail: { kicker: `${AA.period} · ${AA.place} · ${AA.type}`, title: AA.org, meta: [['Path', 'Intern → Full-time (PPO) → Consultant']], timeline: AA.timeline, roles: AA.roles } }),
  { id: 'aa2it-holo', room: 'time', mount: 'hologram', pos: [2.25, 0, -45.6], face: [0.4, -42.4], small: true, title: 'FMCG DMS + SFA on Salesforce', kind: 'AA2IT · Dec 2025 – May 2026',
    nodes: ['Manufacturer', 'Distributor', 'Retailer', 'Available', 'Reserved', 'Allocated', 'Damaged'], edges: [[0, 1], [1, 2], [3, 4], [4, 5], [5, 6], [1, 4]],
    detail: { kicker: 'AA2IT · Dec 2025 – May 2026', title: 'FMCG Distribution Management + Sales Force Automation', bullets: AA.roles[2].bullets } },
  mono({ id: 'minqro', room: 'time', pos: [-2.25, 0, -49.6], face: [-0.4, -46.2], w: 1.9, h: 2.75, title: MQ.org, kind: MQ.role,
    poster: { kicker: `${MQ.period} · ${MQ.place}`, title: MQ.org, sub: MQ.role, stats: [['MCP', 'Agent access layer'], ['46', 'Backend tests']] },
    detail: { kicker: `${MQ.period} · ${MQ.place}`, title: MQ.org, meta: [['Role', MQ.role], ['Engagement', MQ.type]], bullets: MQ.bullets, flow: MQ.flow } }),
  { id: 'minqro-holo', room: 'time', mount: 'hologram', pos: [2.25, 0, -51.4], face: [0.4, -48.2], small: true, title: 'Agent access layer', kind: 'MinQro · MCP tool interfaces',
    nodes: MQ.flow, edges: [[0, 1], [1, 2], [2, 3]],
    detail: { kicker: 'MinQro Technologies · Figure', title: 'Agent access layer', paras: ['LLM agents reach the enterprise fund-operations platform only through MCP tools with structured query contracts — authenticated, scoped, rate-limited and CORS-allowlisted.'], flow: MQ.flow, bullets: [MQ.bullets[2], MQ.bullets[3]] } },

  // 02 · THE AMPHITHEATRE — live sites in a ring of light, the sector map on the floor
  ...ring.map(([id, key, title], i) => { const c = C(id), a = ringAngle(i);
    return { id: `site-${key}`, room: 'amphi', mount: 'screen', pos: polar(amphi, a, 7.6), face: amphi.center, w: 1.62, ...site(key), angle: a,
      title: title || c.name, kind: c.sector, label: [id, (title || c.name).split(' — ')[0]], detail: clientDetail(c) }; }),
  { id: 'practice', room: 'amphi', mount: 'floorhub', pos: [amphi.center[0], 0, amphi.center[1]], title: 'Convo & Connect · the sector map', kind: '20+ deployments · 11 sectors',
    detail: { kicker: `${D.practice.period} · Independent practice`, title: 'Convo & Connect', meta: [['Role', D.practice.role]], paras: [D.practice.firm.line, ...D.practice.text, 'Client 15 — Bespoke professional portfolios (5 clients): ' + C('15').text[0]], rows: D.practice.sectors.map((s) => [s.name, s.ids.join(' · ')]), links: [D.practice.firm.link] } },
  // the gateway: the firm's mark and its live site flank the way in
  { id: 'firm-mark', room: 'amphi', mount: 'emblem', pos: polar(amphi, -167, 7.6), face: amphi.center, title: 'Convo & Connect', kind: 'Independent practice · convoandconnect.com', logo: D.practice.firm.logo,
    detail: { kicker: 'Independent practice · global technology firm', title: 'Convo & Connect', paras: [D.practice.firm.line, ...D.practice.text], links: [D.practice.firm.link] } },
  { id: 'site-convo', room: 'amphi', mount: 'screen', pos: polar(amphi, 155, 7.6), face: amphi.center, w: 1.62, ...site('convo'), title: 'Convo & Connect — live', kind: 'Global technology firm · convoandconnect.com', label: ['convoandconnect.com', 'Convo & Connect'],
    detail: { kicker: 'Independent practice · global technology firm', title: 'convoandconnect.com', paras: [D.practice.firm.line], links: [D.practice.firm.link] } },
  // the upper tier above the way out: now building, 2026
  ...[['16', 'highland', -40], ['17', 'libra', -20], ['18', 'regal', 0], ['19', 'tristar', 20]].map(([id, key, a]) => { const c = C(id);
    return { id: `site-${key}`, room: 'amphi', mount: 'screen', pos: polar(amphi, a, 8.7), face: amphi.center, lift: 3.55, w: 1.62, ...site(key), title: c.name, kind: c.sector, label: [`${id} · 2026`, c.name], detail: { ...clientDetail(c), kicker: `Client ${c.id} · ${c.sector} · Now building` } }; }),
  { id: 'site-women-voyagers', room: 'amphi', mount: 'screen', pos: polar(amphi, 40, 8.7), face: amphi.center, lift: 3.55, w: 1.62, ...site('women-voyagers'), title: 'Women Voyagers', kind: C('20').sector, label: ['20 · 2026', 'Women Voyagers'], detail: { ...clientDetail(C('20')), kicker: `Client 20 · ${C('20').sector} · Now building` } },

  // 03 · THE LABORATORY — systems as holograms over tables
  ...D.systems.map((s, i) => ({ id: `sys-${i}`, room: 'lab', mount: 'hologram', pos: [[-3.6, 3.6, -3.6, 3.6, 0][i], 0, [-82, -84.5, -88.5, -91, -95.6][i]], face: [0, [-79, -81.5, -85.5, -88, -92][i]],
    title: s.name, kind: `${s.kind} · ${s.year}`, nodes: s.flow, edges: s.flow.slice(1).map((_, k) => [k, k + 1]), figures: s.figures, stack: s.stack, status: s.status, year: s.year, detail: sysDetail(s) })),
  { id: 'skyvault-live', room: 'lab', mount: 'screen', pos: [-6.4, 0, -82], face: [-3.0, -80], w: 1.7, ...site('skyvault'), title: 'SkyVault — live', kind: 'File sharing platform · 2024', label: ['2024', 'SkyVault'], detail: sysDetail(D.systems[0]) },

  // 04 · THE ORRERY — the paper, the curve, the numbers
  { id: 'paper', room: 'orrery', mount: 'lectern', pos: [0, 0, orrery.center[1] + 1.2], title: R.title, kind: R.venue, detail: researchDetail() },
  ...R.metrics.map(([v, l], i) => ({ id: `metric-${i}`, room: 'orrery', mount: 'metric', pos: polar(orrery, [-58, -20, 20, 58][i], 5.2, 2.5), face: orrery.center, value: v, label: l, title: `${v} — ${l}`, kind: 'Result', detail: researchDetail() })),
  { id: 'carbon', room: 'orrery', mount: 'screen', pos: polar(orrery, -100, 6.4), face: orrery.center, w: 1.9, ...site('carbon'), title: 'Carbon.ESG — deployed', kind: 'Flask · ESG dashboards · PDF certificates', label: ['ICIEM', 'Carbon.ESG'], detail: researchDetail() },
  { id: 'method', room: 'orrery', mount: 'hologram', pos: polar(orrery, 100, 5.6), face: orrery.center, small: true, title: 'Method — adaptive blend', kind: 'Hybrid estimator', nodes: R.flow, edges: R.flow.slice(1).map((_, k) => [k, k + 1]), detail: researchDetail() },

  // 05 · THE VAULT — the archive spiral
  ...D.archive.map((a, i) => { const ang = 120 + i * 22, y = 1.1 + i * 0.4; return { id: `card-${i}`, room: 'vault', mount: 'card', pos: polar(vault, ang, 2.55, y), angle: ang, title: a.name, kind: `${a.code} · ${a.year}`,
    poster: { kicker: `${a.code} · ${a.year}`, title: a.name, sub: a.stack, titleLines: 3 },
    detail: { kicker: `Archive · ${a.code} · ${a.year}`, title: a.name, meta: [['Stack', a.stack]], paras: [a.text], links: a.link ? [a.link] : [] } }; }),
  { id: 'f1', room: 'vault', mount: 'screen', pos: polar(vault, -60, 3.6), face: vault.center, w: 1.6, ...site('f1'), title: 'F1 Oracle — live', kind: 'Python · Streamlit · Random Forest', label: ['ML', 'F1 Oracle'],
    detail: { kicker: 'Archive · ML · 2025', title: 'F1 Oracle', meta: [['Stack', 'Python / Streamlit / Random Forest']], paras: [D.archive[3].text], links: [D.archive[3].link] } },
  { id: 'also', room: 'vault', mount: 'parchment', pos: polar(vault, 60, 3.6, 1.75), face: vault.center, w: 1.5, h: 1.25, theme: 'card', title: 'Also built · Web experiences', kind: '5 more works',
    poster: { kicker: 'Archive · 5 more works', title: 'Also built', lines: [...D.alsoBuilt.map((a) => a.name), ...D.webExperiences.map((a) => a.name)] },
    detail: { kicker: 'Archive', title: 'Also built · Additional web experiences', rows: [...D.alsoBuilt.map((a) => [a.code, a.name, a.stack]), ...D.webExperiences.map((a) => [`${a.code} · ${a.year}`, a.name, `${a.stack}. ${a.text}`])] } },

  // 06 · THE SANCTUM — trophies under the oculus, stelae in a ring
  ...D.awards.map((a, i) => ({ id: `trophy-${i}`, room: 'sanctum', mount: 'trophy', pos: polar(sanctum, [-38, 0, 38][i], 2.2), variant: i, title: a.title, kind: a.tag, detail: { kicker: a.tag, title: a.title, paras: [a.text] } })),
  ...[
    { id: 'mca', poster: { kicker: 'BIT Mesra · 2024 – 2026', title: 'Master of Computer Applications', stats: [['8.13', 'CGPA'], ['9.0', 'Final SGPA']] }, theme: 'ivory', title: D.education[0].degree, kind: D.education[0].period, detail: { kicker: D.education[0].period, title: D.education[0].degree, meta: [['Institution', D.education[0].school], ['Result', D.education[0].grade]] } },
    { id: 'bca', poster: { kicker: 'BIT Mesra · 2021 – 2024', title: 'Bachelor of Computer Applications', stats: [['7.76', 'CGPA']] }, theme: 'ivory', title: D.education[1].degree, kind: D.education[1].period, detail: { kicker: D.education[1].period, title: D.education[1].degree, meta: [['Institution', D.education[1].school], ['Result', D.education[1].grade]] } },
    { id: 'cert', poster: { kicker: `Salesforce Certified · ${D.certification.issued}`, title: 'Agentforce Specialist', lines: [['Credential ID', D.certification.id]] }, theme: 'ivory', title: D.certification.title, kind: D.certification.issued, detail: { kicker: 'Certification', title: D.certification.title, meta: [['Issuer', D.certification.issuer], ['Issued', D.certification.issued], ['Credential ID', D.certification.id]] } },
    { id: 'trailhead', poster: { kicker: 'Salesforce Trailhead', title: 'Expeditioner', sub: 'Agentblazer Innovator 2025', stats: D.trailhead.stats }, theme: 'marble', title: 'Salesforce Trailhead', kind: D.trailhead.rank, detail: { kicker: 'Salesforce Trailhead', title: D.trailhead.rank, meta: D.trailhead.stats.map(([n, l]) => [l, n]) } },
    { id: 'leadership', poster: { kicker: 'Build · Lead · Organise · Mentor · Edit', title: 'Leadership', lines: D.leadership.rows.map((r) => r.role.replace(/ \(.*\)$/, '')) }, theme: 'marble', title: 'Leadership & activities', kind: 'Build · Lead · Organise · Mentor · Edit', detail: { kicker: 'The Sanctum', title: 'Leadership & activities', leadership: true } },
    { id: 'sports', poster: { kicker: 'BIT Noida inter-college', title: 'Gold ×3 · Silver ×1', lines: [...D.leadership.sports.gold.map((x) => ['Gold', x]), ...D.leadership.sports.silver.map((x) => ['Silver', x])] }, theme: 'marble', title: 'Sports', kind: D.leadership.sports.note, detail: { kicker: 'Sports', title: 'BIT Noida inter-college competitions', meta: [['Gold', D.leadership.sports.gold.join(', ')], ['Silver', D.leadership.sports.silver.join(', ')]] } },
  ].map((s, i) => ({ ...s, room: 'sanctum', mount: 'stele', pos: polar(sanctum, [-118, -92, -66, 66, 92, 118][i], 7.0), face: sanctum.center, w: 1.45, h: 2.1 })),

  // 07 · THE SCRIPTORIUM — books in the air, the written word, the way out
  { id: 'books', room: 'scriptorium', mount: 'books', pos: [-2.6, 0, -158], title: 'Anthologies', kind: '3 volumes',
    detail: { kicker: 'Publications & writing', title: 'Anthologies · 3 volumes', paras: ['Be Limitless (World Book Fair 2025, New Delhi); Chromatic Currents V3; Golden Realms V4.'] } },
  { id: 'writing', room: 'scriptorium', mount: 'parchment', pos: [2.9, 1.75, -158.4], face: [0, -156], w: 1.7, h: 1.6, theme: 'paper', title: 'Publications & writing', kind: 'Research · anthologies · periodicals',
    poster: { kicker: 'Publications & writing', title: 'The written word', lines: [['2026 · ICIEM', 'Best Paper — hybrid carbon estimation'], ['2025 · Anthologies', 'Be Limitless · Chromatic Currents · Golden Realms'], ['Periodicals', 'Poetry & essays in four venues']] },
    detail: { kicker: 'Publications & writing', title: 'The written word', rows: D.writing.map((w) => [w.when, w.kind, w.text.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&')]) } },
  { id: 'summary', room: 'scriptorium', mount: 'parchment', pos: [-3.1, 1.85, -162.6], face: [0, -160], w: 1.7, h: 1.5, theme: 'paper', title: 'In summary', kind: 'Master Profile · 2026',
    poster: { kicker: 'Master Profile · 2026', title: I.name, sub: 'Enterprise software, AI & agentic systems, Salesforce — scoped, built and shipped end to end.', foot: '◇  Read the summary' },
    detail: { kicker: I.edition, title: I.name, paras: [I.summary], meta: I.contact.map((c) => [c.k, c.v]), links: [{ label: 'Download the Master Profile (PDF)', href: I.pdf }] } },

  // ✦ THE READING ROOM — unmarked, beside the way out. For the curious.
  { id: 'secret-door', room: 'scriptorium', mount: 'door', pos: [4.98, 0, -165.2], title: 'An unmarked door', kind: 'For the curious', secret: true,
    detail: { kicker: 'For the curious', title: 'An unmarked door' } },
  { id: 'secret-note', room: 'scriptorium', mount: 'parchment', pos: [12, 1.9, -167.3], face: [12, -160], w: 2.0, h: 1.5, theme: 'paper', title: 'The reading room', kind: 'You found it', secret: true,
    poster: { kicker: 'You found it', title: 'The reading room', sub: 'Most people walk straight into the light. You looked at the walls. Thank you for looking closely.', foot: '◇  Open the words' },
    detail: { kicker: 'The reading room', title: 'Words, outside the work', rows: D.writing.map((w) => [w.when, w.kind, w.text.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&')]), paras: ['Be Limitless (World Book Fair 2025, New Delhi); Chromatic Currents V3; Golden Realms V4.'] } },
  { id: 'secret-books', room: 'scriptorium', mount: 'books', pos: [9.6, 0, -164.6], title: 'Anthologies', kind: '3 volumes', secret: true,
    detail: { kicker: 'Publications & writing', title: 'Anthologies · 3 volumes', paras: ['Be Limitless (World Book Fair 2025, New Delhi); Chromatic Currents V3; Golden Realms V4.'] } },
];

/** The walk — positions & gaze. Rotunda views stand inside the ring and face the arc. */
const inRing = (sp, deg, r = 3.0, y = 1.68) => polar(sp, deg, r, y);
const atRing = (sp, deg, r, y) => polar(sp, deg, r, y);
export const stops = [
  { room: 'nave', pos: [0, 1.7, 5], look: [0, 4.4, -20], caption: 'Enter the light' },
  { room: 'nave', pos: [0, 1.9, -1.5], look: [0, 4.75, -11], caption: 'Shashwat Kashyap' },
  { room: 'nave', pos: [1.3, 2.35, -13.4], look: [0.2, 1.75, -19], caption: 'Capabilities — three layers', compact: { pos: [0.4, 2.6, -10.6], look: [0.2, 1.9, -19] } },
  { room: 'time', pos: [0, 1.7, -25.5], look: [0, 1.4, -40], caption: 'The Corridor of Time — 2023' },
  { room: 'time', pos: [0, 1.7, -27.2], look: [0, 1.4, -32.5], caption: 'CodSoft · DST App · Campus roles' },
  { room: 'time', pos: [0, 1.7, -33.0], look: [0, 1.4, -38.5], caption: 'Furnish Me · Oohr · Pinaqtech — 2025' },
  { room: 'time', pos: [0, 1.75, -38.4], look: [0, 1.5, -45], caption: 'AA2IT — Dec 2025 → present', compact: { pos: [0.3, 1.75, -39.2], look: [-2.25, 1.6, -43.4] } },
  { room: 'time', pos: [0, 1.75, -44.4], look: [0, 1.5, -51], caption: 'MinQro — Aug 2026 → present', compact: { pos: [0.3, 1.75, -45.4], look: [-2.25, 1.6, -49.6] } },
  { room: 'amphi', pos: atRing(amphi, 180, 6.0, 2.3), look: [amphi.center[0], 1.6, amphi.center[1]], caption: 'The Amphitheatre — 20+ deployments' },
  { room: 'amphi', pos: [amphi.center[0] + 0.4, 1.9, amphi.center[1] + 3.0], look: [amphi.center[0] + 0.75, 2.0, amphi.center[1] + 7.2], caption: 'Convo & Connect — the practice, and its home', compact: { pos: [amphi.center[0] - 0.6, 1.95, amphi.center[1] + 3.6], look: [amphi.center[0] - 1.6, 2.1, amphi.center[1] + 7.4] } },
  { room: 'amphi', pos: atRing(amphi, 180, 3.2, 5.2), look: [amphi.center[0], 0, amphi.center[1] - 0.2], caption: 'The sector map — Convo & Connect' },
  ...[[-138.5, 'EaseMyVacations · TravNexa · Kashti Educare'], [-98, 'Kashti Adventures · Dr. Naman · CareerSpoc'], [-51, 'CampusGarh · Varsha Mangal · Palmist Bajrang · Expert Driving'], [124.5, 'TEDx BIT Noida · MCA Placement · Ctrl+Alt+Elite'], [84, 'Project Sathi · Ankit Raj Ojha · ICIEM'], [43.5, 'Radiant Education · Burgeon · Bharat Consultancy']]
    .map(([d, cap]) => ({ room: 'amphi', pos: inRing(amphi, d, Math.abs(d) === 51 ? 2.6 : 3.1), look: atRing(amphi, d, 7.6, 1.85), caption: cap })),
  { room: 'amphi', pos: atRing(amphi, 180, 1.2, 2.1), look: atRing(amphi, 0, 8.7, 3.2), caption: 'Now building — 2026' },
  { room: 'amphi', pos: atRing(amphi, -30, 4.3, 2.7), look: atRing(amphi, -30, 8.7, 3.5), caption: 'Highland Realty · Libra Groups' },
  { room: 'amphi', pos: atRing(amphi, 20, 3.9, 2.7), look: atRing(amphi, 20, 8.7, 3.5), caption: 'The Regal Inn · TriStar 1947 · Women Voyagers' },
  { room: 'lab', pos: [0, 2.2, -79.5], look: [0, 1.4, -92], caption: 'Five systems, projected' },
  { room: 'lab', pos: [-1.0, 1.9, -79.2], look: [-4.6, 1.5, -82], caption: 'SkyVault — live & in model' },
  { room: 'lab', pos: [0.7, 1.85, -80.9], look: [3.6, 1.75, -84.5], caption: 'AI Interviewer' },
  { room: 'lab', pos: [-0.7, 1.85, -84.9], look: [-3.6, 1.75, -88.5], caption: 'File Vault' },
  { room: 'lab', pos: [0.7, 1.85, -87.4], look: [3.6, 1.75, -91], caption: 'CapitalFlow' },
  { room: 'lab', pos: [0, 1.9, -91.2], look: [0, 1.85, -95.6], caption: 'Nagrik NCR' },
  { room: 'orrery', pos: atRing(orrery, 180, 6.6, 1.8), look: [orrery.center[0], 3.0, orrery.center[1]], caption: 'A paper, set in motion' },
  { room: 'orrery', pos: atRing(orrery, 180, 2.5, 2.3), look: [0, 0.95, orrery.center[1] + 1.2], caption: 'The paper — Best Paper, ICIEM 2026' },
  { room: 'orrery', pos: atRing(orrery, 180, 1.2, 1.8), look: atRing(orrery, 0, 5.2, 2.6), caption: 'R² 0.9757 · MAPE 5.51% · 90.25% · 8' },
  { room: 'orrery', pos: inRing(orrery, -100, 2.8), look: atRing(orrery, -100, 6.4, 1.9), caption: 'Carbon.ESG, deployed' },
  { room: 'orrery', pos: inRing(orrery, 100, 2.6), look: atRing(orrery, 100, 5.6, 1.6), caption: 'Method' },
  { room: 'vault', pos: atRing(vault, 180, 5.4, 1.8), look: [vault.center[0], 4.6, vault.center[1]], caption: 'The Vault — the archive rises' },
  { room: 'vault', pos: atRing(vault, -60, 0.8, 1.7), look: atRing(vault, -60, 3.6, 1.7), caption: 'F1 Oracle, live' },
  { room: 'vault', pos: atRing(vault, 60, 1.5, 1.75), look: atRing(vault, 60, 3.6, 1.75), caption: 'Also built · web experiences' },
  ...[[142, 1.5, 'MedAI · AI-Enabled CRM · Enterprise AI Chatbot'], [-152, 2.7, 'F1 Oracle · EV Battery Twin · PlantGuard AI'], [-86, 3.9, 'ClarifAI · CineMatch AI · Fake News Detector'], [-20, 5.1, 'ICU Mortality · LifeCompass · Timetable'], [35, 6.1, 'GradLink · Alfred']]
    .map(([d, y, cap]) => ({ room: 'vault', pos: atRing(vault, d, 4.9, y + 0.55), look: atRing(vault, d, 2.55, y + 0.15), lift: y + 0.55 - 1.65, caption: cap })),
  { room: 'sanctum', pos: atRing(sanctum, 180, 8.0, 1.8), look: [0, 2.8, sanctum.center[1]], caption: 'Honours, under the oculus' },
  { room: 'sanctum', pos: atRing(sanctum, 180, 4.2, 1.55), look: [0, 1.2, sanctum.center[1] - 1.6], caption: 'Awards & scholarships' },
  { room: 'sanctum', pos: inRing(sanctum, -92, 3.0), look: atRing(sanctum, -92, 7.0, 1.6), caption: 'MCA · BCA · Agentforce Specialist' },
  { room: 'sanctum', pos: inRing(sanctum, 92, 3.0), look: atRing(sanctum, 92, 7.0, 1.6), caption: 'Trailhead · Leadership · Sports' },
  { room: 'scriptorium', pos: [0, 1.7, -154.6], look: [0, 1.6, -168], caption: 'The written word' },
  { room: 'scriptorium', pos: [0.2, 1.75, -156.3], look: [-2.6, 1.55, -158.2], caption: 'The anthologies' },
  { room: 'scriptorium', pos: [1.0, 1.75, -156.8], look: [2.9, 1.7, -158.4], caption: 'Publications & writing' },
  { room: 'scriptorium', pos: [-1.3, 1.8, -161.0], look: [-3.1, 1.8, -162.6], caption: 'In summary' },
  { room: 'scriptorium', pos: [0, 1.7, -161.4], look: [0, 2.2, -168], caption: 'The way out' },
  { room: 'scriptorium', pos: [0, 1.7, -174.5], look: [0, 1.75, -184], caption: 'Into the light', contact: true, light: true },
  { room: 'scriptorium', pos: [10.6, 1.75, -161.2], look: [11.6, 1.7, -167.3], caption: 'The reading room — you found it', secret: true },
];
export const LAST_PUBLIC = stops.length - 2; // the secret view sits past the end of the walk

export const roomStops = spaces.map((r) => stops.findIndex((s) => s.room === r.id));
export const rooms = spaces; // alias for the HUD
