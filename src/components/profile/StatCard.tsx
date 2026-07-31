import { memo, type ReactNode } from "react";
import { motion } from "framer-motion";
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";

interface StatCardProps {
  label: string;
  value: number | string;
  suffix?: string;
  icon?: ReactNode;
  delay?: number;
  animated?: boolean;
}

function StatCardComponent({
  label,
  value,
  suffix,
  icon,
  delay = 0,
  animated = true,
}: StatCardProps) {
  const numericValue = typeof value === "number" ? value : 0;
  const displayValue =
    typeof value === "string" ? value : numericValue.toLocaleString();

  const animatedValue = useAnimatedNumber(
    animated ? numericValue : numericValue,
    1200,
    delay * 100 + 600,
  );

  return (
    <motion.div
      className="relative overflow-hidden rounded-lg border border-cyan-900/20 bg-gradient-to-b from-[#0a1212] to-[#080e0e] px-4 py-3 group hover:border-cyan-600/40 transition-all duration-300"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: delay * 0.08 + 0.3,
        duration: 0.5,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
    >
      {/* Hover glow */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 0%, rgba(6,182,212,0.06) 0%, transparent 70%)",
          }}
        />
      </div>

      <div className="relative z-[1]">
        {/* Label */}
        <div className="flex items-center gap-2 mb-1.5">
          {icon && (
            <span className="text-cyan-500/70 w-3.5 h-3.5 flex items-center justify-center">
              {icon}
            </span>
          )}
          <span className="font-mono text-[9px] tracking-[0.15em] text-slate-500 uppercase">
            {label}
          </span>
        </div>

        {/* Value */}
        <div className="flex items-baseline gap-1.5">
          <span className="font-orbitron text-sm md:text-base tracking-[0.05em] text-slate-100">
            {animated && typeof value === "number"
              ? animatedValue.toLocaleString()
              : displayValue}
          </span>
          {suffix && (
            <span className="font-mono text-[9px] text-slate-500 uppercase tracking-[0.1em]">
              {suffix}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export const StatCard = memo(StatCardComponent);
