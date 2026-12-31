import Image from 'next/image';
import { cn } from '@/lib/utils';
// Files uploaded to our own API skip the optimizer, which cannot follow the /api rewrite.
export const Photo = ({ src, alt = '', className, sizes = '100vw', ...props }) => (
  <Image src={src} alt={alt} fill sizes={sizes} unoptimized={src.startsWith('/api/')} className={cn('object-cover', className)} {...props} />
);
