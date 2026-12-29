// Served from public/ so the link stays the same when the file is replaced.
export const resumeHref = '/Vatanak_Vut_Backend_Developer_Resume.pdf'

// Owner-approved public contact details (2026-12-04). Do not add phone, address, or availability without approval.
export const contactData = {
  label: 'CONTACT',
  heading: "LET'S CONNECT",
  intro: 'Reach me by email, or find me on LinkedIn and GitHub.',
  links: [
    {
      id: 'email',
      label: 'Email',
      value: 'vatanakvut@gmail.com',
      href: 'mailto:vatanakvut@gmail.com',
      external: false,
      tone: 'lime',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      value: 'linkedin.com/in/vatanak-vut',
      href: 'https://www.linkedin.com/in/vatanak-vut/',
      external: true,
      tone: 'magenta',
    },
    {
      id: 'github',
      label: 'GitHub',
      value: 'github.com/vatanak-vut',
      href: 'https://github.com/vatanak-vut',
      external: true,
      tone: 'orange',
    },
    {
      id: 'resume',
      label: 'Resume',
      value: 'Download PDF',
      href: resumeHref,
      external: false,
      download: true,
      tone: 'lime',
    },
  ],
}
