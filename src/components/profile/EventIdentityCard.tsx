import { memo } from "react";
import { motion } from "framer-motion";
import { Radio, Radar } from "lucide-react";

function EventIdentityCardComponent() {
  return (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* Section Header */}
      <div className="flex items-center gap-2">
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-orange-800/40 to-transparent" />
        <span className="font-orbitron text-[9px] tracking-[0.25em] text-orange-400/50 uppercase whitespace-nowrap">
          Event Identity
        </span>
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-orange-800/40 to-transparent" />
      </div>

      {/* Event Card */}
      <motion.div
        className="rounded-lg border border-orange-900/30 bg-gradient-to-br from-orange-950/10 to-black/30 p-4"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        style={{
          boxShadow:
            "0 0 20px rgba(255,150,0,0.03), inset 0 1px 0 rgba(255,150,0,0.05)",
        }}
      >
        <div className="space-y-3">
          {/* Current Event */}
          <div>
            <div className="flex items-center gap-1.5 mb-1.5">
              <Radio className="w-3 h-3 text-orange-500/70" />
              <span className="font-mono text-[8px] tracking-[0.15em] text-orange-400/50 uppercase">
                Current Event
              </span>
            </div>
            <div className="pl-3 border-l border-orange-900/30">
              <p className="font-mono text-[10px] tracking-[0.1em] text-slate-400">
                Not Connected
              </p>
              <p className="font-mono text-[7px] tracking-[0.15em] text-slate-600 mt-0.5">
                Awaiting event assignment
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="h-[1px] bg-gradient-to-r from-transparent via-orange-800/20 to-transparent" />

          {/* Operator Call Sign */}
          <div>
            <div className="flex items-center gap-1.5 mb-1.5">
              <Radar className="w-3 h-3 text-orange-500/70" />
              <span className="font-mono text-[8px] tracking-[0.15em] text-orange-400/50 uppercase">
                Operator Call Sign
              </span>
            </div>
            <div className="pl-3 border-l border-orange-900/30">
              <p className="font-orbitron text-[11px] tracking-[0.15em] text-orange-400/60">
                Awaiting Assignment
              </p>
              <p className="font-mono text-[7px] tracking-[0.15em] text-slate-600 mt-0.5">
                Call sign will be assigned upon event connection
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export const EventIdentityCard = memo(EventIdentityCardComponent);
