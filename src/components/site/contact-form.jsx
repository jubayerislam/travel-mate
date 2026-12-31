'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/form';
import { api, applyErrors } from '@/lib/api';
import { contactSchema } from '@/lib/schemas';
export function ContactForm() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(contactSchema) });
  async function submit(values) {
    try { await api.post('/public/contact', values); setSent(true); } catch (err) { applyErrors(err, setError); toast.error(err.message); }
  }
  if (sent) return <div role="status" className="rounded-xl bg-secondary p-6"><h2 className="text-xl">Message sent</h2><p className="mt-1">We will call or email you back.</p></div>;
  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <Field required label="Name" autoComplete="name" {...register('name')} error={errors.name} />
      <Field required label="Mobile number" type="tel" autoComplete="tel" placeholder="01712345678" {...register('phone')} error={errors.phone} />
      <Field label="Email" type="email" autoComplete="email" {...register('email')} error={errors.email} />
      <Field required label="Message" as="textarea" rows={5} {...register('message')} error={errors.message} />
      <Button type="submit" size="lg" loading={isSubmitting}>Send message</Button>
    </form>
  );
}
