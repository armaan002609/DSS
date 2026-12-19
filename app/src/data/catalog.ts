export type CourseDomain = "cyber" | "software" | "data-ai";

export interface DurationTier {
  weeks: number;
  label: string;
  price: number;
}

export interface RoadmapStep {
  phase: string;
  title: string;
  summary: string;
  tools: string[];
}

export interface CourseItem {
  id: string;
  slug: string;
  title: string;
  domain: CourseDomain;
  summary: string;
  image: string;
  cyberDiscountExcluded: boolean;
  tiers: DurationTier[];
  highlights: string[];
  roadmap: RoadmapStep[];
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  category: "Cyber Security" | "Development" | "Consulting";
  price: number;
  summary: string;
  deliverables: string[];
  cyberDiscountExcluded: boolean;
  image: string;
}

export interface InternshipTrack {
  id: string;
  slug: string;
  title: string;
  weeks?: number;
  price: number;
  summary: string;
  focus: string[];
}

export interface TeamMember {
  name: string;
  role: string;
  bio: string;
}

export const STANDARD_TIERS: DurationTier[] = [
  { weeks: 4, label: "4 Weeks Foundation", price: 15000 },
  { weeks: 8, label: "8 Weeks Applied", price: 25000 },
  { weeks: 12, label: "12 Weeks Professional", price: 31000 },
  { weeks: 24, label: "24 Weeks Mastery", price: 50000 },
];

export const COURSES: CourseItem[] = [
  {
    id: "cs_prog",
    slug: "cyber-security",
    title: "Cyber Security",
    domain: "cyber",
    summary: "Defensive security, SOC operations, threat hunting, network hardening, and incident response.",
    image: "/images/cyber-security.png",
    cyberDiscountExcluded: true,
    tiers: STANDARD_TIERS,
    highlights: ["TCP/IP & Linux Hardening", "SOC Triage & SIEM Workflows", "Incident Response Playbooks"],
    roadmap: [
      { phase: "Week 1–2", title: "Networking & Linux Core", summary: "OSI model, packet inspection, permissions, and shell automation.", tools: ["Wireshark", "Linux CLI", "Bash"] },
      { phase: "Week 3–4", title: "Python Security Scripting", summary: "Automate reconnaissance, log parsing, and custom port scanners.", tools: ["Python 3", "Scapy"] },
      { phase: "Week 5–8", title: "Web & Network Defense", summary: "OWASP Top 10 mitigation, firewall rules, and IDS/IPS triage.", tools: ["Burp Suite", "Snort", "Nmap"] },
      { phase: "Week 9–12", title: "SOC & Threat Hunting", summary: "Live attack telemetry analysis, SIEM alerting, and executive reporting.", tools: ["Splunk", "Elastic SIEM"] },
    ],
  },
  {
    id: "eh_prog",
    slug: "ethical-hacking",
    title: "Ethical Hacking",
    domain: "cyber",
    summary: "Penetration testing, reconnaissance, exploitation chains, privilege escalation, and reporting.",
    image: "/images/ethical-hacking.png",
    cyberDiscountExcluded: true,
    tiers: STANDARD_TIERS,
    highlights: ["Active Reconnaissance & OSINT", "Exploitation & Post-Exploitation", "CVSS Penetration Reporting"],
    roadmap: [
      { phase: "Phase 1", title: "Reconnaissance & Enumeration", summary: "Passive OSINT, subdomain discovery, and service fingerprinting.", tools: ["Nmap", "Amass", "theHarvester"] },
      { phase: "Phase 2", title: "Vulnerability Discovery", summary: "Manual probing paired with automated CVSS verification.", tools: ["Nuclei", "Nikto", "OpenVAS"] },
      { phase: "Phase 3", title: "Exploitation & Pivoting", summary: "Payload crafting, lateral movement, and Linux/Windows privesc.", tools: ["Metasploit", "Netcat", "LinPEAS"] },
      { phase: "Phase 4", title: "Remediation Reporting", summary: "Actionable proof-of-concept documentation for engineering teams.", tools: ["CVSS v3.1", "OWASP Testing Guide"] },
    ],
  },
  {
    id: "wh_prog",
    slug: "web-hacking",
    title: "Web Hacking",
    domain: "cyber",
    summary: "Hands-on web application security testing: SQLi, XSS, SSRF, IDOR, and auth bypasses.",
    image: "/images/web-hacking-course.jpg",
    cyberDiscountExcluded: true,
    tiers: STANDARD_TIERS,
    highlights: ["HTTP Request Interception", "OWASP API & Auth Testing", "Bug Bounty Methodology"],
    roadmap: [
      { phase: "Phase 1", title: "HTTP & Session Mechanics", summary: "Cookies, JWT claims, CORS, and proxy interception workflows.", tools: ["Burp Suite", "HTTP/2"] },
      { phase: "Phase 2", title: "Injection & Access Control", summary: "SQL injection, IDOR, broken object-level auth, and CSRF.", tools: ["sqlmap", "ffuf"] },
      { phase: "Phase 3", title: "Client-Side & SSRF", summary: "DOM XSS, CSP bypass review, and server-side request forgery.", tools: ["DevTools", "Collaborator"] },
    ],
  },
  {
    id: "fs_prog",
    slug: "full-stack-development",
    title: "Full Stack Development",
    domain: "software",
    summary: "Build production web applications using React, Node.js, REST APIs, databases, and secure deployment.",
    image: "/images/full-stack.png",
    cyberDiscountExcluded: false,
    tiers: STANDARD_TIERS,
    highlights: ["Modern React & TypeScript", "Node.js APIs & Auth", "SQL/NoSQL & Cloud Deploy"],
    roadmap: [
      { phase: "Phase 1", title: "Semantic UI & TypeScript", summary: "Responsive layouts, accessible components, and strong state typing.", tools: ["React", "TypeScript", "Tailwind"] },
      { phase: "Phase 2", title: "Backend Services & DB", summary: "RESTful API architecture, validation, and relational modeling.", tools: ["Node.js", "PostgreSQL", "Firebase"] },
      { phase: "Phase 3", title: "Hardening & Deployment", summary: "CI pipelines, reverse proxies, TLS, and performance tuning.", tools: ["Docker", "GitHub Actions"] },
    ],
  },
  {
    id: "java_prog",
    slug: "java-development",
    title: "Java Development",
    domain: "software",
    summary: "Core Java, Advanced Java, JSP/Servlets, and enterprise backend engineering patterns.",
    image: "/images/java.jpg",
    cyberDiscountExcluded: false,
    tiers: STANDARD_TIERS,
    highlights: ["OOP & Collections Mastery", "JDBC, Servlets & JSP", "Spring Boot Fundamentals"],
    roadmap: [
      { phase: "Phase 1", title: "Core Java & OOP", summary: "JVM internals, concurrency primitives, generics, and streams.", tools: ["JDK 21", "Maven"] },
      { phase: "Phase 2", title: "Web & Persistence", summary: "Servlet lifecycle, JDBC connection pooling, and REST endpoints.", tools: ["Spring Boot", "PostgreSQL"] },
    ],
  },
  {
    id: "mad_prog",
    slug: "mobile-app-development",
    title: "Mobile App Development",
    domain: "software",
    summary: "Design and build Android and cross-platform mobile applications with secure storage and networking.",
    image: "/images/mobile-app.png",
    cyberDiscountExcluded: false,
    tiers: STANDARD_TIERS,
    highlights: ["Cross-Platform Architecture", "Biometrics & Secure Storage", "Store Release Pipelines"],
    roadmap: [
      { phase: "Phase 1", title: "Mobile Navigation & State", summary: "Native UI patterns, offline persistence, and gesture ergonomics.", tools: ["React Native", "Flutter"] },
      { phase: "Phase 2", title: "API Security & Publishing", summary: "Certificate pinning, token refresh, and store signing.", tools: ["Android Studio", "Firebase"] },
    ],
  },
  {
    id: "uiux_prog",
    slug: "ui-ux-design",
    title: "UI / UX Design",
    domain: "software",
    summary: "Design systems, typography, wireframing, interactive prototyping, and accessibility auditing.",
    image: "/images/uiux.jpg",
    cyberDiscountExcluded: false,
    tiers: STANDARD_TIERS,
    highlights: ["Information Architecture", "Design Tokens & Systems", "WCAG Accessibility Testing"],
    roadmap: [
      { phase: "Phase 1", title: "UX Research & Flows", summary: "Task analysis, wireframing, and interaction hierarchy.", tools: ["Figma", "Design Tokens"] },
      { phase: "Phase 2", title: "Component Systems", summary: "Accessible states, responsive breakpoints, and developer handoff.", tools: ["WCAG AA", "Prototyping"] },
    ],
  },
  {
    id: "ai_prog",
    slug: "artificial-intelligence",
    title: "Artificial Intelligence",
    domain: "data-ai",
    summary: "AI foundations, supervised and unsupervised models, neural architectures, and applied security workflows.",
    image: "/images/ai.png",
    cyberDiscountExcluded: false,
    tiers: STANDARD_TIERS,
    highlights: ["Applied Machine Learning", "Neural Network Pipelines", "Model Evaluation & Serving"],
    roadmap: [
      { phase: "Phase 1", title: "Math & Python Foundations", summary: "Vector operations, data pipelines, and feature engineering.", tools: ["Python", "NumPy", "Pandas"] },
      { phase: "Phase 2", title: "Deep Learning & Deployment", summary: "Training loops, validation metrics, and inference APIs.", tools: ["PyTorch", "FastAPI"] },
    ],
  },
  {
    id: "genai_prog",
    slug: "generative-ai",
    title: "Generative AI",
    domain: "data-ai",
    summary: "LLM application engineering, retrieval-augmented generation, prompt hardening, and agent workflows.",
    image: "/images/ai-hero.jpg",
    cyberDiscountExcluded: false,
    tiers: STANDARD_TIERS,
    highlights: ["RAG & Vector Retrieval", "Structured Tool Calling", "Prompt Injection Defense"],
    roadmap: [
      { phase: "Phase 1", title: "LLM Integration & RAG", summary: "Embeddings, hybrid search, and grounded citation pipelines.", tools: ["Python", "Vector DB"] },
      { phase: "Phase 2", title: "Evaluation & Safety", summary: "Guardrails against prompt injection and automated eval harnesses.", tools: ["Structured Outputs", "Evals"] },
    ],
  },
  {
    id: "ds_prog",
    slug: "data-science",
    title: "Data Science",
    domain: "data-ai",
    summary: "Statistical inference, exploratory analysis, predictive modeling, and production data storytelling.",
    image: "/images/data-analyst-course.jpg",
    cyberDiscountExcluded: false,
    tiers: STANDARD_TIERS,
    highlights: ["Statistical Hypothesis Testing", "Predictive Modeling", "Visual Analytics"],
    roadmap: [
      { phase: "Phase 1", title: "Wrangling & Statistics", summary: "Cleaning messy datasets, distributions, and A/B testing.", tools: ["Python", "SQL", "SciPy"] },
      { phase: "Phase 2", title: "ML Modeling", summary: "Regression, tree ensembles, and cross-validation.", tools: ["scikit-learn", "Jupyter"] },
    ],
  },
  {
    id: "da_prog",
    slug: "data-analyst",
    title: "Data Analyst",
    domain: "data-ai",
    summary: "Practical business analytics with Excel, SQL, Power BI dashboards, and Python automation.",
    image: "/images/data.png",
    cyberDiscountExcluded: false,
    tiers: STANDARD_TIERS,
    highlights: ["SQL Query Optimization", "Power BI Dashboards", "Executive KPI Reporting"],
    roadmap: [
      { phase: "Phase 1", title: "Excel & SQL Fluency", summary: "Window functions, joins, pivot modeling, and cleaning.", tools: ["SQL", "Excel"] },
      { phase: "Phase 2", title: "BI & Automation", summary: "Interactive dashboards and scheduled Python reporting.", tools: ["Power BI", "Python"] },
    ],
  },
  {
    id: "pyml_prog",
    slug: "python-ai-ml",
    title: "Python with AI & ML",
    domain: "data-ai",
    summary: "End-to-end Python engineering paired with classical machine learning workflows and deployment.",
    image: "/images/aiml-hero.jpg",
    cyberDiscountExcluded: false,
    tiers: STANDARD_TIERS,
    highlights: ["Clean Python Packaging", "Feature Pipelines", "Model Inference Services"],
    roadmap: [
      { phase: "Phase 1", title: "Pythonic Engineering", summary: "Typing, testing, virtual environments, and data structures.", tools: ["Python 3.12", "pytest"] },
      { phase: "Phase 2", title: "ML Pipelines", summary: "Cross-validated pipelines and lightweight REST serving.", tools: ["scikit-learn", "FastAPI"] },
    ],
  },
  {
    id: "pydl_prog",
    slug: "python-ai-dl",
    title: "Python with AI & DL",
    domain: "data-ai",
    summary: "Deep learning architectures, CNNs, sequence models, and GPU-accelerated inference in Python.",
    image: "/images/aiml-intro.jpg",
    cyberDiscountExcluded: false,
    tiers: STANDARD_TIERS,
    highlights: ["Tensor Foundations", "Vision & Sequence Models", "Transfer Learning"],
    roadmap: [
      { phase: "Phase 1", title: "Neural Building Blocks", summary: "Autograd, optimization, regularization, and loss surfaces.", tools: ["PyTorch", "NumPy"] },
      { phase: "Phase 2", title: "Applied Deep Learning", summary: "Fine-tuning pretrained models and monitoring convergence.", tools: ["Transformers", "ONNX"] },
    ],
  },
];

export const SERVICES: ServiceItem[] = [
  { id: "sv_pt", slug: "penetration-testing", title: "Penetration Testing", category: "Cyber Security", price: 45000, cyberDiscountExcluded: true, image: "/images/penetration-testing.png", summary: "Simulated adversarial testing across web apps, APIs, and internal networks.", deliverables: ["Executive & Technical PoC Report", "Attack Path Mapping", "1 Free Retest Window"] },
  { id: "sv_vapt", slug: "vapt-services", title: "VAPT Services", category: "Cyber Security", price: 80000, cyberDiscountExcluded: true, image: "/images/vapt-services.png", summary: "Comprehensive Vulnerability Assessment and Penetration Testing for compliance and production hardening.", deliverables: ["OWASP & SANS Alignment", "Remediation Verification Certificate", "Patch Priority Matrix"] },
  { id: "sv_owasp", slug: "owasp-osint", title: "OWASP & OSINT", category: "Cyber Security", price: 99999, cyberDiscountExcluded: true, image: "/images/OWASP-OSINT.png", summary: "Open-source threat intelligence exposure audits paired with OWASP verification.", deliverables: ["External Attack Surface Map", "Credential/Leak Audit", "OWASP ASVS Checklist"] },
  { id: "sv_wst", slug: "web-security-testing", title: "Web Security Testing", category: "Cyber Security", price: 55000, cyberDiscountExcluded: true, image: "/images/web-security-testing.png", summary: "Manual and automated inspection of authentication, business logic, and API endpoints.", deliverables: ["Auth & Session Audit", "API Endpoint Fuzzing Report", "Developer Fix Walkthrough"] },
  { id: "sv_vas", slug: "vulnerability-scanning", title: "Vulnerability Assessment & Scanning", category: "Cyber Security", price: 85000, cyberDiscountExcluded: true, image: "/images/vulnerability-assessment-services.png", summary: "Continuous asset discovery, CVE triage, and false-positive elimination.", deliverables: ["Prioritized CVE Inventory", "Host & Port Baseline", "Hardening Guidance"] },
  { id: "sv_ds", slug: "digital-security", title: "Digital Security Services", category: "Cyber Security", price: 195000, cyberDiscountExcluded: true, image: "/images/security-hero.jpg", summary: "End-to-end organizational security posture hardening and incident readiness.", deliverables: ["Zero-Trust Network Review", "Endpoint Policy Baseline", "Incident Response Runbook"] },
  { id: "sv_wd", slug: "web-development", title: "Web Development Services", category: "Development", price: 5500, cyberDiscountExcluded: false, image: "/images/web-dev-hero.jpg", summary: "Fast, accessible React and full-stack web platforms built with security by default.", deliverables: ["Responsive Production UI", "SEO & Performance Baseline", "HTTPS & Header Hardening"] },
  { id: "sv_mad", slug: "mobile-app-dev", title: "Mobile App Development", category: "Development", price: 125000, cyberDiscountExcluded: false, image: "/images/mobile-app-hero.jpg", summary: "Android and cross-platform apps engineered for speed and secure storage.", deliverables: ["Cross-Platform Codebase", "Auth & API Integration", "Release Build Packaging"] },
  { id: "sv_host", slug: "hosting-services", title: "Hosting Services", category: "Development", price: 35000, cyberDiscountExcluded: false, image: "/images/hosting-hero.jpg", summary: "Managed web hosting with hardened TLS configuration, backups, and uptime monitoring.", deliverables: ["TLS & DNS Hardening", "Automated Daily Backups", "Uptime Alerting"] },
  { id: "sv_dm", slug: "digital-marketing", title: "Digital Marketing Services", category: "Development", price: 57000, cyberDiscountExcluded: false, image: "/images/digital-marketing-hero.jpg", summary: "Technical SEO, analytics instrumentation, and targeted growth campaigns.", deliverables: ["Technical SEO Audit", "Conversion Funnel Tracking", "Campaign Reporting"] },
  { id: "sv_uiux", slug: "uiux-services", title: "Graphic & UI/UX Design", category: "Development", price: 11000, cyberDiscountExcluded: false, image: "/images/uiux-hero.jpg", summary: "Product interfaces, design systems, and crisp brand collateral.", deliverables: ["Design System Tokens", "Responsive Prototypes", "Developer-Ready Specs"] },
  { id: "sv_it", slug: "it-consulting", title: "IT Consulting Services", category: "Consulting", price: 85000, cyberDiscountExcluded: false, image: "/images/it-consulting-hero.jpg", summary: "Architecture modernization, stack evaluation, and engineering workflow guidance.", deliverables: ["Architecture Blueprint", "Vendor & Risk Assessment", "Migration Roadmap"] },
  { id: "sv_cloud", slug: "cloud-services", title: "Cloud Services", category: "Consulting", price: 95000, cyberDiscountExcluded: false, image: "/images/cloud-hero.jpg", summary: "AWS and Azure infrastructure provisioning, IAM least-privilege, and cost control.", deliverables: ["IAM & VPC Hardening", "Infrastructure as Code", "Cost Optimization Audit"] },
  { id: "sv_devops", slug: "devops-services", title: "DevOps Services", category: "Consulting", price: 120000, cyberDiscountExcluded: false, image: "/images/devops-hero.jpg", summary: "Automated CI/CD pipelines, containerization, and DevSecOps security gates.", deliverables: ["CI/CD Pipeline Templates", "Container Hardening", "Automated Security Scans"] },
  { id: "sv_ai", slug: "ai-services", title: "AI-Based Services", category: "Consulting", price: 150000, cyberDiscountExcluded: false, image: "/images/ai-hero.jpg", summary: "Custom AI workflow automation, intelligent document pipelines, and threat triage.", deliverables: ["Model Evaluation Harness", "Private RAG Pipeline", "API Deployment"] },
  { id: "sv_aw", slug: "academic-writing", title: "Academic Writing Services", category: "Consulting", price: 5000, cyberDiscountExcluded: false, image: "/images/person-working-html-computer.jpg", summary: "Structured technical documentation, research formatting, and project synopsis support.", deliverables: ["Formatted Technical Draft", "Citation Verification", "Revision Review"] },
];

export const INTERNSHIP_TRACKS: InternshipTrack[] = [
  { id: "int_4w", slug: "4-weeks-internship", title: "4 Weeks Foundation", weeks: 4, price: 15000, summary: "Guided hands-on tasks covering core workflows, tool setup, and fundamentals.", focus: ["Core Tooling Setup", "Guided Lab Exercises", "Completion Certificate"] },
  { id: "int_8w", slug: "8-weeks-internship", title: "8 Weeks Intermediate", weeks: 8, price: 25000, summary: "Project-based modules pairing real tools with weekly mentor code/security reviews.", focus: ["Applied Mini-Projects", "Mentor Review Sessions", "Technical Documentation"] },
  { id: "int_12w", slug: "12-weeks-internship", title: "12 Weeks Professional", weeks: 12, price: 31000, summary: "Intensive lab simulations, vulnerability reporting workflows, and interview preparation.", focus: ["End-to-End Lab Scenarios", "Industry Report Writing", "Mock Interviews"] },
  { id: "int_24w", slug: "24-weeks-internship", title: "24 Weeks Mastery", weeks: 24, price: 50000, summary: "Specialization track with live project delivery, architecture reviews, and career guidance.", focus: ["Live Project Delivery", "Deep Domain Specialization", "Placement Guidance"] },
  { id: "int_cyber", slug: "cybersecurity-internship", title: "Cyber Security Internship", price: 15000, summary: "Red & Blue teaming exposure, VAPT tooling, log triage, and digital forensics labs.", focus: ["Red & Blue Team Labs", "VAPT Reporting", "Threat Telemetry Analysis"] },
  { id: "int_fs", slug: "fullstack-internship", title: "Full Stack Internship", price: 15000, summary: "Frontend, backend APIs, database design, and production hosting workflows.", focus: ["React & APIs", "Database Schema Design", "Production Deployment"] },
  { id: "int_ai", slug: "ai-ml-internship", title: "AI / ML Internship", price: 15000, summary: "Data preparation, supervised training pipelines, model evaluation, and GenAI integration.", focus: ["Python Data Pipelines", "Model Evaluation", "Applied GenAI Builds"] },
];

export const TEAM_MEMBERS: TeamMember[] = [
  { name: "Anoop Kumar Sharma", role: "Chairman", bio: "Provides leadership, governance, and strategic oversight." },
  { name: "Suman Sharma", role: "CEO", bio: "Leads company operations, execution, and overall business direction." },
  { name: "Shubham Sharma", role: "Founder & CTO", bio: "Drives cybersecurity strategy, Red/Blue teaming initiatives, and technical innovation." },
  { name: "Bunny Pathania", role: "Strategic Advisor", bio: "Provides business strategy, planning, and growth guidance." },
  { name: "Rajat Sharma", role: "HR Director", bio: "Oversees talent management, recruitment, and organizational culture." },
  { name: "Nitika Sharma", role: "HR Manager", bio: "Manages employee relations and workforce development." },
  { name: "Shivam", role: "Full Stack Developer", bio: "Builds scalable web applications using modern technologies." },
  { name: "Armaan", role: "Web Designer", bio: "Designs modern, responsive, and accessible web interfaces." },
];

export const COMPANY_INFO = {
  brand: "DarkSpaceSecurity",
  tagline: "Secure. Learn. Upgrade.",
  email: "DarkSpaceSecurity@darkspacesecurity.io",
  phonePrimary: "+91-9805569637",
  phoneOps: "+91 9459534453",
  whatsappUrl: "https://wa.me/9459534453",
  location: "IT Park, Mohali",
  linkedinUrl: "https://www.linkedin.com/company/darkcyber-space/",
  instagramUrl: "https://www.instagram.com/dark_space_security",
};
