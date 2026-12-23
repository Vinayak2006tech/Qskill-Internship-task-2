import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { toDateInputValue } from '../utils/eventHelpers';
import { ErrorState, LoadingState } from '../components/States';

export default function CreateEditEventPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState('');

  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) {
      setLoading(false);
      setLoadError('');
      setTitle('');
      setDescription('');
      setDate('');
      setTime('');
      setLocation('');
      setCapacity('');
      return;
    }

    let active = true;
    async function loadEvent() {
      setLoading(true);
      setLoadError('');
      try {
        const data = await apiFetch(`/events/${id}`);
        if (!active) return;
        const ev = data.event;
        setTitle(ev.title || '');
        setDescription(ev.description || '');
        setDate(toDateInputValue(ev.date));
        setTime(ev.time || '');
        setLocation(ev.location || '');
        setCapacity(String(ev.capacity ?? ''));
      } catch (err) {
        if (active) setLoadError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadEvent();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const capNum = Number(capacity);
    if (!Number.isInteger(capNum) || capNum < 1) {
      setFormError('Capacity must be a whole number of at least 1.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        date,
        time,
        location: location.trim(),
        capacity: capNum,
      };

      if (isEdit) {
        await apiFetch(`/events/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast(
          isAdmin
            ? 'Event updated successfully.'
            : 'Event updated and submitted for admin review.',
          'success'
        );
      } else {
        await apiFetch('/events', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Event created and submitted for admin approval.', 'success');
      }
      navigate('/dashboard');
    } catch (err) {
      setFormError(err.message);
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="flex-1 relative z-10 flex items-center justify-center px-4 sm:px-margin py-space-xl">
        <div className="w-full max-w-2xl">
          <LoadingState message="Loading event details..." />
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="flex-1 relative z-10 flex items-center justify-center px-4 sm:px-margin py-space-xl">
        <div className="w-full max-w-2xl">
          <ErrorState message={loadError} />
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 relative z-10 flex items-center justify-center px-4 sm:px-margin py-space-xl">
      <div className="w-full max-w-2xl">
        <div className="bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant/40 rounded-xl p-space-lg sm:p-space-xl shadow-xl shadow-on-surface/5">
          <div className="mb-space-lg">
            <div className="inline-flex items-center gap-space-xs px-3 py-1 rounded-full bg-primary-container/10 border border-primary-container/25 text-primary font-label-md text-label-md mb-space-sm">
              <span className="material-symbols-outlined text-[14px]">edit_calendar</span>
              <span>Event Management</span>
            </div>
            <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">
              {isEdit ? 'Edit Event' : 'Create Event'}
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
              Configure the details, schedule, and capacity for your upcoming experience.
              {!isAdmin && (
                <span className="block text-body-sm text-tertiary mt-1">
                  {isEdit
                    ? 'Note: Editing an event returns it to pending status for admin review.'
                    : 'New events are submitted as pending and appear publicly once approved by an admin.'}
                </span>
              )}
            </p>
          </div>

          {formError && (
            <div
              className="mb-space-md p-3 rounded-lg bg-error-container/70 border border-error/30 text-on-error-container font-body-sm text-body-sm flex items-center gap-2"
              role="alert"
            >
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{formError}</span>
            </div>
          )}

          <form className="space-y-space-lg" onSubmit={handleSubmit}>
            <div>
              <label className="block font-label-lg text-label-lg text-on-surface mb-space-sm" htmlFor="event-title">
                Event Title
              </label>
              <input
                id="event-title"
                type="text"
                required
                minLength={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Neon Horizon Tech Summit 2026"
                className="w-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg px-space-md py-3 font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all duration-200"
              />
            </div>

            <div>
              <label className="block font-label-lg text-label-lg text-on-surface mb-space-sm" htmlFor="event-description">
                Description
              </label>
              <textarea
                id="event-description"
                rows={4}
                required
                minLength={10}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the agenda, featured speakers, and what attendees can expect..."
                className="w-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg px-space-md py-3 font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all duration-200 resize-y"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
              <div>
                <label className="block font-label-lg text-label-lg text-on-surface mb-space-sm" htmlFor="event-date">
                  Date
                </label>
                <input
                  id="event-date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg px-space-md py-3 font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all duration-200"
                />
              </div>
              <div>
                <label className="block font-label-lg text-label-lg text-on-surface mb-space-sm" htmlFor="event-time">
                  Time
                </label>
                <input
                  id="event-time"
                  type="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg px-space-md py-3 font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all duration-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
              <div>
                <label className="block font-label-lg text-label-lg text-on-surface mb-space-sm" htmlFor="event-location">
                  Location
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px] pointer-events-none">
                    location_on
                  </span>
                  <input
                    id="event-location"
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Venue name or Virtual Link"
                    className="w-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg pl-10 pr-space-md py-3 font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all duration-200"
                  />
                </div>
              </div>
              <div>
                <label className="block font-label-lg text-label-lg text-on-surface mb-space-sm" htmlFor="event-capacity">
                  Capacity
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px] pointer-events-none">
                    group
                  </span>
                  <input
                    id="event-capacity"
                    type="number"
                    min={1}
                    required
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    placeholder="e.g., 250"
                    className="w-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg pl-10 pr-space-md py-3 font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all duration-200"
                  />
                </div>
              </div>
            </div>

            <div className="pt-space-md flex items-center justify-end gap-space-md border-t border-outline-variant/30">
              <button
                type="button"
                disabled={submitting}
                onClick={() => navigate(-1)}
                className="bg-surface-container-low border border-outline-variant/60 text-on-surface font-label-lg text-label-lg rounded-lg px-space-lg py-3 hover:bg-surface-container-high transition-all duration-200 active:scale-95 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="bg-gradient-to-r from-primary-container to-secondary text-white font-label-lg text-label-lg rounded-lg px-space-lg py-3 shadow-md hover:opacity-95 transition-all duration-200 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-space-sm"
              >
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                <span>{submitting ? 'Saving...' : isEdit ? 'Update Event' : 'Save Event'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
