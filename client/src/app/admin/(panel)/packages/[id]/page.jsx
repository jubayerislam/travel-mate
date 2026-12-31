'use client';
import { useParams } from 'next/navigation';
import { PackageForm } from '@/components/admin/package-form';
import { PageHead } from '@/components/admin/shell';
import { Card } from '@/components/ui/card';
import { ErrorState, LoadingRows } from '@/components/ui/state';
import { useApi } from '@/hooks/use-api';
export default function EditPackage() {
  const { data, error, reload } = useApi(`/admin/packages/${useParams().id}`);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  return data ? <><PageHead title={data.title} description="Edit package" /><PackageForm pkg={data} /></> : <Card><LoadingRows /></Card>;
}
