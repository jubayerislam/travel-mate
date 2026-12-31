import Link from 'next/link';
import { LoginForm } from '@/components/admin/login-form';
import { Photo } from '@/components/ui/photo';
export const metadata = { title: 'Staff sign in', robots: { index: false } };
export default function Login() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1fr_1.2fr]">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-16"><div className="mx-auto w-full max-w-sm"><Link href="/" className="font-semibold text-primary hover:underline">Back to website</Link><h1 className="mt-6 text-4xl">Staff sign in</h1><p className="mt-1 mb-6 text-muted-foreground">Manage tours, bookings and payments.</p><LoginForm /></div></div>
      <div className="relative hidden items-end bg-ink p-12 lg:flex"><Photo src="/images/ratargul.jpg" sizes="55vw" preload /><div className="absolute inset-0 bg-gradient-to-t from-ink/90 to-transparent to-60%" /><p lang="bn" className="bn relative text-8xl text-white xl:text-9xl">স্বাগতম</p></div>
    </main>
  );
}
