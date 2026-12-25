import {FormEvent, useState} from 'react';
import {Flag, Star, X} from 'lucide-react';
import {formatShortDate} from '../data/store';
import {Review, Skill, User} from '../types';
import {Avatar} from './Avatar';

interface StudentModalProps {
  student: User;
  skills: Skill[];
  reviews: Review[];
  allUsers: User[];
  currentUserId: string;
  onClose: () => void;
  onRequestSkill: (student: User, skill: Skill) => void;
  onSubmitReport: (payload: {
    targetType: 'profile' | 'skill';
    targetId: string;
    targetUserId: string;
    targetLabel: string;
    reason: string;
  }) => void;
}

export function StudentModal({
  student,
  skills,
  reviews,
  allUsers,
  currentUserId,
  onClose,
  onRequestSkill,
  onSubmitReport,
}: StudentModalProps) {
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');

  const offered = skills.filter((s) => s.userId === student.id && s.type === 'offered');
  const desired = skills.filter((s) => s.userId === student.id && s.type === 'desired');
  const receivedReviews = reviews.filter((r) => r.revieweeId === student.id);
  const avgRating =
    receivedReviews.length > 0
      ? (
          receivedReviews.reduce((acc, r) => acc + r.rating, 0) / receivedReviews.length
        ).toFixed(1)
      : null;

  const handleReportSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reportReason.trim()) return;
    onSubmitReport({
      targetType: 'profile',
      targetId: student.id,
      targetUserId: student.id,
      targetLabel: student.name,
      reason: reportReason.trim(),
    });
    setReportReason('');
    setShowReport(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b border-slate-100">
          <h3 className="text-base font-semibold text-navy-900">Student Profile</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-navy-900 rounded-lg transition-colors"
            aria-label="Close profile dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Identity */}
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <Avatar name={student.name} src={student.avatarUrl} size="xl" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-display text-xl font-bold text-navy-900">{student.name}</h4>
                <span className="font-mono text-sm font-medium text-lavender-700 tabular-nums">
                  {student.points} pts
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-0.5">{student.email}</p>
              <p className="text-xs text-slate-500 mt-1">
                {student.major} · {student.year}
                {avgRating ? ` · ${avgRating}/5 rating (${receivedReviews.length})` : ''}
              </p>
              <p className="mt-3 text-sm text-slate-700 leading-relaxed">{student.bio}</p>
            </div>
          </div>

          {/* Offered skills */}
          <div className="pt-5 border-t border-slate-100">
            <h5 className="text-sm font-semibold text-navy-900 mb-3">
              Skills they can teach ({offered.length})
            </h5>
            {offered.length === 0 ? (
              <p className="text-sm text-slate-500">No offered skills listed yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {offered.map((sk) => (
                  <div
                    key={sk.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy-900">{sk.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {sk.category} · {sk.level}
                        {sk.availability ? ` · ${sk.availability}` : ''}
                      </p>
                      <p className="text-sm text-slate-600 mt-1">{sk.description}</p>
                    </div>
                    {student.id !== currentUserId && student.role === 'student' && (
                      <button
                        type="button"
                        onClick={() => onRequestSkill(student, sk)}
                        className="px-3.5 py-2 text-xs font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
                      >
                        Request Exchange
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Desired skills */}
          <div className="pt-5 border-t border-slate-100">
            <h5 className="text-sm font-semibold text-navy-900 mb-3">
              Skills they want to learn ({desired.length})
            </h5>
            {desired.length === 0 ? (
              <p className="text-sm text-slate-500">No desired skills listed yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {desired.map((sk) => (
                  <div key={sk.id} className="py-2.5 border-b border-slate-100">
                    <p className="text-sm font-medium text-navy-900">{sk.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {sk.category} · Target: {sk.level}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reviews */}
          <div className="pt-5 border-t border-slate-100">
            <h5 className="text-sm font-semibold text-navy-900 mb-3">
              Peer Reviews ({receivedReviews.length})
            </h5>
            {receivedReviews.length === 0 ? (
              <p className="text-sm text-slate-500">No reviews received yet.</p>
            ) : (
              <div className="space-y-4">
                {receivedReviews.map((rev) => {
                  const reviewer = allUsers.find((u) => u.id === rev.reviewerId);
                  return (
                    <div key={rev.id} className="pb-4 border-b border-slate-100 last:border-b-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-navy-900">
                          {reviewer?.name ?? 'University Student'} ·{' '}
                          <span className="font-normal text-slate-500">{rev.skillTitle}</span>
                        </p>
                        <span className="flex items-center gap-1 text-xs font-mono tabular-nums text-amber-700 shrink-0">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          {rev.rating}/5
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-1">{rev.comment}</p>
                      <p className="text-xs text-slate-400 mt-1">{formatShortDate(rev.createdAt)}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Report action */}
          {student.id !== currentUserId && (
            <div className="pt-5 border-t border-slate-100">
              {!showReport ? (
                <button
                  type="button"
                  onClick={() => setShowReport(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-rose-700 transition-colors"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Report content or concern to Admin</span>
                </button>
              ) : (
                <form onSubmit={handleReportSubmit} className="space-y-3 bg-slate-50 p-4 rounded-xl">
                  <label
                    htmlFor="report-reason"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Describe the issue for Student Affairs review
                  </label>
                  <textarea
                    id="report-reason"
                    rows={2}
                    required
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    placeholder="e.g., Incorrect availability, inappropriate listing, or spam..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-navy-900 resize-none"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowReport(false)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-navy-900 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors"
                    >
                      Submit Report
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
