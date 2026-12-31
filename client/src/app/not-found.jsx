import Link from 'next/link';
import { Button } from '@/components/ui/button';
export default function NotFound() {
  return <main className="wrap grid min-h-[60vh] place-content-center gap-4 text-center"><p lang="bn" className="bn text-7xl text-accent sm:text-9xl" aria-hidden>পথ হারিয়েছি</p><h1 className="text-3xl">We could not find that page</h1><p className="text-muted-foreground">The tour may have ended or the link may be wrong.</p><div><Button asChild><Link href="/packages">See all tours</Link></Button></div></main>;
}
