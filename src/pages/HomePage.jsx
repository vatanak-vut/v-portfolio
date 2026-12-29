import { AboutSection } from '../components/home/AboutSection.jsx'
import { CtaSection } from '../components/home/CtaSection.jsx'
import { FeaturedProjects } from '../components/home/FeaturedProjects.jsx'
import { HeroSection } from '../components/home/HeroSection.jsx'
import { TechnologySection } from '../components/home/TechnologySection.jsx'
import { TimelineSection } from '../components/home/TimelineSection.jsx'
import { aboutData, ctaData, featuredProjectsData, heroData, projectsAction, technologyData, timelineData } from '../data/homeContent.js'
import { getPublishedProjects } from '../data/projectsContent.js'

export function HomePage() {
  const publishedProjects = getPublishedProjects()
  const hasProjects = publishedProjects.length > 0
  const hero = hasProjects ? { ...heroData, secondaryCta: projectsAction } : heroData
  const heroProject = publishedProjects.find(({ slug }) => slug === heroData.projectSlug)
  const cta = hasProjects ? { ...ctaData, secondaryAction: projectsAction } : ctaData

  return (
    <main id="main-content" tabIndex={-1} className="page page--home">
      <HeroSection data={hero} projectHref={heroProject && `/projects/${heroProject.slug}`} />
      <AboutSection data={aboutData} />
      <FeaturedProjects projects={publishedProjects} data={featuredProjectsData} />
      <TechnologySection data={technologyData} />
      <CtaSection data={cta} />
      <TimelineSection data={timelineData} />
    </main>
  )
}
