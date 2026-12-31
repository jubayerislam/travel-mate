import Link from 'next/link';
import { Logo } from './logo';
export function Footer({ agency, settings }) {
  return (
    <footer className="bg-ink text-white/85">
      <div className="wrap pt-16 sm:pt-20">
        <p lang="bn" className="bn text-[17vw] text-white sm:text-[min(12vw,10.5rem)]">আবার দেখা হবে</p>
        <p className="mt-2 text-xl">See you again soon.</p>
        <div className="stitch-x mt-12 text-petal" aria-hidden />
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.5fr]">
          <div><Logo name={agency.name} className="text-white" /><p className="mt-3 max-w-xs">{agency.tagline}</p>{agency.licenseNo && <p className="mt-4">Licence no. {agency.licenseNo}</p>}</div>
          <Group title="Travel" links={[['/packages', 'All tours'], ['/destinations', 'Destinations'], ['/booking-status', 'My booking'], ['/account', 'My account']]} />
          <Group title="Company" links={[['/about', 'About us'], ['/faq', 'FAQ'], ['/contact', 'Contact'], ['/photo-credits', 'Photo credits']]} />
          <address className="space-y-2 not-italic"><p className="font-semibold text-white">Visit or call</p><p>{agency.address}</p><p><a className="hover:text-white hover:underline" href={`tel:${agency.phone}`}>{agency.phone}</a></p><p><a className="break-all hover:text-white hover:underline" href={`mailto:${agency.email}`}>{agency.email}</a></p>{settings.facebookUrl && <p><a className="hover:text-white hover:underline" href={settings.facebookUrl} rel="noreferrer" target="_blank">Facebook</a></p>}</address>
        </div>
        <div className="flex justify-between border-t border-white/20 py-6"><p>© {new Date().getFullYear()} {agency.name}</p><Link href="/admin/login" className="hover:text-white hover:underline">Staff sign in</Link></div>
      </div>
    </footer>
  );
}
const Group = ({ title, links }) => <nav aria-label={title}><p className="font-semibold text-white">{title}</p><ul className="mt-2 space-y-2">{links.map(([href, label]) => <li key={href}><Link href={href} className="hover:text-white hover:underline">{label}</Link></li>)}</ul></nav>;
