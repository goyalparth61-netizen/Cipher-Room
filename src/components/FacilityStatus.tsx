import { motion } from "framer-motion";
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";

interface StatItemProps {
  label: string;
  value: number;
  suffix?: string;
  pulse?: boolean;
  delay?: number;
}

function StatItem({
  label,
  value,
  suffix = "",
  pulse = false,
  delay = 0,
}: StatItemProps) {
  const animatedValue = useAnimatedNumber(value, 2000, delay);

  return (
    <div className="border-b border-red-900/20 pb-2 mb-2 last:border-none last:mb-0 last:pb-0">
      <div className="flex items-center justify-between text-[10px] tracking-wider">
        <span className="text-[#8d8d8d]">{label}</span>
        <span
          className={`flex items-center gap-1.5 ${pulse ? "text-red-500" : "text-[#eeeeee]"}`}
        >
          {pulse && (
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          )}
          {animatedValue}
          {suffix}
          {pulse && label === "Threat Level" && (
            <span className="text-[8px] text-red-400/60 ml-0.5">▲</span>
          )}
        </span>
      </div>
    </div>
  );
}

export default function FacilityStatus() {
  return (
    <motion.div
      className="fixed left-4 top-[50%] -translate-y-1/2 z-40 w-[180px] hidden lg:block"
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
    >
      <div className="border border-[rgba(255,40,40,0.2)] bg-[rgba(15,15,15,0.35)] backdrop-blur-[8px] p-4 rounded-sm">
        {/* Header */}
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-red-900/30">
          <div className="w-2 h-2 rounded-full bg-green-500/60 animate-pulse" />
          <span className="text-[9px] tracking-[0.2em] text-[#eeeeee]/60 uppercase">
            Facility Status
          </span>
        </div>

        <StatItem
          label="Threat Level"
          value={87}
          suffix="%"
          pulse
          delay={1000}
        />
        <StatItem label="Security Level" value={94} suffix="%" delay={1400} />
        <StatItem label="Systems Online" value={6} suffix="/8" delay={1800} />
        <StatItem label="Escape Attempts" value={143} delay={2200} />
        <StatItem label="Current Players" value={7} delay={2600} />

        {/* Bottom status */}
        <div className="mt-3 pt-2 border-t border-red-900/30">
          <div className="flex items-center gap-2 text-[8px] text-[#8d8d8d] tracking-wider">
            <span className="w-1 h-1 rounded-full bg-green-500/80" />
            ALL SYSTEMS NOMINAL
          </div>
        </div>
      </div>
    </motion.div>
  );
}
