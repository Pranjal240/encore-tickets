import { LogOut, Settings, Ticket, TicketCheck } from 'lucide-react';
import { NavLink, Outlet } from 'react-router';
import { useSession } from '../session';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors ${
    isActive ? 'bg-white text-stage' : 'text-fog hover:bg-white/10 hover:text-white'
  }`;

export function Brand() {
  return (
    <span className="flex items-center gap-2 font-display text-2xl font-extrabold">
      <span className="grid size-9 place-items-center rounded-xl bg-brand">
        <Ticket className="size-5 -rotate-12" aria-hidden="true" />
      </span>
      Encore
    </span>
  );
}

export function Layout() {
  const { session, signOut } = useSession();

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:p-3">
        Skip to content
      </a>
      <header className="sticky top-0 z-20 border-b border-line bg-stage/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Brand />
          <nav
            aria-label="Main"
            className="order-last flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto"
          >
            <NavLink to="/" end className={linkClass}>
              <Ticket className="size-4" aria-hidden="true" /> Events
            </NavLink>
            <NavLink to="/bookings" className={linkClass}>
              <TicketCheck className="size-4" aria-hidden="true" /> My Bookings
            </NavLink>
            {session?.user.role === 'admin' && (
              <NavLink to="/admin" className={linkClass}>
                <Settings className="size-4" aria-hidden="true" /> Manage
              </NavLink>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-fog md:inline">{session?.user.name}</span>
            <button
              type="button"
              onClick={signOut}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold hover:bg-white/10"
            >
              <LogOut className="size-4" aria-hidden="true" /> Sign out
            </button>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </>
  );
}
