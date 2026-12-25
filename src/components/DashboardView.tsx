import {ArrowRight, Calendar, MapPin} from 'lucide-react';
import {CAMPUS_BANNER_URL} from '../data/seedData';
import {formatRelativeTime, formatShortDate, formatTime12h} from '../data/store';
import {ActivityItem, ExchangeRequest, PageId, Session, Skill, User} from '../types';
import {Avatar} from './Avatar';
import {useState} from 'react';

interface DashboardViewProps {
  currentUser: User;
  users: User[];
  skills: Skill[];
  requests: ExchangeRequest[];
  sessions: Session[];
  activities: ActivityItem[];
  onNavigate: (page: PageId) => void;
  onInspectStudent: (userId: string) => void;
  onRequestSkill: (student: User, skill: Skill) => void;
}

export function DashboardView({
  currentUser,
  users,
  skills,
  requests,
  sessions,
  activities,
  onNavigate,
  onInspectStudent,
  onRequestSkill,
}: DashboardViewProps) {
  const [bannerError, setBannerError] = useState(false);

  const firstName = currentUser.name.replace(/^Dr\.\s*/i, '').split(' ')[0];

  const myOffered = skills.filter((s) => s.userId === currentUser.id && s.type === 'offered');
  const myDesired = skills.filter((s) => s.userId === currentUser.id && s.type === 'desired');
  const myIncomingPending = requests.filter(
    (r) => r.toUserId === currentUser.id && r.status === 'pending'
  );
  const myUpcomingSessions = sessions
    .filter(
      (s) =>
        s.status === 'upcoming' &&
        (s.hostUserId === currentUser.id || s.learnerUserId === currentUser.id)
    )
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

  const myCompletedCount = sessions.filter(
    (s) =>
      s.status === 'completed' &&
      (s.hostUserId === currentUser.id || s.learnerUserId === currentUser.id)
  ).length;

  // Available skills from other active students (prioritize matches to currentUser's desired skills)
  const desiredTerms = myDesired.map((d) => d.title.toLowerCase());
  const availableSkills = skills
    .filter((s) => {
      if (s.type !== 'offered' || s.userId === currentUser.id) return false;
      const owner = users.find((u) => u.id === s.userId);
      return owner && owner.status === 'active' && owner.role === 'student';
    })
    .sort((a, b) => {
      const aMatch = desiredTerms.some(
        (t) => a.title.toLowerCase().includes(t) || t.includes(a.title.toLowerCase())
      );
      const bMatch = desiredTerms.some(
        (t) => b.title.toLowerCase().includes(t) || t.includes(b.title.toLowerCase())
      );
      if (aMatch === bMatch) return 0;
      return aMatch ? -1 : 1;
    })
    .slice(0, 6);

  const recentActivities = activities.slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-navy-900 text-white border border-navy-800">
        {!bannerError ? (
          <img
            src={CAMPUS_BANNER_URL}
            alt="University of Muscat campus courtyard"
            referrerPolicy="no-referrer"
            onError={() => setBannerError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-30"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-r from-navy-900 to-navy-700" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950/92 via-navy-900/82 to-navy-900/60" />

        <div className="relative z-10 px-6 py-8 sm:px-9 sm:py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-lavender-200 tracking-wide">
              University of Muscat · {currentUser.major} · {currentUser.year}
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
              Welcome back, {firstName}.
            </h1>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-200 leading-relaxed max-w-xl">
              {currentUser.role === 'admin'
                ? 'Review registered student accounts, monitor recent peer exchanges, and resolve any campus reports.'
                : myIncomingPending.length > 0
                  ? `You have ${myIncomingPending.length} pending exchange ${myIncomingPending.length === 1 ? 'request' : 'requests'} waiting for your reply and ${myUpcomingSessions.length} upcoming campus ${myUpcomingSessions.length === 1 ? 'session' : 'sessions'}.`
                  : 'Explore available peer skills across campus, manage your profile, or schedule your next learning session.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate(currentUser.role === 'admin' ? 'admin' : 'matching')}
              className="px-5 py-2.5 text-sm font-medium bg-lavender-500 hover:bg-lavender-600 text-white rounded-lg transition-colors whitespace-nowrap"
            >
              {currentUser.role === 'admin' ? 'Open Admin Console' : 'Find Skill Matches'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('skills')}
              className="px-5 py-2.5 text-sm font-medium bg-white/12 hover:bg-white/20 text-white border border-white/20 rounded-lg transition-colors whitespace-nowrap"
            >
              Manage Skills
            </button>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-2xl divide-y lg:divide-y-0 divide-slate-100 lg:divide-x">
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Campus Points</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-navy-900 tabular-nums">
            {currentUser.points}
          </p>
          <p className="mt-1 text-xs text-lavender-700">
            {currentUser.role === 'admin' ? 'Faculty account' : '+50 pts per completed session'}
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Skills Listed</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-navy-900 tabular-nums">
            {myOffered.length + myDesired.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {myOffered.length} teaching · {myDesired.length} learning
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Pending Requests</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-navy-900 tabular-nums">
            {myIncomingPending.length}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('requests')}
            className="mt-1 text-xs font-medium text-lavender-700 hover:underline"
          >
            View requests
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Upcoming Sessions</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-navy-900 tabular-nums">
            {myUpcomingSessions.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {myCompletedCount} completed to date
          </p>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-8 items-start">
        {/* Available Skills */}
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-navy-900">
                Available Skills on Campus
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Taught peer-to-peer by active University of Muscat students
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('matching')}
              className="inline-flex items-center gap-1 text-sm font-medium text-lavender-700 hover:text-lavender-600 whitespace-nowrap shrink-0"
            >
              <span>Browse all</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableSkills.map((skill) => {
              const owner = users.find((u) => u.id === skill.userId);
              if (!owner) return null;
              const isDesiredMatch = desiredTerms.some(
                (t) =>
                  skill.title.toLowerCase().includes(t) || t.includes(skill.title.toLowerCase())
              );

              return (
                <article
                  key={skill.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-lavender-300 transition-colors"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xs text-slate-500">
                        {skill.category} · {skill.level}
                      </p>
                      {isDesiredMatch && (
                        <span className="text-xs font-medium text-lavender-700 shrink-0">
                          Matches your goal
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-navy-900">
                      {skill.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {skill.description}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onInspectStudent(owner.id)}
                      className="flex items-center gap-2.5 min-w-0 text-left group"
                    >
                      <Avatar name={owner.name} src={owner.avatarUrl} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-navy-900 truncate group-hover:text-lavender-700 transition-colors">
                          {owner.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{owner.major}</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestSkill(owner, skill)}
                      className="px-3 py-1.5 text-xs font-medium text-navy-900 bg-navy-50 hover:bg-lavender-100 hover:text-lavender-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Request
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Right Column: Upcoming Session + Activity Feed */}
        <aside className="space-y-6">
          {/* Next Session */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-navy-900">Next Study Session</h2>
              <button
                type="button"
                onClick={() => onNavigate('sessions')}
                className="text-xs font-medium text-lavender-700 hover:underline whitespace-nowrap"
              >
                Full schedule
              </button>
            </div>

            {myUpcomingSessions.length === 0 ? (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-sm text-slate-500">
                  No sessions scheduled yet. Accept a request or pick a time with a peer.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('sessions')}
                  className="mt-3 px-4 py-2 text-xs font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors"
                >
                  Schedule Session
                </button>
              </div>
            ) : (
              (() => {
                const next = myUpcomingSessions[0];
                const partnerId =
                  next.hostUserId === currentUser.id ? next.learnerUserId : next.hostUserId;
                const partner = users.find((u) => u.id === partnerId);
                return (
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                    <div>
                      <p className="font-display text-base font-semibold text-navy-900">
                        {next.skillTitle}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {next.hostUserId === currentUser.id ? 'Teaching' : 'Learning from'}{' '}
                        {partner?.name ?? 'Peer'}
                      </p>
                    </div>
                    <div className="space-y-1.5 text-sm text-slate-600">
                      <p className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-lavender-600 shrink-0" />
                        <span className="tabular-nums">
                          {formatShortDate(next.date)} · {formatTime12h(next.time)} (
                          {next.durationMinutes} min)
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-lavender-600 shrink-0" />
                        <span className="truncate">{next.location}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('sessions')}
                      className="w-full py-2 text-xs font-medium text-navy-900 bg-navy-50 hover:bg-navy-100 rounded-lg transition-colors"
                    >
                      Manage Session
                    </button>
                  </div>
                );
              })()
            )}
          </section>

          {/* Recent Exchange Activities */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-navy-900">
              Recent Campus Activity
            </h2>
            <div className="mt-4 divide-y divide-slate-100">
              {recentActivities.map((item) => (
                <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-sm text-navy-900 leading-snug">{item.summary}</p>
                  <p className="text-xs text-slate-400 mt-1 tabular-nums">
                    {formatRelativeTime(item.timestamp)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
