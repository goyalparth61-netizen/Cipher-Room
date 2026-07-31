import { motion } from "framer-motion";

export default function WarningBanner() {
  return (
    <motion.div
      className="fixed bottom-6 inset-x-0 z-40 flex flex-col items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, delay: 2 }}
    >
      <motion.div
        className="text-center"
        animate={{ opacity: [1, 0.3, 1] }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <div className="flex items-center gap-2 justify-center mb-1">
          <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
          <span className="text-[10px] tracking-[0.25em] text-red-500/80 font-orbitron">
            WARNING
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
        </div>
        <p className="text-[8px] tracking-[0.3em] text-red-400/40 uppercase">
          ARES has detected unauthorized access
        </p>
      </motion.div>
    </motion.div>
  );
}
