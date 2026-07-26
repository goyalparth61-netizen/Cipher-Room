import { motion } from "framer-motion";
import { Shield, Sparkles, Trophy } from "lucide-react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 border-b border-cyan-400/20 bg-slate-950/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
        <Link to="/" className="flex items-center gap-3 text-cyan-300">
          <div className="rounded-full border border-cyan-400/40 bg-cyan-500/10 p-2">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold tracking-[0.25em] text-slate-100">
              CIPHER ROOM
            </p>
            <p className="text-xs text-slate-400">ARES AI · Mission OS</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
          <Link to="/about" className="transition hover:text-cyan-300">
            About
          </Link>
          <Link to="/missions" className="transition hover:text-cyan-300">
            Missions
          </Link>
          <Link to="/leaderboard" className="transition hover:text-cyan-300">
            Leaderboard
          </Link>
          <Link to="/profile" className="transition hover:text-cyan-300">
            Profile
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-3 py-1 text-sm text-fuchsia-200 md:flex">
            <Trophy className="h-4 w-4" />
            <span>Global rank #2</span>
          </div>
          <Link
            to="/missions"
            className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-200 transition hover:bg-cyan-500/20"
          >
            <Sparkles className="h-4 w-4" />
            Launch Mission
          </Link>
        </div>
      </div>
    </motion.header>
  );
};

export default Navbar;
