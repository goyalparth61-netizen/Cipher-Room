import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bell, Loader2 } from "lucide-react";
import { updateNotificationSettings, getErrorMessage } from "@/services/api";
import { showToast } from "@/components/ui/Toast";

interface NotificationSettingsProps {
  open: boolean;
  onClose: () => void;
}

const TOGGLES = [
  { key: "mission_updates", label: "Mission Updates" },
  { key: "achievement_alerts", label: "Achievement Alerts" },
  { key: "leaderboard_updates", label: "Leaderboard Updates" },
  { key: "security_alerts", label: "Security Alerts" },
] as const;

export default function NotificationSettings({
  open,
  onClose,
}: NotificationSettingsProps) {
  const [settings, setSettings] = useState({
    mission_updates: true,
    achievement_alerts: true,
    leaderboard_updates: true,
    security_alerts: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleToggle = (key: string) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev],
    }));
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    try {
      await updateNotificationSettings(settings);
      showToast("success", "Notification preferences updated");
      onClose();
    } catch (err) {
      showToast("error", getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            className="relative w-full max-w-md rounded-xl border border-cyan-800/40 bg-[#0a0a0a] p-6 shadow-2xl"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Bell className="w-4 h-4 text-cyan-400" />
                <h2 className="font-orbitron text-sm tracking-[0.15em] text-slate-100">
                  NOTIFICATIONS
                </h2>
              </div>
              <button
                onClick={onClose}
                className="text-slate-500 hover:text-slate-300 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 mb-6">
              {TOGGLES.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between py-2.5 px-3 rounded-lg border border-slate-800/50 bg-black/30"
                >
                  <span className="font-mono text-xs tracking-[0.05em] text-slate-300">
                    {item.label}
                  </span>
                  <button
                    onClick={() => handleToggle(item.key)}
                    className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${
                      settings[item.key as keyof typeof settings]
                        ? "bg-cyan-600"
                        : "bg-slate-700"
                    }`}
                  >
                    <motion.div
                      className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow"
                      animate={{
                        x: settings[item.key as keyof typeof settings] ? 20 : 2,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 30,
                      }}
                    />
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={handleSave}
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-lg bg-cyan-700/30 border border-cyan-700/50 font-orbitron text-xs tracking-[0.15em] text-cyan-300 hover:bg-cyan-700/50 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  SAVING...
                </>
              ) : (
                "SAVE PREFERENCES"
              )}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
