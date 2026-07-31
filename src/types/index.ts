export interface TerminalLine {
  text: string;
  delay: number;
}

export interface LogEntry {
  id: number;
  text: string;
  timestamp: string;
}

export interface FacilityData {
  threatLevel: number;
  securityLevel: number;
  systemsOnline: number;
  escapeAttempts: number;
  currentPlayers: number;
}

export interface Diagnostic {
  label: string;
  status: "ACTIVE" | "STANDBY" | "WARNING";
}

export interface ButtonProps {
  children: React.ReactNode;
  variant: "primary" | "secondary";
  onClick?: () => void;
  className?: string;
}

// --- Signup Types ---

export interface SignupCredentials {
  username: string;
  email: string;
  password: string;
}

export interface SignupResponse {
  message: string;
  user: UserProfile;
}

export interface SignupFormValues {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// --- Login Types ---

export interface LoginCredentials {
  credential: string;
  password: string;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  xp: number;
  coins: number;
  is_active: boolean;
  last_login: string | null;
  created_at: string;
  updated_at: string;
}

// --- Profile Types ---

export interface RankInfo {
  title: string;
  level: number;
  xpCurrent: number;
  xpMax: number;
}

export interface PlayerStats {
  missionsCompleted: number;
  successRate: number;
  totalTimePlayed: number;
  longestStreak: number;
  currentStreak: number;
  eventsParticipated: number;
  leaderboardRank: number;
  achievementsUnlocked: number;
  bestCompletionTime: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface ActivityEntry {
  id: string;
  type: "achievement" | "mission" | "event" | "account";
  title: string;
  description: string;
  timestamp: string;
}

export interface ProfileData {
  user: UserProfile;
  rank: RankInfo;
  stats: PlayerStats;
  achievements: Achievement[];
  recentActivity: ActivityEntry[];
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: UserProfile;
}

export interface ApiErrorResponse {
  message: string;
  detail?: string;
  status_code?: number;
}

// --- Profile Settings Types ---

export interface UpdateProfilePayload {
  username?: string;
  email?: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
}

export interface NotificationSettings {
  mission_updates: boolean;
  achievement_alerts: boolean;
  leaderboard_updates: boolean;
  security_alerts: boolean;
}

export interface NotificationSettingsPayload {
  mission_updates?: boolean;
  achievement_alerts?: boolean;
  leaderboard_updates?: boolean;
  security_alerts?: boolean;
}

export interface PrivacySettings {
  profile_visibility: boolean;
  online_status: boolean;
  activity_sharing: boolean;
}

export interface PrivacySettingsPayload {
  profile_visibility?: boolean;
  online_status?: boolean;
  activity_sharing?: boolean;
}
