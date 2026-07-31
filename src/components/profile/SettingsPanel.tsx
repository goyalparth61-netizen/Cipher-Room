import { memo, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  User,
  Lock,
  Bell,
  Eye,
  LogOut,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { logoutUser, getErrorMessage } from "@/services/api";
import EditProfileModal from "./EditProfileModal";
import ChangePasswordModal from "./ChangePasswordModal";
import NotificationSettings from "./NotificationSettings";
import PrivacySettingsModal from "./PrivacySettings";
import { showToast } from "@/components/ui/Toast";

interface SettingsPanelProps {
  username: string;
  email: string;
  onProfileUpdated: (username: string, email: string) => void;
}

function SettingsPanelComponent({
  username,
  email,
  onProfileUpdated,
}: SettingsPanelProps) {
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const handleLogout = useCallback(async () => {
    setLoggingOut(true);
    try {
      await logoutUser();
    } catch {
      // Logout even if API fails
    }
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("current_user");
    navigate("/login", { replace: true });
  }, [navigate]);

  const SETTINGS_ITEMS = [
    {
      label: "Edit Profile",
      icon: User,
      action: () => setEditProfileOpen(true),
    },
    {
      label: "Change Password",
      icon: Lock,
      action: () => setChangePasswordOpen(true),
    },
    {
      label: "Notification Preferences",
      icon: Bell,
      action: () => setNotificationsOpen(true),
    },
    {
      label: "Privacy Settings",
      icon: Eye,
      action: () => setPrivacyOpen(true),
    },
    {
      label: "Logout",
      icon: LogOut,
      action: handleLogout,
      danger: true,
    },
  ];

  return (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* Section Header */}
      <div className="flex items-center gap-2">
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-cyan-800/40 to-transparent" />
        <span className="font-orbitron text-[9px] tracking-[0.25em] text-cyan-400/50 uppercase whitespace-nowrap">
          Settings
        </span>
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-cyan-800/40 to-transparent" />
      </div>

      {/* Settings List */}
      <div className="space-y-1">
        {SETTINGS_ITEMS.map((item, i) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.label}
              className={`relative w-full flex items-center gap-3 px-3 py-3 rounded-lg border text-left transition-all duration-200 cursor-pointer group ${
                item.danger
                  ? "border-red-900/30 hover:border-red-700/50 bg-black/30 hover:bg-red-950/20"
                  : "border-cyan-900/20 hover:border-cyan-700/40 bg-gradient-to-b from-[#0a1212] to-[#080e0e] hover:bg-cyan-950/10"
              }`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 + 0.4, duration: 0.4 }}
              onClick={item.action}
              disabled={loggingOut}
            >
              {/* Hover glow */}
              <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                <div
                  className="absolute inset-0 rounded-lg"
                  style={{
                    background: item.danger
                      ? "radial-gradient(ellipse at 50% 50%, rgba(255,27,27,0.03) 0%, transparent 70%)"
                      : "radial-gradient(ellipse at 50% 50%, rgba(6,182,212,0.03) 0%, transparent 70%)",
                  }}
                />
              </div>

              <Icon
                className={`w-4 h-4 relative z-[1] ${
                  item.danger ? "text-red-400/70" : "text-cyan-400/70"
                }`}
              />
              <div className="relative z-[1] flex-1 flex items-center justify-between">
                <span
                  className={`font-mono text-xs tracking-[0.05em] ${
                    item.danger ? "text-red-400/80" : "text-slate-300"
                  }`}
                >
                  {loggingOut && item.label === "Logout"
                    ? "Disconnecting..."
                    : item.label}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-400 transition-colors" />
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Modals */}
      <EditProfileModal
        open={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        currentUsername={username}
        currentEmail={email}
        onUpdated={onProfileUpdated}
      />
      <ChangePasswordModal
        open={changePasswordOpen}
        onClose={() => setChangePasswordOpen(false)}
      />
      <NotificationSettings
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />
      <PrivacySettingsModal
        open={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
      />
    </motion.div>
  );
}

export const SettingsPanel = memo(SettingsPanelComponent);
