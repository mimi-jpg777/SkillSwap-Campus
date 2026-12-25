import {useMemo, useState} from 'react';
import {Calendar, Check, X} from 'lucide-react';
import {formatRelativeTime} from '../data/store';
import {ExchangeRequest, User} from '../types';
import {Avatar} from './Avatar';

type RequestFilter = 'all' | 'incoming' | 'sent' | 'accepted' | 'rejected';

interface RequestsViewProps {
  currentUser: User;
  users: User[];
  requests: ExchangeRequest[];
  onAcceptRequest: (requestId: string) => void;
  onRejectRequest: (requestId: string) => void;
  onCancelRequest: (requestId: string) => void;
  onScheduleFromRequest: (request: ExchangeRequest) => void;
  onInspectStudent: (userId: string) => void;
}

export function RequestsView({
  currentUser,
  users,
  requests,
  onAcceptRequest,
  onRejectRequest,
  onCancelRequest,
  onScheduleFromRequest,
  onInspectStudent,
}: RequestsViewProps) {
  const [filter, setFilter] = useState<RequestFilter>('all');

  const myRequests = useMemo(
    () =>
      requests
        .filter((r) => r.fromUserId === currentUser.id || r.toUserId === currentUser.id)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
    [requests, currentUser.id]
  );

  const counts = useMemo(
    () => ({
      all: myRequests.length,
      incoming: myRequests.filter((r) => r.toUserId === currentUser.id && r.status === 'pending')
        .length,
      sent: myRequests.filter((r) => r.fromUserId === currentUser.id && r.status === 'pending')
        .length,
      accepted: myRequests.filter((r) => r.status === 'accepted').length,
      rejected: myRequests.filter((r) => r.status === 'rejected').length,
    }),
    [myRequests, currentUser.id]
  );

  const visible = myRequests.filter((r) => {
    if (filter === 'incoming') return r.toUserId === currentUser.id && r.status === 'pending';
    if (filter === 'sent') return r.fromUserId === currentUser.id && r.status === 'pending';
    if (filter === 'accepted') return r.status === 'accepted';
    if (filter === 'rejected') return r.status === 'rejected';
    return true;
  });

  const tabs: {id: RequestFilter; label: string; count: number}[] = [
    {id: 'all', label: 'All', count: counts.all},
    {id: 'incoming', label: 'Incoming Pending', count: counts.incoming},
    {id: 'sent', label: 'Sent Pending', count: counts.sent},
    {id: 'accepted', label: 'Accepted', count: counts.accepted},
    {id: 'rejected', label: 'Rejected', count: counts.rejected},
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy-900">Exchange Requests</h1>
        <p className="text-sm text-slate-600 mt-1">
          Respond to incoming proposals, track sent invitations, and schedule accepted swaps.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-white border border-slate-200 rounded-xl w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
              filter === tab.id
                ? 'bg-navy-900 text-white'
                : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* List */}
      {visible.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <h3 className="font-display text-lg font-semibold text-navy-900">
            No requests in this view
          </h3>
          <p className="mt-1.5 text-sm text-slate-500">
            Explore Find Matches to propose a new skill exchange with fellow students.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((req) => {
            const isIncoming = req.toUserId === currentUser.id;
            const otherUserId = isIncoming ? req.fromUserId : req.toUserId;
            const otherUser = users.find((u) => u.id === otherUserId);

            const statusText =
              req.status === 'pending'
                ? isIncoming
                  ? 'Pending your reply'
                  : 'Awaiting response'
                : req.status === 'accepted'
                  ? 'Accepted'
                  : 'Rejected';

            const statusColor =
              req.status === 'accepted'
                ? 'text-emerald-700'
                : req.status === 'rejected'
                  ? 'text-rose-700'
                  : 'text-amber-700';

            return (
              <article
                key={req.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col gap-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => otherUser && onInspectStudent(otherUser.id)}
                    className="flex items-start gap-3.5 text-left min-w-0 group"
                  >
                    <Avatar
                      name={otherUser?.name ?? 'Student'}
                      src={otherUser?.avatarUrl}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="font-display text-base font-semibold text-navy-900 group-hover:text-lavender-700 transition-colors">
                        {otherUser?.name ?? 'University Student'}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isIncoming ? 'Incoming request' : 'Sent request'} ·{' '}
                        {formatRelativeTime(req.updatedAt)}
                      </p>
                    </div>
                  </button>

                  <span className={`text-xs font-semibold ${statusColor} shrink-0`}>
                    {statusText}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Requested Skill</p>
                    <p className="font-medium text-navy-900 mt-0.5">{req.requestedSkillTitle}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Offered in Exchange</p>
                    <p className="font-medium text-navy-900 mt-0.5">{req.offeredSkillTitle}</p>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">{req.message}</p>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2.5">
                  {req.status === 'pending' && isIncoming && (
                    <>
                      <button
                        type="button"
                        onClick={() => onRejectRequest(req.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onAcceptRequest(req.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Accept Request</span>
                      </button>
                    </>
                  )}

                  {req.status === 'pending' && !isIncoming && (
                    <button
                      type="button"
                      onClick={() => onCancelRequest(req.id)}
                      className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      Withdraw Request
                    </button>
                  )}

                  {req.status === 'accepted' && (
                    <button
                      type="button"
                      onClick={() => onScheduleFromRequest(req)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-lavender-600 hover:bg-lavender-700 rounded-lg transition-colors"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Schedule Session</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
