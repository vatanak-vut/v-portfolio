import apiLayersImg from '../assets/illustrations/api-layers.svg'
import backendArchitectureImg from '../assets/illustrations/backend-architecture.svg'
import bookingArchitectureImg from '../assets/illustrations/booking-architecture.svg'
import bookingConflictImg from '../assets/illustrations/booking-conflict.svg'
import bookingConstraintImg from '../assets/illustrations/booking-constraint.svg'
import dataModulesImg from '../assets/illustrations/data-modules.svg'
import { resumeHref } from './contactContent.js'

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
  // The slides show this project; HomePage links to it while it is published.
  projectSlug: 'room-booking-api',
  projectLinkLabel: 'See the project',
  slides: [
    {
      id: '01',
      tag: '01 · ARCHITECTURE',
      image: bookingArchitectureImg,
      alt: 'Diagram: a web page calls a Spring Boot API, which saves to PostgreSQL and posts to Telegram after the commit',
      caption: 'Room Booking: each booking is saved first, then posted to Telegram.',
    },
    {
      id: '02',
      tag: '02 · API',
      image: bookingConflictImg,
      alt: 'POST /api/bookings answered with 409 Conflict and the code ROOM_ALREADY_BOOKED',
      caption: 'Two people book the same room: the second gets a clear 409 error.',
    },
    {
      id: '03',
      tag: '03 · DATABASE',
      image: bookingConstraintImg,
      alt: 'PostgreSQL exclusion constraint that refuses two bookings for the same room at overlapping times',
      caption: 'A PostgreSQL rule refuses overlapping bookings, even at the same moment.',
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
  resumeAction: { label: 'DOWNLOAD RESUME', href: resumeHref },
  experienceHeading: 'EXPERIENCE',
  educationHeading: 'EDUCATION',
  experience: [
    {
      id: 'funifun',
      organization: 'FUNIFUN!',
      role: 'Customer Service Associate / Technical Support',
      period: 'June 2025 – September 2026',
      status: 'Previous experience',
      description: 'I assisted customers and fixed technical problems with the game machines.',
      tone: 'lime',
    },
    {
      id: 'scholarar',
      organization: 'Scholarar',
      role: 'Data Entry',
      period: 'September 2026 – Present',
      status: 'Current employment',
      description: 'I prompt AI tools for scholarship, university, and program data, check the output, and verify it against official sources before submitting it.',
      tone: 'orange',
    },
  ],
  education: [
    {
      id: 'rupp-cse',
      institution: 'Royal University of Phnom Penh (RUPP)',
      program: 'Bachelor of Computer Science and Engineering',
      period: 'Expected graduation: 2029',
      status: 'Currently studying',
      tone: 'magenta',
    },
  ],
  learningHeading: 'CERTIFICATIONS & LEARNING',
  learning: [],
}
