import { memo, useMemo } from "react";
import { motion } from "framer-motion";
import { Activity, Award, Swords, UserPlus } from "lucide-react";
import type { ActivityEntry } from "@/types";

interface ActivityTimelineProps {
  entries?: ActivityEntry[];
}

const DEFAULT_ENTRIES: ActivityEntry[] = [
  {
    id: "account-created",
    type: "account",
    title: "Account Created",
    description: "ARES Operator account registered in the system.",
    timestamp: new Date().toISOString(),
  },
  {
    id: "first-login-timeline",
    type: "account",
    title: "First Login",
    description: "Initial authentication to the ARES network.",
    timestamp: new Date().toISOString(),
  },
];

const typeConfig = {
  achievement: {
    color: "bg-yellow-500",
    border: "border-yellow-800/40",
    icon: Award,
  },
  mission: {
    color: "bg-green-500",
    border: "border-green-800/40",
    icon: Swords,
  },
  event: { color: "bg-cyan-500", border: "border-cyan-800/40", icon: Activity },
  account: {
    color: "bg-blue-500",
    border: "border-blue-800/40",
    icon: UserPlus,
  },
} as const;

function ActivityTimelineComponent({ entries }: ActivityTimelineProps) {
  const items = useMemo(() => entries ?? DEFAULT_ENTRIES, [entries]);

  return (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* Section Header */}
      <div className="flex items-center gap-2">
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-blue-800/40 to-transparent" />
        <span className="font-orbitron text-[9px] tracking-[0.25em] text-blue-400/50 uppercase whitespace-nowrap">
          Recent Activity
        </span>
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-blue-800/40 to-transparent" />
      </div>

      {/* Timeline */}
      <div className="space-y-0">
        {items.map((entry, i) => {
          const config = typeConfig[entry.type];

          return (
            <motion.div
              key={entry.id}
              className="relative flex gap-3 pb-4 last:pb-0"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 + 0.4, duration: 0.4 }}
            >
              {/* Timeline line */}
              {i < items.length - 1 && (
                <div className="absolute left-[7px] top-4 bottom-0 w-[1px] bg-white/[0.03]" />
              )}

              {/* Dot */}
              <div className="flex-shrink-0 relative">
                <div
                  className={`w-[15px] h-[15px] rounded-full ${config.color} opacity-40 flex items-center justify-center`}
                >
                  <div
                    className={`w-[7px] h-[7px] rounded-full ${config.color}`}
                  />
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[10px] tracking-[0.05em] text-[#eeeeee]/70 truncate">
                    {entry.title}
                  </p>
                  <span className="font-mono text-[7px] tracking-[0.1em] text-[#8d8d8d]/30 whitespace-nowrap">
                    {new Date(entry.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <p className="font-mono text-[8px] tracking-[0.05em] text-[#8d8d8d]/50 mt-0.5 leading-relaxed">
                  {entry.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

export const ActivityTimeline = memo(ActivityTimelineComponent);
