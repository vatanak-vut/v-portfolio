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
  heading: 'Three core technology pillars awaiting owner confirmation:',
  badge: 'TECH STACK',
  cards: [
    {
      id: 'tech-01',
      title: '[TECH STACK 01]',
      subtitle: '[CATEGORY PLACEHOLDER]',
      description: '[Brief confirmed summary of core language or runtime experience.]',
      ctaLabel: 'Details pending',
      href: '#contact',
      image: backendArchitectureImg,
      alt: 'Geometric illustration placeholder for primary technology card',
      tone: 'lime',
    },
    {
      id: 'tech-02',
      title: '[TECH STACK 02]',
      subtitle: '[FRAMEWORK PLACEHOLDER]',
      description: '[Brief confirmed summary of backend framework and API tooling.]',
      ctaLabel: 'Details pending',
      href: '#contact',
      image: apiLayersImg,
      alt: 'Geometric illustration placeholder for secondary technology card',
      tone: 'orange',
    },
    {
      id: 'tech-03',
      title: '[TECH STACK 03]',
      subtitle: '[DATA / INFRA PLACEHOLDER]',
      description: '[Brief confirmed summary of persistence, testing, or deployment tools.]',
      ctaLabel: 'Details pending',
      href: '#contact',
      image: dataModulesImg,
      alt: 'Geometric illustration placeholder for third technology card',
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
  heading: 'TIMELINE',
  items: [
    {
      step: '1',
      tone: 'lime',
      period: '[DATE / PERIOD 01]',
      description: '[Milestone 01 title, organization, and verified context placeholder]',
      tag: 'MILESTONE 01 PLACEHOLDER',
    },
    {
      step: '2',
      tone: 'orange',
      period: '[DATE / PERIOD 02]',
      description: '[Milestone 02 title, organization, and verified context placeholder]',
      tag: 'MILESTONE 02 PLACEHOLDER',
    },
    {
      step: '3',
      tone: 'magenta',
      period: '[DATE / PERIOD 03]',
      description: '[Milestone 03 title, organization, and verified context placeholder]',
      tag: 'MILESTONE 03 PLACEHOLDER',
    },
    {
      step: '4',
      tone: 'paper',
      period: '[DATE / PERIOD 04]',
      description: '[Milestone 04 title, organization, and verified context placeholder]',
      tag: 'MILESTONE 04 PLACEHOLDER',
    },
  ],
}
