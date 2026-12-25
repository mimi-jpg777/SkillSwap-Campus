import {FormEvent, useEffect, useState} from 'react';
import {Check, Edit3, Star} from 'lucide-react';
import {formatShortDate} from '../data/store';
import {PageId, Review, Skill, User} from '../types';
import {Avatar} from './Avatar';

interface ProfileViewProps {
  currentUser: User;
  skills: Skill[];
  reviews: Review[];
  allUsers: User[];
  onUpdateProfile: (updates: Pick<User, 'name' | 'email' | 'major' | 'year' | 'bio'>) => void;
  onNavigate: (page: PageId) => void;
}

export function ProfileView({
  currentUser,
  skills,
  reviews,
  allUsers,
  onUpdateProfile,
  onNavigate,
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [major, setMajor] = useState(currentUser.major);
  const [year, setYear] = useState(currentUser.year);
  const [bio, setBio] = useState(currentUser.bio);

  useEffect(() => {
    setName(currentUser.name);
    setEmail(currentUser.email);
    setMajor(currentUser.major);
    setYear(currentUser.year);
    setBio(currentUser.bio);
    setEditing(false);
  }, [currentUser]);

  const offered = skills.filter((s) => s.userId === currentUser.id && s.type === 'offered');
  const desired = skills.filter((s) => s.userId === currentUser.id && s.type === 'desired');
  const receivedReviews = reviews.filter((r) => r.revieweeId === currentUser.id);
  const avgRating =
    receivedReviews.length > 0
      ? (
          receivedReviews.reduce((acc, r) => acc + r.rating, 0) / receivedReviews.length
        ).toFixed(1)
      : '—';

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onUpdateProfile({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      major: major.trim(),
      year,
      bio: bio.trim(),
    });
    setEditing(false);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Profile Header Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <Avatar name={currentUser.name} src={currentUser.avatarUrl} size="xl" />
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-bold text-navy-900">
                {currentUser.name}
              </h1>
              <p className="text-sm text-slate-600 mt-0.5">{currentUser.email}</p>
              <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
                {currentUser.major} · {currentUser.year} · Joined{' '}
                {formatShortDate(currentUser.joinedAt)}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <span className="font-mono font-semibold text-lavender-700 tabular-nums">
                  {currentUser.points} points
                </span>
                <span className="text-slate-600 tabular-nums">Rating: {avgRating}/5</span>
                <span className="text-slate-600 tabular-nums">
                  {receivedReviews.length}{' '}
                  {receivedReviews.length === 1 ? 'review' : 'reviews'}
                </span>
              </div>
            </div>
          </div>

          {!editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-navy-900 bg-navy-50 hover:bg-navy-100 rounded-lg transition-colors whitespace-nowrap self-start"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>
          )}
        </div>

        {!editing ? (
          <div className="mt-6 pt-6 border-t border-slate-100">
            <h2 className="text-sm font-semibold text-navy-900">Biography</h2>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-2xl">
              {currentUser.bio}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="mt-6 pt-6 border-t border-slate-100 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="prof-name"
                  className="block text-sm font-medium text-navy-900 mb-1.5"
                >
                  Student name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
                />
              </div>
              <div>
                <label
                  htmlFor="prof-email"
                  className="block text-sm font-medium text-navy-900 mb-1.5"
                >
                  University email
                </label>
                <input
                  id="prof-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
                />
              </div>
              <div>
                <label
                  htmlFor="prof-major"
                  className="block text-sm font-medium text-navy-900 mb-1.5"
                >
                  Major / Department
                </label>
                <input
                  id="prof-major"
                  type="text"
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
                />
              </div>
              <div>
                <label
                  htmlFor="prof-year"
                  className="block text-sm font-medium text-navy-900 mb-1.5"
                >
                  Year of study
                </label>
                <select
                  id="prof-year"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
                >
                  <option>Year 1</option>
                  <option>Year 2</option>
                  <option>Year 3</option>
                  <option>Year 4</option>
                  <option>Postgraduate</option>
                  <option>Faculty Admin</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="prof-bio" className="block text-sm font-medium text-navy-900 mb-1.5">
                Short biography
              </label>
              <textarea
                id="prof-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900 resize-none"
              />
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setName(currentUser.name);
                  setEmail(currentUser.email);
                  setMajor(currentUser.major);
                  setYear(currentUser.year);
                  setBio(currentUser.bio);
                  setEditing(false);
                }}
                className="px-4 py-2 text-sm font-medium text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Skills Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-navy-900">
              Skills I Can Teach ({offered.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('skills')}
              className="text-xs font-medium text-lavender-700 hover:underline whitespace-nowrap"
            >
              Manage
            </button>
          </div>
          {offered.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              Add skills you can help peers learn to appear in matches.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {offered.map((sk) => (
                <div key={sk.id} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-semibold text-navy-900">{sk.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {sk.category} · {sk.level}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-navy-900">
              Skills I Want to Learn ({desired.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('skills')}
              className="text-xs font-medium text-lavender-700 hover:underline whitespace-nowrap"
            >
              Manage
            </button>
          </div>
          {desired.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              Add learning goals so SkillSwap can match you with peer tutors.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {desired.map((sk) => (
                <div key={sk.id} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-semibold text-navy-900">{sk.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {sk.category} · Target: {sk.level}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Reviews received */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="font-display text-base font-bold text-navy-900">
          Reviews Received ({receivedReviews.length})
        </h2>
        {receivedReviews.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            Complete campus learning sessions to collect peer reviews and ratings.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {receivedReviews.map((rev) => {
              const reviewer = allUsers.find((u) => u.id === rev.reviewerId);
              return (
                <div key={rev.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar
                        name={reviewer?.name ?? 'Student'}
                        src={reviewer?.avatarUrl}
                        size="xs"
                      />
                      <p className="text-sm font-medium text-navy-900 truncate">
                        {reviewer?.name ?? 'Student'} ·{' '}
                        <span className="font-normal text-slate-500">{rev.skillTitle}</span>
                      </p>
                    </div>
                    <span className="flex items-center gap-1 text-xs font-mono tabular-nums text-amber-700 shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      {rev.rating}/5
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
                  <p className="mt-1 text-xs text-slate-400">{formatShortDate(rev.createdAt)}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
