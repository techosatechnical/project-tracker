import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'success' | 'warning' | 'destructive' | 'outline';
}

function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
        {
          'border-transparent bg-slate-100 text-slate-800 hover:bg-slate-200': variant === 'default',
          'border-green-200/50 bg-green-100/80 text-green-700 backdrop-blur-md': variant === 'success',
          'border-yellow-200/50 bg-yellow-100/80 text-yellow-700 backdrop-blur-md': variant === 'warning',
          'border-red-200/50 bg-red-100/80 text-red-700 backdrop-blur-md': variant === 'destructive',
          'text-slate-950 border-slate-200/50 backdrop-blur-md': variant === 'outline',
        },
        className
      )}
      {...props}
    />
  );
}

export { Badge };
