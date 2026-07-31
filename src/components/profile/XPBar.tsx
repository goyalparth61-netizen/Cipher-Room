import { memo, useMemo } from "react";
import { motion } from "framer-motion";

interface XPBarProps {
  current: number;
  max: number;
  label?: string;
  showPercentage?: boolean;
  className?: string;
  animated?: boolean;
}

function XPBarComponent({
  current,
  max,
  label,
  showPercentage = true,
  className = "",
  animated = true,
}: XPBarProps) {
  const percentage = useMemo(() => {
    if (max <= 0) return 0;
    return Math.min((current / max) * 100, 100);
  }, [current, max]);

  const barVariants = useMemo(
    () => ({
      hidden: { width: "0%" },
      visible: {
        width: `${percentage}%`,
        transition: { duration: 1.5, ease: [0.25, 0.46, 0.45, 0.94] },
      },
    }),
    [percentage],
  );

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] tracking-[0.15em] text-cyan-400/60 uppercase">
            {label}
          </span>
          {showPercentage && (
            <span className="font-mono text-[10px] text-cyan-400/40">
              {current} / {max} XP
            </span>
          )}
        </div>
      )}

      {/* Bar track */}
      <div className="relative h-2 rounded-full bg-[#0a1a1a] border border-cyan-900/40 overflow-hidden">
        {/* Background grid lines */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, transparent, transparent 10%, rgba(0,255,255,0.1) 10%, rgba(0,255,255,0.1) 11%)",
          }}
        />

        {/* Fill */}
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            background:
              "linear-gradient(90deg, rgba(0,200,255,0.4) 0%, rgba(0,255,200,0.6) 50%, rgba(0,255,255,0.8) 100%)",
            boxShadow:
              "0 0 12px rgba(0,255,255,0.2), inset 0 1px 0 rgba(255,255,255,0.1)",
          }}
          initial={animated ? "hidden" : "visible"}
          whileInView={animated ? "visible" : undefined}
          viewport={{ once: true }}
          variants={barVariants}
        >
          {/* Shimmer effect */}
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)",
            }}
            animate={{ x: ["-100%", "200%"] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          />
        </motion.div>

        {/* Glow at fill edge */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full blur-sm"
          style={{
            background: "rgba(0,255,255,0.3)",
            left: `${percentage}%`,
          }}
          animate={animated ? { scale: [1, 1.2, 1] } : undefined}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Progress text */}
      <div className="flex items-center justify-between">
        <span className="font-mono text-[9px] tracking-[0.1em] text-cyan-400/30">
          PROMOTION PROGRESS
        </span>
        <span className="font-mono text-[9px] text-cyan-400/30">
          {percentage.toFixed(1)}%
        </span>
      </div>
    </div>
  );
}

export const XPBar = memo(XPBarComponent);
