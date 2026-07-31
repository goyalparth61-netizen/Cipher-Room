import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Login", path: "/login" },
  { label: "Signup", path: "/signup" },
  { label: "Leaderboard", path: "/leaderboard" },
  { label: "Profile", path: "/profile" },
] as const;

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 inset-x-0 z-50 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 border border-red-500/40 rounded-sm flex items-center justify-center bg-black/50">
            <span className="text-red-500 text-xs font-bold font-orbitron">
              CR
            </span>
          </div>
          <span className="text-sm font-orbitron tracking-[0.2em] text-[#eeeeee]/80 group-hover:text-red-400 transition-colors">
            CIPHER ROOM
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className="relative text-xs tracking-[0.15em] text-[#8d8d8d] hover:text-[#eeeeee] transition-colors duration-300 group"
            >
              {item.label}
              <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-red-500/70 group-hover:w-full transition-all duration-300" />
              <span className="absolute -bottom-1 left-0 w-full h-[1px] bg-red-500/0 group-hover:shadow-[0_0_6px_rgba(255,27,27,0.5)]" />
            </Link>
          ))}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden text-[#eeeeee]"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <motion.div
          className="md:hidden absolute top-full left-0 right-0 bg-[#0a0a0a]/95 border-b border-red-900/20 backdrop-blur-md"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex flex-col py-4 px-6 gap-4">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                to={item.path}
                className="text-xs tracking-[0.15em] text-[#8d8d8d] hover:text-[#eeeeee] transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </motion.div>
      )}
    </nav>
  );
}
