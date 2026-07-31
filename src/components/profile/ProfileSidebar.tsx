import { memo, useMemo } from "react";
import { motion } from "framer-motion";
import { Mail, Calendar, Clock, Shield, Fingerprint } from "lucide-react";
import type { UserProfile } from "@/types";
import { HolographicFrame } from "./HolographicFrame";
import { XPBar } from "./XPBar";

interface ProfileSidebarProps {
  user: UserProfile | null;
}

function getRank(xp: number): { title: string; level: number; xpMax: number } {
  if (xp < 100) return { title: "Recruit", level: 1, xpMax: 100 };
  if (xp < 300) return { title: "Agent", level: 2, xpMax: 300 };
  if (xp < 600) return { title: "Operative", level: 3, xpMax: 600 };
  if (xp < 1000) return { title: "Specialist", level: 4, xpMax: 1000 };
  if (xp < 2000) return { title: "Veteran", level: 5, xpMax: 2000 };
  if (xp < 3500) return { title: "Elite", level: 6, xpMax: 3500 };
  if (xp < 5000) return { title: "Commander", level: 7, xpMax: 5000 };
  return { title: "Director", level: 8, xpMax: 99999 };
}

function getXpInLevel(xp: number, xpMax: number): number {
  if (xpMax === 100) return xp;
  const thresholds = [0, 100, 300, 600, 1000, 2000, 3500, 5000];
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (xp >= thresholds[i]) {
      return xp - thresholds[i];
    }
  }
  return xp;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "N/A";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "N/A";
  }
}

function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return "N/A";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "N/A";
  }
}

function ProfileSidebarComponent({ user }: ProfileSidebarProps) {
  const rank = useMemo(() => getRank(user?.xp ?? 0), [user?.xp]);
  const xpInLevel = useMemo(
    () => getXpInLevel(user?.xp ?? 0, rank.xpMax),
    [user?.xp, rank.xpMax],
  );

  const infoFields = [
    {
      icon: Mail,
      label: "Email",
      value: user?.email ?? "—",
    },
    {
      icon: Calendar,
      label: "Joined",
      value: formatDate(user?.created_at ?? null),
    },
    {
      icon: Clock,
      label: "Last Login",
      value: formatDateTime(user?.last_login ?? null),
    },
    {
      icon: Shield,
      label: "Clearance",
      value: "LEVEL V — OMEGA",
    },
    {
      icon: Fingerprint,
      label: "Operator ID",
      value: user?.id?.slice(0, 8) ?? "—",
      mono: true,
    },
  ];

  return (
    <motion.div
      className="space-y-5"
      initial={{ opacity: 0, x: -15 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      {/* Avatar & Rank */}
      <div className="flex flex-col items-center gap-4 py-6 px-4 rounded-xl border border-cyan-900/20 bg-gradient-to-b from-[#0a1212] to-[#080e0e]">
        <HolographicFrame className="w-20 h-20">
          <div className="w-full h-full rounded-full bg-gradient-to-br from-cyan-900/60 to-blue-950/80 flex items-center justify-center border border-cyan-500/20">
            <span className="font-orbitron text-2xl font-bold text-cyan-400/80">
              {user?.username?.charAt(0).toUpperCase() ?? "?"}
            </span>
          </div>
        </HolographicFrame>

        <div className="text-center">
          <h2 className="font-orbitron text-lg tracking-[0.1em] text-slate-100">
            {user?.username ?? "OPERATOR"}
          </h2>
          <div className="inline-block mt-1 px-3 py-0.5 rounded border border-cyan-800/40 bg-cyan-950/20">
            <span className="font-orbitron text-[10px] tracking-[0.2em] text-cyan-400/80 uppercase">
              {rank.title}
            </span>
          </div>
        </div>
      </div>

      {/* XP Progress */}
      <div className="px-1">
        <XPBar current={xpInLevel} max={rank.xpMax} label="Experience" />
      </div>

      {/* Info Fields */}
      <div className="space-y-1.5">
        {infoFields.map((field, i) => {
          const Icon = field.icon;
          return (
            <motion.div
              key={field.label}
              className="flex items-center gap-3 py-2 px-3 rounded-lg bg-black/20 border border-slate-800/20"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.06, duration: 0.4 }}
            >
              <Icon className="w-3.5 h-3.5 text-cyan-500/50 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-mono text-[8px] tracking-[0.1em] text-slate-600 uppercase">
                  {field.label}
                </p>
                <p
                  className={`font-mono text-[11px] tracking-[0.02em] text-slate-300 truncate ${
                    field.mono ? "text-cyan-400/60 text-[9px]" : ""
                  }`}
                >
                  {field.value}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

export const ProfileSidebar = memo(ProfileSidebarComponent);
