import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  DETAILS_HERO_IMAGE,
  formatEventDate,
  formatEventTime,
  isEventUpcoming,
} from '../utils/eventHelpers';
import { ErrorState, LoadingState, StatusBadge } from '../components/States';

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { showToast, confirmAction } = useToast();

  const [event, setEvent] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch(`/events/${id}`);
      setEvent(data.event);
      setIsRegistered(Boolean(data.isRegistered));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate('/auth?mode=login');
      return;
    }
    setSubmitting(true);
    try {
      const data = await apiFetch(`/registrations/${id}`, { method: 'POST' });
      setEvent((prev) => (prev ? { ...prev, ...data.event, organizer: prev.organizer } : data.event));
      setIsRegistered(true);
      showToast('You are registered for this event!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
      await loadDetails();
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    const confirmed = await confirmAction({
      title: 'Cancel Registration',
      message: `Are you sure you want to cancel your seat for "${event.title}"?`,
      confirmLabel: 'Cancel Registration',
      cancelLabel: 'Keep Seat',
      danger: true,
    });
    if (!confirmed) return;

    setSubmitting(true);
    try {
      const data = await apiFetch(`/registrations/${id}`, { method: 'DELETE' });
      setEvent((prev) => (prev ? { ...prev, ...data.event, organizer: prev.organizer } : data.event));
      setIsRegistered(false);
      showToast('Your registration has been cancelled.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-margin py-space-xl">
        <LoadingState message="Loading event details..." />
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-margin py-space-xl">
        <ErrorState message={error || 'Event not found'} onRetry={loadDetails} />
      </main>
    );
  }

  const seatsRemaining = Math.max(0, event.capacity - event.registeredCount);
  const isFull = seatsRemaining === 0;
  const pct = Math.min(100, Math.round((event.registeredCount / event.capacity) * 100));
  const upcoming = isEventUpcoming(event.date, event.time);
  const isApproved = event.status === 'approved';
  const canEdit =
    isAuthenticated && (isAdmin || (event.organizer && event.organizer._id === user?._id));

  let badgeText = 'Open';
  let badgeClass = 'bg-secondary-container/25 border-secondary/30 text-secondary';
  if (!isApproved) {
    badgeText = event.status === 'pending' ? 'Pending Review' : 'Rejected';
    badgeClass =
      event.status === 'pending'
        ? 'bg-tertiary-fixed/70 border-tertiary/30 text-tertiary'
        : 'bg-error-container/70 border-error/30 text-error';
  } else if (!upcoming) {
    badgeText = 'Past Event';
    badgeClass = 'bg-surface-container-high border-outline-variant text-on-surface-variant';
  } else if (isRegistered) {
    badgeText = 'Registered';
    badgeClass = 'bg-primary-fixed/80 border-primary/30 text-primary';
  } else if (isFull) {
    badgeText = 'Event Full';
    badgeClass = 'bg-error-container/70 border-error/30 text-error';
  }

  return (
    <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-margin py-space-xl">
      {/* Breadcrumb */}
      <div className="mb-space-lg flex flex-wrap items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm text-on-surface-variant font-body-sm text-body-sm">
          <Link to="/events" className="inline-flex items-center gap-1 hover:text-secondary transition-colors">
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Explore Events</span>
          </Link>
          <span>/</span>
          <span className="text-on-surface font-medium">{event.title}</span>
        </div>

        {canEdit && (
          <Link
            to={`/events/${event._id}/edit`}
            className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-on-surface font-label-lg text-label-lg hover:bg-surface-container-low transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">edit</span>
            <span>Edit Event</span>
          </Link>
        )}
      </div>

      {/* Hero Banner */}
      <section className="relative rounded-xl overflow-hidden glass-card mb-space-xl">
        <div className="relative h-[340px] sm:h-[400px] w-full">
          <img src={DETAILS_HERO_IMAGE} alt={event.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-surface/95 via-surface/55 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-space-lg sm:p-space-xl flex flex-col gap-space-md">
            {!isApproved && (
              <div>
                <StatusBadge status={event.status} />
              </div>
            )}
            <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface max-w-3xl">
              {event.title}
            </h1>
            <div className="flex flex-wrap items-center gap-space-md sm:gap-space-lg text-on-surface-variant font-body-sm text-body-sm">
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  calendar_today
                </span>
                <span>{formatEventDate(event.date)}</span>
              </div>
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  schedule
                </span>
                <span>{formatEventTime(event.time)}</span>
              </div>
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  location_on
                </span>
                <span>{event.location}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
        {/* Left Column */}
        <div className="lg:col-span-8 flex flex-col gap-space-lg">
          <section className="glass-card rounded-xl p-space-lg flex flex-col gap-space-md">
            <h2 className="font-headline-md text-headline-md text-on-surface">About This Event</h2>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
            {event.organizer && (
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Organized by <span className="font-semibold text-on-surface">{event.organizer.name}</span>
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md pt-space-md border-t border-outline-variant/50">
              <div className="bg-surface-container-low/90 rounded-lg p-space-md border border-outline-variant/40">
                <div className="flex items-center gap-space-sm text-secondary mb-1">
                  <span className="material-symbols-outlined text-[20px]">event</span>
                  <span className="font-label-lg text-label-lg">Date</span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface">
                  {formatEventDate(event.date)}
                </p>
              </div>
              <div className="bg-surface-container-low/90 rounded-lg p-space-md border border-outline-variant/40">
                <div className="flex items-center gap-space-sm text-secondary mb-1">
                  <span className="material-symbols-outlined text-[20px]">schedule</span>
                  <span className="font-label-lg text-label-lg">Time</span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface">
                  {formatEventTime(event.time)}
                </p>
              </div>
              <div className="bg-surface-container-low/90 rounded-lg p-space-md border border-outline-variant/40">
                <div className="flex items-center gap-space-sm text-secondary mb-1">
                  <span className="material-symbols-outlined text-[20px]">location_on</span>
                  <span className="font-label-lg text-label-lg">Location</span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface">{event.location}</p>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Registration Card */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="glass-card-elevated rounded-xl p-space-lg flex flex-col gap-space-lg">
            <div className="flex items-start justify-between gap-space-sm">
              <div>
                <span className="font-label-md text-label-md text-secondary uppercase tracking-wider">
                  Event Registration
                </span>
                <h2 className="font-headline-md text-headline-md text-on-surface mt-1">
                  Reserve Your Seat
                </h2>
              </div>
              <span className={`px-3 py-1 rounded-full border font-label-sm text-label-sm ${badgeClass}`}>
                {badgeText}
              </span>
            </div>

            {/* Capacity Bar */}
            <div className="bg-surface-container-low/90 rounded-lg p-space-md border border-outline-variant/40 flex flex-col gap-space-sm">
              <div className="flex items-center justify-between font-label-lg text-label-lg">
                <span className="text-on-surface-variant">Capacity</span>
                <span className="text-on-surface">
                  {event.registeredCount} / {event.capacity} seats taken
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-surface-container-highest overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary-container to-secondary-container transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                {seatsRemaining} {seatsRemaining === 1 ? 'seat' : 'seats'} remaining
              </p>
            </div>

            {/* Registration Actions */}
            <div className="flex flex-col gap-space-sm">
              {!isApproved ? (
                <button
                  type="button"
                  disabled
                  className="w-full py-3 px-space-md rounded-lg font-label-lg text-label-lg bg-surface-container border border-outline-variant/50 text-outline cursor-not-allowed opacity-80 flex items-center justify-center gap-space-sm"
                >
                  <span className="material-symbols-outlined text-[20px]">hourglass_top</span>
                  <span>Awaiting Approval</span>
                </button>
              ) : !upcoming ? (
                <button
                  type="button"
                  disabled
                  className="w-full py-3 px-space-md rounded-lg font-label-lg text-label-lg bg-surface-container border border-outline-variant/50 text-outline cursor-not-allowed opacity-80 flex items-center justify-center gap-space-sm"
                >
                  <span className="material-symbols-outlined text-[20px]">event_busy</span>
                  <span>Event Has Passed</span>
                </button>
              ) : isRegistered ? (
                <>
                  <div className="w-full py-2.5 px-space-md rounded-lg bg-primary-fixed/50 border border-primary/25 text-primary font-label-lg text-label-lg flex items-center justify-center gap-space-sm">
                    <span className="material-symbols-outlined text-[20px]">check_circle</span>
                    <span>Already Registered</span>
                  </div>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleCancel}
                    className="w-full py-3 px-space-md rounded-lg font-label-lg text-label-lg bg-error-container/50 hover:bg-error-container/80 text-error border border-error/30 transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-space-sm"
                  >
                    <span className="material-symbols-outlined text-[20px]">cancel</span>
                    <span>{submitting ? 'Cancelling...' : 'Cancel Registration'}</span>
                  </button>
                </>
              ) : isFull ? (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="w-full py-3 px-space-md rounded-lg font-label-lg text-label-lg bg-surface-container border border-outline-variant/50 text-outline cursor-not-allowed opacity-70 flex items-center justify-center gap-space-sm"
                >
                  <span className="material-symbols-outlined text-[20px]">block</span>
                  <span>Event Full</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleRegister}
                  className="w-full py-3 px-space-md rounded-lg font-label-lg text-label-lg bg-gradient-to-r from-primary-container to-secondary-container text-on-primary violet-cyan-glow transition-all duration-200 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-space-sm shadow-sm"
                >
                  <span className="material-symbols-outlined text-[20px]">confirmation_number</span>
                  <span>
                    {submitting
                      ? 'Reserving Seat...'
                      : isAuthenticated
                        ? 'Register'
                        : 'Sign in to Register'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
