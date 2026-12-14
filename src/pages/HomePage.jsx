import { AboutSection } from '../components/home/AboutSection.jsx'
import { CtaSection } from '../components/home/CtaSection.jsx'
import { HeroSection } from '../components/home/HeroSection.jsx'
import { TechnologySection } from '../components/home/TechnologySection.jsx'
import { TimelineSection } from '../components/home/TimelineSection.jsx'
import { aboutData, ctaData, heroData, technologyData, timelineData } from '../data/homeContent.js'

export function HomePage() {
  return (
    <main id="main-content" tabIndex={-1} className="page page--home">
      <HeroSection data={heroData} />
      <AboutSection data={aboutData} />
      <TechnologySection data={technologyData} />
      <CtaSection data={ctaData} />
      <TimelineSection data={timelineData} />
    </main>
  )
}
