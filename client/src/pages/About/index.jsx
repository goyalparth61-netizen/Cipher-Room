import { motion } from "framer-motion";
import { ShieldCheck, Sparkles, Zap } from "lucide-react";

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,_#020617,_#111827)] px-6 py-16 text-slate-100 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-cyan-400/20 bg-slate-900/70 p-8 shadow-2xl shadow-cyan-950/40 backdrop-blur"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-sm text-cyan-200">
            <ShieldCheck className="h-4 w-4" /> Platform Vision
          </div>
          <h1 className="mt-4 text-3xl font-semibold">
            A premium cyber investigation platform.
          </h1>
          <p className="mt-3 max-w-3xl text-slate-400">
            Cipher Room blends storytelling, cybersecurity education, and
            AI-generated investigations into a polished experience for players,
            learners, and recruiters.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              title: "AI Mission Engine",
              text: "Every case is dynamically generated with a fresh story arc and evidence chain.",
            },
            {
              title: "Adaptive Hints",
              text: "ARES AI provides help when players need a nudge without breaking immersion.",
            },
            {
              title: "Production Ready",
              text: "Built with a secure API, polished UI, and a deployment-friendly architecture.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6"
            >
              <div className="flex items-center gap-2 text-cyan-300">
                <Sparkles className="h-5 w-5" /> {item.title}
              </div>
              <p className="mt-3 text-sm text-slate-400">{item.text}</p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8">
          <div className="flex items-center gap-2 text-fuchsia-300">
            <Zap className="h-5 w-5" /> What makes it stand out
          </div>
          <ul className="mt-4 grid gap-3 text-sm text-slate-400 md:grid-cols-2">
            <li>
              • Beautiful dark futuristic interface with motion and glass
              effects.
            </li>
            <li>
              • End-to-end experience from landing page to mission console and
              profile dashboard.
            </li>
            <li>
              • Real cybersecurity themes such as phishing, evidence review,
              credential compromise, and incident response.
            </li>
            <li>
              • Ready for public demo, hackathon submission, and portfolio
              showcase.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
