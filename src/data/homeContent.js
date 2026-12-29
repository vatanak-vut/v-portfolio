import apiLayersImg from '../assets/illustrations/api-layers.svg'
import backendArchitectureImg from '../assets/illustrations/backend-architecture.svg'
import dataModulesImg from '../assets/illustrations/data-modules.svg'

export const announcementData = {
  message: 'Open to full-time opportunities and internships.',
  href: '#contact',
  actionLabel: 'Contact',
}

export const heroData = {
  headingLines: ['VATANAK VUT', 'BACKEND', 'DEVELOPER'],
  subtitle: 'COMPUTER SCIENCE AND ENGINEERING · RUPP',
  introSegments: [
    { text: 'Computer Science and Engineering student building ', highlight: false },
    { text: 'backend applications with Java and Spring Boot', highlight: true },
    { text: ', with a focus on ', highlight: false },
    { text: 'REST APIs, databases, and reliable backend systems.', highlight: true },
  ],
  primaryCta: {
    label: 'EXPLORE MY SKILLS',
    href: '#technology',
  },
  secondaryCta: {
    label: 'VIEW MY EXPERIENCE',
    href: '#timeline',
  },
  slides: [
    {
      id: '01',
      tag: '01 · BACKEND ARCHITECTURE',
      image: backendArchitectureImg,
      alt: 'Portfolio-owned geometric schematic representing backend service architecture',
      caption: 'Exploring how backend services are structured and connected.',
    },
    {
      id: '02',
      tag: '02 · API DEVELOPMENT',
      image: apiLayersImg,
      alt: 'Portfolio-owned geometric schematic representing layered API endpoints',
      caption: 'Exploring REST API design and communication between services.',
    },
    {
      id: '03',
      tag: '03 · DATABASE DESIGN',
      image: dataModulesImg,
      alt: 'Portfolio-owned geometric schematic representing modular data storage',
      caption: 'Exploring database structure, relationships, and data flow.',
    },
  ],
}

// Replaces the hero's secondary action and fills the CTA's once a project is published.
export const projectsAction = {
  label: 'VIEW MY PROJECTS',
  href: '/projects',
}

export const featuredProjectsData = {
  heading: 'Featured projects',
  allProjectsLabel: 'View all projects',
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
  headingLines: ['HIRING A JAVA BACKEND DEVELOPER?', "LET'S TALK."],
  primaryAction: {
    label: 'GET IN TOUCH',
    href: '#contact',
  },
  // HomePage supplies projectsAction once a project is published.
  secondaryAction: null,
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
