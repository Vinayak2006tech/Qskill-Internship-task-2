import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <footer className="relative z-10 w-full bg-surface-container-low border-t border-outline-variant/40 mt-auto">
      <div className="flex flex-col md:flex-row justify-between items-center w-full max-w-7xl mx-auto px-4 sm:px-margin py-space-lg gap-space-md">
        <div className="flex flex-col sm:flex-row items-center gap-space-sm sm:gap-space-md">
          <span className="font-headline-sm text-headline-sm text-on-surface">EventSphere</span>
          <span className="text-on-surface-variant font-body-sm text-body-sm">
            © {new Date().getFullYear()} EventSphere. All rights reserved.
          </span>
        </div>
        <nav className="flex flex-wrap justify-center items-center gap-space-lg">
          <Link
            className="text-on-surface-variant font-body-sm text-body-sm hover:text-on-surface transition-colors duration-200"
            to="/events"
          >
            Explore Events
          </Link>
          {isAuthenticated && (
            <>
              <Link
                className="text-on-surface-variant font-body-sm text-body-sm hover:text-on-surface transition-colors duration-200"
                to="/events/new"
              >
                Create Event
              </Link>
              <Link
                className="text-on-surface-variant font-body-sm text-body-sm hover:text-on-surface transition-colors duration-200"
                to="/dashboard"
              >
                My Dashboard
              </Link>
            </>
          )}
          {isAdmin && (
            <Link
              className="text-on-surface-variant font-body-sm text-body-sm hover:text-on-surface transition-colors duration-200"
              to="/admin"
            >
              Admin Panel
            </Link>
          )}
        </nav>
      </div>
    </footer>
  );
}
