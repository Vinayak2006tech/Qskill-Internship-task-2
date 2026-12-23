import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    isActive
      ? 'text-secondary border-b-2 border-secondary pb-1 font-label-lg text-label-lg transition-colors duration-200'
      : 'text-on-surface-variant font-label-lg text-label-lg hover:text-on-surface transition-colors duration-200';

  const mobileLinkClass = ({ isActive }) =>
    isActive
      ? 'block px-3 py-2 rounded-lg bg-secondary-fixed/40 text-secondary font-label-lg text-label-lg'
      : 'block px-3 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface font-label-lg text-label-lg';

  return (
    <header className="sticky top-0 w-full z-50 bg-surface-container-lowest/80 backdrop-blur-md border-b border-outline-variant/40 shadow-sm">
      <div className="flex justify-between items-center w-full max-w-7xl mx-auto px-4 sm:px-margin py-space-md">
        <Link
          className="flex items-center gap-space-sm font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight"
          to="/"
          onClick={() => setMobileOpen(false)}
        >
          <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-container to-secondary-container flex items-center justify-center shadow-md shadow-primary-container/20">
            <span className="material-symbols-outlined text-on-primary text-[20px]">blur_on</span>
          </span>
          <span>EventSphere</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-space-lg">
          <NavLink to="/events" className={navLinkClass}>
            Explore Events
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/events/new" className={navLinkClass}>
                Create Event
              </NavLink>
              <NavLink to="/dashboard" className={navLinkClass}>
                My Dashboard
              </NavLink>
            </>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin Panel
            </NavLink>
          )}
        </nav>

        {/* Desktop Trailing Actions */}
        <div className="hidden md:flex items-center gap-space-md">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-low border border-outline-variant/50">
                <span className="w-2 h-2 rounded-full bg-secondary" />
                <span className="font-label-md text-label-md text-on-surface">{user.name}</span>
                {isAdmin && (
                  <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-primary font-label-sm text-label-sm">
                    Admin
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="font-label-lg text-label-lg text-on-surface-variant hover:text-error transition-colors duration-200 px-space-sm py-space-xs"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/auth?mode=login"
                className="font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-200 px-space-sm py-space-xs"
              >
                Login
              </Link>
              <Link
                to="/auth?mode=register"
                className="font-label-lg text-label-lg bg-gradient-to-r from-primary-container to-secondary text-on-primary px-space-md py-space-sm rounded-lg shadow-md shadow-primary-container/20 hover:shadow-lg hover:shadow-primary-container/30 active:scale-95 transition-all duration-200"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low"
          aria-label="Toggle navigation menu"
        >
          <span className="material-symbols-outlined text-[24px]">
            {mobileOpen ? 'close' : 'menu'}
          </span>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-outline-variant/40 bg-surface-container-lowest/95 backdrop-blur-xl px-4 py-4 space-y-2">
          <NavLink to="/events" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
            Explore Events
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink
                to="/events/new"
                className={mobileLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                Create Event
              </NavLink>
              <NavLink
                to="/dashboard"
                className={mobileLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                My Dashboard
              </NavLink>
            </>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={mobileLinkClass} onClick={() => setMobileOpen(false)}>
              Admin Panel
            </NavLink>
          )}
          <div className="pt-3 border-t border-outline-variant/40 flex items-center justify-between gap-2">
            {isAuthenticated ? (
              <>
                <span className="font-label-md text-label-md text-on-surface">
                  {user.name} {isAdmin ? '(Admin)' : ''}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-lg bg-error-container/60 text-error font-label-lg text-label-lg"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2 w-full">
                <Link
                  to="/auth?mode=login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg border border-outline-variant/60 font-label-lg text-label-lg text-on-surface"
                >
                  Login
                </Link>
                <Link
                  to="/auth?mode=register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg bg-gradient-to-r from-primary-container to-secondary text-on-primary font-label-lg text-label-lg"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
