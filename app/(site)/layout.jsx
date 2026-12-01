import SiteInteractions from '../SiteInteractions';
import SharedSvgDefinitions from '../components/SharedSvgDefinitions';
import Home from '../components/Home';
import Stocks from '../components/Stocks';
import Music from '../components/Music';
import TrialPage from '../components/TrialPage';
import Writeups from '../components/Writeups';
import PdfViewerOverlay from '../components/PdfViewerOverlay';

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  colorScheme: 'dark',
  themeColor: '#060606',
};

export default function SiteLayout({ children }) {
  // Keep the audio element and its player state mounted across all three routes.
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pinyon+Script&display=swap" precedence="site" />
      <link rel="stylesheet" href="/site.css" precedence="site" />
      <SharedSvgDefinitions />
      <Home />
      <Stocks />
      <Music />
      <TrialPage />
      <Writeups />
      <PdfViewerOverlay />
      <SiteInteractions />
      {children}
    </>
  );
}
