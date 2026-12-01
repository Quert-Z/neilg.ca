const title = 'Neil Gandhi';
const description = 'Neil Gandhi — personal site: stock dashboard, slowed music, and stories behind the build.';
const socialImage = 'https://neilg.ca/assets/apple-touch-icon.png';

export const metadata = {
  title,
  description,
  applicationName: title,
  appleWebApp: { title },
  openGraph: { type: 'website', siteName: title, title, description, url: 'https://neilg.ca/', images: [socialImage] },
  twitter: { card: 'summary', title, description, images: [socialImage] },
};

export default function Page() {
  return null;
}
