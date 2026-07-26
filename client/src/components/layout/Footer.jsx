import { BrainCircuit, ShieldCheck } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-cyan-400/20 bg-slate-950/90">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-slate-400 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <div className="rounded-full border border-cyan-400/30 bg-cyan-500/10 p-2">
            <ShieldCheck className="h-4 w-4 text-cyan-300" />
          </div>
          <span>Cipher Room V1 · AI-powered cyber investigations</span>
        </div>
        <div className="flex items-center gap-2 text-cyan-200">
          <BrainCircuit className="h-4 w-4" />
          <span>
            Built for recruiters, hackathons, and open-source communities.
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
