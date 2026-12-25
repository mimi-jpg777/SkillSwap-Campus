import {FormEvent, useEffect, useState} from 'react';
import {Award, Star} from 'lucide-react';
import {formatShortDate, POINTS_FOR_REVIEW, POINTS_FOR_SESSION_COMPLETE} from '../data/store';
import {Review, Session, User} from '../types';
import {Avatar} from './Avatar';

interface ReviewsViewProps {
  currentUser: User;
  users: User[];
  sessions: Session[];
  reviews: Review[];
  highlightedSessionId: string | null;
  onClearHighlight: () => void;
  onSubmitReview: (payload: {
    sessionId: string;
    revieweeId: string;
    skillTitle: string;
    rating: number;
    comment: string;
  }) => void;
}

export function ReviewsView({
  currentUser,
  users,
  sessions,
  reviews,
  highlightedSessionId,
  onClearHighlight,
  onSubmitReview,
}: ReviewsViewProps) {
  const unreviewedSessions = sessions.filter(
    (s) =>
      s.status === 'completed' &&
      (s.hostUserId === currentUser.id || s.learnerUserId === currentUser.id) &&
      !reviews.some((r) => r.sessionId === s.id && r.reviewerId === currentUser.id)
  );

  const [selectedSessionId, setSelectedSessionId] = useState(
    highlightedSessionId ?? unreviewedSessions[0]?.id ?? ''
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (highlightedSessionId) {
      setSelectedSessionId(highlightedSessionId);
      onClearHighlight();
    } else if (
      !selectedSessionId ||
      !unreviewedSessions.some((s) => s.id === selectedSessionId)
    ) {
      setSelectedSessionId(unreviewedSessions[0]?.id ?? '');
    }
  }, [highlightedSessionId, unreviewedSessions.length]);

  const receivedReviews = reviews
    .filter((r) => r.revieweeId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const writtenReviews = reviews
    .filter((r) => r.reviewerId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const avgRating =
    receivedReviews.length > 0
      ? (
          receivedReviews.reduce((acc, r) => acc + r.rating, 0) / receivedReviews.length
        ).toFixed(1)
      : '—';

  const leaderboard = users
    .filter((u) => u.role === 'student' && u.status === 'active')
    .sort((a, b) => b.points - a.points);

  const myRank = leaderboard.findIndex((u) => u.id === currentUser.id) + 1;

  const selectedSession = unreviewedSessions.find((s) => s.id === selectedSessionId);
  const selectedPartnerId = selectedSession
    ? selectedSession.hostUserId === currentUser.id
      ? selectedSession.learnerUserId
      : selectedSession.hostUserId
    : '';
  const selectedPartner = users.find((u) => u.id === selectedPartnerId);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedSession || !selectedPartnerId || !comment.trim()) return;
    onSubmitReview({
      sessionId: selectedSession.id,
      revieweeId: selectedPartnerId,
      skillTitle: selectedSession.skillTitle,
      rating,
      comment: comment.trim(),
    });
    setRating(5);
    setComment('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy-900">Reviews &amp; Points</h1>
        <p className="text-sm text-slate-600 mt-1">
          Earn +{POINTS_FOR_SESSION_COMPLETE} points for every completed session and +
          {POINTS_FOR_REVIEW} bonus points for sharing feedback.
        </p>
      </div>

      {/* Points Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 bg-white border border-slate-200 rounded-2xl divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">Your Total Points</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-navy-900 tabular-nums">
            {currentUser.points}
          </p>
          <p className="mt-1 text-xs text-lavender-700">
            {myRank > 0 ? `Rank #${myRank} among active students` : 'Faculty coordinator account'}
          </p>
        </div>
        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">Average Peer Rating</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-navy-900 tabular-nums">
            {avgRating}
            {avgRating !== '—' && <span className="text-lg text-slate-400"> / 5</span>}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Based on {receivedReviews.length}{' '}
            {receivedReviews.length === 1 ? 'review' : 'reviews'}
          </p>
        </div>
        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">Awaiting Your Review</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-navy-900 tabular-nums">
            {unreviewedSessions.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {writtenReviews.length} reviews submitted
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-[1.4fr_1fr] gap-8 items-start">
        {/* Left: Review Form + Received/Written Reviews */}
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-navy-900">Submit a Session Review</h2>
            {unreviewedSessions.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                All of your completed sessions have been reviewed. Complete a scheduled session to
                leave new feedback and earn bonus points.
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="rev-session"
                    className="block text-sm font-medium text-navy-900 mb-1.5"
                  >
                    Completed session
                  </label>
                  <select
                    id="rev-session"
                    value={selectedSessionId}
                    onChange={(e) => setSelectedSessionId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
                    required
                  >
                    {unreviewedSessions.map((ses) => {
                      const partnerId =
                        ses.hostUserId === currentUser.id ? ses.learnerUserId : ses.hostUserId;
                      const partner = users.find((u) => u.id === partnerId);
                      return (
                        <option key={ses.id} value={ses.id}>
                          {ses.skillTitle} with {partner?.name ?? 'Peer'} (
                          {formatShortDate(ses.date)})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <p className="block text-sm font-medium text-navy-900 mb-1.5">
                    Rating for {selectedPartner?.name ?? 'your peer'}
                  </p>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        aria-label={`Rate ${value} out of 5 stars`}
                        className="p-1.5 rounded-lg hover:bg-amber-50 transition-colors"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            value <= rating
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 font-mono text-sm text-navy-900 tabular-nums">
                      {rating}/5
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rev-comment"
                    className="block text-sm font-medium text-navy-900 mb-1.5"
                  >
                    Feedback comment
                  </label>
                  <textarea
                    id="rev-comment"
                    rows={3}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="How was the session? Mention what stood out or helped you most..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900 resize-none"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors"
                  >
                    Submit Review (+{POINTS_FOR_REVIEW} pts)
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Received Reviews */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-navy-900">
              Reviews About You ({receivedReviews.length})
            </h2>
            {receivedReviews.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No reviews received yet.</p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {receivedReviews.map((rev) => {
                  const reviewer = users.find((u) => u.id === rev.reviewerId);
                  return (
                    <article key={rev.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar
                            name={reviewer?.name ?? 'Student'}
                            src={reviewer?.avatarUrl}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-navy-900 truncate">
                              {reviewer?.name ?? 'Student'}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {rev.skillTitle} · {formatShortDate(rev.createdAt)}
                            </p>
                          </div>
                        </div>
                        <span className="flex items-center gap-1 font-mono text-xs font-medium text-amber-700 tabular-nums shrink-0">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                          {rev.rating}/5
                        </span>
                      </div>
                      <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right: Campus Points Leaderboard */}
        <aside className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-lavender-600" />
            <h2 className="font-display text-base font-bold text-navy-900">
              Campus Points Standings
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Recognizing active peer mentors at University of Muscat
          </p>

          <div className="mt-5 divide-y divide-slate-100">
            {leaderboard.map((student, idx) => {
              const isMe = student.id === currentUser.id;
              return (
                <div
                  key={student.id}
                  className={`py-3 flex items-center gap-3 ${
                    isMe ? 'bg-lavender-50 -mx-3 px-3 rounded-lg' : ''
                  }`}
                >
                  <span className="w-5 font-mono text-xs font-semibold text-slate-400 tabular-nums">
                    {idx + 1}
                  </span>
                  <Avatar name={student.name} src={student.avatarUrl} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-navy-900 truncate">
                      {student.name}
                      {isMe ? ' (You)' : ''}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{student.major}</p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-lavender-700 tabular-nums shrink-0">
                    {student.points}
                  </span>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
