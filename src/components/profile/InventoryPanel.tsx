import { memo } from "react";
import { motion } from "framer-motion";
import { Zap, CreditCard, Wrench, Key } from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  "Cyber Tools": <Zap className="w-3.5 h-3.5 text-purple-400/60" />,
  "Access Cards": <CreditCard className="w-3.5 h-3.5 text-purple-400/60" />,
  "Operator Equipment": <Wrench className="w-3.5 h-3.5 text-purple-400/60" />,
  "Special Keys": <Key className="w-3.5 h-3.5 text-purple-400/60" />,
};

const SECTIONS = [
  {
    title: "Cyber Tools",
    items: [],
    empty: "No cyber tools equipped",
  },
  {
    title: "Access Cards",
    items: [],
    empty: "No access cards in inventory",
  },
  {
    title: "Operator Equipment",
    items: [],
    empty: "No equipment assigned",
  },
  {
    title: "Special Keys",
    items: [],
    empty: "No special keys acquired",
  },
];

function InventoryPanelComponent() {
  return (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* Section Header */}
      <div className="flex items-center gap-2">
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-purple-800/40 to-transparent" />
        <span className="font-orbitron text-[9px] tracking-[0.25em] text-purple-400/50 uppercase whitespace-nowrap">
          Inventory
        </span>
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-purple-800/40 to-transparent" />
      </div>

      {/* Sections */}
      <div className="space-y-2">
        {SECTIONS.map((section, i) => (
          <motion.div
            key={section.title}
            className="rounded-lg border border-white/[0.03] bg-black/20 p-3"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 + 0.4, duration: 0.4 }}
          >
            {/* Header */}
            <div className="flex items-center gap-2 mb-2">
              <span className="w-3.5 h-3.5 flex items-center justify-center">
                {iconMap[section.title]}
              </span>
              <span className="font-orbitron text-[9px] tracking-[0.15em] text-purple-400/60 uppercase">
                {section.title}
              </span>
            </div>

            {/* Empty state */}
            <div className="flex items-center justify-center py-2">
              <span className="font-mono text-[8px] tracking-[0.1em] text-[#8d8d8d]/30 italic">
                {section.empty}
              </span>
            </div>

            {/* Decorative bottom line */}
            <div className="h-[1px] bg-gradient-to-r from-transparent via-purple-800/10 to-transparent" />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

export const InventoryPanel = memo(InventoryPanelComponent);
