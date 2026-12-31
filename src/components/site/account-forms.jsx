'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/form';
import { api, applyErrors } from '@/lib/api';
import { lookupSchema, optionalEmail, phone, required } from '@/lib/schemas';

const newPassword = z.string({ error: 'Password is required' }).min(8, 'Use at least 8 characters').max(72, 'Use 72 characters or fewer');
const loginSchema = z.object({ phone, password: required('Password') });
const registerSchema = z.object({ name: required('Name', 2), phone, email: optionalEmail, password: newPassword });
const Failed = ({ children }) => children && <p role="alert" className="rounded-md bg-[#fbe6e9] p-3 font-semibold text-destructive">{children}</p>;
// A full page load, so the header and every page pick up the new session.
const go = (next) => window.location.assign(next);

export function CustomerLogin({ next }) {
  const [failed, setFailed] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(loginSchema) });
  async function submit(values) {
    setFailed('');
    try { await api.post('/account/login', values); go(next); } catch (err) { setFailed(err.message); }
  }
  return (
    <form method="post" onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
      <Failed>{failed}</Failed>
      <Field required label="Mobile number" type="tel" autoComplete="username" placeholder="01712345678" {...register('phone')} error={errors.phone} />
      <Field required label="Password" type="password" autoComplete="current-password" {...register('password')} error={errors.password} />
      <Button type="submit" variant="accent" size="lg" className="w-full rounded-full" loading={isSubmitting}>Sign in</Button>
    </form>
  );
}
export function CustomerRegister({ next }) {
  const [failed, setFailed] = useState('');
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(registerSchema) });
  async function submit(values) {
    setFailed('');
    try { await api.post('/account/register', values); go(next); } catch (err) { applyErrors(err, setError); if (!Object.keys(err.details).length) setFailed(err.message); }
  }
  return (
    <form method="post" onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
      <Failed>{failed}</Failed>
      <Field required label="Your name" autoComplete="name" {...register('name')} error={errors.name} />
      <Field required label="Mobile number" type="tel" autoComplete="username" placeholder="01712345678" {...register('phone')} error={errors.phone} />
      <Field label="Email" type="email" autoComplete="email" {...register('email')} error={errors.email} />
      <Field required label="Password" type="password" autoComplete="new-password" {...register('password')} error={errors.password} hint="At least 8 characters" />
      <Button type="submit" variant="accent" size="lg" className="w-full rounded-full" loading={isSubmitting}>Create account</Button>
    </form>
  );
}
export function AddBooking({ phone: own }) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(lookupSchema), defaultValues: { code: '', phone: own } });
  async function submit(values) {
    try { await api.post('/account/bookings', values); go('/account'); } catch (err) { applyErrors(err, setError); toast.error(err.message); }
  }
  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <Field required label="Booking code" placeholder="TM-AB12CD34" autoCapitalize="characters" {...register('code')} error={errors.code} />
      <Field required label="Mobile number used to book" type="tel" {...register('phone')} error={errors.phone} />
      <Button type="submit" className="w-full rounded-full" loading={isSubmitting}>Add to my account</Button>
    </form>
  );
}
const passwordSchema = z.object({ currentPassword: required('Current password'), newPassword });
export function ChangePassword({ phone: own }) {
  const { register, handleSubmit, setError, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(passwordSchema) });
  async function submit(values) {
    try { await api.put('/account/password', values); reset({ currentPassword: '', newPassword: '' }); toast.success('Password changed. Other devices are signed out'); } catch (err) { applyErrors(err, setError); toast.error(err.message); }
  }
  return (
    <form method="post" onSubmit={handleSubmit(submit)} noValidate className="space-y-4 pt-4">
      <input type="hidden" autoComplete="username" value={own} readOnly />
      <Field required label="Current password" type="password" autoComplete="current-password" {...register('currentPassword')} error={errors.currentPassword} />
      <Field required label="New password" type="password" autoComplete="new-password" {...register('newPassword')} error={errors.newPassword} hint="At least 8 characters" />
      <Button type="submit" variant="outline" className="w-full rounded-full" loading={isSubmitting}>Change password</Button>
    </form>
  );
}
export function SignOut() {
  const [busy, setBusy] = useState(false);
  async function signOut() {
    setBusy(true);
    try { await api.post('/account/logout'); sessionStorage.removeItem('booking-phone'); go('/'); } catch (err) { toast.error(err.message); setBusy(false); }
  }
  return <Button variant="outline" className="rounded-full border-white/40 bg-transparent text-white hover:bg-white hover:text-ink" loading={busy} onClick={signOut}>Sign out</Button>;
}
