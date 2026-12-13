import { LogOut } from 'lucide-react';
import { NavLink, Outlet } from 'react-router';
import { useSession } from '../session';
import { Brand } from './Brand';
import { Button } from './Button';

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-12 items-center border-b-2 text-sm font-bold whitespace-nowrap transition-colors ${
    isActive ? 'border-brand text-white' : 'border-transparent text-fog hover:text-white'
  }`;

export function Layout() {
  const { session, signOut } = useSession();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:p-3">
        Skip to content
      </a>
      <header className="sticky top-0 z-20 border-b border-line bg-black/85">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-10 px-4">
          <div className="py-3">
            <Brand />
          </div>
          <nav aria-label="Main" className="order-last flex w-full gap-7 overflow-x-auto sm:order-none sm:w-auto">
            <NavLink to="/" end className={tabClass}>
              Events
            </NavLink>
            <NavLink to="/bookings" className={tabClass}>
              My Bookings
            </NavLink>
            {session?.user.role === 'admin' && (
              <NavLink to="/admin" className={tabClass}>
                Manage
              </NavLink>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-4">
            <span className="hidden text-sm text-fog md:inline">{session?.user.name}</span>
            <Button variant="ghost" onClick={signOut}>
              <LogOut className="size-4" aria-hidden="true" /> Sign out
            </Button>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <Outlet />
      </main>
    </>
  );
}
