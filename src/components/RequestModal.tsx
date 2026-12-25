import {FormEvent, useState} from 'react';
import {Send, X} from 'lucide-react';
import {Skill, User} from '../types';
import {Avatar} from './Avatar';

interface RequestModalProps {
  currentUser: User;
  targetUser: User;
  targetSkill: Skill;
  myOfferedSkills: Skill[];
  onClose: () => void;
  onSubmit: (payload: {
    toUserId: string;
    requestedSkillId: string;
    requestedSkillTitle: string;
    offeredSkillTitle: string;
    message: string;
  }) => void;
}

export function RequestModal({
  targetUser,
  targetSkill,
  myOfferedSkills,
  onClose,
  onSubmit,
}: RequestModalProps) {
  const [offeredSkillTitle, setOfferedSkillTitle] = useState(
    myOfferedSkills[0]?.title || 'Peer Study Support'
  );
  const [message, setMessage] = useState(
    `Hi ${targetUser.name.split(' ')[0]}, I would love to learn ${targetSkill.title} with you this semester. Let me know what time works on campus!`
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({
      toUserId: targetUser.id,
      requestedSkillId: targetSkill.id,
      requestedSkillTitle: targetSkill.title,
      offeredSkillTitle: offeredSkillTitle.trim() || 'Open Skill Swap',
      message: message.trim(),
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-navy-900">Send Exchange Request</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-navy-900 rounded-lg transition-colors"
            aria-label="Close request dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
            <Avatar name={targetUser.name} src={targetUser.avatarUrl} size="md" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-navy-900 truncate">{targetUser.name}</p>
              <p className="text-xs text-slate-500 truncate">
                {targetSkill.title} · {targetSkill.category} · {targetSkill.level}
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="req-offer"
              className="block text-sm font-medium text-navy-900 mb-1.5"
            >
              Skill you can offer in return
            </label>
            {myOfferedSkills.length > 0 ? (
              <select
                id="req-offer"
                value={offeredSkillTitle}
                onChange={(e) => setOfferedSkillTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
              >
                {myOfferedSkills.map((sk) => (
                  <option key={sk.id} value={sk.title}>
                    {sk.title} ({sk.level})
                  </option>
                ))}
                <option value="Open Skill Swap">Flexible — decide together</option>
              </select>
            ) : (
              <input
                id="req-offer"
                type="text"
                value={offeredSkillTitle}
                onChange={(e) => setOfferedSkillTitle(e.target.value)}
                placeholder="e.g., Study notes, Excel basics, Arabic tutoring"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900"
              />
            )}
          </div>

          <div>
            <label
              htmlFor="req-message"
              className="block text-sm font-medium text-navy-900 mb-1.5"
            >
              Introduction note
            </label>
            <textarea
              id="req-message"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-navy-900 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>Send Request</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
