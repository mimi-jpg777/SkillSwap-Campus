import {
  ArrowLeftRight,
  Award,
  BookOpen,
  Calendar,
  Compass,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import {PageId, User} from '../types';
import {Avatar} from './Avatar';

interface SidebarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  currentUser: User;
  pendingRequestCount: number;
  upcomingSessionCount: number;
  openReportCount: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onSignOut: () => void;
  onSwitchAccount: () => void;
}

interface NavItem {
  id: PageId;
  label: string;
  icon: typeof LayoutDashboard;
  count?: number;
  adminOnly?: boolean;
}

export function Sidebar({
  currentPage,
  onNavigate,
  currentUser,
  pendingRequestCount,
  upcomingSessionCount,
  openReportCount,
  isOpenMobile,
  onCloseMobile,
  onSignOut,
  onSwitchAccount,
}: SidebarProps) {
  const navItems: NavItem[] = [
    {id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard},
    {id: 'matching', label: 'Find Matches', icon: Compass},
    {id: 'skills', label: 'My Skills', icon: BookOpen},
    {id: 'requests', label: 'Requests', icon: ArrowLeftRight, count: pendingRequestCount},
    {id: 'sessions', label: 'Sessions', icon: Calendar, count: upcomingSessionCount},
    {id: 'reviews', label: 'Reviews & Points', icon: Award},
    {id: 'profile', label: 'My Profile', icon: UserIcon},
  ];

  if (currentUser.role === 'admin') {
    navItems.push({
      id: 'admin',
      label: 'Admin Console',
      icon: ShieldCheck,
      count: openReportCount,
      adminOnly: true,
    });
  }

  const handleSelect = (id: PageId) => {
    onNavigate(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-navy-900 text-white w-64 shrink-0">
      {/* Brand */}
      <div className="flex items-center justify-between px-6 h-16 border-b border-white/10">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-lavender-500/25 border border-lavender-300/30 flex items-center justify-center text-lavender-200 shrink-0">
            <GraduationCap className="w-4 h-4" />
          </span>
          <span className="font-display font-bold text-[15px] tracking-tight text-white">
            SkillSwap Campus
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-slate-300 hover:text-white rounded-lg"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = currentPage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-lavender-500/25 text-white'
                  : 'text-slate-300 hover:bg-white/8 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    active ? 'text-lavender-300' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active ? 'text-lavender-200' : 'text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Current User Footer */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar
            name={currentUser.name}
            src={currentUser.avatarUrl}
            size="sm"
            className="border-white/20"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate">{currentUser.name}</p>
            <p className="text-xs text-slate-300 truncate">
              {currentUser.role === 'admin'
                ? 'Faculty Admin'
                : `${currentUser.points} pts · ${currentUser.year}`}
            </p>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onSwitchAccount();
            }}
            className="px-2.5 py-2 text-xs font-medium text-lavender-200 bg-white/8 hover:bg-white/15 rounded-lg transition-colors whitespace-nowrap"
          >
            Switch User
          </button>
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onSignOut();
            }}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy-950/55 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 flex h-full shadow-2xl">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
