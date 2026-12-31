'use client';
import { z } from 'zod';
import { ResourceManager } from '@/components/admin/resource-manager';
import { Badge } from '@/components/ui/badge';
import { ROLES, options } from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import { count, email, phone, required } from '@/lib/schemas';
const password = z.string({ error: 'Password is required' }).min(8, 'Use at least 8 characters').max(72, 'Use 72 characters or fewer');
const schema = (record) => z.object({ name: required('Name', 2), email, phone, role: required('Role'), designation: required('Designation'), salary: count(0, 'Salary'), active: z.boolean(), password: record ? z.union([z.literal(''), z.undefined(), password]) : password });
const fields = [{ name: 'name', label: 'Name', required: true }, { name: 'email', label: 'Email', required: true, half: true }, { name: 'phone', label: 'Mobile number', required: true, half: true }, { name: 'role', label: 'Access level', type: 'select', options: options(ROLES), required: true, half: true }, { name: 'designation', label: 'Designation', required: true, half: true }, { name: 'salary', label: 'Monthly salary', type: 'number', required: true }, { name: 'password', label: 'Password', type: 'password', required: true, autoComplete: 'new-password', hint: 'At least 8 characters. When editing, leave empty to keep the current one' }, { name: 'active', label: 'Can sign in', type: 'checkbox' }];
const columns = [{ label: 'Name', cell: (s) => <><span className="font-semibold">{s.name}</span><span className="block text-muted-foreground">{s.email}</span></> }, { label: 'Designation', cell: (s) => s.designation }, { label: 'Access', cell: (s) => ROLES[s.role] }, { label: 'Phone', cell: (s) => s.phone }, { label: 'Last sign-in', cell: (s) => formatDateTime(s.lastLoginAt) || 'Never' }, { label: 'Status', cell: (s) => <Badge tone={s.active ? 'success' : 'neutral'}>{s.active ? 'Active' : 'Inactive'}</Badge> }];
export default function Staff() { return <ResourceManager title="Staff" noun="staff member" endpoint="/admin/staff" {...{ schema, fields, columns }} defaults={{ role: 'staff', salary: 0, active: true }} toForm={({ name, email: e, phone: p, role, designation, salary, active }) => ({ name, email: e, phone: p, role, designation, salary, active, password: '' })} />; }
