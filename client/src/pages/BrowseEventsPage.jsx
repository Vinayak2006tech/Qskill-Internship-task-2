import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { formatEventDate, formatEventTime, getEventCoverImage } from '../utils/eventHelpers';
import { EmptyState, ErrorState, LoadingState } from '../components/States';

export default function BrowseEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [location, setLocation] = useState('');

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (location.trim()) params.set('location', location.trim());
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      const qs = params.toString();
      const data = await apiFetch(`/events${qs ? `?${qs}` : ''}`);
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, location, startDate, endDate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEvents();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchEvents]);

  const resetFilters = () => {
    setSearch('');
    setStartDate('');
    setEndDate('');
    setLocation('');
  };

  return (
    <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-margin py-space-xl">
      {/* Page Header */}
      <section className="mb-space-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-lg">
          <div>
            <div className="inline-flex items-center gap-space-xs px-3 py-1 rounded-full bg-primary-fixed/60 border border-primary/20 text-primary font-label-md text-label-md mb-space-sm">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
              <span>Curated Experiences</span>
            </div>
            <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface tracking-tight">
              Explore Upcoming Events
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mt-space-xs max-w-2xl">
              Discover conferences, design summits, and live workshops hosted by industry pioneers
              around the world.
            </p>
          </div>
          <div className="text-on-surface-variant font-label-lg text-label-lg">
            Showing <span className="text-secondary font-semibold">{events.length}</span> events
          </div>
        </div>

        {/* Glassmorphism Search & Filter Bar */}
        <div className="glass-card rounded-xl border border-outline-variant/50 p-space-md">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-space-md items-center">
            {/* Search by Title */}
            <div className="md:col-span-4 relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                search
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events by title..."
                aria-label="Search events by title"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-surface-container-lowest/90 border border-outline-variant/60 text-on-surface placeholder-on-surface-variant/70 font-body-sm text-body-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
              />
            </div>

            {/* Start Date */}
            <div className="md:col-span-2 relative">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                aria-label="Start date"
                title="From date"
                className="w-full px-3 py-2.5 rounded-lg bg-surface-container-lowest/90 border border-outline-variant/60 text-on-surface font-body-sm text-body-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
              />
            </div>

            {/* End Date */}
            <div className="md:col-span-2 relative">
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                aria-label="End date"
                title="To date"
                className="w-full px-3 py-2.5 rounded-lg bg-surface-container-lowest/90 border border-outline-variant/60 text-on-surface font-body-sm text-body-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
              />
            </div>

            {/* Location Filter */}
            <div className="md:col-span-3 relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                location_on
              </span>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Filter by location..."
                aria-label="Filter by location"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-surface-container-lowest/90 border border-outline-variant/60 text-on-surface placeholder-on-surface-variant/70 font-body-sm text-body-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
              />
            </div>

            {/* Clear Filters Button */}
            <div className="md:col-span-1 flex justify-end">
              <button
                type="button"
                onClick={resetFilters}
                title="Clear all filters"
                className="w-full md:w-auto px-space-md py-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline-variant/60 text-on-surface-variant hover:text-on-surface font-label-lg text-label-lg flex items-center justify-center gap-space-xs transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[18px]">filter_alt_off</span>
                <span className="md:hidden">Clear Filters</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      {loading ? (
        <LoadingState message="Loading upcoming events..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchEvents} />
      ) : events.length === 0 ? (
        <EmptyState
          icon="event_busy"
          title="No matching events found"
          description="Try adjusting your search keywords, date range, or location filters."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="px-space-lg py-space-sm rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg hover:opacity-90 transition-opacity"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
          {events.map((event) => {
            const seatsLeft = Math.max(0, event.capacity - event.registeredCount);
            const isFull = seatsLeft === 0;
            return (
              <article
                key={event._id}
                className="glass-card rounded-xl border border-outline-variant/40 overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:border-secondary/40"
              >
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={getEventCoverImage(event._id)}
                    alt={event.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <span
                    className={`absolute top-3 right-3 px-3 py-1 rounded-full bg-surface-container-lowest/90 backdrop-blur-md border font-label-md text-label-md shadow-sm ${
                      isFull
                        ? 'border-error/30 text-error'
                        : seatsLeft <= 10
                          ? 'border-tertiary/30 text-tertiary'
                          : 'border-secondary/30 text-secondary'
                    }`}
                  >
                    {isFull ? 'Event Full' : `${seatsLeft} seats left`}
                  </span>
                </div>
                <div className="p-space-lg flex-1 flex flex-col justify-between gap-space-md">
                  <div>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface mb-space-sm">
                      {event.title}
                    </h2>
                    <div className="space-y-space-xs text-on-surface-variant font-body-sm text-body-sm">
                      <div className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-[18px] text-primary">
                          calendar_today
                        </span>
                        <span>{formatEventDate(event.date)}</span>
                      </div>
                      <div className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-[18px] text-primary">
                          schedule
                        </span>
                        <span>{formatEventTime(event.time)}</span>
                      </div>
                      <div className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-[18px] text-secondary">
                          location_on
                        </span>
                        <span>{event.location}</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-space-md border-t border-outline-variant/40 flex items-center justify-between">
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      {event.registeredCount} / {event.capacity} registered
                    </span>
                    <Link
                      to={`/events/${event._id}`}
                      className="inline-flex items-center gap-space-xs font-label-lg text-label-lg text-secondary hover:text-primary transition-colors"
                    >
                      <span>View Details</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
