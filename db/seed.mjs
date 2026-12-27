import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, scrypt } from 'node:crypto';
import { promisify } from 'node:util';
import pg from 'pg';

const scryptAsync = promisify(scrypt);
const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  const content = readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derived = await scryptAsync(password, salt, 64);
  return `${salt}:${derived.toString('hex')}`;
}

loadEnvFile(join(rootDir, '.env.local'));
loadEnvFile(join(rootDir, '.env'));

if (!process.env.DATABASE_URL) {
  console.error('ERROR: DATABASE_URL is not set. Create .env.local from .env.example first.');
  process.exit(1);
}

const isLocalDb =
  process.env.DATABASE_URL.includes('localhost') ||
  process.env.DATABASE_URL.includes('127.0.0.1');

async function ensureDatabaseExists(connectionString) {
  if (!isLocalDb) return;
  const parsed = new URL(connectionString);
  const dbName = parsed.pathname.replace(/^\//, '');
  if (!dbName || dbName === 'postgres') return;
  parsed.pathname = '/postgres';
  const adminClient = new pg.Client({ connectionString: parsed.toString() });
  await adminClient.connect();
  try {
    const check = await adminClient.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
    if (check.rowCount === 0) {
      const safeName = dbName.replace(/[^a-zA-Z0-9_]/g, '');
      await adminClient.query(`CREATE DATABASE "${safeName}"`);
      console.log(`Created PostgreSQL database: ${safeName}`);
    }
  } finally {
    await adminClient.end();
  }
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isLocalDb ? false : { rejectUnauthorized: false },
});

const SCHOOLS = [
  {
    id: 'sch-ai',
    slug: 'ai',
    title: 'School of Artificial Intelligence',
    dean: 'Lead AI Scientist',
    shortDesc: 'Master Machine Learning, Generative AI, Computer Vision, and AI Ethics.',
    detailedOverview: 'The School of Artificial Intelligence builds Africa-first algorithmic and neural architectures. Students construct real-world systems, ranging from predictive agriculture models to production LLM agents.',
    keyPillars: ['Machine Learning', 'Generative AI', 'Deep Learning', 'Computer Vision', 'Natural Language Processing (NLP)', 'AI Ethics & Safety'],
    careerPaths: ['AI Engineer', 'MLOps Specialist', 'Computer Vision Researcher', 'LLM Application Developer'],
    labs: ['Neural Systems Lab', 'Computer Vision Cluster'],
  },
  {
    id: 'sch-cyber',
    slug: 'cybersecurity',
    title: 'School of Cybersecurity',
    dean: 'Lead Security Fellow',
    shortDesc: 'Protect enterprise infrastructure via ethical hacking, SOC operations, and digital forensics.',
    detailedOverview: 'Combines offensive simulations with defensive blue team engineering. Students defend critical infrastructure, analyze malware vectors, and audit enterprise clouds.',
    keyPillars: ['Ethical Hacking', 'SOC Operations', 'Digital Forensics', 'Cloud Security', 'Penetration Testing', 'Threat Intelligence'],
    careerPaths: ['SOC Analyst', 'Penetration Tester', 'Digital Forensics Investigator', 'Information Security Officer'],
    labs: ['Cyber Range Simulation Lab', 'Forensic Extraction Sandbox'],
  },
  {
    id: 'sch-se',
    slug: 'software',
    title: 'School of Software Engineering',
    dean: 'Principal Software Architect',
    shortDesc: 'Build resilient scalable digital products with modern stacks, DevOps, and cloud systems.',
    detailedOverview: 'Trains software engineers to deliver production-grade systems from day one. Covers full stack architectures, microservices, container orchestration, and high-performance databases.',
    keyPillars: ['Full Stack Development', 'Distributed Backends', 'Mobile Applications', 'DevOps & CI/CD', 'Microservices', 'System Design'],
    careerPaths: ['Full Stack Engineer', 'Backend Systems Developer', 'DevOps Architect', 'Mobile Engineer'],
    labs: ['Cloud Systems Lab', 'Mobile Innovation Studio'],
  },
  {
    id: 'sch-ds',
    slug: 'data-science',
    title: 'School of Data Science',
    dean: 'Senior Data Strategist',
    shortDesc: 'Turn complex enterprise data into strategic decisions with Python, SQL, and Power BI.',
    detailedOverview: 'Equips analysts and engineers to collect, clean, model, and visualize data at enterprise scale, powering financial, telecommunication, and agricultural insights.',
    keyPillars: ['Data Analytics', 'Big Data Engineering', 'Python for Data Science', 'Advanced SQL', 'Power BI & BI', 'Predictive Analytics'],
    careerPaths: ['Data Analyst', 'BI Developer', 'Data Engineer', 'Quantitative Analyst'],
    labs: ['Data Analytics Sandbox'],
  },
  {
    id: 'sch-cloud',
    slug: 'cloud',
    title: 'School of Cloud Computing',
    dean: 'Principal Cloud Fellow',
    shortDesc: 'Master AWS, Azure, Google Cloud, Docker, and Kubernetes enterprise infrastructure.',
    detailedOverview: 'Specialized in multi-cloud architecture, automation, and serverless computing. Students build reliable, self-healing platforms.',
    keyPillars: ['AWS Cloud Architecture', 'Microsoft Azure', 'Google Cloud Platform', 'Kubernetes & Docker', 'Terraform & IaC', 'Cloud Security & FinOps'],
    careerPaths: ['Cloud Solutions Architect', 'Site Reliability Engineer', 'Kubernetes Admin'],
    labs: ['Multi-Cloud Infrastructure Cluster'],
  },
  {
    id: 'sch-net',
    slug: 'networking',
    title: 'School of Networking',
    dean: 'Senior Telecom Architect',
    shortDesc: 'Enterprise routing, SD-WAN, and network automation for Cisco and Huawei infrastructure.',
    detailedOverview: 'Hands-on routing and switching programs bridging physical telecom hardware with software-defined networking and fiber deployment.',
    keyPillars: ['Cisco Enterprise Routing', 'Huawei Enterprise', 'MikroTik ISP Systems', 'Enterprise SD-WAN', 'Network Automation', 'Network Security'],
    careerPaths: ['Network Engineer', 'Telecom Systems Admin', 'SD-WAN Deployment Specialist'],
    labs: ['Physical Router & Switch Rack Lab', 'Fiber Testing Station'],
  },
  {
    id: 'sch-dt',
    slug: 'digital-transformation',
    title: 'School of Digital Transformation',
    dean: 'Enterprise Strategy Director',
    shortDesc: 'Lead organizational change, enterprise architectures, and smart city modernization.',
    detailedOverview: 'Geared toward business executives, public officials, and IT directors driving digital change in public and private institutions across Africa.',
    keyPillars: ['Digital Business Strategy', 'Enterprise Architecture (TOGAF)', 'Smart City Innovation', 'Business Process Automation', 'Agile Tech Leadership'],
    careerPaths: ['Digital Strategy Consultant', 'Enterprise Architect', 'Transformation Director'],
    labs: ['Process Automation Simulation Studio'],
  },
  {
    id: 'sch-ie',
    slug: 'innovation-entrepreneurship',
    title: 'School of Innovation & Entrepreneurship',
    dean: 'Venture Incubation Director',
    shortDesc: 'Incubate scalable digital startups from raw idea to validated, investment-ready venture.',
    detailedOverview: 'Connects software engineers and business creators to validate market demand, build minimum viable products (MVPs), and pitch to seed funds.',
    keyPillars: ['Startup Incubation', 'Product Design & MVP Foundry', 'Commercialization & Go-to-Market', 'Investor Pitch Coaching', 'Seed Venture Funding'],
    careerPaths: ['Technology Founder', 'Product Manager', 'Venture Studio Analyst'],
    labs: ['Hardware Prototyping Workshop', 'Investor Pitch Deck Studio'],
  },
  {
    id: 'sch-lang',
    slug: 'languages',
    title: 'School of Languages & Global Communication',
    dean: 'Chair of Linguistics & Translation Studies',
    shortDesc: 'Master Afaan Oromoo, Amharic (Afan Amaranya), English, and Arabic for global technology, diplomacy, and commerce.',
    detailedOverview: 'The School of Languages & Global Communication bridges regional heritage with international commerce and tech.',
    keyPillars: ['Afaan Oromoo', 'Amharic (Afan Amaranya)', 'Professional English', 'Arabic Language', 'Technical Translation & Localization', 'Computational Ethiopic NLP'],
    careerPaths: ['Multilingual Translator', 'Technical Localization Engineer', 'Cross-Border Trade Specialist'],
    labs: ['Digital Language Audio Lab', 'Multilingual Translation Foundry'],
  },
  {
    id: 'sch-kids',
    slug: 'school-of-kids',
    title: 'School of Kids — Future Innovators Academy',
    dean: 'Director of Youth Innovation & Safeguarding',
    shortDesc: 'Specialized technology academy for ages 6–18 in AI literacy, Scratch, Python, robotics, and cyber safety.',
    detailedOverview: 'Learn. Create. Innovate. Lead. Serving learners aged 6–18 across four age-appropriate divisions with supervised hybrid learning in English, Afaan Oromoo, Amharic, and Arabic.',
    keyPillars: ['Little Explorers (6–8)', 'Young Creators (8–10)', 'Junior Innovators (10–14)', 'Future Tech Leaders (15–18)', 'Robotics & Arduino', 'Child Cyber Safety'],
    careerPaths: ['Young Coder', 'Junior Robotics Builder', 'Teen AI Innovator', 'Student Venture Founder'],
    labs: ['Children Robotics & Arduino Corner', 'Supervised Digital Learning Studio'],
  },
];

const PROGRAMS = [
  {
    id: 'prog-ai-01',
    schoolId: 'sch-ai',
    instructorEmail: 'salamurad123@gmail.com',
    slug: 'generative-ai-systems',
    name: 'Generative AI & LLM Systems Professional',
    level: 'Professional',
    duration: '16 Weeks',
    priceUSD: 400,
    priceETB: 48000,
    mode: 'Hybrid',
    description: 'Design, fine-tune, and deploy autonomous agents, RAG architectures, and local models on specialized hardware.',
    prerequisites: ['Python proficiency', 'Foundational Linear Algebra'],
    targetCertifications: ['DITRI Certified AI Professional', 'TensorFlow Developer'],
    modules: [
      { id: 'm1', moduleNumber: 1, title: 'Neural Foundations & Attention Mechanisms', topics: ['PyTorch', 'Transformers'], durationWeeks: 4, labProjectsCount: 2 },
      { id: 'm2', moduleNumber: 2, title: 'Fine-Tuning & Quantization', topics: ['LoRA', 'QLoRA', 'vLLM'], durationWeeks: 4, labProjectsCount: 3 },
      { id: 'm3', moduleNumber: 3, title: 'Agentic Architectures & Vector DBs', topics: ['LangGraph', 'Qdrant', 'RAG'], durationWeeks: 4, labProjectsCount: 2 },
      { id: 'm4', moduleNumber: 4, title: 'Enterprise AI Governance & Ethics', topics: ['Safety Guardrails', 'Fairness'], durationWeeks: 4, labProjectsCount: 1 },
    ],
  },
  {
    id: 'prog-sec-01',
    schoolId: 'sch-cyber',
    instructorEmail: 'aminsuleyman95@gmail.com',
    slug: 'ethical-hacking-soc',
    name: 'Ethical Hacking & Defensive SOC Operations',
    level: 'Professional',
    duration: '16 Weeks',
    priceUSD: 400,
    priceETB: 48000,
    mode: 'Hybrid',
    description: 'Comprehensive cyber defense training covering SIEM triage, attack simulation, and incident containment.',
    prerequisites: ['Computer Networking fundamentals', 'Linux administration'],
    targetCertifications: ['CompTIA Security+', 'DITRI Certified Defensive Analyst'],
    modules: [
      { id: 'ms1', moduleNumber: 1, title: 'Threat Intelligence & Perimeter Defense', topics: ['Firewalls', 'IDS/IPS'], durationWeeks: 4, labProjectsCount: 2 },
      { id: 'ms2', moduleNumber: 2, title: 'SOC Triage & Incident Handling', topics: ['Splunk', 'Wazuh', 'Log Analysis'], durationWeeks: 4, labProjectsCount: 3 },
      { id: 'ms3', moduleNumber: 3, title: 'Offensive Penetration Testing', topics: ['Metasploit', 'Burp Suite'], durationWeeks: 4, labProjectsCount: 3 },
      { id: 'ms4', moduleNumber: 4, title: 'Cloud Infrastructure Compliance', topics: ['AWS GuardDuty', 'ISO 27001'], durationWeeks: 4, labProjectsCount: 1 },
    ],
  },
  {
    id: 'prog-se-01',
    schoolId: 'sch-se',
    instructorEmail: 'salamurad123@gmail.com',
    slug: 'fullstack-cloud-native',
    name: 'Enterprise Full-Stack & Cloud Architecture',
    level: 'Professional',
    duration: '20 Weeks',
    priceUSD: 450,
    priceETB: 54000,
    mode: 'Hybrid',
    description: 'Master React, Next.js, Node.js microservices, PostgreSQL indexing, and automated CI/CD deployment pipelines.',
    prerequisites: ['Algorithms & Data Structures basics'],
    targetCertifications: ['AWS Certified Developer', 'DITRI Senior Engineer Badge'],
    modules: [
      { id: 'mse1', moduleNumber: 1, title: 'Modern Web Engineering', topics: ['TypeScript', 'Next.js App Router'], durationWeeks: 5, labProjectsCount: 3 },
      { id: 'mse2', moduleNumber: 2, title: 'Distributed Backend Systems', topics: ['Node.js', 'NestJS', 'PostgreSQL'], durationWeeks: 5, labProjectsCount: 3 },
    ],
  },
  {
    id: 'prog-ds-01',
    schoolId: 'sch-ds',
    instructorEmail: 'salamurad123@gmail.com',
    slug: 'enterprise-data-analytics',
    name: 'Applied Enterprise Data Science & Big Data',
    level: 'Professional',
    duration: '14 Weeks',
    priceUSD: 380,
    priceETB: 45600,
    mode: 'Hybrid',
    description: 'Hands-on training covering end-to-end data pipelines, ETL automation, relational warehousing, and executive dashboards.',
    prerequisites: ['Basic mathematics', 'Spreadsheet fluency'],
    targetCertifications: ['Microsoft Power BI Certified', 'DITRI Data Specialist'],
    modules: [
      { id: 'mds1', moduleNumber: 1, title: 'Advanced SQL & Data Modeling', topics: ['PostgreSQL', 'Normalization'], durationWeeks: 4, labProjectsCount: 2 },
    ],
  },
  {
    id: 'prog-cld-01',
    schoolId: 'sch-cloud',
    instructorEmail: 'aminsuleyman95@gmail.com',
    slug: 'cloud-infrastructure-architect',
    name: 'Multi-Cloud Infrastructure & Kubernetes Architecture',
    level: 'Professional',
    duration: '14 Weeks',
    priceUSD: 420,
    priceETB: 50400,
    mode: 'Hybrid',
    description: 'Deploy resilient cloud infrastructure with Terraform, manage container clusters, and configure cloud networks.',
    prerequisites: ['Linux sysadmin basics', 'Networking essentials'],
    targetCertifications: ['AWS Solutions Architect', 'CKA (Kubernetes)'],
    modules: [
      { id: 'mc1', moduleNumber: 1, title: 'Core AWS & Azure Architecture', topics: ['VPC', 'EC2', 'IAM'], durationWeeks: 4, labProjectsCount: 2 },
    ],
  },
  {
    id: 'prog-net-01',
    schoolId: 'sch-net',
    instructorEmail: 'aminsuleyman95@gmail.com',
    slug: 'enterprise-networking-automation',
    name: 'Enterprise Routing, Switching & Network Automation',
    level: 'Professional',
    duration: '12 Weeks',
    priceUSD: 360,
    priceETB: 43200,
    mode: 'Hybrid',
    description: 'Configure and troubleshoot enterprise networks with Cisco and Huawei equipment, automated via Python scripting.',
    prerequisites: ['Computer hardware basics'],
    targetCertifications: ['Cisco CCNA', 'Huawei HCIA'],
    modules: [
      { id: 'mn1', moduleNumber: 1, title: 'Routing Protocols & Switching', topics: ['OSPF', 'BGP', 'VLANs'], durationWeeks: 4, labProjectsCount: 4 },
    ],
  },
  {
    id: 'prog-dt-01',
    schoolId: 'sch-dt',
    instructorEmail: 'salamurad123@gmail.com',
    slug: 'executive-digital-leadership',
    name: 'Executive Leadership in Digital Transformation',
    level: 'Executive',
    duration: '8 Weeks',
    priceUSD: 500,
    priceETB: 60000,
    mode: 'Hybrid',
    description: 'Formulate digital roadmaps, navigate legacy system migrations, and establish agile technology governance.',
    prerequisites: ['Mid-to-senior management background'],
    targetCertifications: ['DITRI Digital Leadership Executive Certificate'],
    modules: [
      { id: 'mdt1', moduleNumber: 1, title: 'Enterprise Architecture & Governance', topics: ['TOGAF Framework', 'Strategic Roadmaps'], durationWeeks: 3, labProjectsCount: 1 },
    ],
  },
  {
    id: 'prog-ie-01',
    schoolId: 'sch-ie',
    instructorEmail: 'salamurad123@gmail.com',
    slug: 'tech-venture-accelerator',
    name: 'Tech Venture Accelerator & MVP Foundry',
    level: 'Professional',
    duration: '14 Weeks',
    priceUSD: 350,
    priceETB: 42000,
    mode: 'Hybrid',
    description: 'Turn ideas into software products. Learn customer discovery, financial modeling, equity distribution, and investor pitching.',
    prerequisites: ['Functional tech prototype or business plan draft'],
    targetCertifications: ['DITRI Certified Tech Founder'],
    modules: [
      { id: 'mie1', moduleNumber: 1, title: 'Customer Discovery & Market Validation', topics: ['Problem-Solution Fit'], durationWeeks: 3, labProjectsCount: 2 },
    ],
  },
  {
    id: 'prog-lang-01',
    schoolId: 'sch-lang',
    instructorEmail: 'salamurad123@gmail.com',
    slug: 'multilingual-communication-professional',
    name: 'Comprehensive Multilingual Communication & Localization',
    level: 'Professional',
    duration: '16 Weeks',
    priceUSD: 350,
    priceETB: 42000,
    mode: 'Hybrid',
    description: 'Comprehensive certification covering Afaan Oromoo, Amharic, English, and Arabic for diplomacy, software localization, and international trade.',
    prerequisites: ['High school diploma or foundational reading literacy'],
    targetCertifications: ['DITRI Certified Multilingual Translator'],
    modules: [
      { id: 'ml1', moduleNumber: 1, title: 'Afaan Oromoo & Amharic Technical Linguistics', topics: ['Morphology', 'Terminology Standards'], durationWeeks: 4, labProjectsCount: 2 },
    ],
  },
  {
    id: 'prog-sec-02',
    schoolId: 'sch-cyber',
    instructorEmail: 'aminsuleyman95@gmail.com',
    slug: 'cybersecurity-foundations-pathway',
    name: 'Cybersecurity Foundations (8-Week Pathway)',
    level: 'Foundational',
    duration: '8 Weeks',
    priceUSD: 150,
    priceETB: 18000,
    mode: 'Hybrid',
    description: 'Structured 8-week entry pathway covering digital systems, phishing/scam defense, MFA, DNS/HTTPS networking, Linux/Windows hardening, SIEM log triage, and capstone security plan.',
    prerequisites: ['Basic computer literacy'],
    targetCertifications: ['DITRI Cybersecurity Foundations Certificate'],
    modules: [
      { id: 'msf1', moduleNumber: 1, title: 'Digital Systems, Threats & Account Security', topics: ['MFA', 'Phishing Triage', 'Password Hygiene'], durationWeeks: 3, labProjectsCount: 2 },
      { id: 'msf2', moduleNumber: 2, title: 'Networking, Endpoint Hardening & Log Monitoring', topics: ['DNS/HTTPS', 'VM Hardening', 'Incident Escalation'], durationWeeks: 5, labProjectsCount: 2 },
    ],
  },
  {
    id: 'prog-sec-03',
    schoolId: 'sch-cyber',
    instructorEmail: 'aminsuleyman95@gmail.com',
    slug: 'ai-security-responsible-ai',
    name: 'AI Security, Prompt Defense & Responsible AI',
    level: 'Professional',
    duration: '8 Weeks',
    priceUSD: 280,
    priceETB: 33600,
    mode: 'Online Self-Paced',
    description: 'Defend LLM and enterprise AI systems against prompt injection, data poisoning, model misuse, and privacy leakage with governance controls.',
    prerequisites: ['Foundational AI or cybersecurity awareness'],
    targetCertifications: ['DITRI AI Security Specialist'],
    modules: [
      { id: 'msa1', moduleNumber: 1, title: 'LLM Threat Modeling & Prompt Injection Defense', topics: ['OWASP LLM Top 10', 'Guardrails', 'Data Privacy'], durationWeeks: 4, labProjectsCount: 2 },
    ],
  },
  {
    id: 'prog-sec-04',
    schoolId: 'sch-cyber',
    instructorEmail: 'aminsuleyman95@gmail.com',
    slug: 'cybersecurity-for-smes',
    name: 'Cybersecurity Readiness for SMEs & Organizations',
    level: 'Executive',
    duration: '4 Weeks',
    priceUSD: 200,
    priceETB: 24000,
    mode: 'Hybrid',
    description: 'Practical cyber hygiene, backups, access control, staff awareness, and incident response readiness for Ethiopian businesses, banks, and schools.',
    prerequisites: ['Business or IT management role'],
    targetCertifications: ['DITRI SME Cyber Readiness Badge'],
    modules: [
      { id: 'mss1', moduleNumber: 1, title: 'Organizational Controls & Incident Playbooks', topics: ['Access Control', '3-2-1 Backups', 'Staff Phishing Drills'], durationWeeks: 4, labProjectsCount: 1 },
    ],
  },
  {
    id: 'prog-kids-explorers',
    schoolId: 'sch-kids',
    instructorEmail: 'salamurad123@gmail.com',
    slug: 'kids-little-explorers',
    name: 'Little Explorers: STEM, Logic & Digital Discovery (Ages 6–8)',
    level: 'Foundational',
    duration: '12 Weeks',
    priceUSD: 40,
    priceETB: 4500,
    mode: 'Hybrid',
    description: 'Play-based logic, patterns, creative drawing, basic science, simple construction kits, and supervised digital awareness.',
    prerequisites: ['Parent / Guardian Consent Form', 'Age 6–8'],
    targetCertifications: ['Little Explorers Discovery Certificate'],
    modules: [
      { id: 'mk1', moduleNumber: 1, title: 'Patterns, Logic Games & Creative STEM', topics: ['Sequencing', 'Simple Construction', 'Safe Tech Habits'], durationWeeks: 12, labProjectsCount: 3 },
    ],
  },
  {
    id: 'prog-kids-creators',
    schoolId: 'sch-kids',
    instructorEmail: 'salamurad123@gmail.com',
    slug: 'kids-young-creators',
    name: 'Young Creators: Scratch Games, Robotics & Safety (Ages 8–10)',
    level: 'Foundational',
    duration: '12 Weeks',
    priceUSD: 45,
    priceETB: 5000,
    mode: 'Hybrid',
    description: 'Computer fundamentals, Scratch visual programming, interactive game design, robotics foundations, and online safety.',
    prerequisites: ['Parent / Guardian Consent Form', 'Age 8–10'],
    targetCertifications: ['Young Creators Robotics & Coding Badge'],
    modules: [
      { id: 'mk2', moduleNumber: 1, title: 'Scratch Programming & Simple Robot Capstone', topics: ['Scratch', 'Game Logic', 'Digital Safety'], durationWeeks: 12, labProjectsCount: 4 },
    ],
  },
  {
    id: 'prog-kids-innovators',
    schoolId: 'sch-kids',
    instructorEmail: 'salamurad123@gmail.com',
    slug: 'kids-junior-innovators',
    name: 'Junior Innovators: Python, Web, Arduino & AI (Ages 10–14)',
    level: 'Professional',
    duration: '12 Weeks',
    priceUSD: 50,
    priceETB: 6000,
    mode: 'Hybrid',
    description: 'Python foundations, web development, Arduino & robotics, AI concepts, 3D design, IoT prototypes, and cybersecurity basics.',
    prerequisites: ['Parent / Guardian Consent Form', 'Age 10–14'],
    targetCertifications: ['Junior Innovators STEM & AI Certificate'],
    modules: [
      { id: 'mk3', moduleNumber: 1, title: 'Python, Web & Arduino IoT Prototype', topics: ['Python', 'HTML/CSS', 'Arduino', 'AI Basics'], durationWeeks: 12, labProjectsCount: 4 },
    ],
  },
  {
    id: 'prog-kids-leaders',
    schoolId: 'sch-kids',
    instructorEmail: 'salamurad123@gmail.com',
    slug: 'kids-future-tech-leaders',
    name: 'Future Tech Leaders: Full-Stack, AI & Startups (Ages 15–18)',
    level: 'Executive',
    duration: '16 Weeks',
    priceUSD: 60,
    priceETB: 7000,
    mode: 'Hybrid',
    description: 'Advanced Python, full-stack web development, AI applications, data science, cybersecurity, cloud foundations, and youth entrepreneurship.',
    prerequisites: ['Parent / Guardian Consent Form', 'Age 15–18'],
    targetCertifications: ['Future Tech Leaders Capstone Certificate'],
    modules: [
      { id: 'mk4', moduleNumber: 1, title: 'Full-Stack, Applied AI & Local Impact Venture', topics: ['Full-Stack', 'AI Apps', 'Cybersecurity', 'Entrepreneurship'], durationWeeks: 16, labProjectsCount: 4 },
    ],
  },
  {
    id: 'prog-lang-oromo',
    schoolId: 'sch-lang',
    instructorEmail: 'salamurad123@gmail.com',
    slug: 'afaan-oromoo-professional-communications',
    name: 'Afaan Oromoo Technical Writing & Media Communications',
    level: 'Foundational',
    duration: '10 Weeks',
    priceUSD: 180,
    priceETB: 22000,
    mode: 'Online Self-Paced',
    description: 'Master Afaan Oromoo Qubee orthography, academic prose, journalism, and software UI localization.',
    prerequisites: ['Conversational fluency in Afaan Oromoo'],
    targetCertifications: ['Certified Afaan Oromoo Technical Communicator'],
    modules: [
      { id: 'ao1', moduleNumber: 1, title: 'Qubee Orthography & Advanced Grammar', topics: ['Phonetics', 'Orthography Rules', 'Sentence Structure'], durationWeeks: 5, labProjectsCount: 2 },
    ],
  },
  {
    id: 'prog-lang-amharic',
    schoolId: 'sch-lang',
    instructorEmail: 'salamurad123@gmail.com',
    slug: 'amharic-language-script-translation',
    name: 'Amharic (Afan Amaranya) Communications & Geʽez Script Studies',
    level: 'Foundational',
    duration: '10 Weeks',
    priceUSD: 180,
    priceETB: 22000,
    mode: 'Online Self-Paced',
    description: 'Comprehensive study of Amharic grammar, Ethiopic Geʽez script writing, administrative correspondence, and media translation.',
    prerequisites: ['Basic familiarity with Ethiopic script'],
    targetCertifications: ['Certified Amharic Professional Communicator'],
    modules: [
      { id: 'am1', moduleNumber: 1, title: 'Geʽez Script Mechanics & Grammatical Analysis', topics: ['Fidel Typography', 'Morphology', 'Grammar'], durationWeeks: 5, labProjectsCount: 2 },
    ],
  },
  {
    id: 'prog-lang-english',
    schoolId: 'sch-lang',
    instructorEmail: 'salamurad123@gmail.com',
    slug: 'professional-technical-english-mastery',
    name: 'Global Business & Technical English Mastery',
    level: 'Professional',
    duration: '12 Weeks',
    priceUSD: 220,
    priceETB: 26500,
    mode: 'Online Self-Paced',
    description: 'Equip tech founders and professionals with fluent international business English, software documentation, and presentation skills.',
    prerequisites: ['Intermediate English reading capability'],
    targetCertifications: ['International Professional English Communicator (IPEC)'],
    modules: [
      { id: 'en1', moduleNumber: 1, title: 'Technical Writing & Architecture Documentation', topics: ['API Docs', 'Whitepapers', 'Engineering Specs'], durationWeeks: 6, labProjectsCount: 2 },
    ],
  },
  {
    id: 'prog-lang-arabic',
    schoolId: 'sch-lang',
    instructorEmail: 'salamurad123@gmail.com',
    slug: 'modern-standard-arabic-trade-diplomacy',
    name: 'Modern Standard Arabic for Commerce & Diplomacy',
    level: 'Professional',
    duration: '12 Weeks',
    priceUSD: 240,
    priceETB: 29000,
    mode: 'Hybrid',
    description: 'Comprehensive Modern Standard Arabic focusing on Middle East cross-border commerce, treaty review, and professional business interaction.',
    prerequisites: ['Foundational Arabic alphabet recognition'],
    targetCertifications: ['Certified Arabic Trade & Commerce Associate'],
    modules: [
      { id: 'ar1', moduleNumber: 1, title: 'MSA Grammar & Commercial Vocabulary', topics: ['Script Fluency', 'Commercial Vocabulary', 'Grammar'], durationWeeks: 6, labProjectsCount: 2 },
    ],
  },
];

async function seed() {
  const client = await pool.connect();
  try {
    console.log('Applying db/schema.sql...');
    const schemaSql = readFileSync(join(__dirname, 'schema.sql'), 'utf8');
    await client.query(schemaSql);

    await client.query('BEGIN');

    // 1. Seed Users (passwords must be supplied via env vars; never hardcode credentials)
    const adminSeedPassword = process.env.SEED_ADMIN_PASSWORD?.trim();
    const instructorSeedPassword = process.env.SEED_INSTRUCTOR_PASSWORD?.trim();
    const studentSeedPassword = process.env.SEED_STUDENT_PASSWORD?.trim();
    const smeSeedPassword = process.env.SEED_SME_PASSWORD?.trim() || instructorSeedPassword;
    const schoolAdminSeedPassword = process.env.SEED_SCHOOL_ADMIN_PASSWORD?.trim() || adminSeedPassword;

    if (!adminSeedPassword || !instructorSeedPassword || !studentSeedPassword) {
      throw new Error(
        'Missing required seed credentials: set SEED_ADMIN_PASSWORD, SEED_INSTRUCTOR_PASSWORD, and SEED_STUDENT_PASSWORD in your environment before running db:seed.'
      );
    }

    const adminHash = await hashPassword(adminSeedPassword);
    const instructorHash = await hashPassword(instructorSeedPassword);
    const studentHash = await hashPassword(studentSeedPassword);
    const smeHash = await hashPassword(smeSeedPassword);
    const schoolAdminHash = await hashPassword(schoolAdminSeedPassword);

    const seedUsers = [
      { name: 'Amin Suleman', email: 'aminsuleman52@gmail.com', hash: adminHash, role: 'admin', phone: '+251911520119' },
      { name: 'Murad Sufiyan', email: 'muradsufiyan60@gmail.com', hash: adminHash, role: 'admin', phone: '+251960405019' },
      { name: 'Prof. Sala Murad', email: 'salamurad123@gmail.com', hash: instructorHash, role: 'instructor', phone: '+251911002233' },
      { name: 'Dr. Amin Suleyman', email: 'aminsuleyman95@gmail.com', hash: instructorHash, role: 'instructor', phone: '+251922334455' },
      { name: 'Dr. Abebe Bekele', email: 'sme@dacinstitute.edu.et', hash: smeHash, role: 'sme', phone: '+251911778899' },
      { name: 'Hanna Girma', email: 'schooladmin@dacinstitute.edu.et', hash: schoolAdminHash, role: 'school_admin', phone: '+251911889900' },
      { name: 'Dawit Kebede Tadesse', email: 'student@dacinstitute.edu.et', hash: studentHash, role: 'student', phone: '+251922000000' },
      { name: 'Liya Kassa Mengistu', email: 'liya.kassa@gmail.com', hash: studentHash, role: 'student', phone: '+251911445566' },
      { name: 'Murad Sufiyan Muhammed', email: 'murad.sufiyan@dacinstitute.edu.et', hash: studentHash, role: 'student', phone: '+251960405019' },
      { name: 'Selamawit Hailu', email: 'selamawit.h@yahoo.com', hash: studentHash, role: 'student', phone: '+251933556677' },
    ];

    const userIdsByEmail = {};
    for (const u of seedUsers) {
      const res = await client.query(
        `INSERT INTO users (name, email, password_hash, role, phone)
         VALUES ($1, LOWER($2), $3, $4, $5)
         ON CONFLICT (email) DO UPDATE SET
           name = EXCLUDED.name,
           role = EXCLUDED.role,
           phone = COALESCE(EXCLUDED.phone, users.phone)
         RETURNING id, email`,
        [u.name, u.email, u.hash, u.role, u.phone]
      );
      userIdsByEmail[res.rows[0].email] = res.rows[0].id;
    }

    // 2. Seed Schools
    for (const s of SCHOOLS) {
      await client.query(
        `INSERT INTO schools (id, slug, title, dean, short_desc, detailed_overview, key_pillars, career_paths, labs)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           title = EXCLUDED.title,
           dean = EXCLUDED.dean,
           short_desc = EXCLUDED.short_desc`,
        [
          s.id,
          s.slug,
          s.title,
          s.dean,
          s.shortDesc,
          s.detailedOverview,
          JSON.stringify(s.keyPillars),
          JSON.stringify(s.careerPaths),
          JSON.stringify(s.labs),
        ]
      );
    }

    // 3. Seed Programs & Modules
    for (const p of PROGRAMS) {
      const instructorId = userIdsByEmail[p.instructorEmail.toLowerCase()] || null;
      const origUSD = Math.round(p.priceUSD * 1.25);
      const origETB = Math.round(p.priceETB * 1.25);
      const badge = p.schoolId === 'sch-kids' ? 'Youth Track' : '20% Off';
      await client.query(
        `INSERT INTO programs (id, school_id, instructor_id, slug, name, level, duration, price_usd, price_etb, original_price_usd, original_price_etb, badge, mobile_friendly, mode, description, prerequisites, target_certifications)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, TRUE, $13, $14, $15::jsonb, $16::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           instructor_id = EXCLUDED.instructor_id,
           name = EXCLUDED.name,
           price_usd = EXCLUDED.price_usd,
           price_etb = EXCLUDED.price_etb,
           original_price_usd = EXCLUDED.original_price_usd,
           original_price_etb = EXCLUDED.original_price_etb,
           badge = EXCLUDED.badge,
           mobile_friendly = TRUE`,
        [
          p.id,
          p.schoolId,
          instructorId,
          p.slug,
          p.name,
          p.level,
          p.duration,
          p.priceUSD,
          p.priceETB,
          origUSD,
          origETB,
          badge,
          p.mode,
          p.description,
          JSON.stringify(p.prerequisites),
          JSON.stringify(p.targetCertifications),
        ]
      );

      for (const m of p.modules) {
        await client.query(
          `INSERT INTO program_modules (id, program_id, module_number, title, topics, duration_weeks, lab_projects_count)
           VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7)
           ON CONFLICT (id) DO UPDATE SET
             title = EXCLUDED.title,
             topics = EXCLUDED.topics`,
          [m.id, p.id, m.moduleNumber, m.title, JSON.stringify(m.topics), m.durationWeeks, m.labProjectsCount]
        );
      }
    }

    // 4. Seed Enrollments
    const enrollments = [
      {
        email: 'student@dacinstitute.edu.et',
        programId: 'prog-ai-01',
        situation: 'Active & On Track',
        participationRate: 94,
        attendance: '23/24 Sessions',
        currentModule: 'Module 2: Fine-Tuning & Quantization (LoRA)',
        progressPercent: 62,
      },
      {
        email: 'liya.kassa@gmail.com',
        programId: 'prog-sec-01',
        situation: 'Fast-Tracker',
        participationRate: 98,
        attendance: '24/24 Sessions',
        currentModule: 'Module 3: Offensive Penetration Testing',
        progressPercent: 78,
      },
      {
        email: 'selamawit.h@yahoo.com',
        programId: 'prog-ds-01',
        situation: 'Lab In-Progress',
        participationRate: 91,
        attendance: '22/24 Sessions',
        currentModule: 'Module 1: Advanced SQL & Data Modeling',
        progressPercent: 55,
      },
    ];

    for (const en of enrollments) {
      const userId = userIdsByEmail[en.email];
      if (!userId) continue;
      await client.query(
        `INSERT INTO enrollments (user_id, program_id, situation, participation_rate, attendance, current_module, progress_percent)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (user_id, program_id) DO NOTHING`,
        [userId, en.programId, en.situation, en.participationRate, en.attendance, en.currentModule, en.progressPercent]
      );
    }

    // 5. Seed Lab Submissions (only if empty)
    const { rows: subCount } = await client.query('SELECT COUNT(*)::int AS cnt FROM submissions');
    if (subCount[0].cnt === 0) {
      const seedSubs = [
        {
          email: 'murad.sufiyan@dacinstitute.edu.et',
          programId: 'prog-ai-01',
          title: 'Lab 3: LoRA Fine-Tuning & Quantization Pipeline',
          repoUrl: 'https://github.com/murad-sufiyan/lora-quant-ditri',
        },
        {
          email: 'liya.kassa@gmail.com',
          programId: 'prog-sec-01',
          title: 'Lab 2: Wireshark Packet Forensics & Triage',
          repoUrl: 'https://github.com/liya-kassa/forensics-lab-ditri',
        },
        {
          email: 'student@dacinstitute.edu.et',
          programId: 'prog-ai-01',
          title: 'Lab 2: Custom Multi-Agent Tool Calling with LangGraph',
          repoUrl: 'https://github.com/dawit-kebede/langgraph-agent-dac',
        },
      ];

      for (const s of seedSubs) {
        const studentId = userIdsByEmail[s.email];
        if (!studentId) continue;
        await client.query(
          `INSERT INTO submissions (student_id, program_id, assignment_title, repo_url)
           VALUES ($1, $2, $3, $4)`,
          [studentId, s.programId, s.title, s.repoUrl]
        );
      }
    }

    // 6. Seed Certificates
    const certs = [
      {
        id: 'DAC-2026-AI-884',
        email: 'murad.sufiyan@dacinstitute.edu.et',
        learnerName: 'Murad Sufiyan Muhammed',
        programId: 'prog-ai-01',
        courseTitle: 'Generative AI & LLM Systems Professional',
        schoolName: 'School of Artificial Intelligence',
        issueDate: '2026-08-15',
        finalScore: 98,
        grade: 'Distinction (4.0 / 4.0)',
        verificationStatus: 'Verified on Blockchain',
      },
      {
        id: 'DAC-2026-CYBER-502',
        email: 'murad.sufiyan@dacinstitute.edu.et',
        learnerName: 'Murad Sufiyan Muhammed',
        programId: 'prog-sec-01',
        courseTitle: 'Certified Ethical Hacker & SOC Operations Specialist',
        schoolName: 'School of Cybersecurity',
        issueDate: '2026-06-20',
        finalScore: 96,
        grade: 'Distinction (Honor Roll)',
        verificationStatus: 'Verified on Blockchain',
      },
      {
        id: 'DITRI-CERT-2026-9842',
        email: null,
        learnerName: 'Dr. Mohammedamin Abadiga',
        programId: 'prog-ai-01',
        courseTitle: 'Advanced Autonomous Systems & Research Fellowship',
        schoolName: 'School of Artificial Intelligence',
        issueDate: '2026-01-10',
        finalScore: 100,
        grade: 'Fellowship Laureate',
        verificationStatus: 'Verified on Blockchain',
      },
    ];

    for (const c of certs) {
      const userId = c.email ? userIdsByEmail[c.email] || null : null;
      await client.query(
        `INSERT INTO certificates (id, user_id, learner_name, learner_email, program_id, course_title, school_name, issue_date, final_score, grade, verification_status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         ON CONFLICT (id) DO NOTHING`,
        [
          c.id,
          userId,
          c.learnerName,
          c.email,
          c.programId,
          c.courseTitle,
          c.schoolName,
          c.issueDate,
          c.finalScore,
          c.grade,
          c.verificationStatus,
        ]
      );
    }

    // 7. Seed default cart items for student@dacinstitute.edu.et
    const dawitId = userIdsByEmail['student@dacinstitute.edu.et'];
    if (dawitId) {
      await client.query(
        `INSERT INTO cart_items (user_id, program_id, status, intent_score)
         VALUES ($1, 'prog-cld-01', 'In Cart - Awaiting Payment', 'High'),
                ($1, 'prog-se-01', 'In Cart - Awaiting Payment', 'High')
         ON CONFLICT (user_id, program_id) DO NOTHING`,
        [dawitId]
      );
    }

    // 8. Seed Lessons (if empty)
    const { rows: lessonCount } = await client.query('SELECT COUNT(*)::int AS cnt FROM lessons');
    if (lessonCount[0].cnt === 0) {
      const seedLessons = [
        {
          moduleId: 'm1',
          programId: 'prog-ai-01',
          order: 1,
          title: 'Lesson 1: Multi-Head Attention Formulations & Latent Projections',
          description: 'Deep dive into scaled dot-product attention, Q/K/V matrix projections, and positional encodings.',
          videoUrl: 'https://www.youtube.com/watch?v=aircAruvnKk',
          materialUrl: '/digital-library',
          duration: '42:15',
        },
        {
          moduleId: 'm1',
          programId: 'prog-ai-01',
          order: 2,
          title: 'Lesson 2: Transformer Encoder & Decoder Blocks in PyTorch',
          description: 'Building residual connections, layer normalization, and causal attention masks from scratch.',
          videoUrl: '',
          materialUrl: '/digital-library',
          duration: '38:40',
        },
        {
          moduleId: 'm2',
          programId: 'prog-ai-01',
          order: 1,
          title: 'Lesson 3: Parameter-Efficient Fine-Tuning with LoRA & QLoRA',
          description: 'Quantizing 7B+ weights to 4-bit NF4 and training low-rank adapters on single GPUs.',
          videoUrl: '',
          materialUrl: '/digital-library',
          duration: '49:00',
        },
        {
          moduleId: 'ms1',
          programId: 'prog-sec-01',
          order: 1,
          title: 'Lesson 1: Perimeter Defense, Firewalls & MITRE ATT&CK Mapping',
          description: 'Understanding enterprise network boundaries, IDS/IPS rules, and threat telemetry.',
          videoUrl: '',
          materialUrl: '/digital-library',
          duration: '45:00',
        },
      ];

      for (const l of seedLessons) {
        await client.query(
          `INSERT INTO lessons (module_id, program_id, lesson_order, title, description, video_url, material_url, duration)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [l.moduleId, l.programId, l.order, l.title, l.description, l.videoUrl, l.materialUrl, l.duration]
        );
      }
    }

    // 9. Seed Assessments (Midterm, Final, Assignment) if empty
    const { rows: assessCount } = await client.query('SELECT COUNT(*)::int AS cnt FROM assessments');
    if (assessCount[0].cnt === 0) {
      const profSalaId = userIdsByEmail['salamurad123@gmail.com'] || null;
      const drAminId = userIdsByEmail['aminsuleyman95@gmail.com'] || null;
      const seedAssessments = [
        {
          programId: 'prog-ai-01',
          createdBy: profSalaId,
          title: 'Midterm Exam: Transformer Architectures & Attention Math',
          type: 'Midterm Exam',
          instructions: 'Explain scaled dot-product attention, derive gradient flow through residual blocks, and provide a PyTorch implementation link.',
          maxScore: 100,
          dueDate: '2026-12-20T23:59:00Z',
        },
        {
          programId: 'prog-ai-01',
          createdBy: profSalaId,
          title: 'Final Exam: Enterprise Multi-Agent RAG Deployment',
          type: 'Final Exam',
          instructions: 'Architect and evaluate an end-to-end RAG pipeline with citation grounding, guardrails, and latency benchmarks.',
          maxScore: 100,
          dueDate: '2027-01-15T23:59:00Z',
        },
        {
          programId: 'prog-ai-01',
          createdBy: profSalaId,
          title: 'Assignment 3: LoRA Fine-Tuning & Quantization Pipeline',
          type: 'Assignment',
          instructions: 'Fine-tune a small instruction model using QLoRA and submit your GitHub repository URL and evaluation metrics.',
          maxScore: 100,
          dueDate: '2026-12-12T23:59:00Z',
        },
        {
          programId: 'prog-sec-01',
          createdBy: drAminId,
          title: 'Midterm Exam: SOC Triage & SIEM Alert Correlation',
          type: 'Midterm Exam',
          instructions: 'Analyze the supplied Wazuh/Splunk incident logs, classify Indicators of Compromise, and write a containment plan.',
          maxScore: 100,
          dueDate: '2026-12-22T23:59:00Z',
        },
      ];

      for (const a of seedAssessments) {
        await client.query(
          `INSERT INTO assessments (program_id, created_by, title, type, instructions, max_score, due_date, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, 'Published')`,
          [a.programId, a.createdBy, a.title, a.type, a.instructions, a.maxScore, a.dueDate]
        );
      }
    }

    // 10. Seed sample completed order with receipt transaction_id
    if (dawitId) {
      const { rows: orderCheck } = await client.query(
        'SELECT id FROM orders WHERE transaction_id = $1 LIMIT 1',
        ['TXN-2026-88401']
      );
      if (orderCheck.length === 0) {
        const orderRes = await client.query(
          `INSERT INTO orders (transaction_id, user_id, student_name, student_email, total_usd, total_etb, payment_method, payment_reference, status)
           VALUES ('TXN-2026-88401', $1, 'Dawit Kebede Tadesse', 'student@dacinstitute.edu.et', 400, 48000, 'Telebirr SuperApp', 'TB-99238128-ETH', 'Completed')
           RETURNING id`,
          [dawitId]
        );
        await client.query(
          `INSERT INTO order_items (order_id, program_id, price_usd, price_etb)
           VALUES ($1, 'prog-ai-01', 400, 48000)`,
          [orderRes.rows[0].id]
        );
      }
    }

    // 11. Seed initial activity log entries if empty
    const { rows: actCount } = await client.query('SELECT COUNT(*)::int AS cnt FROM activity_logs');
    if (actCount[0].cnt === 0) {
      await client.query(
        `INSERT INTO activity_logs (actor_name, actor_role, action, entity_type, entity_id, details)
         VALUES
           ('Prof. Sala Murad', 'instructor', 'COURSE_PUBLISHED', 'program', 'prog-ai-01', 'Published Generative AI & LLM Systems Professional'),
           ('Dawit Kebede Tadesse', 'student', 'PAYMENT_COMPLETED', 'order', 'TXN-2026-88401', 'Completed Telebirr tuition payment (48,000 ETB)'),
           ('Amin Suleman', 'admin', 'CERTIFICATE_ISSUED', 'certificate', 'DAC-2026-AI-884', 'Issued Distinction credential to Murad Sufiyan Muhammed')`
      );
    }

    // 12. Seed initial SME Curriculum Reviews if empty
    const { rows: smeCount } = await client.query('SELECT COUNT(*)::int AS cnt FROM sme_reviews');
    if (smeCount[0].cnt === 0) {
      const smeId = userIdsByEmail['sme@dacinstitute.edu.et'] || null;
      await client.query(
        `INSERT INTO sme_reviews (program_id, reviewer_id, reviewer_name, rating, review_status, comments)
         VALUES
           ('prog-ai-01', $1, 'Dr. Abebe Bekele', 5, 'Approved', 'Curriculum aligns with industry LLM & RAG production standards; PyTorch and LoRA lab coverage verified.'),
           ('prog-sec-01', $1, 'Dr. Abebe Bekele', 5, 'Approved', 'Strong offensive & SOC blue-team balance; SIEM triage exercises meet institutional quality benchmarks.')`,
        [smeId]
      );
    }

    await client.query('COMMIT');
    console.log('Seed completed successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

await ensureDatabaseExists(process.env.DATABASE_URL);
seed();
