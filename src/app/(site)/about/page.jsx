import Link from 'next/link';
import { PageTitle } from '@/components/site/page-title';
import { Button } from '@/components/ui/button';
import { Photo } from '@/components/ui/photo';
import { getSite } from '@/lib/server-api';
export const metadata = { title: 'About us' };
export default async function About() {
  const { agency, settings } = await getSite();
  return (
    <>
      <PageTitle title={`About ${agency.name}`} bn="আমাদের কথা">{agency.tagline}</PageTitle>
      <div className="wrap grid items-center gap-x-16 gap-y-10 py-14 lg:grid-cols-[1.1fr_1fr] lg:py-20">
        <div className="rounded-lg border-2 border-dashed border-accent p-2.5"><div className="relative aspect-[4/3] overflow-hidden rounded-sm"><Photo src="/images/ratargul-boat.jpg" alt="A boat in Ratargul swamp forest, Sylhet" preload sizes="(min-width:1024px) 640px, 100vw" /></div></div>
        <div><p className="max-w-prose text-xl leading-relaxed whitespace-pre-line">{settings.aboutText}</p>{agency.licenseNo && <p className="mt-6 text-lg text-muted-foreground">Travel agency licence no. {agency.licenseNo}</p>}<Button asChild size="lg" variant="accent" className="mt-8"><Link href="/packages">See our tours</Link></Button></div>
      </div>
    </>
  );
}
