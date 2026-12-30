import { useDocumentTitle } from '../hooks/useDocumentTitle';
import HeroSection from '../components/home/HeroSection';
import ImpactSection from '../components/home/ImpactSection';
import AboutPreview from '../components/home/AboutPreview';
import EventsPreview from '../components/home/EventsPreview';
import HighlightsSection from '../components/home/HighlightsSection';
import LeadershipSection from '../components/home/LeadershipSection';
import CommitteePreview from '../components/home/CommitteePreview';
import AlumniPreview from '../components/home/AlumniPreview';
import JobPreview from '../components/home/JobPreview';
import PartnersSection from '../components/home/PartnersSection';

/**
 * Homepage section flow (Footer renders globally in App.jsx):
 * 1. Hero  2. Impact  3. Our Purpose & Vision  4. Upcoming Events
 * 5. Recent Highlights  6. Leadership Messages  7. Committee Preview
 * 8. Alumni Network  9. Career Opportunities  10. Our Partners  11. Footer
 */
export default function Home() {
  useDocumentTitle('');

  return (
    <>
      <HeroSection />
      <ImpactSection />
      <AboutPreview />
      <EventsPreview />
      <HighlightsSection />
      <LeadershipSection />
      <CommitteePreview />
      <AlumniPreview />
      <JobPreview />
      <PartnersSection />
    </>
  );
}
