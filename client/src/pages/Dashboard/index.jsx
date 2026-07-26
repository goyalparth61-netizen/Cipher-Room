import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Sparkles, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getDashboard } from "../../services/api";

const DashboardPage = () => {
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await getDashboard();
        setDashboard(response.data);
      } catch {
        setDashboard({
          player: {
            name: "Nova",
            level: 8,
            xp: 1420,
            next_level_xp: 1800,
            streak: 5,
          },
          missions: [
            {
              id: "mission-001",
              title: "Phoenix Breach",
              status: "active",
              completion: 62,
              summary:
                "Recover the compromised credentials before the shell script executes.",
            },
          ],
          achievements: [{ name: "First Contact", icon: "🛰️" }],
        });
      }
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,_#020617,_#111827)] px-6 py-16 text-slate-100 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-cyan-400/20 bg-slate-900/70 p-8 shadow-2xl shadow-cyan-950/40 backdrop-blur"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-sm text-cyan-200">
                <ShieldCheck className="h-4 w-4" /> Mission Dashboard
              </div>
              <h1 className="mt-4 text-3xl font-semibold">
                {dashboard?.player?.name || "Nova"} · Level{" "}
                {dashboard?.player?.level || 8}
              </h1>
              <p className="mt-2 text-slate-400">
                {dashboard?.player?.xp || 1420} XP ·{" "}
                {dashboard?.player?.streak || 5} day streak
              </p>
            </div>
            <Link
              to="/missions"
              className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-4 py-2 font-semibold text-slate-950"
            >
              Continue mission <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8">
              <div className="flex items-center gap-2 text-cyan-300">
                <Sparkles className="h-5 w-5" /> Active Missions
              </div>
              <div className="mt-6 space-y-4">
                {(dashboard?.missions || []).map((mission) => (
                  <div
                    key={mission.id}
                    className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h2 className="font-semibold">{mission.title}</h2>
                        <p className="mt-1 text-sm text-slate-400">
                          {mission.summary}
                        </p>
                      </div>
                      <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-sm text-cyan-200">
                        {mission.status}
                      </span>
                    </div>
                    <div className="mt-4 h-2 rounded-full bg-slate-800">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-500"
                        style={{ width: `${mission.completion || 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8">
            <div className="flex items-center gap-2 text-fuchsia-300">
              <Trophy className="h-5 w-5" /> Achievements
            </div>
            <div className="mt-6 space-y-3">
              {(dashboard?.achievements || []).map((item) => (
                <div
                  key={item.name}
                  className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-100">
                      {item.name}
                    </span>
                    <span className="text-cyan-300">{item.icon}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
