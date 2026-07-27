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
