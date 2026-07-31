import { motion } from "framer-motion";

export default function HomePage() {
  return (
    <motion.main
      className="relative min-h-screen bg-[#050505] flex flex-col items-center justify-center px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
    >
      {/* Background */}
      <div
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: "url(/src/assets/backgrounds/landing.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "brightness(0.8) contrast(1.1)",
        }}
      />
      <div
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 50%, rgba(5,5,5,0.6) 100%)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <span className="text-[10px] tracking-[0.3em] text-red-500/60 font-orbitron">
            FACILITY ACCESS — LEVEL OMEGA
          </span>
        </motion.div>

        <motion.h1
          className="text-4xl md:text-6xl font-orbitron font-bold tracking-[0.15em] text-[#eeeeee] mt-6 mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          WELCOME, <span className="text-red-500/90">OPERATOR</span>
        </motion.h1>

        <motion.p
          className="text-sm text-[#8d8d8d] tracking-[0.15em] max-w-md mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.7 }}
        >
          You have been granted access to the ARES facility network. All systems
          are online and ready.
        </motion.p>

        <motion.div
          className="mt-8 flex items-center justify-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1 }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] tracking-[0.15em] text-green-400/60">
            SYSTEM READY
          </span>
        </motion.div>
      </div>
    </motion.main>
  );
}
