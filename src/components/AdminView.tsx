import {useState} from 'react';
import {CheckCircle2, Plus, Search, ShieldAlert, Trash2, UserCheck, UserX, XCircle} from 'lucide-react';
import {formatShortDate} from '../data/store';
import {ContentReport, Session, Skill, User} from '../types';
import {Avatar} from './Avatar';
import {ConfirmModal} from './ConfirmModal';

interface AdminViewProps {
  users: User[];
  skills: Skill[];
  sessions: Session[];
  reports: ContentReport[];
  onToggleUserStatus: (userId: string) => void;
  onAdjustPoints: (userId: string, delta: number) => void;
  onDeleteUser: (userId: string) => void;
  onUpdateReportStatus: (
    reportId: string,
    status: 'resolved' | 'dismissed',
    removeSkillId?: string
  ) => void;
  onInspectStudent: (userId: string) => void;
  onResetDemoData: () => void;
}

export function AdminView({
  users,
  skills,
  sessions,
  reports,
  onToggleUserStatus,
  onAdjustPoints,
  onDeleteUser,
  onUpdateReportStatus,
  onInspectStudent,
  onResetDemoData,
}: AdminViewProps) {
  const [section, setSection] = useState<'students' | 'reports'>('students');
  const [search, setSearch] = useState('');
  const [reportFilter, setReportFilter] = useState<'open' | 'all'>('open');
  const [pendingDeleteUser, setPendingDeleteUser] = useState<User | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const studentAccounts = users.filter((u) => u.role === 'student');
  const filteredStudents = studentAccounts.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.major.toLowerCase().includes(q)
    );
  });

  const openReports = reports.filter((r) => r.status === 'open');
  const visibleReports = reportFilter === 'open' ? openReports : reports;
  const completedSessions = sessions.filter((s) => s.status === 'completed').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy-900">Admin Console</h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage registered University of Muscat student accounts and review reported content.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="px-4 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Reset Prototype Data
        </button>
      </div>

      {/* Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-2xl divide-y lg:divide-y-0 divide-slate-100 lg:divide-x">
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Registered Students</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-navy-900 tabular-nums">
            {studentAccounts.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {studentAccounts.filter((u) => u.status === 'active').length} active
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Listed Skills</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-navy-900 tabular-nums">
            {skills.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {skills.filter((s) => s.type === 'offered').length} offered ·{' '}
            {skills.filter((s) => s.type === 'desired').length} desired
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Completed Exchanges</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-navy-900 tabular-nums">
            {completedSessions}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {sessions.filter((s) => s.status === 'upcoming').length} upcoming
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Open Reports</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-navy-900 tabular-nums">
            {openReports.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {reports.length} total logged
          </p>
        </div>
      </section>

      {/* Section Switch */}
      <div className="inline-flex p-1 bg-white border border-slate-200 rounded-xl">
        <button
          type="button"
          onClick={() => setSection('students')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
            section === 'students' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-navy-900'
          }`}
        >
          Student Accounts ({studentAccounts.length})
        </button>
        <button
          type="button"
          onClick={() => setSection('reports')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
            section === 'reports' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-navy-900'
          }`}
        >
          Reported Content ({openReports.length} open)
        </button>
      </div>

      {section === 'students' ? (
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold text-navy-900">
              Registered Student Directory
            </h2>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, or major..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-navy-50/60 border border-slate-200 rounded-lg text-navy-900 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[740px]">
              <thead>
                <tr className="border-b border-slate-100 bg-navy-50/40 text-xs font-medium text-slate-500">
                  <th className="py-3 px-5">Student</th>
                  <th className="py-3 px-4">Major / Year</th>
                  <th className="py-3 px-4 text-right">Skills</th>
                  <th className="py-3 px-4 text-right">Points</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredStudents.map((student) => {
                  const skillCount = skills.filter((s) => s.userId === student.id).length;
                  return (
                    <tr key={student.id} className="hover:bg-navy-50/35 transition-colors">
                      <td className="py-3.5 px-5">
                        <button
                          type="button"
                          onClick={() => onInspectStudent(student.id)}
                          className="flex items-center gap-3 text-left group"
                        >
                          <Avatar name={student.name} src={student.avatarUrl} size="sm" />
                          <div className="min-w-0">
                            <p className="font-medium text-navy-900 group-hover:text-lavender-700 transition-colors">
                              {student.name}
                            </p>
                            <p className="text-xs text-slate-500">{student.email}</p>
                          </div>
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {student.major} · {student.year}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                        {skillCount}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-lavender-700 font-medium">
                        {student.points}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-xs font-medium ${
                            student.status === 'active' ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {student.status === 'active' ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onAdjustPoints(student.id, 25)}
                            title="Award 25 bonus points"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-lavender-700 bg-lavender-50 hover:bg-lavender-100 rounded-lg transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                            <span>25</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleUserStatus(student.id)}
                            title={student.status === 'active' ? 'Suspend account' : 'Reactivate account'}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                              student.status === 'active'
                                ? 'text-amber-700 bg-amber-50 hover:bg-amber-100'
                                : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                            }`}
                          >
                            {student.status === 'active' ? (
                              <>
                                <UserX className="w-3.5 h-3.5" />
                                <span>Suspend</span>
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Restore</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteUser(student)}
                            aria-label={`Delete ${student.name}`}
                            className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                      No students match your search query.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setReportFilter('open')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                reportFilter === 'open'
                  ? 'bg-navy-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-navy-900'
              }`}
            >
              Open Queue ({openReports.length})
            </button>
            <button
              type="button"
              onClick={() => setReportFilter('all')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                reportFilter === 'all'
                  ? 'bg-navy-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-navy-900'
              }`}
            >
              All Reports ({reports.length})
            </button>
          </div>

          {visibleReports.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
              <h3 className="font-display text-lg font-semibold text-navy-900">
                No open reports
              </h3>
              <p className="mt-1.5 text-sm text-slate-500">
                All student-submitted content flags have been reviewed and resolved.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleReports.map((rep) => {
                const reporter = users.find((u) => u.id === rep.reporterId);
                const targetUser = users.find((u) => u.id === rep.targetUserId);
                const skillExists =
                  rep.targetType === 'skill' && skills.some((s) => s.id === rep.targetId);

                return (
                  <article
                    key={rep.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="flex items-start gap-3">
                        <ShieldAlert
                          className={`w-5 h-5 mt-0.5 shrink-0 ${
                            rep.status === 'open' ? 'text-amber-600' : 'text-slate-400'
                          }`}
                        />
                        <div>
                          <h3 className="font-display text-base font-semibold text-navy-900">
                            {rep.targetLabel}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {rep.targetType === 'skill' ? 'Skill listing' : 'Student profile'} ·
                            Reported by {reporter?.name ?? 'Student'} on{' '}
                            {formatShortDate(rep.createdAt)}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-semibold capitalize shrink-0 ${
                          rep.status === 'open'
                            ? 'text-amber-700'
                            : rep.status === 'resolved'
                              ? 'text-emerald-700'
                              : 'text-slate-500'
                        }`}
                      >
                        {rep.status}
                      </span>
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed pl-8">{rep.reason}</p>

                    {rep.adminNote && (
                      <p className="text-xs text-slate-500 pl-8">Note: {rep.adminNote}</p>
                    )}

                    <div className="pl-8 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      {targetUser && (
                        <button
                          type="button"
                          onClick={() => onInspectStudent(targetUser.id)}
                          className="text-xs font-medium text-lavender-700 hover:underline"
                        >
                          Inspect {targetUser.name}
                        </button>
                      )}

                      {rep.status === 'open' && (
                        <div className="flex flex-wrap items-center gap-2 ml-auto">
                          <button
                            type="button"
                            onClick={() => onUpdateReportStatus(rep.id, 'dismissed')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Dismiss</span>
                          </button>
                          {skillExists && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateReportStatus(rep.id, 'resolved', rep.targetId)
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove Skill &amp; Resolve</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onUpdateReportStatus(rep.id, 'resolved')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mark Resolved</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {pendingDeleteUser && (
        <ConfirmModal
          title="Delete student account?"
          description={`Remove ${pendingDeleteUser.name} (${pendingDeleteUser.email}) and their listed skills from SkillSwap Campus?`}
          confirmLabel="Delete Account"
          destructive
          onCancel={() => setPendingDeleteUser(null)}
          onConfirm={() => {
            onDeleteUser(pendingDeleteUser.id);
            setPendingDeleteUser(null);
          }}
        />
      )}

      {confirmReset && (
        <ConfirmModal
          title="Reset demo data?"
          description="Restore all default University of Muscat student accounts, skills, sessions, reviews, and reports. Any local edits will be replaced."
          confirmLabel="Reset Data"
          destructive
          onCancel={() => setConfirmReset(false)}
          onConfirm={() => {
            setConfirmReset(false);
            onResetDemoData();
          }}
        />
      )}
    </div>
  );
}
