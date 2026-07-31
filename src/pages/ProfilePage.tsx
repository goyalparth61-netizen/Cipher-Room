import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Shield,
  Star,
  Swords,
  Target,
  Trophy,
  Clock,
  Medal,
  Activity,
  Coins,
} from "lucide-react";
import { fetchProfile, getStoredUser, getErrorMessage } from "@/services/api";
import type { UserProfile } from "@/types";
import { ProfileSidebar } from "@/components/profile/ProfileSidebar";
import { OperatorCard } from "@/components/profile/OperatorCard";
import { StatCard } from "@/components/profile/StatCard";
import { AchievementGrid } from "@/components/profile/AchievementGrid";
import { ActivityTimeline } from "@/components/profile/ActivityTimeline";
import { InventoryPanel } from "@/components/profile/InventoryPanel";
import { EventIdentityCard } from "@/components/profile/EventIdentityCard";
import { SettingsPanel } from "@/components/profile/SettingsPanel";
import ToastContainer from "@/components/ui/Toast";
import FogLayer from "@/components/FogLayer";
import CRTOverlay from "@/components/CRTOverlay";
import BackgroundEffects from "@/components/BackgroundEffects";
import ParticleField from "@/components/ParticleField";

export default function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);

    // Try real backend first
    try {
      const response = await fetchProfile();
      const userData = response.data?.user;
      if (userData) {
        setUser(userData);
        localStorage.setItem("current_user", JSON.stringify(userData));
        setLoading(false);
        return;
      }
    } catch {
      // Fallback to localStorage
    }

    // Fallback to stored user
    const stored = getStoredUser();
    if (stored) {
      setUser(stored);
      setLoading(false);
      return;
    }

    // No user found — redirect to login
    setError("Authentication required. Redirecting...");
    setTimeout(() => navigate("/login", { replace: true }), 1500);
    setLoading(false);
  }, [navigate]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // Loading state
  if (loading) {
    return (
      <motion.main
        className="relative min-h-screen bg-[#050505] flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <div className="relative z-10 text-center">
          <motion.div
            className="inline-block w-8 h-8 border-2 border-t-transparent border-cyan-400 rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-400/50 mt-4">
            LOADING OPERATOR DOSSIER...
          </p>
        </div>
      </motion.main>
    );
  }

  // Error / redirect state
  if (error) {
    return (
      <motion.main
        className="relative min-h-screen bg-[#050505] flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="relative z-10 text-center">
          <p className="font-mono text-[10px] tracking-[0.15em] text-red-400/70">
            {error}
          </p>
        </div>
      </motion.main>
    );
  }

  const stats = [
    { label: "Missions Completed", value: 0 },
    { label: "Success Rate", value: "0%", animated: false },
    { label: "Total Time Played", value: "0h", animated: false },
    { label: "Longest Streak", value: 0 },
    { label: "Current Streak", value: 0 },
    { label: "Events Participated", value: 0 },
    { label: "Leaderboard Rank", value: "—", animated: false },
    { label: "Achievements Unlocked", value: 2 },
    { label: "Best Completion Time", value: "—", animated: false },
  ];

  return (
    <motion.main
      className="relative min-h-screen bg-[#050505]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
    >
      {/* ===== BACKGROUND ===== */}
      <div
        className="fixed inset-0 z-0"
        style={{
          backgroundImage:
            "url(/src/assets/backgrounds/profile_page_background.jpeg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          filter: "brightness(1.05) contrast(1.02)",
        }}
      />

      {/* Soft vignette — keeps image visible */}
      <div
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 50%, rgba(5,5,5,0.2) 80%, rgba(5,5,5,0.45) 100%)",
        }}
      />

      {/* Light volumetric fog */}
      <div
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(5,5,5,0.08) 0%, transparent 30%, transparent 70%, rgba(5,5,5,0.08) 100%)",
        }}
      />

      {/* Subtle lighting bloom at center-top */}
      <div
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 20%, rgba(0,255,255,0.04) 0%, transparent 50%)",
        }}
      />

      {/* Gentle film grain overlay */}
      <div
        className="fixed inset-0 z-[2] pointer-events-none opacity-[0.015]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
          backgroundSize: "256px 256px",
        }}
      />

      {/* ===== TOAST ===== */}
      <ToastContainer />

      {/* ===== EFFECTS ===== */}
      <FogLayer />
      <ParticleField />
      <CRTOverlay />
      <BackgroundEffects />

      {/* ===== CONTENT ===== */}
      <div className="relative z-10 min-h-screen px-4 py-20 md:px-6 lg:px-8">
        {/* Page Header */}
        <motion.div
          className="text-center mb-8 md:mb-10"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="h-[1px] w-12 bg-gradient-to-r from-transparent via-cyan-800/50 to-transparent" />
            <span className="font-orbitron text-[9px] tracking-[0.3em] text-cyan-400/50 uppercase">
              ARES Command Center
            </span>
            <div className="h-[1px] w-12 bg-gradient-to-r from-transparent via-cyan-800/50 to-transparent" />
          </div>
          <h1 className="font-orbitron text-xl md:text-2xl tracking-[0.15em] text-[#eeeeee]/90">
            OPERATOR PROFILE
          </h1>
        </motion.div>

        {/* ===== THREE-COLUMN LAYOUT ===== */}
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
          {/* LEFT PANEL — ARES Operator Dossier */}
          <motion.aside
            className="md:col-span-3 space-y-6"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <ProfileSidebar user={user} />
          </motion.aside>

          {/* CENTER PANEL — Operator Profile */}
          <motion.section
            className="md:col-span-6 space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {/* Operator Card — primary visual focus */}
            <OperatorCard user={user} />

            {/* Statistics Grid */}
            <div className="rounded-xl border border-white/[0.03] bg-black/20 backdrop-blur-sm p-4 md:p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-cyan-800/40 to-transparent" />
                <span className="font-orbitron text-[9px] tracking-[0.25em] text-cyan-400/50 uppercase whitespace-nowrap">
                  Player Statistics
                </span>
                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-cyan-800/40 to-transparent" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {stats.map((stat, i) => (
                  <StatCard
                    key={stat.label}
                    label={stat.label}
                    value={stat.value}
                    delay={i}
                    animated={stat.animated !== false}
                  />
                ))}
              </div>
            </div>

            {/* Achievements */}
            <AchievementGrid />

            {/* Recent Activity */}
            <ActivityTimeline />
          </motion.section>

          {/* RIGHT PANEL — Inventory, Event Identity, Settings */}
          <motion.aside
            className="md:col-span-3 space-y-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <InventoryPanel />
            <EventIdentityCard />
            <SettingsPanel
              username={user?.username ?? ""}
              email={user?.email ?? ""}
              onProfileUpdated={(username, email) => {
                setUser((prev) => {
                  if (!prev) return prev;
                  return { ...prev, username, email };
                });
              }}
            />
          </motion.aside>
        </div>

        {/* Bottom status bar */}
        <motion.div
          className="max-w-7xl mx-auto mt-8 flex items-center justify-center gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          <span className="font-mono text-[8px] tracking-[0.2em] text-green-400/40">
            ARES CONNECTION ACTIVE
          </span>
          <span className="text-[8px] text-cyan-500/20">•</span>
          <span className="font-mono text-[8px] tracking-[0.15em] text-cyan-400/30">
            ENCRYPTED CHANNEL
          </span>
          <span className="text-[8px] text-cyan-500/20">•</span>
          <span className="font-mono text-[8px] tracking-[0.15em] text-[#8d8d8d]/30">
            DOSSIER v1.0
          </span>
        </motion.div>
      </div>
    </motion.main>
  );
}
