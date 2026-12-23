import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatEventDate, formatEventTime } from '../utils/eventHelpers';
import { EmptyState, ErrorState, LoadingState } from '../components/States';

export default function AdminPanelPage() {
  const { showToast, confirmAction } = useToast();
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({
    pendingCount: 0,
    approvedCount: 0,
    rejectedCount: 0,
    queuedCapacity: 0,
  });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [pendingRes, statsRes] = await Promise.all([
        apiFetch('/admin/events/pending'),
        apiFetch('/admin/stats'),
      ]);
      setEvents(pendingRes.events || []);
      setStats(
        statsRes.stats || {
          pendingCount: 0,
          approvedCount: 0,
          rejectedCount: 0,
          queuedCapacity: 0,
        }
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleApprove = async (event) => {
    setBusyId(event._id);
    try {
      await apiFetch(`/admin/events/${event._id}/approve`, { method: 'PATCH' });
      setEvents((prev) => prev.filter((e) => e._id !== event._id));
      setStats((prev) => ({
        ...prev,
        pendingCount: Math.max(0, prev.pendingCount - 1),
        approvedCount: prev.approvedCount + 1,
        queuedCapacity: Math.max(0, prev.queuedCapacity - (event.capacity || 0)),
      }));
      showToast(`Approved "${event.title}".`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleReject = async (event) => {
    const confirmed = await confirmAction({
      title: 'Reject Event',
      message: `Are you sure you want to reject "${event.title}"? The organizer will see it marked as Rejected.`,
      confirmLabel: 'Reject Event',
      cancelLabel: 'Cancel',
      danger: true,
    });
    if (!confirmed) return;

    setBusyId(event._id);
    try {
      await apiFetch(`/admin/events/${event._id}/reject`, { method: 'PATCH' });
      setEvents((prev) => prev.filter((e) => e._id !== event._id));
      setStats((prev) => ({
        ...prev,
        pendingCount: Math.max(0, prev.pendingCount - 1),
        rejectedCount: prev.rejectedCount + 1,
        queuedCapacity: Math.max(0, prev.queuedCapacity - (event.capacity || 0)),
      }));
      showToast(`Rejected "${event.title}".`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId('');
    }
  };

  const filteredEvents = events.filter((ev) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      ev.title.toLowerCase().includes(q) ||
      (ev.organizer?.name || '').toLowerCase().includes(q) ||
      ev.location.toLowerCase().includes(q)
    );
  });

  return (
    <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-margin py-space-xl flex flex-col gap-space-xl">
      {/* Page Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-space-xs">
          <div className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded-full bg-primary-fixed/60 border border-primary/20 text-primary font-label-md text-label-md w-fit">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
            <span>Moderation Queue</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Admin Panel — Pending Events
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Review submitted event listings, verify organizer details, and approve or reject
            publications.
          </p>
        </div>

        <div className="flex items-center gap-space-sm">
          <div className="relative w-full md:w-64">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by title or organizer..."
              aria-label="Filter pending events"
              className="pl-10 pr-4 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-on-surface placeholder:text-on-surface-variant/70 font-body-sm text-body-sm shadow-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all w-full"
            />
          </div>
        </div>
      </section>

      {/* Bento KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
        <div className="bg-surface-container-lowest/75 backdrop-blur-xl border border-outline-variant/40 rounded-xl p-space-lg flex items-center justify-between shadow-sm">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-md text-label-md text-on-surface-variant">
              Pending Review
            </span>
            <span className="font-headline-md text-headline-md text-on-surface">
              {stats.pendingCount}
            </span>
          </div>
          <div className="w-11 h-11 rounded-lg bg-primary-fixed/60 border border-primary/20 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined">pending_actions</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest/75 backdrop-blur-xl border border-outline-variant/40 rounded-xl p-space-lg flex items-center justify-between shadow-sm">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-md text-label-md text-on-surface-variant">Approved</span>
            <span className="font-headline-md text-headline-md text-secondary">
              {stats.approvedCount}
            </span>
          </div>
          <div className="w-11 h-11 rounded-lg bg-secondary-fixed/60 border border-secondary/20 flex items-center justify-center text-secondary">
            <span className="material-symbols-outlined">check_circle</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest/75 backdrop-blur-xl border border-outline-variant/40 rounded-xl p-space-lg flex items-center justify-between shadow-sm">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-md text-label-md text-on-surface-variant">Rejected</span>
            <span className="font-headline-md text-headline-md text-error">
              {stats.rejectedCount}
            </span>
          </div>
          <div className="w-11 h-11 rounded-lg bg-error-container/60 border border-error/20 flex items-center justify-center text-error">
            <span className="material-symbols-outlined">cancel</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest/75 backdrop-blur-xl border border-outline-variant/40 rounded-xl p-space-lg flex items-center justify-between shadow-sm">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-md text-label-md text-on-surface-variant">
              Queued Capacity
            </span>
            <span className="font-headline-md text-headline-md text-on-surface">
              {stats.queuedCapacity.toLocaleString()}
            </span>
          </div>
          <div className="w-11 h-11 rounded-lg bg-surface-container-high border border-outline-variant/40 flex items-center justify-center text-on-surface-variant">
            <span className="material-symbols-outlined">groups</span>
          </div>
        </div>
      </section>

      {/* Pending Events Table */}
      {loading ? (
        <LoadingState message="Loading moderation queue..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadAdminData} />
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          icon="task_alt"
          title={events.length === 0 ? 'Moderation queue is clear' : 'No matching pending events'}
          description={
            events.length === 0
              ? 'All submitted events have been reviewed.'
              : 'Try adjusting your search query.'
          }
        />
      ) : (
        <section className="bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant/40 rounded-xl overflow-hidden shadow-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low/90 border-b border-outline-variant/40">
                  <th className="py-space-md px-space-lg font-label-md text-label-md text-on-surface-variant">
                    Event Title
                  </th>
                  <th className="py-space-md px-space-lg font-label-md text-label-md text-on-surface-variant">
                    Organizer
                  </th>
                  <th className="py-space-md px-space-lg font-label-md text-label-md text-on-surface-variant">
                    Date &amp; Time
                  </th>
                  <th className="py-space-md px-space-lg font-label-md text-label-md text-on-surface-variant">
                    Location
                  </th>
                  <th className="py-space-md px-space-lg font-label-md text-label-md text-on-surface-variant">
                    Capacity
                  </th>
                  <th className="py-space-md px-space-lg font-label-md text-label-md text-on-surface-variant text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {filteredEvents.map((ev) => (
                  <tr
                    key={ev._id}
                    className="hover:bg-surface-container-low/60 transition-colors duration-200"
                  >
                    <td className="py-space-md px-space-lg">
                      <Link
                        to={`/events/${ev._id}`}
                        className="font-label-lg text-label-lg text-on-surface hover:text-secondary transition-colors"
                      >
                        {ev.title}
                      </Link>
                    </td>
                    <td className="py-space-md px-space-lg font-body-sm text-body-sm text-on-surface">
                      {ev.organizer?.name || 'Unknown'}
                    </td>
                    <td className="py-space-md px-space-lg font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap">
                      {formatEventDate(ev.date, { short: true })} • {formatEventTime(ev.time)}
                    </td>
                    <td className="py-space-md px-space-lg font-body-sm text-body-sm text-on-surface-variant">
                      {ev.location}
                    </td>
                    <td className="py-space-md px-space-lg font-label-lg text-label-lg text-on-surface">
                      {ev.capacity.toLocaleString()}
                    </td>
                    <td className="py-space-md px-space-lg">
                      <div className="flex items-center justify-end gap-space-sm">
                        <button
                          type="button"
                          disabled={busyId === ev._id}
                          onClick={() => handleApprove(ev)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-label-md text-label-md bg-secondary-fixed/50 text-secondary border border-secondary/30 hover:bg-secondary-fixed/80 transition-all duration-200 active:scale-95 disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-base">check</span>
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === ev._id}
                          onClick={() => handleReject(ev)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-label-md text-label-md bg-error-container/50 text-error border border-error/30 hover:bg-error-container/80 transition-all duration-200 active:scale-95 disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-base">close</span>
                          <span>Reject</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
