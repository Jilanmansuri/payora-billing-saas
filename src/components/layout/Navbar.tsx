'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDate } from '@/lib/utils';
import {
  Search,
  Calendar,
  Bell,
  RefreshCw,
  Plus,
  Menu,
  X,
  UserPlus,
  FilePlus,
  Repeat,
  PackagePlus,
  CheckCircle2,
  LogOut,
  Settings,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { toast } from 'sonner';
import { CommandPalette } from './CommandPalette';
import type { SessionPayload } from '@/lib/jwt';

export function Navbar({
  user,
  onMobileMenuToggle,
}: {
  user?: SessionPayload | null;
  onMobileMenuToggle?: () => void;
}) {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState<string>('');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isQuickCreateOpen, setIsQuickCreateOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [activities, setActivities] = useState<{ title: string; description: string; createdAt: string }[]>([]);
  const [isSeeding, setIsSeeding] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const initials = (user?.fullName || 'AD')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      toast.success('Signed out successfully');
      router.push('/login');
      router.refresh();
    } catch {
      toast.error('Failed to sign out');
    } finally {
      setIsLoggingOut(false);
      setIsProfileOpen(false);
    }
  };

  useEffect(() => {
    setCurrentDate(formatDate(new Date(), 'EEEE, MMMM dd, yyyy'));
    fetchActivities();

    const handleCustomPaletteOpen = () => setIsPaletteOpen(true);
    window.addEventListener('open-command-palette', handleCustomPaletteOpen);
    return () => window.removeEventListener('open-command-palette', handleCustomPaletteOpen);
  }, []);

  const fetchActivities = async () => {
    try {
      const res = await fetch('/api/dashboard/recent-activity?limit=6');
      const data = await res.json();
      if (data.success && data.data) {
        setActivities(data.data);
      }
    } catch {
      // ignore
    }
  };

  const handleSeedData = async () => {
    setIsSeeding(true);
    toast.info('Seeding database with sample SaaS data...');
    try {
      const res = await fetch('/api/seed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dropExisting: true }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Database seeded successfully! Refreshing...');
        window.location.reload();
      } else {
        toast.error(data.error || 'Seeding failed');
      }
    } catch {
      toast.error('Failed to trigger database seed');
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <>
      <header className="h-16 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {/* Mobile menu button */}
          <button
            onClick={onMobileMenuToggle}
            className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Global Search Bar (Trigger Command Palette) */}
          <button
            onClick={() => setIsPaletteOpen(true)}
            className="relative hidden sm:flex items-center w-72 md:w-96 pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-900/80 transition-all text-left group"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 group-hover:text-indigo-600 transition-colors" />
            <span className="flex-1 truncate">Quick search customers, invoices, subscriptions...</span>
            <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded shadow-2xs">
              ⌘K
            </kbd>
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Current Date Display */}
          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-500 font-medium px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>{currentDate}</span>
          </div>

          {/* Quick Create Dropdown */}
          <div className="relative">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsQuickCreateOpen(!isQuickCreateOpen)}
              className="text-xs flex items-center gap-1 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create</span>
            </Button>

            {isQuickCreateOpen && (
              <div
                className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 p-1.5 animate-in fade-in zoom-in-95 duration-150"
                onClick={() => setIsQuickCreateOpen(false)}
              >
                <Link
                  href="/customers/new"
                  className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 hover:text-indigo-600 rounded-lg transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5 text-indigo-500" />
                  <span>New Customer</span>
                </Link>
                <Link
                  href="/invoices/new"
                  className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 hover:text-indigo-600 rounded-lg transition-colors"
                >
                  <FilePlus className="w-3.5 h-3.5 text-emerald-500" />
                  <span>New Invoice</span>
                </Link>
                <Link
                  href="/subscriptions/new"
                  className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 hover:text-indigo-600 rounded-lg transition-colors"
                >
                  <Repeat className="w-3.5 h-3.5 text-purple-500" />
                  <span>New Subscription</span>
                </Link>
                <Link
                  href="/products/new"
                  className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 hover:text-indigo-600 rounded-lg transition-colors"
                >
                  <PackagePlus className="w-3.5 h-3.5 text-blue-500" />
                  <span>New Product Catalog</span>
                </Link>
              </div>
            )}
          </div>

          {/* Quick Seed Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleSeedData}
            isLoading={isSeeding}
            className="text-xs hidden sm:inline-flex"
            title="Populate demo data"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1 text-indigo-500" />
            Seed Demo
          </Button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className="relative p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-600 ring-2 ring-white dark:ring-slate-900" />
            </button>

            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 p-4 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                    Audit Activity
                  </h4>
                  <button
                    onClick={() => setIsNotificationsOpen(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto mt-2">
                  {activities.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">No recent activity</p>
                  ) : (
                    activities.map((act, i) => (
                      <div key={i} className="py-2.5">
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{act.title}</p>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{act.description}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {formatDate(act.createdAt, 'MMM dd, HH:mm')}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Dropdown */}
          <div className="relative pl-2 border-l border-slate-200 dark:border-slate-800">
            <button
              onClick={() => {
                setIsProfileOpen(!isProfileOpen);
                setIsNotificationsOpen(false);
                setIsQuickCreateOpen(false);
              }}
              className="flex items-center gap-2 rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none"
              aria-label="User menu"
            >
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                {initials || 'AD'}
              </div>
              <div className="hidden lg:block text-left">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight max-w-[120px] truncate">
                  {user?.fullName || 'Admin'}
                </p>
                <p className="text-[10px] text-slate-400 leading-tight max-w-[120px] truncate">
                  {user?.companyName || user?.email || 'Billora Workspace'}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden lg:block" />
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 p-2 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-2.5 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                    {user?.fullName || 'Admin'}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                  <span className="inline-block mt-1.5 text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                    {user?.role || 'admin'}
                  </span>
                </div>

                <div className="py-1">
                  <Link
                    href="/settings"
                    onClick={() => setIsProfileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <Settings className="w-3.5 h-3.5 text-slate-400" />
                    <span>Organization Settings</span>
                  </Link>
                </div>

                <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors disabled:opacity-50"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{isLoggingOut ? 'Signing out...' : 'Sign Out'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Interactive Global Command Palette */}
      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
      />
    </>
  );
}
