import { Ban, CheckCheck, CircleCheck, Clock } from 'lucide-react';
import { BOOKING_STATUS, PAYMENT_STATUS } from '@/lib/constants';
import { cn } from '@/lib/utils';

const TONES = { neutral: 'bg-muted text-muted-foreground', info: 'bg-secondary text-secondary-foreground', warning: 'bg-[#fff1d1] text-[#7a4d00]', success: 'bg-[#dff3e9] text-success', danger: 'bg-[#fbe6e9] text-destructive' };
export const Badge = ({ tone = 'neutral', className, ...props }) => (
  <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap [&_svg]:size-3.5', TONES[tone], className)} {...props} />
);
const STATUS = { pending: ['warning', Clock], confirmed: ['info', CircleCheck], verified: ['success', CircleCheck], completed: ['success', CheckCheck], cancelled: ['danger', Ban], rejected: ['danger', Ban] };
export function StatusBadge({ status, payment }) {
  const [tone, Icon] = STATUS[status];
  return <Badge tone={tone}><Icon aria-hidden />{(payment ? PAYMENT_STATUS : BOOKING_STATUS)[status]}</Badge>;
}
