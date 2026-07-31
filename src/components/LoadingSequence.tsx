import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Typewriter from "./Typewriter";

interface LoadingSequenceProps {
  onComplete: () => void;
}

const BOOT_LINES = [
  { text: "INITIALIZING SYSTEM...", delay: 100 },
  { text: "Loading Neural Network...", delay: 400 },
  { text: "Decrypting Facility...", delay: 400 },
  { text: "Checking Security Clearance...", delay: 400 },
  { text: "Connecting To ARES...", delay: 400 },
  { text: "Generating Escape Protocol...", delay: 400 },
  { text: "Synchronizing Database...", delay: 400 },
  { text: "", delay: 600 },
  { text: "ACCESS GRANTED", delay: 300 },
];

export default function LoadingSequence({
  onComplete: _onComplete,
}: LoadingSequenceProps) {
  const [isTypingDone, setIsTypingDone] = useState(false);
  const [showContent, setShowContent] = useState(false);

  const handleTypingComplete = useCallback(() => {
    setIsTypingDone(true);
    setTimeout(() => setShowContent(true), 800);
  }, []);

  return (
    <AnimatePresence>
      {!showContent ? (
        <motion.div
          key="loading"
          className="fixed inset-0 z-[100] bg-[#050505] flex items-center justify-center"
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
        >
          <div className="max-w-lg w-full px-6">
            <div className="border border-red-900/30 bg-[#0a0a0a] p-5 rounded-sm">
              {/* Terminal header */}
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-red-900/20">
                <div className="w-2.5 h-2.5 rounded-full bg-red-600" />
                <span className="text-[10px] text-red-400/60 tracking-widest uppercase">
                  ARES Terminal v2.7.1
                </span>
                <span className="ml-auto text-[10px] text-red-400/40">
                  {new Date().toLocaleTimeString()}
                </span>
              </div>

              <Typewriter
                lines={BOOT_LINES}
                onComplete={handleTypingComplete}
                className="min-h-[200px]"
              />

              {isTypingDone && (
                <motion.div
                  className="mt-4 pt-3 border-t border-red-900/20"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="flex items-center gap-2 text-green-500/80 text-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    Connection established — Handshake complete
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Background slowly fading in behind terminal */}
          <motion.div
            className="fixed inset-0 z-[-1]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            transition={{ duration: 3, ease: "easeInOut" }}
            style={{
              backgroundImage: `url(/src/assets/backgrounds/landing.png)`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
