import {FormEvent, useState} from 'react';
import {Edit2, Plus, Trash2, X} from 'lucide-react';
import {SKILL_CATEGORIES, SKILL_LEVELS} from '../data/seedData';
import {Skill, SkillCategory, SkillLevel, SkillType, User} from '../types';
import {ConfirmModal} from './ConfirmModal';

interface SkillsViewProps {
  currentUser: User;
  skills: Skill[];
  onAddSkill: (skill: Omit<Skill, 'id' | 'userId' | 'createdAt'>) => void;
  onUpdateSkill: (id: string, updates: Omit<Skill, 'id' | 'userId' | 'createdAt'>) => void;
  onDeleteSkill: (id: string) => void;
}

export function SkillsView({
  currentUser,
  skills,
  onAddSkill,
  onUpdateSkill,
  onDeleteSkill,
}: SkillsViewProps) {
  const [activeTab, setActiveTab] = useState<SkillType>('offered');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Skill | null>(null);

  const [type, setType] = useState<SkillType>('offered');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [level, setLevel] = useState<SkillLevel>('Intermediate');
  const [description, setDescription] = useState('');
  const [availability, setAvailability] = useState('');

  const mySkills = skills.filter((s) => s.userId === currentUser.id);
  const offeredCount = mySkills.filter((s) => s.type === 'offered').length;
  const desiredCount = mySkills.filter((s) => s.type === 'desired').length;
  const visibleSkills = mySkills.filter((s) => s.type === activeTab);

  const openCreate = (initialType: SkillType) => {
    setEditingId(null);
    setType(initialType);
    setTitle('');
    setCategory('Programming');
    setLevel(initialType === 'offered' ? 'Intermediate' : 'Beginner');
    setDescription('');
    setAvailability('');
    setFormOpen(true);
  };

  const openEdit = (skill: Skill) => {
    setEditingId(skill.id);
    setType(skill.type);
    setTitle(skill.title);
    setCategory(skill.category);
    setLevel(skill.level);
    setDescription(skill.description);
    setAvailability(skill.availability ?? '');
    setFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const payload = {
      type,
      title: title.trim(),
      category,
      level,
      description: description.trim(),
      availability: type === 'offered' ? availability.trim() : undefined,
    };

    if (editingId) {
      onUpdateSkill(editingId, payload);
    } else {
      onAddSkill(payload);
    }
    setActiveTab(type);
    setFormOpen(false);
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy-900">Skills Management</h1>
          <p className="text-sm text-slate-600 mt-1">
            Keep the skills you can teach and want to learn up to date for better matches.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openCreate(activeTab)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add {activeTab === 'offered' ? 'Offered' : 'Desired'} Skill</span>
        </button>
      </div>

      {/* Segmented Tabs */}
      <div className="inline-flex p-1 bg-white border border-slate-200 rounded-xl">
        <button
          type="button"
          onClick={() => setActiveTab('offered')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'offered'
              ? 'bg-navy-900 text-white'
              : 'text-slate-600 hover:text-navy-900'
          }`}
        >
          Skills I Teach ({offeredCount})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('desired')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'desired'
              ? 'bg-navy-900 text-white'
              : 'text-slate-600 hover:text-navy-900'
          }`}
        >
          Skills I Want to Learn ({desiredCount})
        </button>
      </div>

      {/* Add/Edit Inline Form */}
      {formOpen && (
        <section className="bg-white border border-lavender-300 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <h2 className="font-display text-lg font-semibold text-navy-900">
              {editingId ? 'Edit Skill' : 'Add New Skill'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-1.5 text-slate-400 hover:text-navy-900 rounded-lg"
              aria-label="Close skill form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label
                  htmlFor="skill-type"
                  className="block text-sm font-medium text-navy-900 mb-1.5"
                >
                  Listing type
                </label>
                <select
                  id="skill-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as SkillType)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
                >
                  <option value="offered">I can teach</option>
                  <option value="desired">I want to learn</option>
                </select>
              </div>
              <div className="sm:col-span-2 lg:col-span-1">
                <label
                  htmlFor="skill-title"
                  className="block text-sm font-medium text-navy-900 mb-1.5"
                >
                  Skill title
                </label>
                <input
                  id="skill-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Figma UI Design"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
                />
              </div>
              <div>
                <label
                  htmlFor="skill-cat"
                  className="block text-sm font-medium text-navy-900 mb-1.5"
                >
                  Category
                </label>
                <select
                  id="skill-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SkillCategory)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
                >
                  {SKILL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="skill-level"
                  className="block text-sm font-medium text-navy-900 mb-1.5"
                >
                  {type === 'offered' ? 'Proficiency level' : 'Target level'}
                </label>
                <select
                  id="skill-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
                >
                  {SKILL_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="skill-desc"
                className="block text-sm font-medium text-navy-900 mb-1.5"
              >
                Description
              </label>
              <textarea
                id="skill-desc"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  type === 'offered'
                    ? 'Briefly describe what topics you can cover in a 60-minute campus session.'
                    : 'Share what you hope to practice or achieve.'
                }
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900 resize-none"
              />
            </div>

            {type === 'offered' && (
              <div>
                <label
                  htmlFor="skill-avail"
                  className="block text-sm font-medium text-navy-900 mb-1.5"
                >
                  Preferred campus availability (optional)
                </label>
                <input
                  id="skill-avail"
                  type="text"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  placeholder="e.g., Sun & Tue, 2:00 PM – 5:00 PM"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-4 py-2 text-sm font-medium text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors"
              >
                {editingId ? 'Save Changes' : 'Add Skill'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Skill Cards Grid */}
      {visibleSkills.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <h3 className="font-display text-lg font-semibold text-navy-900">
            No {activeTab === 'offered' ? 'offered' : 'desired'} skills yet
          </h3>
          <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
            {activeTab === 'offered'
              ? 'List a subject, tool, or creative skill you enjoy sharing so fellow students can find you.'
              : 'Add skills you want to learn so SkillSwap can surface the best campus tutors for you.'}
          </p>
          <button
            type="button"
            onClick={() => openCreate(activeTab)}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Skill</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visibleSkills.map((skill) => (
            <article
              key={skill.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-lavender-300 transition-colors"
            >
              <div>
                <p className="text-xs text-slate-500">
                  {skill.category} · {skill.level}
                </p>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-navy-900">
                  {skill.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{skill.description}</p>
                {skill.availability && (
                  <p className="mt-3 text-xs font-medium text-lavender-700">
                    Available: {skill.availability}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(skill)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-navy-900 bg-navy-50 hover:bg-navy-100 rounded-lg transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(skill)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {pendingDelete && (
        <ConfirmModal
          title="Delete skill listing?"
          description={`"${pendingDelete.title}" will be removed from your profile. This action cannot be undone.`}
          confirmLabel="Delete Skill"
          destructive
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => {
            onDeleteSkill(pendingDelete.id);
            setPendingDelete(null);
          }}
        />
      )}
    </div>
  );
}
