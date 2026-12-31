import { Anek_Bangla } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';

// One family for Latin and Bangla, so both scripts share the same weight and rhythm.
const body = Anek_Bangla({ subsets: ['latin', 'bengali'], axes: ['wdth'], variable: '--font-body' });
export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || 'http://localhost:3000'),
  title: { default: 'TravelMate | Tours across Bangladesh and beyond', template: '%s | TravelMate' },
  description: 'Book small-group tours to Cox’s Bazar, Sylhet, the Sundarbans, Nepal, the Maldives and more.',
};
export default function RootLayout({ children }) {
  return <html lang="en" className={body.variable} data-scroll-behavior="smooth"><body>{children}<Toaster richColors position="top-center" /></body></html>;
}
