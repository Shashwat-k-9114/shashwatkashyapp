/**
 * SHASHWAT KASHYAP — complete content model.
 * Source: "Master Profile · 2026 Edition" (his own document, assets/docs/…pdf).
 * Every section of the profile is represented here; nothing is invented.
 * All pages render from this file, so editing content never touches markup.
 */

export const identity = {
  name: 'Shashwat Kashyap',
  first: 'Shashwat', last: 'Kashyap',
  edition: 'Master Profile · 2026 Edition',
  disciplines: [
    { key: 'A', label: 'Enterprise Software Engineer' },
    { key: 'B', label: 'AI & Agentic Systems' },
    { key: 'C', label: 'Salesforce' },
    { key: 'D', label: 'Full-Stack Engineering' },
  ],
  certified: 'Salesforce Certified Agentforce Specialist',
  location: 'Delhi NCR, India',
  contact: [
    { k: 'Mail', v: 'kashyapshashwat77@gmail.com', href: 'mailto:kashyapshashwat77@gmail.com' },
    { k: 'Phone', v: '+91 98183 83499', href: 'tel:+919818383499' },
    { k: 'Web', v: 'shashwatkashyap.com', href: 'https://www.shashwatkashyap.com/' },
    { k: 'LinkedIn', v: 'in/shashwat-kashyap-b417aa155', href: 'https://www.linkedin.com/in/shashwat-kashyap-b417aa155/' },
    { k: 'GitHub', v: 'Shashwat-k-9114', href: 'https://github.com/Shashwat-k-9114' },
  ],
  stats: [
    { n: 20, suffix: '+', label: 'Deployments' },
    { n: 8, suffix: '+', label: 'Sectors' },
    { n: 2, suffix: '', label: 'Current engagements' },
    { n: 2026, suffix: '', label: 'Best Paper · ICIEM', plain: true },
  ],
  summary:
    'Software engineer building enterprise AI integrations, Salesforce implementations and full-stack products. At MinQro Technologies I build MCP-based tool interfaces and document-processing pipelines that give LLM agents controlled access to enterprise data; at AA2IT I owned the Maxio integration design for a Revenue Cloud Advanced implementation and built an FMCG distribution and field-sales platform. Independently, I have delivered 20+ client, institutional and event deployments across 8+ sectors, and my hybrid ML carbon-estimation paper won the Best Paper Prize at ICIEM 2026.',
  pdf: 'assets/docs/Shashwat_Kashyap_Master_Profile_2026.pdf',
};

/** Capabilities — "applied layers rest on application and foundation layers". */
export const capabilities = {
  note: 'Applied layers rest on application and foundation layers.',
  layers: [
    { name: 'Applied', codes: ['AI', 'ML', 'ENT'] },
    { name: 'Application', codes: ['BE', 'SYS'] },
    { name: 'Foundation', codes: ['LNG', 'DATA', 'INFRA'] },
  ],
  groups: {
    LNG: { title: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'SQL', 'Java', 'HTML/CSS'] },
    AI: { title: 'AI & Agentic Systems', items: ['LLM application design', 'AI agents', 'MCP tool interfaces', 'Tool calling with structured contracts', 'Document ingestion & retrieval pipelines', 'OpenAI API', 'Llama 3', 'Prompt design'] },
    BE: { title: 'Backend & Full Stack', items: ['FastAPI', 'Flask', 'Node.js', 'Express', 'Next.js', 'React', 'Vite', 'REST APIs', 'WebSockets', 'SQLAlchemy', 'Alembic', 'Prisma', 'Drizzle ORM'] },
    ENT: { title: 'Enterprise Platforms', items: ['Salesforce — custom objects & data modelling', 'Flow', 'Lightning Apps', 'Reports & dashboards', 'Roles, permission sets, FLS', 'Consumer Goods Cloud', 'Revenue Cloud Advanced', 'Agentforce', 'Apex (working knowledge)', 'Frappe Framework', 'ERPNext'] },
    DATA: { title: 'Data & Storage', items: ['PostgreSQL (incl. SKIP LOCKED job queues)', 'PostGIS', 'MongoDB', 'MariaDB', 'MySQL', 'SQLite', 'MinIO / S3-compatible object storage', 'Google Sheets + Apps Script'] },
    ML: { title: 'Machine Learning', items: ['scikit-learn', 'Gradient Boosting', 'Random Forest', 'Classification', 'NLP', 'Computer vision', 'Anomaly detection', 'Time-series forecasting', 'Model evaluation (R², MAPE, accuracy)'] },
    SYS: { title: 'Systems & Security', items: ['Authentication', 'Authorisation', 'RBAC', 'Multi-tenancy', 'API security', 'CORS allowlisting', 'Rate limiting', 'Async workers (leases, heartbeats)', 'Provenance tracking', 'Automated & E2E testing'] },
    INFRA: { title: 'Infrastructure', items: ['Docker', 'Docker Compose', 'Vercel', 'Render', 'Cloudflare Pages', 'Streamlit Community Cloud', 'Git', 'GitHub'] },
  },
};

/** 01 — Professional experience */
export const experience = [
  {
    org: 'MinQro Technologies',
    role: 'AI Engineering Consultant',
    type: 'Independent Consulting Engagement',
    period: 'Aug 2026 – Present', place: 'Gurugram',
    fig: 'Agent access layer',
    bullets: [
      'Build MCP-based tool interfaces with structured query contracts that give LLM agents authenticated, scoped access to an enterprise fund-operations platform, so the model works through validated tools rather than unrestricted API or database access.',
      'Implement authentication, authorisation, CORS allowlisting and rate limiting on the integration layer between AI systems and enterprise APIs, databases and application backends.',
      'Built a durable document-admission and processing pipeline (FastAPI, PostgreSQL 16, Next.js, Docker): page-level extraction with provenance and region tracking, asynchronous workers claiming jobs via PostgreSQL SKIP LOCKED with leases and heartbeats, upload-size controls, monitoring and a page-inspection interface; covered by 46 backend tests plus end-to-end tests.',
      'Investigated sandbox execution failures in agent-to-enterprise interactions and analysed latency across the request path, informing a design that preloads required context at login instead of on the first AI request; a validation pass using representative user queries is in progress.',
      'Work with senior technical stakeholders on architecture evaluation, debugging, deployment validation and technical design documentation across Python/FastAPI, Node.js, TypeScript, Next.js, React and PostgreSQL services.',
    ],
    flow: ['LLM agent', 'MCP tool · structured contract', 'Auth · rate · CORS', 'Enterprise API / DB'],
  },
  {
    org: 'AA2IT India Pvt. Ltd.',
    role: 'Intern → Full-Time (PPO) → Consultant',
    type: 'Salesforce',
    period: 'Dec 2025 – Present', place: 'New Delhi',
    fig: 'Engagement timeline',
    timeline: [['Dec 2025', 'Intern'], ['Jun 2026', 'Full-time · PPO'], ['Aug 2026', 'Consultant'], ['Present', '']],
    roles: [
      { period: 'Aug 2026 – Present', title: 'Salesforce Consultant (Part-Time)', bullets: [
        'Oversee a two-person team, providing implementation planning, solution approach and delivery support on ongoing Salesforce client engagements.',
      ] },
      { period: 'Jun 2026 – Jul 2026', title: 'Salesforce Developer (Full-Time, PPO Conversion)', bullets: [
        'Owned the Maxio integration workstream on a Salesforce Revenue Cloud Advanced (RCA) implementation for a US enterprise SaaS client, defining how contract, subscription-tier, usage, renewal and price-delta data syncs between RCA and Maxio (Advanced Billing/Chargify and SaaSOptics).',
        'Authored the integration approach, effort and dependency document: mapped RCA’s contract/asset model to Maxio billing structures, compared managed-package and custom API middleware approaches, and listed open discovery questions ahead of SIT and UAT.',
      ] },
      { period: 'Dec 2025 – May 2026', title: 'Salesforce Developer Intern', bullets: [
        'Designed and delivered an FMCG Distribution Management System (DMS) and Sales Force Automation (SFA) platform modelling the manufacturer → distributor → retailer workflow: 20+ custom objects, Flow automation, role-based Lightning Apps, reports and dashboards.',
        'Built an inventory lifecycle engine (Available / Reserved / Allocated / Damaged) with Flow-driven transitions on approval, dispatch, delivery and return, and an audit trail for every stock movement; added SFA modules for attendance, journey plans, visit tasks and distributor/retailer visits.',
        'Configured role-based security across five roles and three permission sets with field-level access control.',
        'Separately configured a Salesforce Consumer Goods Cloud Developer Edition org for distributor-led sales (sales organisation, distributor accounts, warehouse, SKU master data, KPI-based visit templates, recurring visits, order approval) and traced a mobile “No data available” issue through licence, permission-set and Mobility Sales Organisation configuration.',
      ] },
    ],
  },
];

export const earlier = {
  period: '2023 – 2025',
  items: [
    { period: 'May 2025 – Aug 2025', tag: 'Remote · Full Stack', role: 'Full-Stack Developer Intern', org: 'Pinaqtech', text: 'Built and deployed the company’s official website end-to-end on the MERN stack.', link: { label: 'pinaqtech.vercel.app', href: 'https://pinaqtech.vercel.app/' } },
    { period: 'May 2025 – Jul 2025', tag: 'Remote · ERP', role: 'Software Engineering Intern', org: 'Oohr Innovations', text: 'Built an ERP system for educational institutions covering scheduling, attendance and reporting workflows; ran pre-launch QA and resolved 20+ critical bugs.' },
    { period: 'May 2025 – Jul 2025', tag: 'Remote · MIS', role: 'MIS Intern', org: 'Furnish Me Architects', text: 'Built and deployed a centralised intranet for internal reporting and analytics with role-based access control.' },
    { period: 'Jul 2023 – Apr 2024', tag: 'Public Health', role: 'Senior Developer Intern', org: 'DST-funded Menstrual Hygiene App, BIT Mesra', text: 'Delivered core features for a Department of Science & Technology-funded public-health application, working with healthcare professionals to turn requirements into application modules.' },
    { period: 'Sep 2023 – Oct 2023', tag: 'Remote · Python', role: 'Python Developer Intern', org: 'CodSoft', text: 'Built five Python tools covering sentiment analysis, data handling and process scheduling.' },
    { period: '2023 – 2024', tag: 'Marketing · Events', role: 'Campus Roles', org: 'BIT Mesra, Noida Campus', text: 'Ran digital marketing for the admission drives (2023, 2024), including A/B-tested campaign creatives, and handled ICIEM conference operations and logistics for 100+ international delegates (2023).' },
  ],
};

/** 02 — Independent consulting & client delivery */
export const practice = {
  role: 'Independent Software Consultant',
  founder: 'Convo & Connect',
  firm: { name: 'Convo & Connect', line: 'Global technology firm — industry software, AI agents and digital platforms for 30+ industries.', link: { label: 'convoandconnect.com', href: 'https://convoandconnect.com/' }, logo: 'assets/brand/convo-and-connect.svg' },
  period: '2025 – Present',
  stats: [{ n: 20, suffix: '+', label: 'Deployments' }, { n: 8, suffix: '+', label: 'Sectors' }, { n: 2025, suffix: ' –', label: 'Independent practice', plain: true }],
  text: [
    'Delivered 20+ deployments — client platforms, business websites, institutional portals and event systems — across travel, education, healthcare, non-profit, engineering/manufacturing, professional services, events and personal brands.',
    'Own scoping, architecture, build, deployment and client communication; since Aug 2026 I manage delivery for retainer clients with a contract developer handling part of the implementation.',
  ],
  sectors: [
    { name: 'Travel', ids: ['01', '03', '20'] },
    { name: 'Education', ids: ['02', '05', '06', '10', 'I.03'] },
    { name: 'Healthcare', ids: ['04'] },
    { name: 'Non-profit', ids: ['05', '07', '10', '13'] },
    { name: 'Engineering / MFG', ids: ['11'] },
    { name: 'Professional services', ids: ['12'] },
    { name: 'Events', ids: ['I.01', 'I.02', 'I.04'] },
    { name: 'Personal brands', ids: ['08', '14', '15'] },
    { name: 'Local business', ids: ['09'] },
    { name: 'Real estate', ids: ['16'] },
    { name: 'Hospitality & F&B', ids: ['18', '19'] },
    { name: 'Staffing & facilities', ids: ['17'] },
  ],
};

export const clients = [
  { id: '01', code: 'TRV', name: 'EaseMyVacations', sector: 'Travel · Retainer', link: { label: 'easemyvacationsglobal.com', href: 'https://easemyvacationsglobal.com/' },
    status: [['B2C', 'Live'], ['B2B', 'Deployed'], ['CRM', 'In development']],
    text: ['Built the B2C travel site with quote generator, itinerary builder, package management and a client-managed CMS.',
      'Built the B2B wholesale partner portal (TravNexa Global; Node.js/Express, PostgreSQL/Prisma, React/Vite, JWT) where partner agencies add their own markup to wholesale prices and issue white-label PDF quotes: three roles, snapshot pricing on quotes and visa requests, soft-delete throughout, and a brand-scrub check on generated PDFs. Internal travel CRM is in development.'],
    extra: { label: 'TravNexa Global', href: 'https://emv-b2b.pages.dev/' } },
  { id: '02', code: 'EDU', name: 'Kashti Educare', sector: 'Education · CTO / Technology Lead', tags: 'Programmes · Formats · Partners', link: { label: 'kashtieducare.com', href: 'https://www.kashtieducare.com/' },
    text: ['Built the Next.js site for an experiential-learning organisation: programme catalogue, engagement formats, institution and partner pages, and an intent-based enquiry form routing schools, advisors and industry partners.'] },
  { id: '03', code: 'TRV', name: 'Kashti Adventures', sector: 'Travel · CTO / Technology Lead', link: { label: 'kashti.pages.dev', href: 'https://kashti.pages.dev/' },
    text: ['Built the brand site for a travel company offering leisure, corporate and educational journeys.'] },
  { id: '04', code: 'HLT', name: 'Dr. Naman Aggarwal — Urology Practice', sector: 'Healthcare', tags: 'CMS → videos · testimonials · articles · WhatsApp · DPDP consent', link: { label: 'drnamanaggarwal.com', href: 'https://drnamanaggarwal.com/' },
    text: ['Built a multi-page practice site with an interactive anatomical “Living Atlas”, condition deep-dive pages, blog, multi-location appointment booking with maps, WhatsApp integration, a CMS for videos, testimonials and articles, and a DPDP-aligned privacy and consent flow.'] },
  { id: '05', code: 'EDU', name: 'CareerSpoc', sector: 'Education · Non-profit initiative', tags: 'Automated workflow', link: { label: 'careerspoc.com', href: 'https://www.careerspoc.com/' },
    text: ['Built and maintain a career-guidance platform for underprivileged youth with an automated enquiry and notification workflow.'] },
  { id: '06', code: 'EDT', name: 'CampusGarh', sector: 'EdTech · React, Node.js, MongoDB', tags: 'Reviews · Exam / admission hub', link: { label: 'campusgarh.com', href: 'https://campusgarh.com/' },
    text: ['Built a college-discovery platform with listings, advanced filters, side-by-side comparison of up to three colleges, placement analytics, student reviews and an exam/admission hub.'] },
  { id: '07', code: 'NGO', name: 'Varsha Mangal Mahotsav — Ankitgram Sewadham Ashram', sector: 'Non-profit campaign', tags: 'Duplicate-email guard · Live stats → hero counter', link: { label: 'vmm-six.vercel.app', href: 'https://vmm-six.vercel.app/' },
    text: ['Built the registration platform for a 45-lakh-tree planting campaign: Three.js/GSAP front end, Google Apps Script backend writing to Sheets with a write lock, duplicate-email guard, certificate IDs, a live-stats endpoint for the hero counter, and an animated confirmation email.'] },
  { id: '08', code: 'BRD', name: 'Palmist Bajrang', sector: 'Personal brand', link: { label: 'palmistbajrang.com', href: 'https://palmistbajrang.com/' },
    text: ['Built a nine-page site for a Vedic astrologer and Jyotish academic with a custom design system, Three.js/GSAP animation, SEO and consultation booking via site and WhatsApp.'] },
  { id: '09', code: 'LCL', name: 'Expert Driving School', sector: 'Local business', link: { label: 'expertdrivingschool.in', href: 'https://www.expertdrivingschool.in/' },
    text: ['Built a lead-generation site with a custom Three.js night-road hero scene, performance-tuned animation and a Formspree enrolment form.'] },
  { id: '10', code: 'EDU', name: 'Radiant Education Trust', sector: 'Education · Non-profit', tags: 'No developer in the loop', link: { label: 'radianteducation.org', href: 'https://radianteducation.org/' },
    text: ['Built the trust’s website with an admin CMS so staff manage content without developer involvement.'] },
  { id: '11', code: 'IND', name: 'Burgeon Engineering', sector: 'Industrial manufacturing', link: { label: 'burgeon-new.vercel.app', href: 'https://burgeon-new.vercel.app/' },
    text: ['Built the corporate site for an industrial paint-booth and surface-treatment systems manufacturer: service lines, project gallery and enquiry flows.'] },
  { id: '12', code: 'PRO', name: 'Bharat Consultancy', sector: 'Professional services', link: { label: 'bharat-consultancy-six.vercel.app', href: 'https://bharat-consultancy-six.vercel.app/' },
    text: ['Built the site for a school-affiliation and compliance consultancy: service catalogue, seven-stage process, FAQ, map and consultation form.'] },
  { id: '13', code: 'NGO', name: 'Project Sathi — Sai Helping Hands Foundation', sector: 'NGO', tags: 'Mobile-first', link: { label: 'project-sathi.vercel.app', href: 'https://project-sathi.vercel.app/' },
    text: ['Built a mobile-first site for a youth-led mental-wellness and menstrual-health non-profit.'] },
  { id: '14', code: 'AUT', name: 'Ankit Raj Ojha', sector: 'Author / Academic', link: { label: 'ankitrajojha.com', href: 'https://www.ankitrajojha.com/' },
    text: ['Built a professional site for a poet, editor and academic, with data-driven publication lists across ten categories (fiction, essays, translations, reviews, interviews and more).'] },
  { id: '15', code: 'BRD', name: 'Bespoke Professional Portfolios (5 clients)', sector: 'Personal brands',
    text: ['Designed and built portfolio sites for a Head of Strategic Alliances, a research analyst (Australia), a ServiceNow developer, an academic professor and a graphic designer/illustrator.'] },
  // ── Now building · 2026 ──
  { id: '16', code: 'RE', name: 'Highland Realty Group', sector: 'Real estate · Dubai', year: '2026', link: { label: 'highland-rho.vercel.app', href: 'https://highland-rho.vercel.app/' },
    text: ['Investment landing page for a Dubai commercial real-estate marketer, written for C-suite and founder investors: the EV-infrastructure opportunity, measured pacing, HD video and a consultation lead form.', 'Scope includes a lead management dashboard, automated HTML reply emails and email OTP verification.'] },
  { id: '17', code: 'HR', name: 'Libra Groups', sector: 'Manpower · staffing · facility management', year: '2026', link: { label: 'libragroup.vercel.app', href: 'https://libragroup.vercel.app/' },
    text: ['Full website for an Indian manpower, staffing, security, housekeeping and facility management firm, with 3D animation.'] },
  { id: '18', code: 'HOS', name: 'The Regal Inn, Manali', sector: 'Hospitality · Suvin Hospitality', year: '2026', link: { label: 'regal-inn.vercel.app', href: 'https://regal-inn.vercel.app/' },
    text: ['Premium hotel site with an interactive 3D booking experience that ends in a WhatsApp lead, with leads and WhatsApp conversations managed in an admin panel.'] },
  { id: '19', code: 'F&B', name: 'TriStar 1947', sector: 'Food & hospitality · Jharsuguda', year: '2026', link: { label: 'tristar1947.com', href: 'https://tristar1947.com/' },
    text: ['One site for three heritage Odia venues — The Kalinga Kitchen, Utkal Biryani House (rooftop terrace) and Chilika Banquet — with launch dates up front and pre-launch table bookings.'] },
  { id: '20', code: 'TRV', name: 'Women Voyagers', sector: 'Travel · all-women journeys', year: '2026', link: { label: 'womenvoyagers.vercel.app', href: 'https://womenvoyagers.vercel.app/' },
    text: ['Redesign of an all-women travel company’s site, keeping every piece of existing content; next stage is a production Next.js build with a CMS, form and lead automation, and email automation.'] },
];

export const institutional = {
  heading: 'BIT Mesra, Noida Campus — Institutional & Event Platforms',
  items: [
    { id: 'I.01', code: 'EVT', name: 'ICIEM Conference Portal', sector: '2025 & 2026 editions', link: { label: 'iciem.vercel.app', href: 'https://iciem.vercel.app/' },
      text: 'Built the portal for BIT Mesra Noida’s International Conference on Innovation in Engineering & Management, with Apps Script automation for paper submission, review workflow and participant acknowledgement for 100+ participants.' },
    { id: 'I.02', code: 'EVT', name: 'TEDx BIT Noida', sector: '2025, inaugural edition', link: { label: 'ted-x-bitnoida.vercel.app', href: 'https://ted-x-bitnoida.vercel.app/' },
      text: 'Built the event site with registration automation and payment validation through Google Sheets and Drive integration.' },
    { id: 'I.03', code: 'EDU', name: 'MCA Placement Site, BIT Mesra Noida', sector: '2026', link: { label: 'bit-mca-placement.vercel.app', href: 'https://bit-mca-placement.vercel.app/' },
      text: 'Built the recruiter-facing placement site for the MCA 2024–26 batch, presenting programme, student and placement information.' },
    { id: 'I.04', code: 'EVT', name: 'Ctrl+Alt+Elite', sector: 'IT Club', link: { label: 'ctrl-alt-elite-blond.vercel.app', href: 'https://ctrl-alt-elite-blond.vercel.app/' },
      text: 'Built the event site for the IT Club’s intra-college technology quiz.' },
  ],
};

/** 03 — Selected engineering & AI systems (2024 – 2026) */
export const systems = [
  { year: '2024', status: 'Deployed', name: 'SkyVault', kind: 'File sharing platform', stack: 'React / Node.js / Express / MongoDB', tags: 'Audit logs · Analytics · User-activity monitoring',
    link: { label: 'skyvaulty.onrender.com', href: 'https://skyvaulty.onrender.com/' },
    bullets: ['Built an encrypted file-sharing platform with role-based permissions, analytics dashboards, audit logs and user-activity monitoring.'],
    flow: ['Roles', 'Permissions', 'Encrypted files', 'Audit log'] },
  { year: '2026', status: 'Private repository', name: 'AI Interviewer', kind: 'Real-time AI interview platform', stack: 'Next.js / FastAPI / MongoDB / Llama 3 / WebSockets / Browser STT/TTS',
    bullets: ['Built an end-to-end interview platform: recruiters configure sessions, candidates join through a tokenised link, and an AI avatar runs the interview in real time over WebSockets, with Llama 3 generating role-specific questions from speech-to-text responses.',
      'Built the candidate-assessment engine that turns each session into a structured report with composite scoring, behavioural fingerprinting, AI-likelihood detection and response-timing anomaly scoring.'],
    flow: ['Candidate · token link', 'STT', 'Llama 3', 'Avatar · TTS', 'Assessment report'] },
  { year: '2026', status: 'Public repository', name: 'File Vault', kind: 'Multi-tenant storage platform', stack: 'FastAPI / PostgreSQL 16 / MinIO / SQLAlchemy / Alembic / Docker / Jinja2',
    link: { label: 'GitHub', href: 'https://github.com/Shashwat-k-9114/file-vault' },
    bullets: ['Architected database-per-tenant isolation: a control-plane registry provisions a dedicated PostgreSQL database and MinIO bucket for each organisation, and tenant-scoped routes resolve the right engine per request; verified that tenants see only their own files.',
      'Stored bytes in MinIO and metadata in PostgreSQL with write ordering that prevents dangling references; implemented streamed upload/download, metadata search (filename, MIME prefix, tags, size and date ranges), per-category storage stats and soft delete.',
      'Wrote a tenant-aware reconciliation sweeper that removes orphaned objects and hard-deletes soft-deleted rows after a grace period, with dry-run by default.'],
    flow: ['Control plane', 'Tenant DB', 'Tenant bucket', 'Sweeper'] },
  { year: '2026', status: 'Technical audition project', name: 'CapitalFlow', kind: 'Private equity deal & portfolio management', stack: 'Frappe Framework / Python / MariaDB',
    bullets: ['Modelled the private-equity lifecycle on a metadata-driven ERP framework, with linked Companies, Deals, Due Diligence, Investments and Portfolio modules so a target company can be traced from sourcing to holding.',
      'Built role-based workspaces, workflow automation and a document lifecycle; built independently as the audition project for the MinQro (PE Front Office) engagement.'],
    flow: ['Company', 'Deal', 'Due diligence', 'Investment', 'Portfolio'] },
  { year: '2026', status: 'Independent project', name: 'Nagrik NCR', kind: 'Civic issue routing', stack: 'Next.js / PostgreSQL / PostGIS / Drizzle ORM',
    bullets: ['Designed a ~35-table PostgreSQL/PostGIS schema and rules engine that routes citizen-reported issues to the responsible authority across Delhi, Gurugram, Noida, Faridabad, Ghaziabad and Greater Noida: 26 authorities, 42 channels, 119 category mappings and 220 routing rules.',
      'Built duplicate-issue detection, public map-based issue pages, and city and authority administrative views on top of the routing engine.'],
    figures: [['26', 'Authorities'], ['42', 'Channels'], ['119', 'Category mappings'], ['220', 'Routing rules']],
    flow: ['Citizen issue', 'City', 'Category', 'Routing rule', 'Authority'] },
];

/** 04 — Research */
export const research = {
  venue: 'ICIEM 2026 · Conference paper',
  title: 'A Hybrid Policy-Calibrated Framework for Adaptive Carbon Estimation and ESG Benchmarking',
  conference: '4th International Conference on Innovation in Engineering & Management (ICIEM 2026)',
  awards: ['Best Paper Prize (₹5,000)', 'Paper Presentation Award'],
  metrics: [['0.9757', 'R² · hybrid estimator'], ['5.51%', 'MAPE'], ['90.25%', 'ESG classifier accuracy'], ['8', 'Industry categories']],
  method: [
    'Addressed the gap between rule-based carbon accounting, which is auditable but rigid, and pure ML estimators, which are accurate but hard to defend, by combining a deterministic GHG Protocol module with a Gradient Boosting Regressor.',
    'Designed a dynamic alpha-blending mechanism that weights the two estimators by data density, sector context and active policy regime; the hybrid reached R² = 0.9757 and MAPE = 5.51%, outperforming the standalone ML and rule-based baselines.',
    'Built an ESG sector classifier reaching 90.25% accuracy across eight industry categories, used to benchmark organisations against regional policy thresholds.',
    'Deployed the framework as Carbon.ESG, a Flask application with interactive ESG dashboards, compliance views and automated PDF sustainability certificates.',
  ],
  app: { label: 'carbon-esg-e9lg.onrender.com', href: 'https://carbon-esg-e9lg.onrender.com/' },
  flow: ['GHG Protocol module', 'Gradient Boosting', 'α · density · sector · policy', 'Hybrid estimate', 'ESG classifier', 'Policy benchmark', 'Carbon.ESG'],
};

/** 05 — Project archive */
export const archive = [
  { code: 'HEALTH', name: 'MedAI', year: '2025', stack: 'Python / Flask / scikit-learn', text: 'Multi-disease screening prototype estimating diabetes, Parkinson’s disease and heart-disease risk from structured clinical inputs, using separately trained models and returning probability-scored risk with contributing factors. Not a diagnostic tool.' },
  { code: 'LLM', name: 'AI-Enabled CRM', year: '2025', stack: 'Python / OpenAI API', text: 'CRM prototype with LLM-assisted lead scoring, follow-up suggestions, sentiment analysis of client communications and churn-risk flags.' },
  { code: 'NLP', name: 'Enterprise AI Chatbot', year: '2025', stack: 'Python / NLP', text: 'Product-search assistant for a large catalogue with misspelling-tolerant fuzzy matching, product filters and contextual recommendations (client work under NDA).' },
  { code: 'ML', name: 'F1 Oracle', year: '2025', stack: 'Python / Streamlit / Random Forest', text: 'Qualifying and race-outcome prediction from historical Formula 1 data, with interactive visualisations and race simulation.', link: { label: 'f1-oracle.streamlit.app', href: 'https://f1-oracle.streamlit.app/' } },
  { code: 'ANOM', name: 'EV Battery Digital Twin', year: '2025', stack: 'Python / Streamlit', text: 'Anomaly detection on EV battery voltage and temperature streams with dashboards that surface deviations for early fault identification.' },
  { code: 'CV', name: 'PlantGuard AI', year: '2025', stack: 'Python / Flask / Computer Vision', text: 'Identifies plant leaf diseases from uploaded images and recommends treatments.' },
  { code: 'LLM', name: 'ClarifAI Prompt Engine', year: '2025', stack: 'Python / Streamlit / OpenAI API', text: 'Converts natural-language requests into structured JSON prompts for LLMs.' },
  { code: 'REC', name: 'CineMatch AI', year: '2025', stack: 'Python / Flask / TMDB API', text: 'Hybrid movie recommender combining TMDB data with curated datasets, plus trending lists and a personal watchlist.' },
  { code: 'NLP', name: 'Fake News Detector', year: '2025', stack: 'Python / Flask / NLP', text: 'Text-classification web app returning a credibility verdict with a confidence score.' },
  { code: 'HEALTH', name: 'ICU Mortality Predictor', year: '2025', stack: 'Python / Flask / ML', text: 'Estimates patient survival likelihood from ICU stay duration and multi-parameter clinical inputs (research prototype).' },
  { code: 'ML', name: 'LifeCompass ML', year: '2025', stack: 'Python / FastAPI / ML', text: 'Multi-output model producing interpretable, locally processed life-recommendation scores.' },
  { code: 'SCHED', name: 'Timetable Generator — BIT Noida', year: '2025', stack: 'MERN', text: 'Constraint-based generator producing clash-free timetables, with an admin panel, REST APIs and exportable schedules; built for and used at BIT Noida.' },
  { code: 'WEB', name: 'GradLink', year: '2023', stack: 'MERN / Render', text: 'Alumni networking portal for BIT alumni and students with authentication, real-time chat and batch/department search.' },
  { code: 'VOICE', name: 'Alfred', year: '2023', stack: 'Python / NLP / Speech Recognition', text: 'Voice-controlled desktop assistant that launches applications, runs web searches and executes custom command sequences.' },
];
export const alsoBuilt = [
  { code: 'FCST', name: 'Stock Price Prediction', stack: 'Python / ML' },
  { code: 'ML', name: 'Car Price Prediction', stack: 'Python / ML' },
  { code: 'FCST', name: 'Weather Forecasting Application', stack: 'Python / ML' },
];
export const webExperiences = [
  { code: 'WEB', name: 'For Those Who Taught Me', year: '2026', stack: 'Next.js / TypeScript / Tailwind CSS', text: 'Personal Teachers’ Day tribute: a static, multi-page site with an individual letter-style page for each of 20 teachers and mentors, generated from a typed content model and shared privately via QR codes.' },
  { code: 'SYS', name: 'Temple of Healing', year: '2026', stack: 'Next.js / PostgreSQL / Prisma / Auth.js', tags: 'Journal · Readings · Uploads · Editorial review', text: 'Wellness platform with a catalogue of 67 healing methods, explainable recommendation scoring, a private journal, voice/face/palm readings with uploads, and an editorial review workflow for content.' },
];

/** 06 — Education & credentials */
export const education = [
  { period: '2024 – 2026', degree: 'Master of Computer Applications (MCA)', school: 'Birla Institute of Technology, Mesra (Noida Campus)', grade: 'CGPA 8.13 · Final-semester SGPA 9.0' },
  { period: '2021 – 2024', degree: 'Bachelor of Computer Applications (BCA)', school: 'Birla Institute of Technology, Mesra (Noida Campus)', grade: 'CGPA 7.76' },
];
export const certification = { title: 'Salesforce Certified Agentforce Specialist', issuer: 'Salesforce', issued: 'December 2025', id: '7203889' };
export const trailhead = { rank: 'Expeditioner Rank · Agentblazer Innovator 2025', stats: [['81', 'Badges'], ['40,725', 'Points'], ['13', 'Trails'], ['3', 'Superbadges']] };

/** 07 — Recognition, leadership & writing */
export const awards = [
  { tag: 'Paper recognition', title: 'Best Paper Prize (₹5,000) and Paper Presentation Award', text: 'ICIEM 2026, for the carbon-estimation and ESG benchmarking paper.' },
  { tag: 'Event recognition', title: 'Best Student Volunteer Award', text: 'ICIEM 2026 (event recognition, separate from the paper awards).' },
  { tag: 'Academic support', title: 'Scholarships', text: 'GP Birla Foundation, Dr. Usha Aggarwal Trust and HBMK Foundation scholarships for academic performance; three-time Merit Scholarship recipient at BIT Mesra.' },
];
export const leadership = {
  remit: ['Build', 'Lead', 'Organise', 'Mentor', 'Edit'],
  rows: [
    { role: 'Head of Web Development, ICIEM 2025 & 2026', text: 'Led the conference portal and submission workflows across two consecutive editions.', on: [1, 1, 0, 0, 0] },
    { role: 'Head of Web Development, TEDx BIT Noida (2025)', text: 'Built the inaugural event’s website and registration automation.', on: [1, 1, 0, 0, 0] },
    { role: 'Coordinator, IT Club', text: 'Ran technical workshops and coding sessions.', on: [0, 0, 1, 0, 0] },
    { role: 'Coordinator, Literature Society', text: 'Led writing, editing and publication drives and mentored junior writers.', on: [0, 1, 0, 1, 1] },
    { role: 'Core Team Member, Entrepreneurship Club', text: 'Internship campaigns, startup events · Member, News & Publication Society.', on: [0, 0, 1, 0, 0] },
  ],
  sports: { gold: ['Volleyball', 'Kho-Kho', 'Basketball'], silver: ['Table Tennis'], note: 'BIT Noida inter-college competitions' },
};
export const writing = [
  { when: '2026 / ICIEM', kind: 'Research · 1 paper', text: 'ICIEM 2026 conference paper on hybrid carbon estimation and ESG benchmarking (details under Research).' },
  { when: '2025 / Anthology', kind: 'Anthologies · 3 volumes', text: '<em>Be Limitless</em> (World Book Fair 2025, New Delhi); <em>Chromatic Currents V3</em>; <em>Golden Realms V4</em>.' },
  { when: 'Periodicals', kind: 'Poetry & essays · 4 venues', text: '<em>WhyNot</em> (Australia); <em>Bits &amp; Bytes Magazine</em> and <em>BIT Newsletter</em> (BIT Noida), including an essay on quantum computing, AI and the understanding of time; <em>Pratigyan Magazine</em> (Hindi poem, accepted for the March 2026 issue).' },
];

/** Chapters — drives navigation, chapter cards and the light scene. */
export const chapters = [
  { id: 'capabilities', full: 'Identity · Capabilities', n: '00', title: 'Capabilities', line: 'Applied layers rest on application and foundation layers.', scene: 1 },
  { id: 'experience', full: 'Professional Experience', n: '01', title: 'Experience', line: 'Agent access layers, revenue integrations, field-sales platforms.', scene: 2 },
  { id: 'clients', full: 'Independent Consulting & Client Delivery', n: '02', title: 'Client Systems', line: '20+ deployments across 8+ sectors, scoped to shipped.', scene: 3 },
  { id: 'engineering', full: 'Selected Engineering & AI Systems', n: '03', title: 'Engineering', line: 'Selected engineering & AI systems, built 2024 – 2026.', scene: 4 },
  { id: 'research', full: 'Research', n: '04', title: 'Research', line: 'Auditable where it must be. Accurate where it can be.', scene: 5 },
  { id: 'archive', full: 'AI / ML & Software Project Portfolio', n: '05', title: 'Project Archive', line: 'AI / ML & software, prototype to production.', scene: 6 },
  { id: 'credentials', full: 'Education & Credentials', n: '06', title: 'Credentials', line: 'Education, certification and the Trailhead record.', scene: 7 },
  { id: 'recognition', full: 'Awards, Leadership & Writing', n: '07', title: 'Recognition', line: 'Awards, leadership, sport and the written word.', scene: 8 },
  { id: 'contact', full: 'Contact', n: '08', title: 'Contact', line: 'Delhi NCR, India — mail, phone, web, LinkedIn and GitHub.', scene: 0 },
];
