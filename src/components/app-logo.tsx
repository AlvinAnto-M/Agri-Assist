import { Sprout } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export function AppLogo({ className }: { className?: string }) {
  return (
    <Link href="/dashboard" className={cn('flex items-center gap-2', className)}>
      <Sprout className="h-6 w-6 text-primary" />
      <span className="font-headline text-xl font-semibold text-foreground">
        AgriAssist
      </span>
    </Link>
  );
}
