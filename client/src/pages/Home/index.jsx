import { motion } from "framer-motion";
import {
  ArrowRight,
  BrainCircuit,
  ShieldCheck,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { healthCheck, getDashboard, getLeaderboard } from "../../services/api";

const Home = () => {
  const [status, setStatus] = useState("Connecting to ARES AI");
  const [dashboard, setDashboard] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [healthRes, dashboardRes, leaderboardRes] = await Promise.all([
          healthCheck(),
          getDashboard(),
          getLeaderboard(),
        ]);
        setStatus(`API connected · ${healthRes.data.status}`);
        setDashboard(dashboardRes.data);
        setLeaderboard(leaderboardRes.data);
      } catch {
        setStatus("Offline mode · Demo mission engine active");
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
              type: "Password Cracking",
              difficulty: "Hard",
              completion: 62,
              status: "active",
            },
          ],
          achievements: [{ name: "First Contact", icon: "🛰️" }],
        });
        setLeaderboard({
          entries: [
            { rank: 1, name: "Ari", xp: 3140 },
            { rank: 2, name: "Nova", xp: 1420 },
          ],
        });
      }
    };

    load();
  }, []);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.18),_transparent_32%),linear-gradient(135deg,_rgba(2,6,23,0.95),_rgba(15,23,42,1))] text-slate-100">
      <section className="mx-auto flex max-w-7xl flex-col gap-12 px-6 py-16 lg:px-8 lg:py-24">
        <motion.div
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]"
        >
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-sm text-cyan-200">
              <BrainCircuit className="h-4 w-4" />
              {status}
            </div>
            <div className="space-y-4">
              <h1 className="max-w-3xl text-4xl font-black leading-tight sm:text-5xl lg:text-7xl">
                Investigate. <span className="text-cyan-300">Decrypt.</span>{" "}
                Escape.
              </h1>
              <p className="max-w-2xl text-lg text-slate-300 sm:text-xl">
                Cipher Room is an AI-powered cyber escape room where each
                mission is generated dynamically by ARES AI and tailored to
                modern threat hunting.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/missions"
                className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300"
              >
                Start Investigating <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="rounded-full border border-slate-700 px-5 py-3 font-semibold text-slate-100 transition hover:border-cyan-400/40 hover:text-cyan-200"
              >
                Explore the Platform
              </Link>
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
              <div className="rounded-full border border-slate-800 bg-slate-900/70 px-3 py-2">
                AI-generated missions
              </div>
              <div className="rounded-full border border-slate-800 bg-slate-900/70 px-3 py-2">
                Secure hint system
              </div>
              <div className="rounded-full border border-slate-800 bg-slate-900/70 px-3 py-2">
                XP & achievements
              </div>
            </div>
          </div>

          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="rounded-3xl border border-cyan-400/20 bg-slate-900/70 p-6 shadow-2xl shadow-cyan-950/40 backdrop-blur"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">
                  Active Signal
                </p>
                <h2 className="mt-2 text-2xl font-semibold">Phoenix Breach</h2>
              </div>
              <div className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-sm text-emerald-300">
                Live
              </div>
            </div>
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                <div className="flex items-center justify-between text-sm text-slate-400">
                  <span>Threat Level</span>
                  <span className="font-semibold text-fuchsia-300">
                    Critical
                  </span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-slate-800">
                  <div className="h-2 w-[62%] rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-500" />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                  <div className="flex items-center gap-2 text-cyan-300">
                    <ShieldCheck className="h-4 w-4" /> Threat Review
                  </div>
                  <p className="mt-2 text-sm text-slate-400">
                    Recover the credential trail before the beacon executes.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                  <div className="flex items-center gap-2 text-fuchsia-300">
                    <Zap className="h-4 w-4" /> AI Guidance
                  </div>
                  <p className="mt-2 text-sm text-slate-400">
                    ARES highlighting suspicious login loops and password clues.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-16 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8">
            <div className="flex items-center gap-2 text-cyan-300">
              <Trophy className="h-5 w-5" /> Live progression
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-sm text-slate-400">Player</p>
                <p className="mt-2 text-2xl font-semibold">
                  {dashboard?.player?.name || "Nova"}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-sm text-slate-400">Level</p>
                <p className="mt-2 text-2xl font-semibold">
                  {dashboard?.player?.level || 8}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-sm text-slate-400">XP</p>
                <p className="mt-2 text-2xl font-semibold">
                  {dashboard?.player?.xp || 1420}
                </p>
              </div>
            </div>
            <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
              <p className="text-sm text-slate-400">Current mission</p>
              <div className="mt-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold">
                    {dashboard?.missions?.[0]?.title || "Phoenix Breach"}
                  </p>
                  <p className="text-sm text-slate-400">
                    {dashboard?.missions?.[0]?.summary ||
                      "Recover the compromised credentials before the shell script executes."}
                  </p>
                </div>
                <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-sm text-cyan-200">
                  {dashboard?.missions?.[0]?.difficulty || "Hard"}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8">
            <div className="flex items-center gap-2 text-fuchsia-300">
              <Sparkles className="h-5 w-5" /> Global leaderboard
            </div>
            <div className="mt-6 space-y-3">
              {(leaderboard?.entries || []).map((entry) => (
                <div
                  key={entry.rank}
                  className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold">
                      #{entry.rank} · {entry.name}
                    </p>
                    <p className="text-sm text-slate-400">
                      {entry.country || "Global"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-cyan-300">{entry.xp} XP</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
