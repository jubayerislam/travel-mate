import { Mail, MessageCircle, Phone } from 'lucide-react';
import Link from 'next/link';
import { FaqList } from '@/components/site/faq-list';
import { PageTitle } from '@/components/site/page-title';
import { Button } from '@/components/ui/button';
import { Photo } from '@/components/ui/photo';
import { waLink } from '@/lib/format';
import { getSite } from '@/lib/server-api';

export const metadata = { title: 'FAQ' };
// The policy is free text from Settings. Each line or sentence becomes one rule.
const rules = (text) => text.split(/\n+|(?<=[.!?।])\s+/).map((s) => s.trim()).filter(Boolean);
export default async function Faq() {
  const { agency, settings } = await getSite();
  const row = 'flex min-h-11 items-center gap-3 text-lg font-semibold hover:underline';
  return (
    <>
      <PageTitle title="Good questions, clear answers" bn="জানতে চান?">Booking, payment, documents and cancellation, before you ask.</PageTitle>
      <div className="wrap grid items-start gap-x-14 gap-y-12 py-14 lg:grid-cols-[1fr_24rem] lg:py-20">
        <section aria-label="Questions" className="min-w-0"><FaqList faqs={settings.faqs} /></section>
        <aside className="overflow-hidden rounded-xl bg-muted lg:sticky lg:top-24">
          <div className="relative aspect-[16/10]"><Photo src="/images/sylhet-tea.jpg" alt="Tea garden in Sylhet" sizes="(min-width:1024px) 384px, 100vw" /></div>
          <div className="p-6 sm:p-7">
            <h2 className="text-3xl">Rather ask a person?</h2>
            <p className="mt-2 text-lg text-muted-foreground">Write in Bangla or English. We know these routes and will tell you honestly what suits you.</p>
            {agency.whatsapp ? <Button asChild variant="accent" size="lg" className="mt-5 w-full rounded-full"><a href={waLink(agency.whatsapp, 'Hello, I have a question about a tour.')} target="_blank" rel="noreferrer"><MessageCircle aria-hidden />Chat on WhatsApp</a></Button>
              : <Button asChild variant="accent" size="lg" className="mt-5 w-full rounded-full"><Link href="/contact">Send a message</Link></Button>}
            <div className="mt-4"><a className={row} href={`tel:${agency.phone}`}><Phone className="size-5 text-accent" aria-hidden />{agency.phone}</a><a className={`${row} break-all`} href={`mailto:${agency.email}`}><Mail className="size-5 shrink-0 text-accent" aria-hidden />{agency.email}</a></div>
          </div>
        </aside>
      </div>
      {settings.cancellationPolicy && <section className="bg-secondary"><div className="wrap grid gap-x-14 gap-y-8 py-16 sm:py-20 lg:grid-cols-[1fr_1.6fr]">
        <div><h2 className="title">If plans change</h2><p className="mt-4 max-w-sm text-lg text-muted-foreground">Our cancellation policy in full. The earlier you tell us, the better.</p></div>
        <ul className="divide-y divide-primary/20 border-y border-primary/20">{rules(settings.cancellationPolicy).map((r) => <li key={r} className="py-6 text-2xl leading-snug font-semibold text-balance sm:text-3xl">{r}</li>)}</ul>
      </div></section>}
    </>
  );
}
