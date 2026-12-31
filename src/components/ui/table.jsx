import { cn } from '@/lib/utils';
export const Table = ({ className, ...props }) => <div className="relative overflow-x-auto"><table className={cn('w-full text-left text-sm', className)} {...props} /></div>;
export const Th = ({ className, right, ...props }) => <th className={cn('border-b px-4 py-2.5 font-medium whitespace-nowrap text-muted-foreground', right && 'text-right', className)} {...props} />;
export const Td = ({ className, right, ...props }) => <td className={cn('border-b px-4 py-3 align-middle', right && 'text-right whitespace-nowrap tabular-nums', className)} {...props} />;
export const Tr = ({ className, ...props }) => <tr className={cn('transition-colors last:[&>td]:border-0 hover:bg-muted/60', className)} {...props} />;
