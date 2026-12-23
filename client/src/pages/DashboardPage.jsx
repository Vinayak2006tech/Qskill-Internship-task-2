import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatEventDate, formatEventTime, getEventCoverImage } from '../utils/eventHelpers';
import { EmptyState, ErrorState, LoadingState, StatusBadge } from '../components/States';

export default function DashboardPage() {
  const { showToast, confirmAction } = useToast();
  const [myEvents, setMyEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [eventsRes, regsRes] = await Promise.all([
        apiFetch('/events/my'),
        apiFetch('/registrations/my'),
      ]);
      setMyEvents(eventsRes.events || []);
      setRegistrations(regsRes.registrations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleDeleteEvent = async (event) => {
    const confirmed = await confirmAction({
      title: 'Delete Event',
      message: `Are you sure you want to permanently delete "${event.title}"? This will also remove all registrations for it.`,
      confirmLabel: 'Delete Event',
      cancelLabel: 'Keep Event',
      danger: true,
    });
    if (!confirmed) return;

    setBusyId(event._id);
    try {
      await apiFetch(`/events/${event._id}`, { method: 'DELETE' });
      setMyEvents((prev) => prev.filter((e) => e._id !== event._id));
      setRegistrations((prev) => prev.filter((r) => r.event?._id !== event._id));
      showToast('Event deleted successfully.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleCancelRegistration = async (reg) => {
    const eventTitle = reg.event?.title || 'this event';
    const confirmed = await confirmAction({
      title: 'Cancel Registration',
      message: `Are you sure you want to cancel your registration for "${eventTitle}"?`,
      confirmLabel: 'Cancel Registration',
      cancelLabel: 'Keep Seat',
      danger: true,
    });
    if (!confirmed) return;

    setBusyId(reg._id);
    try {
      await apiFetch(`/registrations/${reg.event._id}`, { method: 'DELETE' });
      setRegistrations((prev) => prev.filter((r) => r._id !== reg._id));
      showToast('Registration cancelled.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId('');
    }
  };

  return (
    <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-margin py-space-xl flex flex-col gap-space-xl">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
        <div>
          <span className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-primary-fixed/60 border border-primary/20 text-primary font-label-md text-label-md mb-space-sm">
            <span className="material-symbols-outlined text-label-lg">space_dashboard</span>
            Organizer &amp; Attendee Hub
          </span>
          <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">
            My Dashboard
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
            Manage your submitted events, track approval statuses, and oversee your upcoming
            registrations.
          </p>
        </div>
        <Link
          to="/events/new"
          className="primary-gradient-btn inline-flex items-center gap-space-sm px-space-lg py-space-md rounded-lg font-label-lg text-label-lg text-on-primary self-start md:self-auto active:scale-95"
        >
          <span className="material-symbols-outlined text-headline-sm">add_circle</span>
          <span>Create New Event</span>
        </Link>
      </div>

      {loading ? (
        <LoadingState message="Loading your dashboard..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadDashboard} />
      ) : (
        <>
          {/* Section 1: My Events */}
          <section className="glass-card rounded-xl p-space-lg flex flex-col gap-space-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-md">
                <div className="w-10 h-10 rounded-lg bg-primary-fixed/70 border border-primary/20 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined">event_note</span>
                </div>
                <div>
                  <h2 className="font-headline-md text-headline-md text-on-surface">My Events</h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Events you have created and submitted for review
                  </p>
                </div>
              </div>
              <span className="px-space-md py-space-xs rounded-full bg-surface-container-high text-on-surface-variant font-label-md text-label-md">
                {myEvents.length} Total
              </span>
            </div>

            {myEvents.length === 0 ? (
              <EmptyState
                icon="event_note"
                title="No events created yet"
                description="Create your first event to submit it for admin approval."
                action={
                  <Link
                    to="/events/new"
                    className="px-space-lg py-space-sm rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg"
                  >
                    Create Event
                  </Link>
                }
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
                {myEvents.map((ev) => (
                  <article
                    key={ev._id}
                    className="glass-item rounded-xl p-space-md flex flex-col justify-between gap-space-md"
                  >
                    <div className="flex flex-col gap-space-sm">
                      <div className="flex items-center justify-between gap-space-sm">
                        <StatusBadge status={ev.status} />
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          {formatEventDate(ev.date, { short: true })}
                        </span>
                      </div>
                      <Link
                        to={`/events/${ev._id}`}
                        className="font-headline-sm text-headline-sm text-on-surface hover:text-secondary transition-colors mt-space-xs"
                      >
                        {ev.title}
                      </Link>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        {ev.location} • {ev.registeredCount} / {ev.capacity} Attendees
                      </p>
                    </div>
                    <div className="pt-space-md border-t border-outline-variant/40 flex items-center justify-between gap-space-sm">
                      <Link
                        to={`/events/${ev._id}/edit`}
                        className="inline-flex items-center gap-space-xs px-space-md py-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface font-label-lg text-label-lg transition-colors active:scale-95"
                      >
                        <span className="material-symbols-outlined text-label-lg">edit</span>
                        <span>{ev.status === 'rejected' ? 'Edit & Resubmit' : 'Edit Event'}</span>
                      </Link>
                      <div className="flex items-center gap-1">
                        <Link
                          to={`/events/${ev._id}`}
                          aria-label="Preview Event"
                          className="p-space-sm rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container-low transition-colors"
                        >
                          <span className="material-symbols-outlined text-headline-sm">
                            visibility
                          </span>
                        </Link>
                        <button
                          type="button"
                          disabled={busyId === ev._id}
                          onClick={() => handleDeleteEvent(ev)}
                          aria-label="Delete Event"
                          className="p-space-sm rounded-lg text-on-surface-variant hover:text-error hover:bg-surface-container-low transition-colors disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-headline-sm">delete</span>
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Section 2: My Registrations */}
          <section className="glass-card rounded-xl p-space-lg flex flex-col gap-space-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-md">
                <div className="w-10 h-10 rounded-lg bg-secondary-fixed/70 border border-secondary/25 flex items-center justify-center text-secondary">
                  <span className="material-symbols-outlined">confirmation_number</span>
                </div>
                <div>
                  <h2 className="font-headline-md text-headline-md text-on-surface">
                    My Registrations
                  </h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Upcoming experiences and conferences you are attending
                  </p>
                </div>
              </div>
              <span className="px-space-md py-space-xs rounded-full bg-surface-container-high text-on-surface-variant font-label-md text-label-md">
                {registrations.length} Active
              </span>
            </div>

            {registrations.length === 0 ? (
              <EmptyState
                icon="confirmation_number"
                title="You have no active event registrations"
                description="Browse upcoming approved events and reserve your seat."
                action={
                  <Link
                    to="/events"
                    className="px-space-lg py-space-sm rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg"
                  >
                    Explore Events
                  </Link>
                }
              />
            ) : (
              <div className="flex flex-col gap-space-md">
                {registrations.map((reg) => (
                  <article
                    key={reg._id}
                    className="glass-item rounded-xl p-space-md flex flex-col md:flex-row md:items-center justify-between gap-space-md"
                  >
                    <div className="flex items-center gap-space-md">
                      <img
                        src={getEventCoverImage(reg.event._id)}
                        alt={reg.event.title}
                        className="w-24 h-16 rounded-lg object-cover shrink-0 border border-outline-variant/40"
                      />
                      <div className="flex flex-col gap-space-xs">
                        <Link
                          to={`/events/${reg.event._id}`}
                          className="font-headline-sm text-headline-sm text-on-surface hover:text-secondary transition-colors"
                        >
                          {reg.event.title}
                        </Link>
                        <div className="flex flex-wrap items-center gap-space-md text-on-surface-variant font-body-sm text-body-sm">
                          <span className="inline-flex items-center gap-space-xs">
                            <span className="material-symbols-outlined text-label-lg text-secondary">
                              calendar_today
                            </span>
                            {formatEventDate(reg.event.date)} • {formatEventTime(reg.event.time)}
                          </span>
                          <span className="inline-flex items-center gap-space-xs">
                            <span className="material-symbols-outlined text-label-lg text-primary">
                              location_on
                            </span>
                            {reg.event.location}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-space-sm shrink-0">
                      <button
                        type="button"
                        disabled={busyId === reg._id}
                        onClick={() => handleCancelRegistration(reg)}
                        className="inline-flex items-center gap-space-xs px-space-md py-space-sm rounded-lg bg-error-container/50 hover:bg-error-container/80 text-error border border-error/30 font-label-lg text-label-lg transition-all active:scale-95 disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-label-lg">cancel</span>
                        <span>{busyId === reg._id ? 'Cancelling...' : 'Cancel Registration'}</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
