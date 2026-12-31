import { useDocumentTitle } from '../hooks/useDocumentTitle';
import HeroSection from '../components/home/HeroSection';
import ImpactSection from '../components/home/ImpactSection';
import AboutPreview from '../components/home/AboutPreview';
import HighlightsSection from '../components/home/HighlightsSection';
import LeadershipSection from '../components/home/LeadershipSection';
import CommitteePreview from '../components/home/CommitteePreview';
import AlumniPreview from '../components/home/AlumniPreview';
import JobPreview from '../components/home/JobPreview';
import PartnersSection from '../components/home/PartnersSection';

/**
 * Homepage section flow (Footer renders globally in App.jsx):
 * 1. Hero  2. Impact  3. Our Purpose & Vision  4. Recent Highlights
 * 5. Leadership Messages  6. Committee Preview  7. Alumni Network
 * 8. Career Opportunities  9. Our Partners  10. Footer
 */
export default function Home() {
  useDocumentTitle('');

  return (
    <>
      <HeroSection />
      <ImpactSection />
      <AboutPreview />
      <HighlightsSection />
      <LeadershipSection />
      <CommitteePreview />
      <AlumniPreview />
      <JobPreview />
      <PartnersSection />
    </>
  );
}
