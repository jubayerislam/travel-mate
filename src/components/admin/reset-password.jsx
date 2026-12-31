'use client';
import { KeyRound } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ConfirmDialog, Dialog } from '@/components/ui/dialog';
import { api } from '@/lib/api';
export function ResetPassword({ customer }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState('');
  async function reset() {
    setBusy(true);
    try { setPassword((await api.post(`/admin/customers/${customer._id}/password`)).data.password); setAsking(false); } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }
  return (
    <>
      <Button variant="outline" onClick={() => setAsking(true)}><KeyRound aria-hidden />Reset password</Button>
      <ConfirmDialog open={asking} onOpenChange={setAsking} title="Reset website password?" description={`First call ${customer.phone} and make sure you are speaking to ${customer.name}. They will be signed out on every device.`} action="Reset password" loading={busy} onConfirm={reset} />
      <Dialog open={Boolean(password)} onOpenChange={() => setPassword('')} title="Temporary password" description="Tell the customer now. It is not shown again. They can change it in their account.">
        <p className="rounded-md bg-muted p-4 text-center text-3xl font-bold tracking-wider select-all">{password}</p>
      </Dialog>
    </>
  );
}
