import { memo } from "react";
import { motion } from "framer-motion";

interface HolographicFrameProps {
  children: React.ReactNode;
  className?: string;
}

const pulseAnimation = {
  animate: {
    opacity: [0.6, 1, 0.6],
    transition: { duration: 3, repeat: Infinity, ease: "easeInOut" },
  },
};

const scanlineAnimation = {
  animate: {
    y: ["-100%", "100%"],
    transition: { duration: 2.5, repeat: Infinity, ease: "linear" },
  },
};

function HolographicFrameComponent({
  children,
  className = "",
}: HolographicFrameProps) {
  return (
    <div className={`relative ${className}`}>
      {/* Outer glow ring */}
      <motion.div
        className="absolute -inset-1 rounded-full bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-cyan-500/20 blur-sm"
        variants={pulseAnimation}
        animate="animate"
      />

      {/* Holographic ring */}
      <div className="absolute inset-0 rounded-full border border-cyan-400/30">
        {/* Rotating scanline */}
        <motion.div
          className="absolute inset-0 rounded-full overflow-hidden"
          style={{ clipPath: "inset(0 0 50% 0)" }}
        >
          <motion.div
            className="absolute inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent"
            variants={scanlineAnimation}
            animate="animate"
          />
        </motion.div>

        {/* Corner accents */}
        <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-400/50 rounded-tl" />
        <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyan-400/50 rounded-tr" />
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-cyan-400/50 rounded-bl" />
        <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-400/50 rounded-br" />
      </div>

      {/* Content */}
      <div className="relative z-[1] p-1">{children}</div>
    </div>
  );
}

export const HolographicFrame = memo(HolographicFrameComponent);
