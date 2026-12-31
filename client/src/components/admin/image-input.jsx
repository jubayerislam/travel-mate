'use client';
import { ImagePlus, LoaderCircle, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Photo } from '@/components/ui/photo';
import { api } from '@/lib/api';

export function ImageInput({ label, value, onChange, error, multiple }) {
  const [busy, setBusy] = useState(false);
  const images = multiple ? (value ?? []) : value ? [value] : [];
  async function upload(files) {
    if (!files.length) return;
    const body = new FormData();
    for (const f of files) body.append('images', f);
    setBusy(true);
    try { const { data } = await api.post('/admin/uploads', body); onChange(multiple ? [...images, ...data] : data[0]); } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }
  return (
    <fieldset><legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-3">
        {images.map((src, i) => <div key={src} className="relative h-24 w-36 overflow-hidden rounded-md border"><Photo src={src} alt={`Image ${i + 1}`} sizes="144px" /><button type="button" aria-label={`Remove image ${i + 1}`} onClick={() => onChange(multiple ? images.filter((s) => s !== src) : '')} className="absolute top-1 right-1 rounded-full bg-foreground/80 p-1.5 text-white hover:bg-foreground"><X className="size-3.5" /></button>{multiple && i === 0 && <span className="absolute bottom-1 left-1 rounded bg-background px-1.5 text-xs font-medium">Cover</span>}</div>)}
        <label className="flex h-24 w-36 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-input text-sm font-medium hover:bg-muted focus-within:outline-2">{busy ? <LoaderCircle className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}{busy ? 'Uploading' : images.length && !multiple ? 'Replace' : 'Add image'}<input type="file" className="sr-only" accept=".jpg,.jpeg,.png,.webp" multiple={multiple} disabled={busy} onChange={(e) => { upload([...e.target.files]); e.target.value = ''; }} /></label>
      </div>
      {error && <p className="mt-1.5 text-sm text-destructive">{error.message}</p>}
    </fieldset>
  );
}
