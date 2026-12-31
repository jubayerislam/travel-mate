import Link from 'next/link';
import { FilterMenu } from '@/components/site/filter-menu';
import { PackageCard } from '@/components/site/package-card';
import { PageTitle } from '@/components/site/page-title';
import { SearchBar } from '@/components/site/search-bar';
import { Button } from '@/components/ui/button';
import { Empty } from '@/components/ui/state';
import { query } from '@/lib/api';
import { CATEGORIES } from '@/lib/constants';
import { departureDays, plural, taka } from '@/lib/format';
import { load } from '@/lib/server-api';
import { cn } from '@/lib/utils';

export const metadata = { title: 'Tours' };
const KEYS = ['q', 'destination', 'category', 'maxPrice', 'date', 'travelers', 'sort', 'page'];
const BUDGETS = [10000, 20000, 50000, 75000];
const SORTS = { newest: 'Recommended', price: 'Lowest price', '-price': 'Highest price', rating: 'Best rated' };
export default async function Packages({ searchParams }) {
  const sp = await searchParams;
  const filters = Object.fromEntries(KEYS.map((k) => [k, typeof sp[k] === 'string' ? sp[k] : '']));
  const [destinations, result, all] = await Promise.all([load('/destinations'), load(`/packages${query(filters)}`).catch(() => null), load('/packages?limit=50')]);
  const { data = [], meta = { total: 0, page: 1, pages: 1 } } = result ?? {};
  // Changing any filter goes back to the first page.
  const to = (change) => `/packages${query({ ...filters, page: '', ...change })}`;
  const { category, maxPrice, sort } = filters;
  const sortLabel = SORTS[sort] ?? SORTS.newest;
  const budget = BUDGETS.find((v) => String(v) === maxPrice);
  const filtered = KEYS.some((k) => !['sort', 'page'].includes(k) && filters[k]);
  const chip = (on) => cn('flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 font-semibold whitespace-nowrap transition-colors', on ? 'border-primary bg-primary text-white' : 'border-input hover:border-primary');
  return (
    <>
      <PageTitle title="Find a tour" bn="কোথায় যাবেন?" className="pb-24! sm:pb-28!">Every price includes transport, stay and a guide. Open a tour to see exactly what is covered.</PageTitle>
      <div className="wrap pb-16 sm:pb-24">
        <SearchBar key={JSON.stringify(filters)} destinations={destinations.data} departures={departureDays(all.data)} values={filters} keep={{ category, maxPrice, sort }} className="relative -mt-14 ring-1 ring-ink/8" />
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <nav aria-label="Type of trip" className="-mx-5 flex min-w-0 gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
            <Link href={to({ category: '' })} scroll={false} aria-current={!category || undefined} className={chip(!category)}>All trips</Link>
            {Object.entries(CATEGORIES).map(([k, name]) => <Link key={k} href={to({ category: k === category ? '' : k })} scroll={false} aria-current={k === category || undefined} className={chip(k === category)}>{name}</Link>)}
          </nav>
          <div className="flex gap-2 xl:ml-auto">
            <FilterMenu label={budget ? `Up to ${taka(budget)}` : 'Any budget'} highlight={Boolean(budget)} items={[{ label: 'Any budget', href: to({ maxPrice: '' }), active: !budget }, ...BUDGETS.map((v) => ({ label: `Up to ${taka(v)}`, href: to({ maxPrice: v }), active: v === budget }))]} />
            <FilterMenu label={sortLabel} items={Object.entries(SORTS).map(([k, name]) => ({ label: name, href: to({ sort: k === 'newest' ? '' : k }), active: name === sortLabel }))} />
          </div>
        </div>
        <div className="mt-10 mb-6 flex flex-wrap items-baseline gap-x-5"><p className="text-3xl font-bold" role="status">{plural(meta.total, 'tour')} found</p>{filtered && <Link href="/packages" scroll={false} className="py-2 font-semibold text-accent underline-offset-4 hover:underline">Clear all filters</Link>}</div>
        {data.length ? <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{data.map((p) => <PackageCard key={p._id} pkg={p} />)}</div> : <Empty title="No tours match these filters">Try a different date or a wider budget.</Empty>}
        {meta.pages > 1 && <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-4">{meta.page > 1 && <Button asChild variant="outline"><Link href={`/packages${query({ ...filters, page: meta.page - 1 })}`}>Previous</Link></Button>}<span>Page {meta.page} of {meta.pages}</span>{meta.page < meta.pages && <Button asChild variant="outline"><Link href={`/packages${query({ ...filters, page: meta.page + 1 })}`}>Next</Link></Button>}</nav>}
      </div>
    </>
  );
}
