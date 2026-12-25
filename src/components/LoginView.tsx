import {FormEvent, useState} from 'react';
import {ArrowRight, GraduationCap, ShieldCheck, UserPlus} from 'lucide-react';
import {CAMPUS_BANNER_URL} from '../data/seedData';
import {User} from '../types';
import {Avatar} from './Avatar';

interface LoginViewProps {
  users: User[];
  onLogin: (userId: string) => void;
  onRegister: (input: {
    name: string;
    email: string;
    major: string;
    year: string;
    bio: string;
  }) => void;
}

export function LoginView({users, onLogin, onRegister}: LoginViewProps) {
  const [mode, setMode] = useState<'demo' | 'register'>('demo');
  const [bannerError, setBannerError] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [major, setMajor] = useState('Computer Science');
  const [year, setYear] = useState('Year 2');
  const [bio, setBio] = useState('');
  const [formError, setFormError] = useState('');

  const featuredStudents = users.filter((u) => u.role === 'student').slice(0, 4);
  const adminAccount = users.find((u) => u.role === 'admin');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName || trimmedName.length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setFormError('Please enter a valid university email address.');
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
      setFormError('An account with that email already exists. Select it from Demo Sign In.');
      return;
    }

    onRegister({
      name: trimmedName,
      email: trimmedEmail,
      major: major.trim() || 'General Studies',
      year,
      bio:
        bio.trim() ||
        'University of Muscat student excited to share skills and collaborate with peers across campus.',
    });
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] flex items-stretch">
      <div className="w-full grid grid-cols-1 lg:grid-cols-[1.08fr_1fr] items-stretch">
        {/* Left: Campus visual split */}
        <section className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-navy-900 text-white p-12">
          {!bannerError ? (
            <img
              src={CAMPUS_BANNER_URL}
              alt="University of Muscat courtyard with students studying together"
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-navy-900 via-navy-800 to-lavender-700" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-900/55 to-navy-900/35" />

          {/* Brand */}
          <div className="relative z-10 flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center text-white">
              <GraduationCap className="w-5 h-5" />
            </span>
            <span className="font-display font-bold text-xl tracking-tight">SkillSwap Campus</span>
          </div>

          {/* Editorial copy */}
          <div className="relative z-10 max-w-xl">
            <p className="text-sm font-medium text-lavender-200 tracking-wide">
              University of Muscat · Student Exchange Platform
            </p>
            <h1 className="mt-3 font-display text-4xl xl:text-[46px] font-bold leading-[1.12] tracking-tight text-white [text-wrap:balance]">
              Share what you know. Learn what comes next.
            </h1>
            <p className="mt-4 text-base text-slate-200 leading-relaxed max-w-lg">
              Trade coding, design, languages, engineering, and presentation skills with fellow
              students on campus. No payments, no subscriptions—just mutual learning and earned
              points.
            </p>

            <div className="mt-8 pt-6 border-t border-white/20 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-200">
              <span>Zero fees</span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span>In-person campus sessions</span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span>Peer points &amp; reviews</span>
            </div>
          </div>
        </section>

        {/* Right: Demo sign-in & registration */}
        <section className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16 bg-white">
          <div className="w-full max-w-md mx-auto">
            {/* Mobile brand mark */}
            <div className="flex lg:hidden items-center gap-2.5 mb-8">
              <span className="w-9 h-9 rounded-lg bg-navy-900 flex items-center justify-center text-lavender-200">
                <GraduationCap className="w-5 h-5" />
              </span>
              <span className="font-display font-bold text-lg text-navy-900">
                SkillSwap Campus
              </span>
            </div>

            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight">
                {mode === 'demo' ? 'Sign in to campus demo' : 'Create student account'}
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {mode === 'demo'
                  ? 'Select a sample University of Muscat profile to explore right away. No password required.'
                  : 'Set up a demo profile stored locally in your browser to start trading skills.'}
              </p>
            </div>

            {/* Mode switch */}
            <div className="mt-6 grid grid-cols-2 p-1 bg-navy-50 rounded-xl border border-slate-200/70">
              <button
                type="button"
                onClick={() => {
                  setMode('demo');
                  setFormError('');
                }}
                className={`py-2 px-3 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  mode === 'demo'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Demo Accounts
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setFormError('');
                }}
                className={`py-2 px-3 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                New Student
              </button>
            </div>

            {mode === 'demo' ? (
              <div className="mt-6 space-y-5">
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {featuredStudents.map((student) => {
                    const suspended = student.status === 'suspended';
                    return (
                      <button
                        key={student.id}
                        type="button"
                        disabled={suspended}
                        onClick={() => onLogin(student.id)}
                        className={`w-full flex items-center gap-3.5 px-4 py-3.5 text-left transition-colors ${
                          suspended
                            ? 'bg-slate-50 opacity-60 cursor-not-allowed'
                            : 'bg-white hover:bg-lavender-50'
                        }`}
                      >
                        <Avatar name={student.name} src={student.avatarUrl} size="md" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-navy-900 truncate">
                              {student.name}
                            </p>
                            <span className="font-mono text-xs tabular-nums text-lavender-700 shrink-0">
                              {suspended ? 'Suspended' : `${student.points} pts`}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {student.major} · {student.year}
                          </p>
                        </div>
                        {!suspended && (
                          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {adminAccount && (
                  <button
                    type="button"
                    onClick={() => onLogin(adminAccount.id)}
                    className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl border border-navy-900/15 bg-navy-50 hover:bg-navy-100 transition-colors text-left"
                  >
                    <Avatar name={adminAccount.name} src={adminAccount.avatarUrl} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-navy-900 truncate">
                          {adminAccount.name}
                        </p>
                        <ShieldCheck className="w-4 h-4 text-lavender-700 shrink-0" />
                      </div>
                      <p className="text-xs text-slate-600 truncate mt-0.5">
                        Administrator · Student Affairs Console
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-navy-900 shrink-0" />
                  </button>
                )}

                <p className="text-xs text-slate-500 text-center">
                  All changes save automatically to your browser&apos;s local storage.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="reg-name" className="block text-sm font-medium text-navy-900 mb-1.5">
                    Full name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Sara Al-Maamari"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900 placeholder:text-slate-400"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-sm font-medium text-navy-900 mb-1.5">
                    University email
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@uomuscat.edu.om"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900 placeholder:text-slate-400"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="reg-major"
                      className="block text-sm font-medium text-navy-900 mb-1.5"
                    >
                      Major
                    </label>
                    <input
                      id="reg-major"
                      type="text"
                      value={major}
                      onChange={(e) => setMajor(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reg-year"
                      className="block text-sm font-medium text-navy-900 mb-1.5"
                    >
                      Year of study
                    </label>
                    <select
                      id="reg-year"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
                    >
                      <option>Year 1</option>
                      <option>Year 2</option>
                      <option>Year 3</option>
                      <option>Year 4</option>
                      <option>Postgraduate</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-bio" className="block text-sm font-medium text-navy-900 mb-1.5">
                    Short biography
                  </label>
                  <textarea
                    id="reg-bio"
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Share what you enjoy teaching or hope to learn this semester..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900 placeholder:text-slate-400 resize-none"
                  />
                </div>

                {formError && (
                  <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-navy-900 hover:bg-navy-800 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Enter SkillSwap Campus</span>
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
