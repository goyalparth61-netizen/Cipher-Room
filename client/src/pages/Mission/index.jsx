import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BrainCircuit, Compass, KeyRound, Sparkles } from "lucide-react";
import {
  getActiveMission,
  getMissionHint,
  submitMission,
  chatWithAI,
} from "../../services/api";

const MissionPage = () => {
  const [mission, setMission] = useState(null);
  const [answer, setAnswer] = useState("");
  const [hint, setHint] = useState("");
  const [feedback, setFeedback] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [chatReply, setChatReply] = useState(
    "ARES AI is ready to guide your investigation.",
  );

  useEffect(() => {
    const load = async () => {
      try {
        const response = await getActiveMission();
        setMission(response.data);
      } catch {
        setMission({
          id: "mission-001",
          title: "Phoenix Breach",
          type: "Password Cracking",
          difficulty: "Hard",
          story:
            "A rogue beacon has begun exfiltrating internal tokens. You are the last analyst on the grid.",
          evidence: [
            "Memory dump recovered from the phishing host.",
            "SSH log reveals a repeated login loop from an external IP.",
          ],
          puzzles: [
            {
              id: "p1",
              kind: "Cipher",
              prompt: 'The vault pin is hidden in the phrase "SILVER MOON".',
            },
          ],
        });
      }
    };
    load();
  }, []);

  const onHint = async () => {
    try {
      const response = await getMissionHint(mission?.id || "mission-001");
      setHint(response.data.hint);
    } catch {
      setHint(
        "Inspect the evidence trail and connect the clues before you guess.",
      );
    }
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      const response = await submitMission(mission?.id || "mission-001", {
        answer,
      });
      setFeedback(response.data.message);
    } catch {
      setFeedback("The evidence chain is incomplete.");
    }
  };

  const onChat = async (event) => {
    event.preventDefault();
    try {
      const response = await chatWithAI({ message: chatInput });
      setChatReply(response.data.reply);
    } catch {
      setChatReply("I am mapping the incident signals now.");
    }
    setChatInput("");
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.14),_transparent_25%),linear-gradient(135deg,_#020617,_#0f172a)] px-6 py-16 text-slate-100 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-cyan-400/20 bg-slate-900/70 p-8 shadow-2xl shadow-cyan-950/40 backdrop-blur"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-sm text-cyan-200">
                <BrainCircuit className="h-4 w-4" /> ARES AI Live Session
              </div>
              <h1 className="mt-4 text-3xl font-semibold">
                {mission?.title || "Phoenix Breach"}
              </h1>
              <p className="mt-2 max-w-2xl text-slate-400">
                {mission?.story ||
                  "Analyze the evidence chain and recover the compromised credentials."}
              </p>
            </div>
            <div className="rounded-2xl border border-fuchsia-400/20 bg-fuchsia-500/10 px-4 py-3 text-sm text-fuchsia-200">
              <p className="font-semibold">
                {mission?.type || "Password Cracking"}
              </p>
              <p>{mission?.difficulty || "Hard"} difficulty</p>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
              <div className="flex items-center gap-2 text-cyan-300">
                <Compass className="h-5 w-5" /> Evidence Board
              </div>
              <ul className="mt-4 space-y-3 text-sm text-slate-300">
                {(mission?.evidence || []).map((item) => (
                  <li
                    key={item}
                    className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
              <div className="flex items-center gap-2 text-fuchsia-300">
                <Sparkles className="h-5 w-5" /> Puzzle Deck
              </div>
              <div className="mt-4 space-y-4">
                {(mission?.puzzles || []).map((puzzle) => (
                  <div
                    key={puzzle.id}
                    className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4"
                  >
                    <p className="font-semibold text-slate-100">
                      {puzzle.kind}
                    </p>
                    <p className="mt-2 text-sm text-slate-400">
                      {puzzle.prompt}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
              <div className="flex items-center gap-2 text-cyan-300">
                <KeyRound className="h-5 w-5" /> Solver Console
              </div>
              <form onSubmit={onSubmit} className="mt-4 space-y-4">
                <input
                  value={answer}
                  onChange={(event) => setAnswer(event.target.value)}
                  placeholder="Enter your answer"
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none ring-0"
                />
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="rounded-full bg-cyan-400 px-4 py-2 font-semibold text-slate-950"
                  >
                    Submit
                  </button>
                  <button
                    type="button"
                    onClick={onHint}
                    className="rounded-full border border-cyan-400/30 px-4 py-2 font-semibold text-cyan-200"
                  >
                    Request Hint
                  </button>
                </div>
                {hint ? (
                  <p className="rounded-2xl border border-cyan-400/20 bg-cyan-500/10 p-3 text-sm text-cyan-100">
                    {hint}
                  </p>
                ) : null}
                {feedback ? (
                  <p className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-sm text-slate-300">
                    {feedback}
                  </p>
                ) : null}
              </form>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
              <div className="flex items-center gap-2 text-fuchsia-300">
                <BrainCircuit className="h-5 w-5" /> ARES AI Assistant
              </div>
              <form onSubmit={onChat} className="mt-4 space-y-4">
                <textarea
                  value={chatInput}
                  onChange={(event) => setChatInput(event.target.value)}
                  placeholder="Ask for a hint, concept explanation, or mission recap"
                  className="min-h-24 w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-4 py-2 font-semibold text-fuchsia-200"
                >
                  Send to ARES
                </button>
                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-sm text-slate-300">
                  {chatReply}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MissionPage;
