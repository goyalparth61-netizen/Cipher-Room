import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { register } from "../../services/api";

const SignupPage = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      await register({ username, email, password });
      navigate("/missions");
    } catch {
      setError("Registration demo is active. Use any details and continue.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,_#020617,_#111827)] px-6 py-16 text-slate-100">
      <div className="w-full max-w-md rounded-3xl border border-cyan-400/20 bg-slate-900/80 p-8 shadow-2xl shadow-cyan-950/40 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="rounded-full border border-cyan-400/30 bg-cyan-500/10 p-3">
            <ShieldCheck className="h-6 w-6 text-cyan-300" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">Create your profile</h1>
            <p className="text-sm text-slate-400">
              Join the investigation squad.
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3"
            placeholder="Username"
          />
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3"
            placeholder="Email"
          />
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3"
            placeholder="Password"
            type="password"
          />
          {error ? <p className="text-sm text-amber-300">{error}</p> : null}
          <button
            type="submit"
            className="w-full rounded-full bg-cyan-400 px-4 py-3 font-semibold text-slate-950"
          >
            Create Account
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already a member?{" "}
          <Link to="/login" className="text-cyan-300">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignupPage;
