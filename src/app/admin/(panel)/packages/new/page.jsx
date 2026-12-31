import { PackageForm } from '@/components/admin/package-form';
import { PageHead } from '@/components/admin/shell';
export const metadata = { title: 'Add package' };
export default function NewPackage() { return <><PageHead title="Add package" /><PackageForm /></>; }
