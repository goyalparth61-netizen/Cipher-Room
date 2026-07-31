import { memo, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Lock } from "lucide-react";
import type { Achievement } from "@/types";

interface AchievementCardProps {
  achievement: Achievement;
  index: number;
}

function AchievementCardComponent({
  achievement,
  index,
}: AchievementCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      className={`relative overflow-hidden rounded-lg border p-3 transition-all duration-300 cursor-default ${
        achievement.unlocked
          ? "border-yellow-600/30 bg-gradient-to-br from-yellow-950/20 to-amber-950/10"
          : "border-slate-800/30 bg-black/20 opacity-50"
      }`}
      initial={{ opacity: 0, y: 15, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        delay: index * 0.04 + 0.4,
        duration: 0.4,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        boxShadow: achievement.unlocked
          ? "0 0 15px rgba(255,200,0,0.05), inset 0 1px 0 rgba(255,200,0,0.08)"
          : "inset 0 1px 0 rgba(255,255,255,0.02)",
      }}
    >
      {/* Unlocked glow */}
      {achievement.unlocked && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          style={{
            background:
              "radial-gradient(ellipse at 50% 0%, rgba(255,200,0,0.06) 0%, transparent 70%)",
          }}
        />
      )}

      {/* Lock overlay */}
      {!achievement.unlocked && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <Lock className="w-5 h-5 text-slate-700/30" />
        </div>
      )}

      <div className="relative z-[1]">
        {/* Icon */}
        <div className="flex justify-center mb-2">
          {achievement.unlocked ? (
            <Trophy className="w-5 h-5 text-yellow-500/80" />
          ) : (
            <Trophy className="w-5 h-5 text-slate-700/30" />
          )}
        </div>

        {/* Title */}
        <p
          className={`font-orbitron text-[9px] tracking-[0.1em] text-center ${
            achievement.unlocked ? "text-yellow-400/80" : "text-slate-600"
          }`}
        >
          {achievement.title}
        </p>

        {/* Description on hover */}
        <motion.div
          className="mt-2"
          initial={false}
          animate={{
            height: isHovered ? "auto" : 0,
            opacity: isHovered ? 1 : 0,
          }}
          transition={{ duration: 0.2 }}
        >
          <p className="font-mono text-[8px] tracking-[0.05em] text-slate-500 text-center leading-relaxed">
            {achievement.description}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}

export const AchievementCard = memo(AchievementCardComponent);
