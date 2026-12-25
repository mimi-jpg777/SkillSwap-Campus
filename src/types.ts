export type UserRole = 'student' | 'admin';

export type AccountStatus = 'active' | 'suspended';

export type SkillType = 'offered' | 'desired';

export type SkillCategory =
  | 'Programming'
  | 'Design'
  | 'Languages'
  | 'Data & Math'
  | 'Engineering'
  | 'Business'
  | 'Photography'
  | 'Music & Arts';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type RequestStatus = 'pending' | 'accepted' | 'rejected';

export type SessionStatus = 'upcoming' | 'completed' | 'cancelled';

export type ReportStatus = 'open' | 'resolved' | 'dismissed';

export type PageId =
  | 'dashboard'
  | 'profile'
  | 'skills'
  | 'matching'
  | 'requests'
  | 'sessions'
  | 'reviews'
  | 'admin';

export interface Skill {
  id: string;
  userId: string;
  type: SkillType;
  title: string;
  category: SkillCategory;
  level: SkillLevel;
  description: string;
  availability?: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  major: string;
  year: string;
  bio: string;
  avatarUrl?: string;
  points: number;
  status: AccountStatus;
  joinedAt: string;
}

export interface ExchangeRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  requestedSkillId: string;
  requestedSkillTitle: string;
  offeredSkillTitle: string;
  message: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  id: string;
  requestId?: string;
  hostUserId: string;
  learnerUserId: string;
  skillTitle: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationMinutes: number;
  location: string;
  notes: string;
  status: SessionStatus;
  pointsAwarded: boolean;
  createdAt: string;
}

export interface Review {
  id: string;
  sessionId: string;
  reviewerId: string;
  revieweeId: string;
  skillTitle: string;
  rating: number; // 1 to 5
  comment: string;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  userId?: string;
  type:
    | 'request_sent'
    | 'request_accepted'
    | 'request_rejected'
    | 'session_scheduled'
    | 'session_completed'
    | 'review_posted'
    | 'skill_added'
    | 'points_awarded'
    | 'report_created';
  summary: string;
  timestamp: string;
}

export interface ContentReport {
  id: string;
  reporterId: string;
  targetType: 'skill' | 'profile';
  targetId: string;
  targetUserId: string;
  targetLabel: string;
  reason: string;
  status: ReportStatus;
  createdAt: string;
  adminNote?: string;
}

export interface AppState {
  currentUserId: string | null;
  users: User[];
  skills: Skill[];
  requests: ExchangeRequest[];
  sessions: Session[];
  reviews: Review[];
  activities: ActivityItem[];
  reports: ContentReport[];
}
