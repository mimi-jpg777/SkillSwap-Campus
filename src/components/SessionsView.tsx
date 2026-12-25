import {FormEvent, useEffect, useState} from 'react';
import {Calendar, CheckCircle2, Clock, MapPin, Plus, Star, X} from 'lucide-react';
import {CAMPUS_LOCATIONS} from '../data/seedData';
import {formatShortDate, formatTime12h, POINTS_FOR_SESSION_COMPLETE} from '../data/store';
import {ExchangeRequest, Review, Session, User} from '../types';
import {Avatar} from './Avatar';
import {ConfirmModal} from './ConfirmModal';

interface SessionsViewProps {
  currentUser: User;
  users: User[];
  sessions: Session[];
  reviews: Review[];
  prefillRequest: ExchangeRequest | null;
  onClearPrefill: () => void;
  onScheduleSession: (payload: {
    requestId?: string;
    partnerUserId: string;
    skillTitle: string;
    date: string;
    time: string;
    durationMinutes: number;
    location: string;
    notes: string;
  }) => void;
  onCompleteSession: (sessionId: string) => void;
  onCancelSession: (sessionId: string) => void;
  onGoToReview: (sessionId: string) => void;
}

export function SessionsView({
  currentUser,
  users,
  sessions,
  reviews,
  prefillRequest,
  onClearPrefill,
  onScheduleSession,
  onCompleteSession,
  onCancelSession,
  onGoToReview,
}: SessionsViewProps) {
  const peers = users.filter(
    (u) => u.id !== currentUser.id && u.role === 'student' && u.status === 'active'
  );

  const [tab, setTab] = useState<'upcoming' | 'completed'>('upcoming');
  const [formOpen, setFormOpen] = useState(Boolean(prefillRequest));
  const [pendingCancel, setPendingCancel] = useState<Session | null>(null);

  const [partnerUserId, setPartnerUserId] = useState(peers[0]?.id ?? '');
  const [skillTitle, setSkillTitle] = useState('');
  const [date, setDate] = useState('2026-12-30');
  const [time, setTime] = useState('14:00');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [location, setLocation] = useState(CAMPUS_LOCATIONS[0]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (prefillRequest) {
      const otherId =
        prefillRequest.fromUserId === currentUser.id
          ? prefillRequest.toUserId
          : prefillRequest.fromUserId;
      setPartnerUserId(otherId);
      setSkillTitle(prefillRequest.requestedSkillTitle);
      setFormOpen(true);
    }
  }, [prefillRequest, currentUser.id]);

  const mySessions = sessions.filter(
    (s) => s.hostUserId === currentUser.id || s.learnerUserId === currentUser.id
  );
  const upcomingSessions = mySessions
    .filter((s) => s.status === 'upcoming')
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  const completedSessions = mySessions
    .filter((s) => s.status === 'completed')
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));

  const visible = tab === 'upcoming' ? upcomingSessions : completedSessions;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!partnerUserId || !skillTitle.trim() || !date || !time) return;
    onScheduleSession({
      requestId: prefillRequest?.id,
      partnerUserId,
      skillTitle: skillTitle.trim(),
      date,
      time,
      durationMinutes,
      location,
      notes: notes.trim(),
    });
    setFormOpen(false);
    setSkillTitle('');
    setNotes('');
    setTab('upcoming');
    onClearPrefill();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy-900">Session Scheduling</h1>
          <p className="text-sm text-slate-600 mt-1">
            Book in-person study sessions on campus and earn +{POINTS_FOR_SESSION_COMPLETE} points
            when completed.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (prefillRequest) onClearPrefill();
            setFormOpen((v) => !v);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Session</span>
        </button>
      </div>

      {/* Scheduling Form */}
      {formOpen && (
        <section className="bg-white border border-lavender-300 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <h2 className="font-display text-lg font-semibold text-navy-900">
              New Campus Learning Session
            </h2>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                onClearPrefill();
              }}
              className="p-1.5 text-slate-400 hover:text-navy-900 rounded-lg"
              aria-label="Close schedule form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="ses-partner"
                  className="block text-sm font-medium text-navy-900 mb-1.5"
                >
                  Exchange partner
                </label>
                <select
                  id="ses-partner"
                  value={partnerUserId}
                  onChange={(e) => setPartnerUserId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
                  required
                >
                  {peers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.major})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="ses-skill"
                  className="block text-sm font-medium text-navy-900 mb-1.5"
                >
                  Skill topic
                </label>
                <input
                  id="ses-skill"
                  type="text"
                  required
                  value={skillTitle}
                  onChange={(e) => setSkillTitle(e.target.value)}
                  placeholder="e.g., Figma UI Design"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="ses-date"
                  className="block text-sm font-medium text-navy-900 mb-1.5"
                >
                  Date
                </label>
                <input
                  id="ses-date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900 tabular-nums"
                />
              </div>
              <div>
                <label
                  htmlFor="ses-time"
                  className="block text-sm font-medium text-navy-900 mb-1.5"
                >
                  Time
                </label>
                <input
                  id="ses-time"
                  type="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900 tabular-nums"
                />
              </div>
              <div>
                <label
                  htmlFor="ses-dur"
                  className="block text-sm font-medium text-navy-900 mb-1.5"
                >
                  Duration
                </label>
                <select
                  id="ses-dur"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
                >
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes</option>
                  <option value={90}>90 minutes</option>
                  <option value={120}>2 hours</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="ses-loc" className="block text-sm font-medium text-navy-900 mb-1.5">
                Campus meeting location
              </label>
              <select
                id="ses-loc"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
              >
                {CAMPUS_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ses-notes"
                className="block text-sm font-medium text-navy-900 mb-1.5"
              >
                Session notes (optional)
              </label>
              <textarea
                id="ses-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What to bring, goals for the hour, or chapters to review..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  onClearPrefill();
                }}
                className="px-4 py-2 text-sm font-medium text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors"
              >
                Confirm Session
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Tabs */}
      <div className="inline-flex p-1 bg-white border border-slate-200 rounded-xl">
        <button
          type="button"
          onClick={() => setTab('upcoming')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
            tab === 'upcoming' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-navy-900'
          }`}
        >
          Upcoming ({upcomingSessions.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('completed')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
            tab === 'completed' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-navy-900'
          }`}
        >
          Completed ({completedSessions.length})
        </button>
      </div>

      {/* Session List */}
      {visible.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <h3 className="font-display text-lg font-semibold text-navy-900">
            No {tab} sessions yet
          </h3>
          <p className="mt-1.5 text-sm text-slate-500">
            {tab === 'upcoming'
              ? 'Use the Schedule Session button to pick a date, time, and campus room.'
              : 'Completed sessions appear here once you finish a meeting and claim your points.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {visible.map((ses) => {
            const partnerId =
              ses.hostUserId === currentUser.id ? ses.learnerUserId : ses.hostUserId;
            const partner = users.find((u) => u.id === partnerId);
            const alreadyReviewed = reviews.some(
              (r) => r.sessionId === ses.id && r.reviewerId === currentUser.id
            );

            return (
              <article
                key={ses.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        {ses.hostUserId === currentUser.id ? 'Teaching session' : 'Learning session'}{' '}
                        · {ses.status === 'completed' ? 'Completed' : 'Scheduled'}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-semibold text-navy-900">
                        {ses.skillTitle}
                      </h3>
                    </div>
                    {ses.pointsAwarded && (
                      <span className="font-mono text-xs font-medium text-emerald-700 shrink-0 tabular-nums">
                        +{POINTS_FOR_SESSION_COMPLETE} pts
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <Avatar
                      name={partner?.name ?? 'Student'}
                      src={partner?.avatarUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-navy-900 truncate">
                        {partner?.name ?? 'University Student'}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{partner?.major}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-sm text-slate-600">
                    <p className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-lavender-600 shrink-0" />
                      <span className="tabular-nums">{formatShortDate(ses.date)}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-lavender-600 shrink-0" />
                      <span className="tabular-nums">
                        {formatTime12h(ses.time)} · {ses.durationMinutes} min
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-lavender-600 shrink-0" />
                      <span>{ses.location}</span>
                    </p>
                  </div>

                  {ses.notes && (
                    <p className="text-sm text-slate-600 leading-relaxed pt-3 border-t border-slate-100">
                      {ses.notes}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2.5">
                  {ses.status === 'upcoming' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setPendingCancel(ses)}
                        className="px-3.5 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => onCompleteSession(ses.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Completed (+{POINTS_FOR_SESSION_COMPLETE} pts)</span>
                      </button>
                    </>
                  ) : alreadyReviewed ? (
                    <span className="text-xs font-medium text-emerald-700">Review submitted</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onGoToReview(ses.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-lavender-600 hover:bg-lavender-700 rounded-lg transition-colors"
                    >
                      <Star className="w-3.5 h-3.5" />
                      <span>Leave Review (+10 pts)</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {pendingCancel && (
        <ConfirmModal
          title="Cancel scheduled session?"
          description={`Cancel "${pendingCancel.skillTitle}" scheduled for ${formatShortDate(pendingCancel.date)} at ${formatTime12h(pendingCancel.time)}?`}
          confirmLabel="Cancel Session"
          destructive
          onCancel={() => setPendingCancel(null)}
          onConfirm={() => {
            onCancelSession(pendingCancel.id);
            setPendingCancel(null);
          }}
        />
      )}
    </div>
  );
}
