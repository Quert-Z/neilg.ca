import SiteInteractions from './SiteInteractions';
import BackgroundEffects from './components/BackgroundEffects';
import PointerSpotlight from './components/PointerSpotlight';
import SharedSvgDefinitions from './components/SharedSvgDefinitions';
import Home from './components/Home';
import Stocks from './components/Stocks';
import Music from './components/Music';
import TrialPage from './components/TrialPage';
import Writeups from './components/Writeups';
import PdfViewerOverlay from './components/PdfViewerOverlay';

const title = 'Neil Gandhi';
const description = 'Neil Gandhi — personal site: stock dashboard, slowed music, and technical writeups.';
const socialImage = 'https://neilg.ca/assets/apple-touch-icon.png';

export const metadata = {
  title,
  description,
  applicationName: title,
  appleWebApp: { title },
  openGraph: { type: 'website', siteName: title, title, description, url: 'https://neilg.ca/', images: [socialImage] },
  twitter: { card: 'summary', title, description, images: [socialImage] },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  colorScheme: 'dark',
  themeColor: '#060606',
};

export default function Page() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pinyon+Script&display=swap" precedence="site" />
      <link rel="stylesheet" href="/site.css" precedence="site" />
      <BackgroundEffects />
      <PointerSpotlight />
      <SharedSvgDefinitions />
      <Home />
      <Stocks />
      <Music />
      <TrialPage />
      <Writeups />
      <PdfViewerOverlay />
      <SiteInteractions />
    </>
  );
}
