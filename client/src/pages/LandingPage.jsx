import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  HERO_SPHERE_IMAGE,
  formatEventDate,
  formatEventTime,
  getEventCoverImage,
} from '../utils/eventHelpers';
import { EmptyState, ErrorState, LoadingState } from '../components/States';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFeatured = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/events');
      setEvents((data.events || []).slice(0, 3));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeatured();
  }, []);

  return (
    <main className="flex-1 relative z-10">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-margin pt-space-xl pb-space-xl lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-center">
          <div className="lg:col-span-7 flex flex-col items-start gap-space-lg">
            <div className="inline-flex items-center gap-space-sm px-3.5 py-1.5 rounded-full bg-primary-fixed/60 border border-primary/20 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
              <span className="font-label-md text-label-md text-primary">
                Next-Gen Event Intelligence
              </span>
            </div>
            <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface tracking-tight">
              Curate Extraordinary Experiences Without Friction
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
              EventSphere empowers creative directors and organizers to launch, manage, and scale
              unforgettable live and hybrid events with real-time capacity control and effortless
              registrations.
            </p>
            <div className="flex flex-wrap items-center gap-space-md pt-space-xs">
              <Link
                to="/events"
                className="inline-flex items-center gap-space-sm font-label-lg text-label-lg bg-gradient-to-r from-primary-container to-secondary text-on-primary px-6 py-3.5 rounded-lg shadow-lg shadow-primary-container/25 hover:shadow-xl hover:shadow-primary-container/35 active:scale-95 transition-all duration-200"
              >
                <span>Explore Events</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
              <Link
                to={isAuthenticated ? '/events/new' : '/auth?mode=register'}
                className="inline-flex items-center gap-space-sm font-label-lg text-label-lg bg-surface-container-lowest/80 backdrop-blur-md border border-outline-variant/60 text-on-surface px-6 py-3.5 rounded-lg shadow-sm hover:bg-surface-container-low hover:border-outline/50 active:scale-95 transition-all duration-200"
              >
                <span className="material-symbols-outlined text-[18px] text-secondary">
                  add_circle
                </span>
                <span>Create Event</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative flex items-center justify-center mt-8 lg:mt-0">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary-container/20 via-secondary-container/20 to-transparent rounded-full blur-3xl" />
            <div className="relative w-full max-w-md aspect-square animate-float-slow">
              <div className="absolute -top-4 -left-4 sm:-top-6 sm:-left-6 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-surface-container-lowest/75 backdrop-blur-xl border border-outline-variant/50 rotate-12 animate-float-reverse flex items-center justify-center shadow-lg z-10">
                <span className="material-symbols-outlined text-secondary text-[28px]">
                  deployed_code
                </span>
              </div>
              <div className="absolute -bottom-4 -right-4 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-surface-container-lowest/75 backdrop-blur-xl border border-outline-variant/50 animate-float-reverse flex items-center justify-center shadow-lg z-10">
                <span className="material-symbols-outlined text-primary text-[32px]">
                  auto_awesome
                </span>
              </div>
              <div className="w-full h-full rounded-full overflow-hidden border border-outline-variant/50 bg-surface-container-lowest/60 backdrop-blur-md shadow-2xl shadow-primary-container/15">
                <img
                  src={HERO_SPHERE_IMAGE}
                  alt="Iridescent glass sphere representing EventSphere"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="max-w-7xl mx-auto px-4 sm:px-margin py-space-xl" id="featured-events">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-lg">
          <div>
            <span className="font-label-md text-label-md text-secondary uppercase tracking-wider">
              Curated Lineup
            </span>
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mt-space-xs">
              Featured Events
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-space-xs font-label-lg text-label-lg text-primary hover:text-secondary transition-colors duration-200"
          >
            <span>View all events</span>
            <span className="material-symbols-outlined text-[18px]">chevron_right</span>
          </Link>
        </div>

        {loading ? (
          <LoadingState message="Loading featured events..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadFeatured} />
        ) : events.length === 0 ? (
          <EmptyState
            title="No featured events yet"
            description="Check back soon or create your own event to submit it for approval."
            action={
              <Link
                to={isAuthenticated ? '/events/new' : '/auth?mode=register'}
                className="px-space-lg py-space-sm rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg"
              >
                Create Event
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
            {events.map((event) => {
              const seatsLeft = Math.max(0, event.capacity - event.registeredCount);
              const isFull = seatsLeft === 0;
              return (
                <article
                  key={event._id}
                  className="group bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant/50 rounded-xl overflow-hidden flex flex-col shadow-sm hover:border-secondary/50 hover:shadow-xl hover:shadow-primary-container/10 transition-all duration-300"
                >
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={getEventCoverImage(event._id)}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-space-lg flex-1 flex flex-col justify-between gap-space-md">
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-secondary transition-colors duration-200">
                        {event.title}
                      </h3>
                      <div className="mt-space-md flex flex-col gap-space-sm text-on-surface-variant font-body-sm text-body-sm">
                        <div className="flex items-center gap-space-sm">
                          <span className="material-symbols-outlined text-[18px] text-secondary">
                            calendar_today
                          </span>
                          <span>
                            {formatEventDate(event.date, { short: true })} •{' '}
                            {formatEventTime(event.time)}
                          </span>
                        </div>
                        <div className="flex items-center gap-space-sm">
                          <span className="material-symbols-outlined text-[18px] text-primary">
                            location_on
                          </span>
                          <span>{event.location}</span>
                        </div>
                      </div>
                    </div>
                    <div className="pt-space-md border-t border-outline-variant/40 flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1.5 font-label-md text-label-md ${
                          isFull
                            ? 'text-error'
                            : seatsLeft <= 10
                              ? 'text-tertiary'
                              : 'text-secondary'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isFull
                              ? 'bg-error'
                              : seatsLeft <= 10
                                ? 'bg-tertiary'
                                : 'bg-secondary'
                          }`}
                        />
                        {isFull ? 'Event Full' : `${seatsLeft} seats left`}
                      </span>
                      <Link
                        to={`/events/${event._id}`}
                        className="font-label-lg text-label-lg text-on-primary bg-primary-container hover:bg-primary px-4 py-2 rounded-lg shadow-sm transition-colors duration-200"
                      >
                        Reserve Seat
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
