import { connection } from 'next/server';
import { Footer } from '@/components/site/footer';
import { Header } from '@/components/site/header';
import { getAccount, getSite } from '@/lib/server-api';
export default async function SiteLayout({ children }) {
  await connection();
  const [{ agency, settings }, account] = await Promise.all([getSite(), getAccount()]);
  return <><a href="#main" className="sr-only z-50 bg-background p-3 focus:not-sr-only focus:absolute">Skip to content</a><Header agency={agency} account={account} /><main id="main">{children}</main><Footer agency={agency} settings={settings} /></>;
}
