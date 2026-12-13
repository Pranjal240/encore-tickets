import { CalendarDays, Compass, Heart, LogOut, Settings2, Ticket } from 'lucide-react';
import { useEffect, useState, ViewTransition } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { EMPTY_FILTERS, type Browse, type Filters } from '../filters';
import { useSession } from '../session';
import { useSaved } from '../store';
import { Avatar } from './Avatar';
import { Brand } from './Brand';
import { Button } from './Button';
import { CityPicker } from './CityPicker';
import { SearchPalette } from './SearchPalette';

/** A dock along the bottom on smaller screens, tabs in the header from `lg` up: one set of links. */
const tabClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-[10px] font-bold whitespace-nowrap transition-all duration-300 lg:min-h-10 lg:flex-none lg:flex-row lg:gap-2 lg:px-3.5 lg:text-sm ${
    isActive ? 'bg-white/12 text-white max-lg:-translate-y-1' : 'text-fog hover:text-white'
  }`;

const CITY_KEY = 'city';

export function Layout() {
  const { session, signOut } = useSession();
  const [filters, setFilters] = useState<Filters>(() => ({
    ...EMPTY_FILTERS,
    venue: localStorage.getItem(CITY_KEY) ?? '',
  }));
  const { pathname } = useLocation();
  const saved = useSaved().ids.length;
  const user = session!.user;

  useEffect(() => localStorage.setItem(CITY_KEY, filters.venue), [filters.venue]);

  const tabs = [
    { to: '/', label: 'Events', icon: Compass, end: true },
    { to: '/calendar', label: 'Calendar', icon: CalendarDays },
    { to: '/saved', label: 'Saved', icon: Heart },
    { to: '/bookings', label: 'My Bookings', icon: Ticket },
    ...(user.role === 'admin' ? [{ to: '/admin', label: 'Manage', icon: Settings2 }] : []),
  ];

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:p-3">
        Skip to content
      </a>
      <header className="sticky top-0 z-20 border-b border-line bg-black/85 [view-transition-name:site-header]">
        <div className="flex items-center gap-2 px-4 py-2.5 sm:gap-4 sm:px-6 lg:px-10">
          <Brand />
          <CityPicker city={filters.venue} onPick={(venue) => setFilters((f) => ({ ...f, venue }))} />
          <nav
            aria-label="Main"
            className="fixed inset-x-3 bottom-3 z-30 flex gap-1 rounded-3xl border border-white/20 bg-[#101011]/95 p-1.5 lg:static lg:border-0 lg:bg-transparent lg:p-0"
          >
            {tabs.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={tabClass}>
                <Icon className="size-4" aria-hidden="true" /> {label}
                {to === '/saved' && saved > 0 && (
                  <span aria-hidden="true" className="rounded-full bg-brand px-1.5 text-[10px] text-white max-lg:hidden">
                    {saved}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <SearchPalette />
            <span className="max-[24rem]:hidden">
              <Avatar name={user.name} />
            </span>
            <span className="hidden text-sm font-semibold 2xl:inline">{user.name}</span>
            <Button variant="ghost" onClick={signOut} aria-label="Sign out" className="!px-3">
              <LogOut className="size-4" aria-hidden="true" />
              <span className="hidden 2xl:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </header>
      <main id="main" className="w-full px-4 py-5 pb-28 sm:px-6 lg:px-10 lg:py-8 2xl:px-14">
        <ViewTransition key={pathname} enter="page" exit="page" default="none">
          <div>
            <Outlet context={{ filters, setFilters } satisfies Browse} />
          </div>
        </ViewTransition>
      </main>
    </>
  );
}
