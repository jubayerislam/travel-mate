'use client';
import { Button } from '@/components/ui/button';
export default function ErrorPage() {
  return <main className="wrap grid min-h-[60vh] place-content-center gap-4 text-center"><h1 className="text-3xl">This page could not load</h1><p className="text-muted-foreground">Our server may be starting or temporarily unavailable.</p><div><Button onClick={() => window.location.reload()}>Reload page</Button></div></main>;
}
