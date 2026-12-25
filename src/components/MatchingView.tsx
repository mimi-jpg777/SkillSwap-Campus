import {useMemo, useState} from 'react';
import {ArrowLeftRight, Search, SlidersHorizontal, Star} from 'lucide-react';
import {SKILL_CATEGORIES, SKILL_LEVELS} from '../data/seedData';
import {Review, Skill, SkillCategory, SkillLevel, User} from '../types';
import {Avatar} from './Avatar';

interface MatchingViewProps {
  currentUser: User;
  users: User[];
  skills: Skill[];
  reviews: Review[];
  onInspectStudent: (userId: string) => void;
  onRequestSkill: (student: User, skill: Skill) => void;
}

export function MatchingView({
  currentUser,
  users,
  skills,
  reviews,
  onInspectStudent,
  onRequestSkill,
}: MatchingViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | SkillCategory>('All');
  const [level, setLevel] = useState<'All' | SkillLevel>('All');
  const [onlyMatches, setOnlyMatches] = useState(false);

  const myDesired = useMemo(
    () => skills.filter((s) => s.userId === currentUser.id && s.type === 'desired'),
    [skills, currentUser.id]
  );
  const myOffered = useMemo(
    () => skills.filter((s) => s.userId === currentUser.id && s.type === 'offered'),
    [skills, currentUser.id]
  );

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const myDesiredTerms = myDesired.map((d) => d.title.toLowerCase());
    const myOfferedTerms = myOffered.map((o) => o.title.toLowerCase());

    const activePeers = users.filter(
      (u) => u.id !== currentUser.id && u.role === 'student' && u.status === 'active'
    );

    const rows = activePeers
      .map((peer) => {
        const peerOffered = skills.filter((s) => s.userId === peer.id && s.type === 'offered');
        const peerDesired = skills.filter((s) => s.userId === peer.id && s.type === 'desired');

        const matchingSkills = peerOffered.filter((sk) =>
          myDesiredTerms.some(
            (t) =>
              sk.title.toLowerCase().includes(t) ||
              t.includes(sk.title.toLowerCase()) ||
              sk.category.toLowerCase() === t
          )
        );

        const mutualSkills = peerDesired.filter((sk) =>
          myOfferedTerms.some(
            (t) => sk.title.toLowerCase().includes(t) || t.includes(sk.title.toLowerCase())
          )
        );

        const filteredOffered = peerOffered.filter((sk) => {
          const matchesCat = category === 'All' || sk.category === category;
          const matchesLvl = level === 'All' || sk.level === level;
          const matchesQuery =
            !q ||
            sk.title.toLowerCase().includes(q) ||
            sk.description.toLowerCase().includes(q) ||
            sk.category.toLowerCase().includes(q) ||
            peer.name.toLowerCase().includes(q) ||
            peer.major.toLowerCase().includes(q);
          return matchesCat && matchesLvl && matchesQuery;
        });

        const peerReviews = reviews.filter((r) => r.revieweeId === peer.id);
        const avgRating =
          peerReviews.length > 0
            ? peerReviews.reduce((acc, r) => acc + r.rating, 0) / peerReviews.length
            : null;

        return {
          peer,
          peerOffered,
          filteredOffered,
          peerDesired,
          matchingSkills,
          mutualSkills,
          avgRating,
          reviewCount: peerReviews.length,
        };
      })
      .filter((item) => {
        if (item.filteredOffered.length === 0) return false;
        if (onlyMatches && item.matchingSkills.length === 0) return false;
        return true;
      })
      .sort((a, b) => {
        const scoreA = a.matchingSkills.length * 2 + a.mutualSkills.length * 3;
        const scoreB = b.matchingSkills.length * 2 + b.mutualSkills.length * 3;
        if (scoreA !== scoreB) return scoreB - scoreA;
        return b.peer.points - a.peer.points;
      });

    return rows;
  }, [users, skills, reviews, currentUser.id, myDesired, myOffered, query, category, level, onlyMatches]);

  const totalMutualCount = matches.filter((m) => m.mutualSkills.length > 0 && m.matchingSkills.length > 0).length;
  const totalGoalMatchCount = matches.filter((m) => m.matchingSkills.length > 0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy-900">Find Skill Matches</h1>
          <p className="text-sm text-slate-600 mt-1">
            Search skills across campus or filter to students teaching what you want to learn.
          </p>
        </div>
        <p className="text-xs text-slate-500 tabular-nums shrink-0">
          {totalGoalMatchCount} match your goals · {totalMutualCount} mutual swaps
        </p>
      </div>

      {/* Search & Filters */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr] gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills, subjects, majors, or students..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-navy-50/60 border border-slate-200 rounded-lg text-navy-900 placeholder:text-slate-400"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value as 'All' | SkillCategory)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
          >
            <option value="All">All categories</option>
            {SKILL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by proficiency level"
            value={level}
            onChange={(e) => setLevel(e.target.value as 'All' | SkillLevel)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
          >
            <option value="All">All levels</option>
            {SKILL_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyMatches(false)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                !onlyMatches
                  ? 'bg-navy-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-navy-900'
              }`}
            >
              All Students
            </button>
            <button
              type="button"
              onClick={() => setOnlyMatches(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                onlyMatches
                  ? 'bg-lavender-600 text-white'
                  : 'bg-lavender-50 text-lavender-700 hover:bg-lavender-100'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Matches My Learning Goals</span>
            </button>
          </div>

          {(query || category !== 'All' || level !== 'All' || onlyMatches) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('All');
                setLevel('All');
                setOnlyMatches(false);
              }}
              className="text-xs font-medium text-slate-500 hover:text-navy-900"
            >
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Results */}
      {matches.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <h3 className="font-display text-lg font-semibold text-navy-900">
            No matching students found
          </h3>
          <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
            Try clearing your search or category filter, or add more skills you want to learn in My
            Skills.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
              setLevel('All');
              setOnlyMatches(false);
            }}
            className="mt-5 px-4 py-2 text-sm font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors"
          >
            Show All Students
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {matches.map(({peer, filteredOffered, matchingSkills, mutualSkills, avgRating, reviewCount}) => {
            const isMutual = matchingSkills.length > 0 && mutualSkills.length > 0;
            const matchIds = new Set(matchingSkills.map((m) => m.id));

            return (
              <article
                key={peer.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-5 hover:border-lavender-300 transition-colors"
              >
                {/* Student Header */}
                <div className="flex items-start justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => onInspectStudent(peer.id)}
                    className="flex items-start gap-3.5 text-left group min-w-0"
                  >
                    <Avatar name={peer.name} src={peer.avatarUrl} size="lg" />
                    <div className="min-w-0">
                      <h2 className="font-display text-lg font-semibold text-navy-900 group-hover:text-lavender-700 transition-colors truncate">
                        {peer.name}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {peer.major} · {peer.year}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 tabular-nums">
                        <span className="font-mono text-lavender-700 font-medium">
                          {peer.points} pts
                        </span>
                        {avgRating !== null && (
                          <span className="inline-flex items-center gap-1 text-amber-700">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                            {avgRating.toFixed(1)} ({reviewCount})
                          </span>
                        )}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onInspectStudent(peer.id)}
                    className="text-xs font-medium text-navy-900 hover:text-lavender-700 whitespace-nowrap shrink-0 pt-1"
                  >
                    View Profile
                  </button>
                </div>

                {/* Match callout */}
                {(isMutual || matchingSkills.length > 0) && (
                  <div className="text-xs font-medium text-lavender-700 bg-lavender-50 px-3.5 py-2 rounded-lg flex items-center gap-2">
                    <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isMutual
                        ? `Mutual match: teaches ${matchingSkills[0].title} and wants to learn ${mutualSkills[0].title}`
                        : `Teaches a skill you want to learn: ${matchingSkills.map((m) => m.title).join(', ')}`}
                    </span>
                  </div>
                )}

                {/* Offered skills list */}
                <div className="divide-y divide-slate-100 border-t border-slate-100">
                  {filteredOffered.map((sk) => (
                    <div
                      key={sk.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <p className="text-sm font-semibold text-navy-900">{sk.title}</p>
                          {matchIds.has(sk.id) && (
                            <span className="text-[11px] font-medium text-lavender-700">
                              Match
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {sk.category} · {sk.level}
                          {sk.availability ? ` · ${sk.availability}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRequestSkill(peer, sk)}
                        className="px-3.5 py-1.5 text-xs font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
                      >
                        Request Exchange
                      </button>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
