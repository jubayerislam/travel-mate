import Link from 'next/link';
import { Photo } from '@/components/ui/photo';
// The shared frame for signing in and creating an account.
export const AccountDoor = ({ title, intro, bn, image, alt, children, footer }) => (
  <div className="bg-muted py-8 sm:py-14 lg:py-20"><div className="wrap">
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-xl bg-white shadow-2xl shadow-ink/15 lg:grid-cols-[1.05fr_1fr]">
      <div className="relative flex min-h-48 items-end overflow-hidden bg-ink p-6 text-white sm:min-h-64 sm:p-10 lg:order-2">
        <Photo src={image} alt={alt} sizes="(min-width:1024px) 520px, 100vw" preload /><div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
        <p lang="bn" className="bn relative text-6xl sm:text-7xl" aria-hidden>{bn}</p>
      </div>
      <div className="p-6 sm:p-10 lg:p-12"><h1 className="text-4xl sm:text-5xl">{title}</h1><p className="mt-3 mb-7 text-lg text-muted-foreground">{intro}</p>{children}
        <div className="mt-7 space-y-2 border-t pt-5 text-lg">{footer}</div></div>
    </div>
  </div></div>
);
export const DoorLink = ({ href, children, ...props }) => <Link href={href} className="font-semibold text-accent underline-offset-4 hover:underline" {...props}>{children}</Link>;
// Only paths on this site, so a crafted link cannot send someone elsewhere after sign-in.
export const safeNext = (v) => (typeof v === 'string' && /^\/(?![/\\])[^\s\\]*$/.test(v) ? v : '/account');
