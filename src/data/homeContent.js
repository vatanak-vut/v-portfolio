import apiLayersImg from '../assets/illustrations/api-layers.svg'
import backendArchitectureImg from '../assets/illustrations/backend-architecture.svg'
import dataModulesImg from '../assets/illustrations/data-modules.svg'

export const announcementData = {
  message: '[ANNOUNCEMENT PLACEHOLDER] · Status & availability notice pending owner input',
  href: '#contact',
  actionLabel: 'Contact CTA',
}

export const heroData = {
  headingLines: ['[YOUR NAME]', 'JAVA BACKEND', 'PORTFOLIO.'],
  subtitle: '[LOCATION PLACEHOLDER] · [ROLE OR ACADEMIC STATUS PLACEHOLDER]',
  introSegments: [
    { text: 'Original Java Backend Developer portfolio layout awaiting owner copy. Highlight ', highlight: false },
    { text: '[core backend focus placeholder]', highlight: true },
    { text: ' and ', highlight: false },
    { text: '[key engineering strengths placeholder]', highlight: true },
    { text: ' once confirmed.', highlight: false },
  ],
  primaryCta: {
    label: 'Explore Stack',
    href: '#technology',
  },
  secondaryCta: {
    label: 'Projects Scaffold',
    href: '/games',
  },
  slides: [
    {
      id: '01',
      tag: '[SLIDE 01 · ARCHITECTURE]',
      image: backendArchitectureImg,
      alt: 'Portfolio-owned geometric schematic representing backend service architecture',
      caption: '[Placeholder 01: Owner-approved backend architecture highlight]',
    },
    {
      id: '02',
      tag: '[SLIDE 02 · API LAYERS]',
      image: apiLayersImg,
      alt: 'Portfolio-owned geometric schematic representing layered API endpoints',
      caption: '[Placeholder 02: Owner-approved API design highlight]',
    },
    {
      id: '03',
      tag: '[SLIDE 03 · DATA FLOW]',
      image: dataModulesImg,
      alt: 'Portfolio-owned geometric schematic representing modular data storage',
      caption: '[Placeholder 03: Owner-approved data & persistence highlight]',
    },
  ],
}

export const aboutData = {
  badge: 'ABOUT ME',
  statementStart: 'Computer Science student passionate about building ',
  statementHighlight: 'reliable Java backend applications.',
  bioParagraph:
    "I'm a Computer Science and Engineering student at the Royal University of Phnom Penh with an interest in backend development. I enjoy building applications with Java and Spring Boot, working with databases, and learning how to design reliable backend systems.",
  stats: [
    {
      number: '01',
      label: 'Education',
      detail: 'Computer Science and Engineering student at the Royal University of Phnom Penh.',
      tone: 'lime',
    },
    {
      number: '02',
      label: 'Technical Focus',
      detail: 'Building applications with Java and Spring Boot.',
      tone: 'orange',
    },
    {
      number: '03',
      label: 'Engineering Interests',
      detail: 'Databases and designing reliable backend systems.',
      tone: 'magenta',
    },
  ],
}

export const videoData = {
  dividerLabel: 'Transition from profile to showcase media',
  title: '[DEMO / SHOWCASE VIDEO PLACEHOLDER]',
  caption:
    'No portfolio-owned video URL has been supplied yet. Replace this placeholder once an approved walkthrough or demo recording is ready.',
  videoUrl: '',
}

export const technologyData = {
  heading: 'Skills & Technologies',
  badge: 'TECH STACK',
  cards: [
    {
      id: 'tech-01',
      title: 'Backend & Programming',
      subtitle: 'Java · Spring Boot · REST APIs · JDBC',
      description: 'Programming, backend framework, API, and database connectivity technologies.',
      image: backendArchitectureImg,
      alt: 'Original geometric illustration representing backend architecture',
      tone: 'lime',
    },
    {
      id: 'tech-02',
      title: 'Database Technologies',
      subtitle: 'PostgreSQL · MySQL · Redis · SQL',
      description: 'Relational and in-memory database technologies, including SQL.',
      image: apiLayersImg,
      alt: 'Original geometric illustration representing layered APIs',
      tone: 'orange',
    },
    {
      id: 'tech-03',
      title: 'Tools & Infrastructure',
      subtitle: 'Git · GitHub · Docker · Kafka · Postman · IntelliJ IDEA',
      description: 'Version control, containers, messaging, API testing, and development tools.',
      image: dataModulesImg,
      alt: 'Original geometric illustration representing data modules',
      tone: 'magenta',
    },
  ],
}

export const ctaData = {
  headingLines: [
    '[FEATURED PROJECT OR',
    'AVAILABILITY CTA',
    'PLACEHOLDER].',
  ],
  primaryAction: {
    label: '[Primary CTA Pending]',
    href: '#contact',
  },
  secondaryAction: {
    label: 'View Games Route',
    href: '/games',
  },
}

export const timelineData = {
  heading: 'EXPERIENCE & EDUCATION',
  experienceHeading: 'EXPERIENCE',
  educationHeading: 'EDUCATION',
  experience: [
    {
      id: 'funifun',
      organization: 'FUNIFUN!',
      role: 'Customer Service Associate / Technical Support',
      period: 'June 2025 – September 2026',
      status: 'Previous experience',
      tone: 'lime',
    },
    {
      id: 'scholarar',
      organization: 'Scholarar',
      role: 'Data Entry',
      period: '',
      status: 'Current employment',
      tone: 'orange',
    },
  ],
  education: [
    {
      id: 'rupp-cse',
      institution: 'Royal University of Phnom Penh (RUPP)',
      program: 'Computer Science and Engineering',
      status: 'Currently studying',
      tone: 'magenta',
    },
  ],
  learningHeading: 'CERTIFICATIONS & LEARNING',
  learning: [],
}
