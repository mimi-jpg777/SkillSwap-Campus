import {useEffect, useState} from 'react';
import {Menu} from 'lucide-react';
import {AdminView} from './components/AdminView';
import {Avatar} from './components/Avatar';
import {DashboardView} from './components/DashboardView';
import {LoginView} from './components/LoginView';
import {MatchingView} from './components/MatchingView';
import {ProfileView} from './components/ProfileView';
import {RequestModal} from './components/RequestModal';
import {RequestsView} from './components/RequestsView';
import {ReviewsView} from './components/ReviewsView';
import {SessionsView} from './components/SessionsView';
import {Sidebar} from './components/Sidebar';
import {SkillsView} from './components/SkillsView';
import {StudentModal} from './components/StudentModal';
import {ToastContainer, ToastMessage} from './components/Toast';
import {
  generateId,
  loadAppState,
  POINTS_FOR_REVIEW,
  POINTS_FOR_SESSION_COMPLETE,
  resetAppState,
  saveAppState,
} from './data/store';
import {AppState, ExchangeRequest, PageId, Skill, User} from './types';

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard',
  matching: 'Find Matches',
  skills: 'My Skills',
  requests: 'Exchange Requests',
  sessions: 'Sessions',
  reviews: 'Reviews & Points',
  profile: 'My Profile',
  admin: 'Admin Console',
};

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [currentPage, setCurrentPage] = useState<PageId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [inspectedUserId, setInspectedUserId] = useState<string | null>(null);
  const [requestTarget, setRequestTarget] = useState<{user: User; skill: Skill} | null>(null);
  const [prefillSessionRequest, setPrefillSessionRequest] = useState<ExchangeRequest | null>(null);
  const [reviewHighlightSessionId, setReviewHighlightSessionId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const addToast = (text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, {id, text, tone}]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const currentUser = state.users.find((u) => u.id === state.currentUserId) ?? null;

  // If no user signed in, render Demo Login experience
  if (!currentUser) {
    return (
      <>
        <LoginView
          users={state.users}
          onLogin={(userId) => {
            const target = state.users.find((u) => u.id === userId);
            if (!target) return;
            if (target.status === 'suspended') {
              addToast('This account is currently suspended by Student Affairs.', 'error');
              return;
            }
            setState((prev) => ({...prev, currentUserId: userId}));
            setCurrentPage(target.role === 'admin' ? 'admin' : 'dashboard');
            addToast(`Signed in as ${target.name}`, 'info');
          }}
          onRegister={(input) => {
            const newUser: User = {
              id: generateId('u'),
              name: input.name,
              email: input.email,
              role: 'student',
              major: input.major,
              year: input.year,
              bio: input.bio,
              points: 50,
              status: 'active',
              joinedAt: new Date().toISOString().slice(0, 10),
            };
            setState((prev) => ({
              ...prev,
              currentUserId: newUser.id,
              users: [...prev.users, newUser],
              activities: [
                {
                  id: generateId('act'),
                  userId: newUser.id,
                  type: 'points_awarded',
                  summary: `${newUser.name} joined SkillSwap Campus (+50 welcome pts)`,
                  timestamp: new Date().toISOString(),
                },
                ...prev.activities,
              ],
            }));
            setCurrentPage('dashboard');
            addToast(`Welcome to SkillSwap Campus, ${newUser.name}! You earned 50 welcome points.`);
          }}
        />
        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
      </>
    );
  }

  const pendingRequestCount = state.requests.filter(
    (r) => r.toUserId === currentUser.id && r.status === 'pending'
  ).length;

  const upcomingSessionCount = state.sessions.filter(
    (s) =>
      s.status === 'upcoming' &&
      (s.hostUserId === currentUser.id || s.learnerUserId === currentUser.id)
  ).length;

  const openReportCount = state.reports.filter((r) => r.status === 'open').length;

  const inspectedUser = inspectedUserId
    ? state.users.find((u) => u.id === inspectedUserId) ?? null
    : null;

  const myOfferedSkills = state.skills.filter(
    (s) => s.userId === currentUser.id && s.type === 'offered'
  );

  // Handlers
  const handleSignOut = () => {
    setState((prev) => ({...prev, currentUserId: null}));
    setInspectedUserId(null);
    setRequestTarget(null);
    setPrefillSessionRequest(null);
    setReviewHighlightSessionId(null);
  };

  const handleUpdateProfile = (
    updates: Pick<User, 'name' | 'email' | 'major' | 'year' | 'bio'>
  ) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? {...u, ...updates} : u)),
    }));
    addToast('Profile updated successfully.');
  };

  const handleAddSkill = (skill: Omit<Skill, 'id' | 'userId' | 'createdAt'>) => {
    const newSkill: Skill = {
      ...skill,
      id: generateId('sk'),
      userId: currentUser.id,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      skills: [newSkill, ...prev.skills],
      activities: [
        {
          id: generateId('act'),
          userId: currentUser.id,
          type: 'skill_added',
          summary: `${currentUser.name} added ${newSkill.type === 'offered' ? 'teaching skill' : 'learning goal'}: ${newSkill.title}`,
          timestamp: new Date().toISOString(),
        },
        ...prev.activities,
      ],
    }));
    addToast(`Added "${newSkill.title}" to your skills.`);
  };

  const handleUpdateSkill = (
    id: string,
    updates: Omit<Skill, 'id' | 'userId' | 'createdAt'>
  ) => {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === id ? {...s, ...updates} : s)),
    }));
    addToast(`Updated "${updates.title}".`);
  };

  const handleDeleteSkill = (id: string) => {
    const target = state.skills.find((s) => s.id === id);
    setState((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s.id !== id),
    }));
    addToast(target ? `Removed "${target.title}".` : 'Skill removed.', 'info');
  };

  const handleSendRequest = (payload: {
    toUserId: string;
    requestedSkillId: string;
    requestedSkillTitle: string;
    offeredSkillTitle: string;
    message: string;
  }) => {
    const now = new Date().toISOString();
    const targetUser = state.users.find((u) => u.id === payload.toUserId);
    const newReq: ExchangeRequest = {
      id: generateId('req'),
      fromUserId: currentUser.id,
      toUserId: payload.toUserId,
      requestedSkillId: payload.requestedSkillId,
      requestedSkillTitle: payload.requestedSkillTitle,
      offeredSkillTitle: payload.offeredSkillTitle,
      message: payload.message,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    setState((prev) => ({
      ...prev,
      requests: [newReq, ...prev.requests],
      activities: [
        {
          id: generateId('act'),
          userId: currentUser.id,
          type: 'request_sent',
          summary: `${currentUser.name} requested ${payload.requestedSkillTitle} from ${targetUser?.name ?? 'a peer'}`,
          timestamp: now,
        },
        ...prev.activities,
      ],
    }));
    setRequestTarget(null);
    setInspectedUserId(null);
    addToast(`Exchange request sent to ${targetUser?.name ?? 'student'}.`);
  };

  const handleAcceptRequest = (requestId: string) => {
    const req = state.requests.find((r) => r.id === requestId);
    if (!req) return;
    const now = new Date().toISOString();
    const sender = state.users.find((u) => u.id === req.fromUserId);
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) =>
        r.id === requestId ? {...r, status: 'accepted', updatedAt: now} : r
      ),
      activities: [
        {
          id: generateId('act'),
          userId: currentUser.id,
          type: 'request_accepted',
          summary: `${currentUser.name} accepted ${sender?.name ?? 'a peer'}'s ${req.requestedSkillTitle} request`,
          timestamp: now,
        },
        ...prev.activities,
      ],
    }));
    addToast('Request accepted. You can now schedule a campus session!');
  };

  const handleRejectRequest = (requestId: string) => {
    const req = state.requests.find((r) => r.id === requestId);
    if (!req) return;
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) =>
        r.id === requestId ? {...r, status: 'rejected', updatedAt: now} : r
      ),
      activities: [
        {
          id: generateId('act'),
          userId: currentUser.id,
          type: 'request_rejected',
          summary: `${currentUser.name} declined a ${req.requestedSkillTitle} exchange request`,
          timestamp: now,
        },
        ...prev.activities,
      ],
    }));
    addToast('Request declined.', 'info');
  };

  const handleCancelRequest = (requestId: string) => {
    setState((prev) => ({
      ...prev,
      requests: prev.requests.filter((r) => r.id !== requestId),
    }));
    addToast('Exchange request withdrawn.', 'info');
  };

  const handleScheduleSession = (payload: {
    requestId?: string;
    partnerUserId: string;
    skillTitle: string;
    date: string;
    time: string;
    durationMinutes: number;
    location: string;
    notes: string;
  }) => {
    const now = new Date().toISOString();
    const partner = state.users.find((u) => u.id === payload.partnerUserId);
    setState((prev) => ({
      ...prev,
      sessions: [
        {
          id: generateId('ses'),
          requestId: payload.requestId,
          hostUserId: currentUser.id,
          learnerUserId: payload.partnerUserId,
          skillTitle: payload.skillTitle,
          date: payload.date,
          time: payload.time,
          durationMinutes: payload.durationMinutes,
          location: payload.location,
          notes: payload.notes,
          status: 'upcoming',
          pointsAwarded: false,
          createdAt: now,
        },
        ...prev.sessions,
      ],
      activities: [
        {
          id: generateId('act'),
          userId: currentUser.id,
          type: 'session_scheduled',
          summary: `Session scheduled: ${payload.skillTitle} with ${partner?.name ?? 'peer'} at ${payload.location}`,
          timestamp: now,
        },
        ...prev.activities,
      ],
    }));
    addToast('Campus learning session scheduled.');
  };

  const handleCompleteSession = (sessionId: string) => {
    const ses = state.sessions.find((s) => s.id === sessionId);
    if (!ses || ses.status === 'completed') return;
    const now = new Date().toISOString();
    const host = state.users.find((u) => u.id === ses.hostUserId);
    const learner = state.users.find((u) => u.id === ses.learnerUserId);

    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === sessionId ? {...s, status: 'completed', pointsAwarded: true} : s
      ),
      users: prev.users.map((u) => {
        if (
          !ses.pointsAwarded &&
          (u.id === ses.hostUserId || u.id === ses.learnerUserId)
        ) {
          return {...u, points: u.points + POINTS_FOR_SESSION_COMPLETE};
        }
        return u;
      }),
      activities: [
        {
          id: generateId('act'),
          userId: currentUser.id,
          type: 'session_completed',
          summary: `Completed exchange: ${ses.skillTitle} (+${POINTS_FOR_SESSION_COMPLETE} pts awarded to ${host?.name.split(' ')[0] ?? 'host'} & ${learner?.name.split(' ')[0] ?? 'learner'})`,
          timestamp: now,
        },
        ...prev.activities,
      ],
    }));
    addToast(`Session completed! +${POINTS_FOR_SESSION_COMPLETE} points awarded to both students.`);
  };

  const handleCancelSession = (sessionId: string) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== sessionId),
    }));
    addToast('Session cancelled.', 'info');
  };

  const handleSubmitReview = (payload: {
    sessionId: string;
    revieweeId: string;
    skillTitle: string;
    rating: number;
    comment: string;
  }) => {
    const now = new Date().toISOString();
    const reviewee = state.users.find((u) => u.id === payload.revieweeId);
    setState((prev) => ({
      ...prev,
      reviews: [
        {
          id: generateId('rev'),
          sessionId: payload.sessionId,
          reviewerId: currentUser.id,
          revieweeId: payload.revieweeId,
          skillTitle: payload.skillTitle,
          rating: payload.rating,
          comment: payload.comment,
          createdAt: now,
        },
        ...prev.reviews,
      ],
      users: prev.users.map((u) =>
        u.id === currentUser.id ? {...u, points: u.points + POINTS_FOR_REVIEW} : u
      ),
      activities: [
        {
          id: generateId('act'),
          userId: currentUser.id,
          type: 'review_posted',
          summary: `${currentUser.name} rated ${reviewee?.name ?? 'peer'} ${payload.rating}/5 for ${payload.skillTitle}`,
          timestamp: now,
        },
        ...prev.activities,
      ],
    }));
    addToast(`Review submitted! You earned +${POINTS_FOR_REVIEW} bonus points.`);
  };

  const handleSubmitReport = (payload: {
    targetType: 'profile' | 'skill';
    targetId: string;
    targetUserId: string;
    targetLabel: string;
    reason: string;
  }) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      reports: [
        {
          id: generateId('rep'),
          reporterId: currentUser.id,
          targetType: payload.targetType,
          targetId: payload.targetId,
          targetUserId: payload.targetUserId,
          targetLabel: payload.targetLabel,
          reason: payload.reason,
          status: 'open',
          createdAt: now,
        },
        ...prev.reports,
      ],
      activities: [
        {
          id: generateId('act'),
          userId: currentUser.id,
          type: 'report_created',
          summary: `Report submitted for review: ${payload.targetLabel}`,
          timestamp: now,
        },
        ...prev.activities,
      ],
    }));
    addToast('Report submitted to Student Affairs for review.', 'info');
  };

  // Admin handlers
  const handleToggleUserStatus = (userId: string) => {
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    const nextStatus = target.status === 'active' ? 'suspended' : 'active';
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? {...u, status: nextStatus} : u)),
    }));
    addToast(
      `${target.name} ${nextStatus === 'suspended' ? 'suspended' : 'reactivated'}.`,
      'info'
    );
  };

  const handleAdjustPoints = (userId: string, delta: number) => {
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? {...u, points: Math.max(0, u.points + delta)} : u
      ),
    }));
    addToast(`Awarded +${delta} pts to ${target.name}.`);
  };

  const handleDeleteUser = (userId: string) => {
    const target = state.users.find((u) => u.id === userId);
    setState((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== userId),
      skills: prev.skills.filter((s) => s.userId !== userId),
      requests: prev.requests.filter(
        (r) => r.fromUserId !== userId && r.toUserId !== userId
      ),
    }));
    addToast(target ? `Removed ${target.name}.` : 'Student removed.', 'info');
  };

  const handleUpdateReportStatus = (
    reportId: string,
    status: 'resolved' | 'dismissed',
    removeSkillId?: string
  ) => {
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.id === reportId
          ? {
              ...r,
              status,
              adminNote: removeSkillId
                ? 'Flagged skill listing removed by administrator.'
                : status === 'resolved'
                  ? 'Reviewed and resolved by administrator.'
                  : 'Dismissed after review.',
            }
          : r
      ),
      skills: removeSkillId ? prev.skills.filter((s) => s.id !== removeSkillId) : prev.skills,
    }));
    addToast(
      removeSkillId
        ? 'Flagged skill removed and report resolved.'
        : `Report marked as ${status}.`,
      'info'
    );
  };

  const handleResetDemoData = () => {
    const fresh = resetAppState();
    setState({...fresh, currentUserId: currentUser.role === 'admin' ? 'u-admin' : 'u-amina'});
    addToast('Prototype data restored to initial University of Muscat sample dataset.');
  };

  return (
    <div className="min-h-screen flex bg-[#F6F7FB] text-navy-900">
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        currentUser={currentUser}
        pendingRequestCount={pendingRequestCount}
        upcomingSessionCount={upcomingSessionCount}
        openReportCount={openReportCount}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSignOut={handleSignOut}
        onSwitchAccount={handleSignOut}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-navy-900 hover:bg-navy-50 rounded-lg"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="font-display text-sm sm:text-base font-semibold text-navy-900 truncate whitespace-nowrap">
              {PAGE_TITLES[currentPage]}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCurrentPage('profile')}
            className="flex items-center gap-3 px-2 py-1.5 rounded-lg hover:bg-navy-50 transition-colors shrink-0"
          >
            <span className="hidden sm:inline font-mono text-xs font-medium text-lavender-700 tabular-nums whitespace-nowrap">
              {currentUser.role === 'admin' ? 'Admin' : `${currentUser.points} pts`}
            </span>
            <Avatar name={currentUser.name} src={currentUser.avatarUrl} size="sm" />
          </button>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {currentPage === 'dashboard' && (
            <DashboardView
              currentUser={currentUser}
              users={state.users}
              skills={state.skills}
              requests={state.requests}
              sessions={state.sessions}
              activities={state.activities}
              onNavigate={setCurrentPage}
              onInspectStudent={setInspectedUserId}
              onRequestSkill={(student, skill) => setRequestTarget({user: student, skill})}
            />
          )}

          {currentPage === 'profile' && (
            <ProfileView
              currentUser={currentUser}
              skills={state.skills}
              reviews={state.reviews}
              allUsers={state.users}
              onUpdateProfile={handleUpdateProfile}
              onNavigate={setCurrentPage}
            />
          )}

          {currentPage === 'skills' && (
            <SkillsView
              currentUser={currentUser}
              skills={state.skills}
              onAddSkill={handleAddSkill}
              onUpdateSkill={handleUpdateSkill}
              onDeleteSkill={handleDeleteSkill}
            />
          )}

          {currentPage === 'matching' && (
            <MatchingView
              currentUser={currentUser}
              users={state.users}
              skills={state.skills}
              reviews={state.reviews}
              onInspectStudent={setInspectedUserId}
              onRequestSkill={(student, skill) => setRequestTarget({user: student, skill})}
            />
          )}

          {currentPage === 'requests' && (
            <RequestsView
              currentUser={currentUser}
              users={state.users}
              requests={state.requests}
              onAcceptRequest={handleAcceptRequest}
              onRejectRequest={handleRejectRequest}
              onCancelRequest={handleCancelRequest}
              onScheduleFromRequest={(req) => {
                setPrefillSessionRequest(req);
                setCurrentPage('sessions');
              }}
              onInspectStudent={setInspectedUserId}
            />
          )}

          {currentPage === 'sessions' && (
            <SessionsView
              currentUser={currentUser}
              users={state.users}
              sessions={state.sessions}
              reviews={state.reviews}
              prefillRequest={prefillSessionRequest}
              onClearPrefill={() => setPrefillSessionRequest(null)}
              onScheduleSession={handleScheduleSession}
              onCompleteSession={handleCompleteSession}
              onCancelSession={handleCancelSession}
              onGoToReview={(sessionId) => {
                setReviewHighlightSessionId(sessionId);
                setCurrentPage('reviews');
              }}
            />
          )}

          {currentPage === 'reviews' && (
            <ReviewsView
              currentUser={currentUser}
              users={state.users}
              sessions={state.sessions}
              reviews={state.reviews}
              highlightedSessionId={reviewHighlightSessionId}
              onClearHighlight={() => setReviewHighlightSessionId(null)}
              onSubmitReview={handleSubmitReview}
            />
          )}

          {currentPage === 'admin' && currentUser.role === 'admin' && (
            <AdminView
              users={state.users}
              skills={state.skills}
              sessions={state.sessions}
              reports={state.reports}
              onToggleUserStatus={handleToggleUserStatus}
              onAdjustPoints={handleAdjustPoints}
              onDeleteUser={handleDeleteUser}
              onUpdateReportStatus={handleUpdateReportStatus}
              onInspectStudent={setInspectedUserId}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      {inspectedUser && (
        <StudentModal
          student={inspectedUser}
          skills={state.skills}
          reviews={state.reviews}
          allUsers={state.users}
          currentUserId={currentUser.id}
          onClose={() => setInspectedUserId(null)}
          onRequestSkill={(student, skill) => setRequestTarget({user: student, skill})}
          onSubmitReport={handleSubmitReport}
        />
      )}

      {requestTarget && (
        <RequestModal
          currentUser={currentUser}
          targetUser={requestTarget.user}
          targetSkill={requestTarget.skill}
          myOfferedSkills={myOfferedSkills}
          onClose={() => setRequestTarget(null)}
          onSubmit={handleSendRequest}
        />
      )}

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
