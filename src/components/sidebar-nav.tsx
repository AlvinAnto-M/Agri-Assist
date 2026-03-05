'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Calendar,
  CloudSun,
  HeartPulse,
  LayoutDashboard,
  Leaf,
  MessagesSquare,
  Sprout,
  Tractor,
  Users,
  Building2,
  Database,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/crop-suggestion', label: 'Crop Suggestion', icon: Sprout },
  { href: '/disease-detection', label: 'Disease Detection', icon: Leaf },
  { href: '/soil-health', label: 'Soil Health', icon: HeartPulse },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/advisory', label: 'AI Advisory', icon: MessagesSquare },
  { href: '/community', label: 'Community Hub', icon: Users },
  { href: '/government-schemes', label: 'Govt. Schemes', icon: Building2 },
  { href: '/db-viewer', label: 'Data Viewer', icon: Database },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
      {navItems.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
            pathname.startsWith(href) && 'bg-muted text-primary'
          )}
        >
          <Icon className="h-4 w-4" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
