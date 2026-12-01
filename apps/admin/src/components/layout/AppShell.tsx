'use client';

import { FlaskConical, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { useAdmin } from '@/lib/store';

import { isActive, NAV_GROUPS } from './nav';

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { state, lookups } = useAdmin();
  // Profile pages live at /users/[id]; highlight Bike Owners or Renters to match the person.
  const profileId = /^\/users\/([^/]+)$/.exec(pathname)?.[1];
  const profileRole = profileId ? lookups.users.get(profileId)?.role : undefined;
  const activeHref = profileRole === 'owner' ? '/owners' : profileRole === 'renter' ? '/renters' : null;
  const badges = {
    pendingListings: state.listings.filter((listing) => listing.status === 'pending').length,
    openDisputes: state.disputes.filter((dispute) => dispute.status !== 'resolved').length,
  };

  return (
    <div className="flex h-full flex-col bg-side text-side-ink">
      <div className="flex h-16 shrink-0 items-center gap-2.5 px-5">
        <span className="inline-flex size-8 items-center justify-center rounded-lg bg-brand-strong text-sm font-extrabold">B</span>
        <span className="text-lg font-extrabold tracking-tight">
          BAIR<span className="text-brand">HO</span>
        </span>
        <span className="ml-1 rounded-md bg-side-raised px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-side-ink-muted uppercase">Admin</span>
      </div>
      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 pb-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.title ?? 'main'} className="mt-4 first:mt-1">
            {group.title ? <p className="px-3 pb-1.5 text-[11px] font-bold tracking-wider text-side-ink-muted uppercase">{group.title}</p> : null}
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active = activeHref ? item.href === activeHref : isActive(item.href, pathname);
                const count = item.badge ? badges[item.badge] : 0;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center gap-3 rounded-[var(--radius-control)] px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
                        active ? 'bg-side-raised text-side-ink' : 'text-side-ink-muted hover:bg-side-raised/60 hover:text-side-ink'
                      }`}
                    >
                      <item.icon size={18} aria-hidden className={active ? 'text-brand' : undefined} />
                      <span className="flex-1">{item.label}</span>
                      {count > 0 ? (
                        <span className="rounded-full bg-brand-strong px-1.5 text-xs font-bold text-white tabular-nums" aria-label={`${count} waiting`}>
                          {count}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-side-line px-5 py-4 text-xs text-side-ink-muted">
        <p className="font-semibold text-side-ink">Demo admin</p>
        <p>No login yet (preview)</p>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <Sidebar />
      </aside>

      {menuOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-overlay" onClick={() => setMenuOpen(false)} />
          <div className="relative h-full w-72 max-w-[85vw]">
            <Sidebar onNavigate={() => setMenuOpen(false)} />
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
              className="absolute top-4 right-3 inline-flex size-8 items-center justify-center rounded-lg text-side-ink-muted hover:bg-side-raised hover:text-side-ink"
            >
              <X size={18} aria-hidden />
            </button>
          </div>
        </div>
      ) : null}

      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-card/90 px-4 backdrop-blur sm:px-6">
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
          className="inline-flex size-9 items-center justify-center rounded-[var(--radius-control)] text-ink-secondary hover:bg-raised lg:hidden"
        >
          <Menu size={20} aria-hidden />
        </button>
        <span className="text-base font-extrabold tracking-tight lg:hidden">
          BAIR<span className="text-brand">HO</span>
        </span>
        <div className="ml-auto flex items-center gap-3">
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-2.5 py-1 text-xs font-semibold text-warning"
            title="Sample data only. Changes reset when you refresh the page."
          >
            <FlaskConical size={14} aria-hidden />
            <span className="hidden sm:inline">Demo data: changes reset on refresh</span>
            <span className="sm:hidden">Demo data</span>
          </span>
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-side text-xs font-bold text-side-ink" aria-hidden>
            DA
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
    </div>
  );
}
