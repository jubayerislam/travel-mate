'use client';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/form';
import { Empty, ErrorState, LoadingRows } from '@/components/ui/state';
import { Table, Td, Th, Tr } from '@/components/ui/table';

// columns: [{ label, cell: (row) => node, right }]
export function DataTable({ result, columns, search, onSearch, page, onPage, filters, empty = 'Nothing here yet', emptyHint }) {
  const { data, meta, error, loading, reload } = result;
  return (
    <Card>
      {(onSearch || filters) && <div className="flex flex-wrap gap-3 border-b p-4">{onSearch && <div className="relative min-w-52 flex-1 sm:max-w-xs"><Search className="absolute top-3 left-3 size-4 text-muted-foreground" aria-hidden /><Input type="search" aria-label="Search" placeholder="Search" className="pl-9" value={search} onChange={(e) => onSearch(e.target.value)} /></div>}{filters}</div>}
      {error ? <ErrorState error={error} onRetry={reload} /> : !data ? <LoadingRows /> : !data.length ? <Empty title={search ? 'No matches' : empty}>{search ? 'Try a different search.' : emptyHint}</Empty> : (
        <div className={loading ? 'opacity-60' : ''} aria-busy={loading}><Table><thead><tr>{columns.map((c) => <Th key={c.label} right={c.right}>{c.hideLabel ? <span className="sr-only">{c.label}</span> : c.label}</Th>)}</tr></thead><tbody>{data.map((row) => <Tr key={row._id}>{columns.map((c) => <Td key={c.label} right={c.right}>{c.cell(row)}</Td>)}</Tr>)}</tbody></Table></div>
      )}
      {meta?.pages > 1 && <div className="flex items-center justify-between gap-3 border-t p-3 text-sm"><span className="px-2 text-muted-foreground">Page {meta.page} of {meta.pages}, {meta.total} in total</span><div className="flex gap-2"><Button size="sm" variant="outline" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</Button><Button size="sm" variant="outline" disabled={page >= meta.pages} onClick={() => onPage(page + 1)}>Next</Button></div></div>}
    </Card>
  );
}
