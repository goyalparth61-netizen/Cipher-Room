import { motion } from "framer-motion";
import { Award, BrainCircuit, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { getAchievements, getProfile } from "../../services/api";

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [achievements, setAchievements] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [profileRes, achievementsRes] = await Promise.all([
          getProfile(),
          getAchievements(),
        ]);
        setProfile(profileRes.data);
        setAchievements(achievementsRes.data.items);
      } catch {
        setProfile({
          username: "Nova",
          email: "nova@cipherroom.dev",
          xp: 1420,
          level: 8,
          bio: "Threat hunter and puzzle specialist.",
        });
        setAchievements([
          {
            name: "First Contact",
            description: "Complete your first mission",
            earned: true,
          },
          {
            name: "Signal Decoder",
            description: "Solve a cipher challenge",
            earned: true,
          },
        ]);
      }
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,_#020617,_#111827)] px-6 py-16 text-slate-100 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-cyan-400/20 bg-slate-900/70 p-8 shadow-2xl shadow-cyan-950/40 backdrop-blur"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-sm text-cyan-200">
                <BrainCircuit className="h-4 w-4" /> Investigator Console
              </div>
              <h1 className="mt-4 text-3xl font-semibold">
                {profile?.username || "Nova"}
              </h1>
              <p className="mt-2 max-w-2xl text-slate-400">
                {profile?.bio || "Threat hunter and puzzle specialist."}
              </p>
            </div>
            <div className="rounded-2xl border border-fuchsia-400/20 bg-fuchsia-500/10 px-5 py-4 text-sm text-fuchsia-200">
              <p>Level {profile?.level || 8}</p>
              <p className="mt-1 text-xl font-semibold">
                {profile?.xp || 1420} XP
              </p>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8">
            <div className="flex items-center gap-2 text-cyan-300">
              <ShieldCheck className="h-5 w-5" /> Profile Details
            </div>
            <div className="mt-6 space-y-4 text-sm text-slate-400">
              <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
                <span>Email</span>
                <span className="text-slate-200">
                  {profile?.email || "nova@cipherroom.dev"}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
                <span>Join Date</span>
                <span className="text-slate-200">
                  {profile?.join_date || "2026-01-14"}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8">
            <div className="flex items-center gap-2 text-fuchsia-300">
              <Award className="h-5 w-5" /> Achievements
            </div>
            <div className="mt-6 space-y-3">
              {achievements.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-slate-100">{item.name}</p>
                    <p className="text-sm text-slate-400">{item.description}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-sm ${item.earned ? "bg-emerald-500/10 text-emerald-300" : "bg-slate-800 text-slate-400"}`}
                  >
                    {item.earned ? "Unlocked" : "Locked"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
