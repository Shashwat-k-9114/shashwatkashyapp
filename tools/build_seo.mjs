/**
 * SEO · GEO · AI-search layer, generated from js/data/profile.js (one source of truth).
 *   node tools/build_seo.mjs [https://your-domain]   (default: the www host, which serves 200)
 * Writes: <head> meta + JSON-LD into index.html and profile.html, a crawlable text guide of the hall
 * (the 3D content as real HTML), robots.txt, sitemap.xml, llms.txt, llms-full.txt, humans.txt, site.webmanifest.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const D = await import(pathToFileURL(join(ROOT, 'js/data/profile.js')).href);
const SITE = (process.argv[2] || 'https://www.shashwatkashyap.com').replace(/\/$/, '');
const TODAY = new Date().toISOString().slice(0, 10);
const I = D.identity, [MQ, AA] = D.experience, R = D.research;
const strip = (s) => String(s ?? '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ');
const esc = (s) => strip(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const txt = (t) => (Array.isArray(t) ? t.map(strip).join(' ') : strip(t));
const web = (k) => I.contact.find((c) => c.k === k)?.href;
const sameAs = [web('LinkedIn'), web('GitHub')].filter(Boolean);
const OG = `${SITE}/assets/og/og-hall.jpg`;
const roles = I.disciplines.map((d) => d.label);
const clients = [...D.clients, ...D.institutional.items];
const skills = [...new Set(Object.values(D.capabilities.groups).flatMap((g) => g.items.map((x) => strip(x).split(' (')[0])))];

// ── Facts, written once, reused by meta, FAQ, llms.txt ─────────────────────
const oneLine = `${I.name} is a software engineer in ${I.location} building enterprise AI integrations (MCP tool interfaces for LLM agents), Salesforce implementations and full-stack products — ${roles.join(', ')}.`;
const desc = `${I.name}, AI engineer in ${I.location.split(',')[0]}: MCP tools for LLM agents, Salesforce Agentforce Specialist, full-stack. Open to freelance and consulting work.`;
const AAnow = AA.roles[0];
// Services: each one is backed by work shown in the hall.
const services = [
  ['AI agent and LLM integration', 'MCP tool interfaces, tool calling with structured contracts, document ingestion and retrieval pipelines'],
  ['Salesforce implementation', 'custom objects and data modelling, Flow, Lightning Apps, reports, role-based security, Revenue Cloud Advanced'],
  ['Full-stack web application development', 'Next.js, React, Node.js, FastAPI, Flask, PostgreSQL, MongoDB'],
  ['Business website design and development', 'client, institutional and event sites, CMS, enquiry and booking flows, 3D web experiences'],
];
const pubs = D.writing.slice(1).map((w) => `${strip(w.kind)}: ${strip(w.text)}`).join(' ');
const faq = [
  [`Can I hire ${I.name} as a freelancer or consultant?`, `Yes. ${I.first} works as an independent software consultant and is open to engagements: ${services.map(([n]) => n.toLowerCase().replace('ai agent and llm', 'AI agent and LLM').replace('salesforce', 'Salesforce')).join(', ')}. Contact ${I.contact[0].v}.`],
  [`Is ${I.name} also a writer?`, `Yes, of poetry, essays and research. ${pubs} Research paper: "${strip(R.title)}" (ICIEM 2026).`],
  [`Who is ${I.name}?`, `${oneLine} ${strip(I.summary)}`],
  [`What does ${I.first} work on now?`, `${MQ.role} at ${MQ.org} (${MQ.period}, ${MQ.place}): ${strip(MQ.bullets[0])} He is also ${AAnow.title} at ${AA.org} (since ${AAnow.period.split(' – ')[0]}).`],
  [`Which Salesforce credentials does ${I.first} hold?`, `${D.certification.title}, issued by ${D.certification.issuer} in ${D.certification.issued} (credential ID ${D.certification.id}); Trailhead ${D.trailhead.rank} with ${D.trailhead.stats.map(([n, l]) => `${n} ${l.toLowerCase()}`).join(', ')}.`],
  [`What client work has ${I.first} delivered?`, `Through his independent practice ${D.practice.founder ? `(${strip(D.practice.founder)})` : ''} he has delivered 20+ deployments across 8+ sectors, including ${clients.slice(0, 10).map((c) => c.name).join(', ')} and more.`],
  [`What research has ${I.first} published?`, `"${strip(R.title)}" — ${strip(R.venue)}, ${strip(R.conference)}. Awards: ${R.awards.map(strip).join('; ')}. Results: ${R.metrics.map(([v, l]) => `${v} ${l}`).join('; ')}.`],
  [`What is ${I.first} ${I.last}'s tech stack?`, Object.values(D.capabilities.groups).map((g) => `${g.title}: ${g.items.map(strip).join(', ')}`).join('. ') + '.'],
  [`What has ${I.first} ${I.last} built?`, D.systems.map((x) => `${x.name} (${strip(x.kind)}; ${strip(x.stack)})`).join('; ') + `.`],
  [`What did ${I.first} study?`, D.education.map((e) => `${e.degree}, ${e.school} (${e.period}), ${e.grade}`).join('; ') + '.'],
  [`Where is ${I.first} based and how can I contact him?`, `${I.location}. Email ${I.contact[0].v}; ${I.contact.slice(1).map((c) => `${c.k}: ${c.v}`).join('; ')}.`],
];

// ── JSON-LD ────────────────────────────────────────────────────────────────
const person = {
  '@type': 'Person', '@id': `${SITE}/#person`, name: I.name, givenName: I.first, familyName: I.last, url: `${SITE}/`, image: OG, mainEntityOfPage: { '@id': `${SITE}/#page` },
  email: `mailto:${I.contact[0].v}`, telephone: I.contact.find((c) => c.k === 'Phone')?.v, description: strip(I.summary),
  jobTitle: MQ.role, hasOccupation: [{ '@type': 'Occupation', name: 'Software Engineer', skills: roles.join(', ') }, { '@type': 'Occupation', name: 'Writer', skills: 'Poetry, essays, research writing' }],
  makesOffer: services.map(([name, description]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, description, areaServed: 'IN' } })),
  worksFor: [{ '@type': 'Organization', name: MQ.org }, { '@type': 'Organization', name: AA.org }],
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Birla Institute of Technology, Mesra' },
  address: { '@type': 'PostalAddress', addressRegion: 'Delhi NCR', addressCountry: 'IN' },
  knowsLanguage: ['en', 'hi'], knowsAbout: skills.slice(0, 60), sameAs,
  award: ['Best Paper Prize, ICIEM 2026', 'Paper Presentation Award, ICIEM 2026', 'Best Student Volunteer Award, ICIEM 2026'],
  hasCredential: { '@type': 'EducationalOccupationalCredential', name: D.certification.title, credentialCategory: 'certification', identifier: String(D.certification.id), recognizedBy: { '@type': 'Organization', name: D.certification.issuer }, dateCreated: new Date(`1 ${D.certification.issued} UTC`).toISOString().slice(0, 7) },
};
const article = { '@type': 'ScholarlyArticle', '@id': `${SITE}/#paper`, name: strip(R.title), headline: strip(R.title).slice(0, 110), author: { '@id': `${SITE}/#person` }, about: ['Carbon estimation', 'ESG benchmarking', 'Machine learning'], award: R.awards.map(strip), description: `${strip(R.venue)}, ${strip(R.conference)}. ${R.metrics.map(([v, l]) => `${l}: ${v}`).join('; ')}.` };
const work = { '@type': 'ItemList', '@id': `${SITE}/#work`, name: `Selected work of ${I.name}`, itemListElement: [
  ...D.systems.map((s) => ({ '@type': 'CreativeWork', name: s.name, genre: strip(s.kind), description: strip(s.bullets?.[0]), ...(s.link?.href ? { url: s.link.href } : {}) })),
  ...clients.map((c) => ({ '@type': 'WebSite', name: c.name, description: `${strip(c.sector)}. ${txt(c.text)}`, ...(c.link?.href ? { url: c.link.href } : {}) })),
].map((item, i) => ({ '@type': 'ListItem', position: i + 1, item: { ...item, creator: { '@id': `${SITE}/#person` } } })) };
const faqLd = { '@type': 'FAQPage', '@id': `${SITE}/#faq`, mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
const page = (path, name) => ({ '@type': 'ProfilePage', '@id': `${SITE}${path}#page`, url: `${SITE}${path}`, name, isPartOf: { '@id': `${SITE}/#website` }, mainEntity: { '@id': `${SITE}/#person` }, about: { '@id': `${SITE}/#person` }, dateModified: TODAY, primaryImageOfPage: OG, inLanguage: 'en-IN' });
const website = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: `${I.name} — Hall of Fame`, author: { '@id': `${SITE}/#person` }, inLanguage: 'en-IN' };
const ld = (path, name) => JSON.stringify({ '@context': 'https://schema.org', '@graph': [website, page(path, name), person, article, work, faqLd] }, null, 1).replace(/</g, '\\u003c');

// ── <head> ──────────────────────────────────────────────────────────────────
function head({ path, title, description, ogTitle }) {
  return `<!-- SEO:HEAD (generated by tools/build_seo.mjs — edit js/data/profile.js, then rerun) -->
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="author" content="${esc(I.name)}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
  <meta name="keywords" content="${esc([I.name, 'Shashwat Kashyap portfolio', 'AI engineer Delhi', 'Salesforce Agentforce Specialist', 'MCP tool interfaces', 'agentic AI', 'full-stack developer Delhi NCR', 'Salesforce developer India', 'ICIEM 2026 Best Paper', 'BIT Mesra'].join(', '))}">
  <link rel="canonical" href="${SITE}${path}">
  <meta name="geo.region" content="IN-DL"><meta name="geo.placename" content="Delhi NCR, India">
  <meta property="og:type" content="profile">
  <meta property="og:site_name" content="${esc(I.name)} — Hall of Fame">
  <meta property="og:locale" content="en_IN">
  <meta property="og:url" content="${SITE}${path}">
  <meta property="og:title" content="${esc(ogTitle)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${OG}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(I.name)}'s name in light at the end of a vaulted nave of glowing pillars — the entrance to the Hall of Fame">
  <meta property="profile:first_name" content="${esc(I.first)}"><meta property="profile:last_name" content="${esc(I.last)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(ogTitle)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${OG}">
${sameAs.map((u) => `  <link rel="me" href="${u}">`).join('\n')}
  <link rel="alternate" type="text/markdown" title="LLM-readable profile" href="${SITE}/llms.txt">
  <link rel="manifest" href="site.webmanifest">
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="apple-touch-icon" href="assets/og/icon-180.png">
  <script type="application/ld+json">${ld(path, title)}</script>
  <!-- /SEO:HEAD -->`;
}

// ── The hall as text (for crawlers, AI engines and screen readers) ─────────
const li = (a) => a.map((x) => `<li>${esc(x)}</li>`).join('');
const a = (l) => (l?.href ? ` <a href="${l.href}" rel="noopener" tabindex="-1">${esc(l.label)}</a>` : '');
function guide() {
  return `<!-- SEO:TEXT -->
  <article class="sr-only" id="hall-guide" aria-label="The Hall of Fame, as text">
    <h2>${esc(I.name)} — ${esc(roles.join(' · '))}</h2>
    <p>${esc(oneLine)}</p><p>${esc(I.summary)}</p>
    <h3>00 · The Nave — capabilities</h3>
    ${D.capabilities.layers.map((L) => `<h4>${esc(L.name)} layer</h4><ul>${L.codes.map((k) => `<li><strong>${esc(D.capabilities.groups[k].title)}:</strong> ${esc(D.capabilities.groups[k].items.join(', '))}</li>`).join('')}</ul>`).join('')}
    <h3>01 · The Corridor of Time — experience</h3>
    <h4>${esc(MQ.org)} — ${esc(MQ.role)} (${esc(MQ.period)}, ${esc(MQ.place)})</h4><ul>${li(MQ.bullets)}</ul>
    <h4>${esc(AA.org)} — ${esc(AA.role)} (${esc(AA.period)}, ${esc(AA.place)})</h4>${AA.roles.map((r) => `<p><strong>${esc(r.title)}</strong> (${esc(r.period)})</p><ul>${li(r.bullets)}</ul>`).join('')}
    <ul>${D.earlier.items.map((x) => `<li><strong>${esc(x.org)}</strong> — ${esc(x.role)}, ${esc(x.period)}. ${esc(x.text)}${a(x.link)}</li>`).join('')}</ul>
    <h3>02 · The Amphitheatre — client systems (${esc(D.practice.role)}, ${esc(D.practice.period)})</h3>
    <p>${esc(txt(D.practice.text))}</p>
    <ul>${clients.map((c) => `<li><strong>${esc(c.name)}</strong> — ${esc(c.sector)}. ${esc(txt(c.text))}${a(c.link)}</li>`).join('')}</ul>
    <h3>03 · The Laboratory — systems</h3>
    <ul>${D.systems.map((s) => `<li><strong>${esc(s.name)}</strong> (${esc(s.kind)}, ${esc(s.year)}; ${esc(s.stack)}). ${esc((s.bullets || []).join(' '))} Architecture: ${esc(s.flow.join(' → '))}.${a(s.link)}</li>`).join('')}</ul>
    <h3>04 · The Orrery — research</h3>
    <p><strong>${esc(R.title)}</strong> — ${esc(R.venue)}, ${esc(R.conference)}. ${esc(R.awards.join('; '))}. Results: ${esc(R.metrics.map(([v, l]) => `${l} ${v}`).join('; '))}.${a(R.app)}</p><ul>${li(R.method)}</ul>
    <h3>05 · The Vault — archive</h3>
    <ul>${D.archive.map((x) => `<li><strong>${esc(x.name)}</strong> (${esc(x.year)}; ${esc(x.stack)}) — ${esc(x.text)}</li>`).join('')}${[...D.alsoBuilt, ...D.webExperiences].map((x) => `<li><strong>${esc(x.name)}</strong> — ${esc(x.stack)}</li>`).join('')}</ul>
    <h3>06 · The Sanctum — honours</h3>
    <ul>${D.awards.map((x) => `<li><strong>${esc(x.title)}</strong> — ${esc(x.text)}</li>`).join('')}${D.education.map((e) => `<li>${esc(e.degree)}, ${esc(e.school)} (${esc(e.period)}) — ${esc(e.grade)}</li>`).join('')}<li>${esc(D.certification.title)} — ${esc(D.certification.issuer)}, ${esc(D.certification.issued)}, credential ${esc(D.certification.id)}</li><li>Trailhead ${esc(D.trailhead.rank)}: ${esc(D.trailhead.stats.map(([n, l]) => `${n} ${l}`).join(', '))}</li>${D.leadership.rows.map((r) => `<li>${esc(r.role)} — ${esc(r.text)}</li>`).join('')}<li>Sports: gold in ${esc(D.leadership.sports.gold.join(', '))}; silver in ${esc(D.leadership.sports.silver.join(', '))} (${esc(D.leadership.sports.note)})</li></ul>
    <h3>07 · The Scriptorium — writing</h3>
    <ul>${D.writing.map((w) => `<li>${esc(w.when)} — ${esc(w.kind)}: ${esc(w.text)}</li>`).join('')}</ul>
    <h3>Work with ${esc(I.first)}</h3>
    <ul>${services.map(([n, d]) => `<li><strong>${esc(n)}:</strong> ${esc(d)}</li>`).join('')}</ul>
    <h3>Questions</h3>
    <dl>${faq.map(([q, an]) => `<dt>${esc(q)}</dt><dd>${esc(an)}</dd>`).join('')}</dl>
    <p>Contact: <a href="mailto:${I.contact[0].v}" tabindex="-1">${esc(I.contact[0].v)}</a> · ${I.contact.slice(1).map((c) => `<a href="${c.href}" tabindex="-1">${esc(c.k)}</a>`).join(' · ')} · <a href="${I.pdf}" tabindex="-1">Master Profile (PDF)</a></p>
  </article>
  <!-- /SEO:TEXT -->`;
}

function inject(file, h, { body }) {
  let s = readFileSync(join(ROOT, file), 'utf8');
  s = s.replace(/\s*<!-- SEO:HEAD[\s\S]*?<!-- \/SEO:HEAD -->/, '');
  s = s.replace(/\n\s*<title>[\s\S]*?<\/title>/, '').replace(/\n\s*<meta (name="description"|property="og:[^"]+"|name="twitter:[^"]+")[^>]*>/g, '');
  s = s.replace(/(<meta name="viewport"[^>]*>)/, `$1\n  ${h}`);
  s = s.replace(/(<noscript>)?\s*<!-- SEO:TEXT -->[\s\S]*?<!-- \/SEO:TEXT -->\s*(<\/noscript>\n?)?/, '');
  if (!s.includes(body.at)) throw new Error(`${file}: no ${body.at} to anchor the text guide`);
  s = s.replace(body.at, (m) => body.wrap(guide()) + '\n' + m);
  writeFileSync(join(ROOT, file), s);
}
inject('index.html', head({ path: '/', title: `${I.name} — AI Engineer & Salesforce Developer, Delhi NCR`, description: desc, ogTitle: `${I.name} — The Hall of Fame: a cathedral of systems` }), { body: { at: '</main>', wrap: (g) => '\n  ' + g } });
inject('profile.html', head({ path: '/profile.html', title: `${I.name} — Profile: Agentic AI, Salesforce, Full-Stack`, description: desc, ogTitle: `${I.name} — Systems, in light` }), { body: { at: '</body>', wrap: (g) => `<noscript>\n  ${g}\n</noscript>` } });

// ── Crawler & AI files ─────────────────────────────────────────────────────
const bots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot', 'Meta-ExternalAgent', 'Applebot', 'Amazonbot', 'DuckAssistBot', 'MistralAI-User', 'cohere-ai'];
writeFileSync(join(ROOT, 'robots.txt'), `# ${I.name} — Hall of Fame. Everyone, people and AI, is welcome.\nUser-agent: *\nAllow: /\nDisallow: /tools/\n\n${bots.map((b) => `User-agent: ${b}\nAllow: /`).join('\n\n')}\n\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${[['/', '1.0'], ['/profile.html', '0.9'], ['/' + I.pdf, '0.6']].map(([p, pr]) => `  <url><loc>${SITE}${p.replace('//', '/')}</loc><lastmod>${TODAY}</lastmod><priority>${pr}</priority>${p === '/' ? `<image:image><image:loc>${OG}</image:loc></image:image>` : ''}</url>`).join('\n')}\n</urlset>\n`);
const md = (full) => `# ${I.name}

> ${oneLine} Salesforce Certified Agentforce Specialist; Best Paper, ICIEM 2026; 20+ deployments across 8+ sectors.

${strip(I.summary)}

- Email: ${I.contact[0].v}
${I.contact.slice(1).map((c) => `- ${c.k}: ${c.href}`).join('\n')}

## Pages
- [The Hall of Fame](${SITE}/): an explorable 3D hall of the work in eight spaces
- [Profile](${SITE}/profile.html): the complete profile on one page
- [Master Profile PDF](${SITE}/${I.pdf}): the full résumé

## Services (open to freelance and consulting engagements)
${services.map(([n, d]) => `- ${n}: ${d}`).join('\n')}

## Now
- ${MQ.org} — ${MQ.role} (${MQ.period}, ${MQ.place})${full ? '\n' + MQ.bullets.map((b) => `  - ${strip(b)}`).join('\n') : ''}
- ${AA.org} — ${AA.role} (${AA.period})${full ? '\n' + AA.roles.map((r) => `  - ${r.title} (${r.period}): ${r.bullets.map(strip).join(' ')}`).join('\n') : ''}

## Systems
${D.systems.map((s) => `- ${s.link?.href ? `[${s.name}](${s.link.href})` : s.name}: ${strip(s.kind)} (${s.year}; ${strip(s.stack)})${full ? ` — ${(s.bullets || []).map(strip).join(' ')}` : ''}`).join('\n')}

## Client work (${strip(D.practice.role)}, ${D.practice.period})
${clients.map((c) => `- ${c.link?.href ? `[${c.name}](${c.link.href})` : c.name}: ${strip(c.sector)}${full ? ` — ${txt(c.text)}` : ''}`).join('\n')}

## Research
- ${strip(R.title)} — ${strip(R.venue)}, ${strip(R.conference)}. ${R.awards.map(strip).join('; ')}. ${R.metrics.map(([v, l]) => `${l} ${v}`).join('; ')}.${R.app?.href ? ` Live: ${R.app.href}` : ''}

## Credentials & education
- ${D.certification.title} (${D.certification.issuer}, ${D.certification.issued}, ID ${D.certification.id})
- Trailhead ${D.trailhead.rank}: ${D.trailhead.stats.map(([n, l]) => `${n} ${l}`).join(', ')}
${D.education.map((e) => `- ${e.degree}, ${e.school} (${e.period}) — ${e.grade}`).join('\n')}
${full ? `
## Capabilities
${Object.values(D.capabilities.groups).map((g) => `- ${g.title}: ${g.items.map(strip).join(', ')}`).join('\n')}

## Archive
${D.archive.map((x) => `- ${x.name} (${x.year}; ${strip(x.stack)}): ${strip(x.text)}`).join('\n')}

## Honours & leadership
${D.awards.map((x) => `- ${strip(x.title)}: ${strip(x.text)}`).join('\n')}
${D.leadership.rows.map((r) => `- ${strip(r.role)}: ${strip(r.text)}`).join('\n')}

## Writing
${D.writing.map((w) => `- ${strip(w.when)} — ${strip(w.kind)}: ${strip(w.text)}`).join('\n')}

## FAQ
${faq.map(([q, an]) => `### ${q}\n${an}`).join('\n\n')}
` : `\n## FAQ\n${faq.filter(([q]) => !q.includes('tech stack')).map(([q, an]) => `### ${q}\n${an}`).join('\n\n')}\n\n## Optional\n- [Full profile for language models](${SITE}/llms-full.txt)\n`}`;
writeFileSync(join(ROOT, 'llms.txt'), md(false));
writeFileSync(join(ROOT, 'llms-full.txt'), md(true));
writeFileSync(join(ROOT, 'humans.txt'), `/* TEAM */\nEngineer & author: ${I.name}\nContact: ${I.contact[0].v}\nFrom: ${I.location}\n\n/* SITE */\nLast update: ${TODAY}\nStandards: HTML5, CSS3, ES modules, WebGL2\nComponents: three.js r170\nFonts: Cinzel, Manrope\n`);
writeFileSync(join(ROOT, 'site.webmanifest'), JSON.stringify({ name: `${I.name} — Hall of Fame`, short_name: 'SK · Hall', description: desc, start_url: '/', display: 'fullscreen', orientation: 'any', background_color: '#020309', theme_color: '#020309', icons: [{ src: 'assets/og/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'assets/og/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] }, null, 2));
console.log('SEO layer written for', SITE);
