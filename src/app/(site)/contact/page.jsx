import { ContactForm } from '@/components/site/contact-form';
import { PageTitle } from '@/components/site/page-title';
import { waLink } from '@/lib/format';
import { getSite } from '@/lib/server-api';
export const metadata = { title: 'Contact' };
export default async function Contact() {
  const { agency } = await getSite();
  const rows = [['Phone', agency.phone, `tel:${agency.phone}`], ['WhatsApp', agency.whatsapp, agency.whatsapp && waLink(agency.whatsapp)], ['Email', agency.email, `mailto:${agency.email}`], ['Office', agency.address]].filter((r) => r[1]);
  return <><PageTitle title="Contact us" bn="কথা বলি">Ask about a tour, a group booking or an existing trip.</PageTitle><div className="wrap grid gap-12 py-14 lg:grid-cols-[1.4fr_1fr]"><ContactForm /><dl className="space-y-5">{rows.map(([k, v, href]) => <div key={k}><dt className="text-muted-foreground">{k}</dt><dd className="text-2xl font-semibold break-words">{href ? <a className="text-primary hover:underline" href={href}>{v}</a> : v}</dd></div>)}</dl></div></>;
}
