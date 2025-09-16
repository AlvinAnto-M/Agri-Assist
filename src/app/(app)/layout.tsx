'use client';

import { AppLogo } from '@/components/app-logo';
import { SidebarNav } from '@/components/sidebar-nav';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Menu, Languages } from 'lucide-react';
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LanguageProvider, useLanguage } from '@/hooks/use-language';

const LanguageSwitcher = () => {
    const { language, setLanguage, languageLabel } = useLanguage();
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
            <Button variant="outline">
                <Languages className="mr-2 h-4 w-4" />
                {languageLabel}
            </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
            <DropdownMenuItem onSelect={() => setLanguage('en')}>English</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setLanguage('pa')}>Punjabi</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
        <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <div className="hidden border-r bg-card md:block">
            <div className="flex h-full max-h-screen flex-col gap-2">
            <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
                <AppLogo />
            </div>
            <div className="flex-1 overflow-auto py-2">
                <SidebarNav />
            </div>
            </div>
        </div>
        <div className="flex flex-col">
            <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
            <Sheet>
                <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle navigation menu</span>
                </Button>
                </SheetTrigger>
                <SheetContent side="left" className="flex flex-col p-0">
                    <div className="flex h-14 items-center border-b px-4">
                        <AppLogo />
                    </div>
                    <div className="pt-2">
                        <SidebarNav />
                    </div>
                </SheetContent>
            </Sheet>
            <div className="md:hidden">
                <AppLogo />
            </div>
            <div className='w-full flex-1 flex justify-end'>
                <LanguageSwitcher />
            </div>
            </header>
            <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-background overflow-auto">
            {children}
            </main>
        </div>
        </div>
    </LanguageProvider>
  );
}
