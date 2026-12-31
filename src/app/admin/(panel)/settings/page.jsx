'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { PageHead, useCan } from '@/components/admin/shell';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox, Field } from '@/components/ui/form';
import { ErrorState, LoadingRows } from '@/components/ui/state';
import { useApi } from '@/hooks/use-api';
import { api, applyErrors } from '@/lib/api';
import { METHODS, options } from '@/lib/constants';
import { email, optional, optionalPhone, phone, required } from '@/lib/schemas';
export default function Settings() {
  const can = useCan();
  const { data, error, reload } = useApi(can('manager') ? '/admin/settings' : null);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  return <><PageHead title="Settings" /><div className="max-w-3xl space-y-5">{can('manager') && (data ? <>{can() && <AgencyForm agency={data.agency} />}<SiteForm settings={data.settings} gatewayEnabled={data.gatewayEnabled} /></> : <Card><LoadingRows /></Card>)}<PasswordForm /></div></>;
}
function useSave(schema, defaultValues, path, message, after) {
  const form = useForm({ resolver: zodResolver(schema), defaultValues });
  const save = form.handleSubmit(async (v) => { try { await api.put(path, v); toast.success(message); after?.(form); } catch (err) { applyErrors(err, form.setError); toast.error(err.message); } });
  return { ...form, save, errors: form.formState.errors, busy: form.formState.isSubmitting };
}
const agencySchema = z.object({ name: required('Agency name'), tagline: optional, phone, whatsapp: optionalPhone, email, address: optional, licenseNo: optional, bankDetails: optional, bkashNumber: optionalPhone, nagadNumber: optionalPhone });
function AgencyForm({ agency }) {
  const { register, save, errors, busy } = useSave(agencySchema, agency ?? {}, '/admin/settings/agency', 'Business profile saved');
  const f = (name, label, props) => <Field label={label} {...props} {...register(name)} error={errors[name]} />;
  return <Card className="p-5"><h2 className="text-lg">Business profile</h2><p className="mb-4 text-sm text-muted-foreground">Shown on the website and invoices.</p><form onSubmit={save} noValidate className="grid gap-4 sm:grid-cols-2">{f('name', 'Agency name', { required: true })}{f('tagline', 'Tagline')}{f('phone', 'Phone', { required: true })}{f('whatsapp', 'WhatsApp number')}{f('email', 'Email', { required: true })}{f('licenseNo', 'Licence number')}{f('address', 'Address', { className: 'sm:col-span-2' })}{f('bkashNumber', 'bKash number')}{f('nagadNumber', 'Nagad number')}{f('bankDetails', 'Bank details', { as: 'textarea', className: 'sm:col-span-2', hint: 'Customers see this when they pay by bank transfer' })}<div><Button type="submit" loading={busy}>Save profile</Button></div></form></Card>;
}
const siteSchema = z.object({ heroTitle: required('Homepage title'), heroSubtitle: optional, aboutText: optional, advancePercent: z.coerce.number().min(0, 'Use 0 to 100').max(100, 'Use 0 to 100'), enabledPaymentMethods: z.array(z.string()).min(1, 'Choose at least one payment method'), cancellationPolicy: optional, facebookUrl: optional, faqs: z.array(z.object({ question: required('Question'), answer: required('Answer') })) });
function SiteForm({ settings, gatewayEnabled }) {
  const { register, control, save, errors, busy } = useSave(siteSchema, settings ?? { advancePercent: 30, enabledPaymentMethods: ['cash'], faqs: [] }, '/admin/settings/site', 'Website settings saved');
  const faqs = useFieldArray({ control, name: 'faqs' });
  return (
    <Card className="p-5"><h2 className="mb-4 text-lg">Website and payments</h2>
      <form onSubmit={save} noValidate className="space-y-4">
        <Field required label="Homepage title" {...register('heroTitle')} error={errors.heroTitle} /><Field as="textarea" rows={2} label="Homepage introduction" {...register('heroSubtitle')} error={errors.heroSubtitle} /><Field as="textarea" rows={6} label="About us" {...register('aboutText')} error={errors.aboutText} />
        <fieldset><legend className="text-sm font-medium">Payment methods customers can choose</legend><div className="flex flex-wrap gap-x-6">{options(METHODS).map((m) => <Checkbox key={m.value} label={m.label} value={m.value} {...register('enabledPaymentMethods')} />)}</div>{errors.enabledPaymentMethods && <p className="text-sm text-destructive">{errors.enabledPaymentMethods.message}</p>}{!gatewayEnabled && <p className="text-sm text-muted-foreground">Card or online payment stays hidden until SSLCommerz keys are added to the server.</p>}</fieldset>
        <Field required label="Advance needed to confirm (%)" type="number" {...register('advancePercent')} error={errors.advancePercent} /><Field as="textarea" label="Cancellation policy" {...register('cancellationPolicy')} error={errors.cancellationPolicy} /><Field label="Facebook page" type="url" placeholder="https://facebook.com/…" {...register('facebookUrl')} error={errors.facebookUrl} />
        <div className="space-y-4 border-t pt-4"><h3>FAQ</h3>{faqs.fields.map((f, i) => <div key={f.id} className="flex gap-2 border-b pb-4"><div className="flex-1 space-y-3"><Field required label="Question" {...register(`faqs.${i}.question`)} error={errors.faqs?.[i]?.question} /><Field required as="textarea" rows={2} label="Answer" {...register(`faqs.${i}.answer`)} error={errors.faqs?.[i]?.answer} /></div><Button variant="ghost" size="icon" aria-label={`Remove question ${i + 1}`} onClick={() => faqs.remove(i)}><Trash2 /></Button></div>)}<Button variant="outline" onClick={() => faqs.append({ question: '', answer: '' })}><Plus aria-hidden />Add question</Button></div>
        <Button type="submit" loading={busy}>Save website settings</Button>
      </form>
    </Card>
  );
}
const passwordSchema = z.object({ currentPassword: required('Current password'), newPassword: z.string().min(8, 'Use at least 8 characters').max(72, 'Use 72 characters or fewer') });
function PasswordForm() {
  const { register, save, errors, busy } = useSave(passwordSchema, { currentPassword: '', newPassword: '' }, '/auth/password', 'Password changed. Other devices were signed out', (f) => f.reset());
  return <Card className="p-5"><h2 className="mb-4 text-lg">Your password</h2><form onSubmit={save} noValidate className="grid gap-4 sm:grid-cols-2"><Field required label="Current password" type="password" autoComplete="current-password" {...register('currentPassword')} error={errors.currentPassword} /><Field required label="New password" type="password" autoComplete="new-password" {...register('newPassword')} error={errors.newPassword} /><div><Button type="submit" loading={busy}>Change password</Button></div></form></Card>;
}
