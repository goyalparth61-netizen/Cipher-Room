import { Link } from "react-router-dom";
import { AlertTriangle } from "lucide-react";

const NotFoundPage = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,_#020617,_#111827)] px-6 py-16 text-slate-100">
      <div className="max-w-lg rounded-3xl border border-slate-800 bg-slate-900/70 p-8 text-center shadow-2xl shadow-cyan-950/40 backdrop-blur">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-cyan-400/30 bg-cyan-500/10">
          <AlertTriangle className="h-7 w-7 text-cyan-300" />
        </div>
        <h1 className="mt-6 text-3xl font-semibold">Signal lost</h1>
        <p className="mt-3 text-slate-400">
          The route you requested does not exist within the current
          investigation grid.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-full bg-cyan-400 px-4 py-2 font-semibold text-slate-950"
        >
          Return to base
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
