'use client';
import { z } from 'zod';
import { ResourceManager } from '@/components/admin/resource-manager';
import { useCan } from '@/components/admin/shell';
import { Badge } from '@/components/ui/badge';
import { taka } from '@/lib/format';
import { count, optional, phone, required } from '@/lib/schemas';
const schema = z.object({ name: required('Name', 2), phone, languages: z.string().optional().transform((v) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean)), expertise: optional, dailyRate: count(0, 'Daily rate'), active: z.boolean() });
const fields = [{ name: 'name', label: 'Name', required: true }, { name: 'phone', label: 'Mobile number', required: true, half: true }, { name: 'dailyRate', label: 'Daily rate', type: 'number', required: true, half: true }, { name: 'languages', label: 'Languages', hint: 'Separate with commas' }, { name: 'expertise', label: 'Knows best' }, { name: 'active', label: 'Available for tours', type: 'checkbox' }];
const columns = [{ label: 'Name', cell: (g) => <span className="font-semibold">{g.name}</span> }, { label: 'Phone', cell: (g) => g.phone }, { label: 'Languages', cell: (g) => g.languages.join(', ') || '–' }, { label: 'Knows best', cell: (g) => g.expertise || '–' }, { label: 'Status', cell: (g) => <Badge tone={g.active ? 'success' : 'neutral'}>{g.active ? 'Available' : 'Inactive'}</Badge> }, { label: 'Daily rate', right: true, cell: (g) => taka(g.dailyRate) }];
export default function Guides() { return <ResourceManager title="Tour guides" noun="guide" endpoint="/admin/guides" {...{ schema, fields, columns }} description="Assign guides to dates from the package page." defaults={{ dailyRate: 0, active: true }} toForm={(g) => ({ ...g, languages: g.languages.join(', ') })} canEdit={useCan()('manager')} />; }
