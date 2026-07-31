import { memo, useMemo } from "react";
import { motion } from "framer-motion";
import { Award } from "lucide-react";
import type { Achievement } from "@/types";
import { AchievementCard } from "./AchievementCard";

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-login",
    title: "First Login",
    description: "Access the ARES network for the first time.",
    icon: "award",
    unlocked: true,
  },
  {
    id: "operator-registered",
    title: "Operator Registered",
    description: "Successfully register as an ARES operative.",
    icon: "award",
    unlocked: true,
  },
  {
    id: "mission-initiate",
    title: "Mission Initiate",
    description: "Complete your first mission.",
    icon: "target",
    unlocked: false,
  },
  {
    id: "code-breaker",
    title: "Code Breaker",
    description: "Successfully crack a high-security cipher.",
    icon: "shield",
    unlocked: false,
  },
  {
    id: "ghost-protocol",
    title: "Ghost Protocol",
    description: "Complete a mission without detection.",
    icon: "eye",
    unlocked: false,
  },
  {
    id: "silent-operator",
    title: "Silent Operator",
    description: "Maintain radio silence for an entire operation.",
    icon: "activity",
    unlocked: false,
  },
  {
    id: "elite-hacker",
    title: "Elite Hacker",
    description: "Breach the mainframe undetected.",
    icon: "database",
    unlocked: false,
  },
  {
    id: "master-decoder",
    title: "Master Decoder",
    description: "Decrypt all message types.",
    icon: "brain",
    unlocked: false,
  },
  {
    id: "ai-whisperer",
    title: "AI Whisperer",
    description: "Successfully communicate with an AI entity.",
    icon: "radar",
    unlocked: false,
  },
  {
    id: "facility-survivor",
    title: "Facility Survivor",
    description: "Escape the facility against all odds.",
    icon: "sword",
    unlocked: false,
  },
];

interface AchievementGridProps {
  achievements?: Achievement[];
}

function AchievementGridComponent({ achievements }: AchievementGridProps) {
  const items = useMemo(
    () => achievements ?? DEFAULT_ACHIEVEMENTS,
    [achievements],
  );

  return (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* Section Header */}
      <div className="flex items-center gap-2">
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-yellow-800/40 to-transparent" />
        <span className="font-orbitron text-[9px] tracking-[0.25em] text-yellow-400/50 uppercase whitespace-nowrap">
          Achievements
        </span>
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-yellow-800/40 to-transparent" />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-2">
        {items.map((achievement, i) => (
          <AchievementCard
            key={achievement.id}
            achievement={achievement}
            index={i}
          />
        ))}
      </div>
    </motion.div>
  );
}

export const AchievementGrid = memo(AchievementGridComponent);
