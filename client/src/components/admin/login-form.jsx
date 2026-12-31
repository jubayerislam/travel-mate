'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/form';
import { api } from '@/lib/api';
import { email, required } from '@/lib/schemas';
const schema = z.object({ email, password: required('Password') });
export function LoginForm() {
  const router = useRouter();
  const [failed, setFailed] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });
  async function submit(values) {
    setFailed('');
    try { const { data } = await api.post('/auth/login', values); router.replace(['owner', 'manager', 'accountant'].includes(data.role) ? '/admin' : '/admin/bookings'); } catch (err) { setFailed(err.message); }
  }
  return (
    <form method="post" onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      {failed && <p role="alert" className="rounded-md bg-[#fbe6e9] p-3 text-sm font-medium text-destructive">{failed}</p>}
      <Field required label="Email" type="email" autoComplete="username" {...register('email')} error={errors.email} />
      <Field required label="Password" type="password" autoComplete="current-password" {...register('password')} error={errors.password} />
      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Sign in</Button>
    </form>
  );
}
