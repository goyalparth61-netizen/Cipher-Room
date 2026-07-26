import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { getLeaderboard } from "../../services/api";

const LeaderboardPage = () => {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await getLeaderboard();
        setEntries(response.data.entries);
      } catch {
        setEntries([
          { rank: 1, name: "Ari", xp: 3140, country: "US" },
          { rank: 2, name: "Nova", xp: 1420, country: "CA" },
          { rank: 3, name: "Kira", xp: 1290, country: "GB" },
        ]);
      }
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,_#020617,_#111827)] px-6 py-16 text-slate-100 lg:px-8">
      <div className="mx-auto max-w-6xl rounded-3xl border border-cyan-400/20 bg-slate-900/70 p-8 shadow-2xl shadow-cyan-950/40 backdrop-blur">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <div className="rounded-full border border-cyan-400/30 bg-cyan-500/10 p-3">
            <Trophy className="h-6 w-6 text-cyan-300" />
          </div>
          <div>
            <h1 className="text-3xl font-semibold">Global Leaderboard</h1>
            <p className="text-slate-400">
              Compete, climb, and prove your threat-hunting edge.
            </p>
          </div>
        </motion.div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-800">
          <div className="grid grid-cols-[0.7fr_1.3fr_1fr_0.8fr] bg-slate-950/90 px-4 py-3 text-sm text-slate-400">
            <span>Rank</span>
            <span>Investigator</span>
            <span>Country</span>
            <span>XP</span>
          </div>
          {entries.map((entry) => (
            <div
              key={entry.rank}
              className="grid grid-cols-[0.7fr_1.3fr_1fr_0.8fr] border-t border-slate-800 bg-slate-900/70 px-4 py-4 text-sm"
            >
              <span className="font-semibold text-cyan-300">#{entry.rank}</span>
              <span>{entry.name}</span>
              <span>{entry.country || "—"}</span>
              <span>{entry.xp} XP</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LeaderboardPage;
