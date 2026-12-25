import { Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import HomePage from "./pages/HomePage";

// Lazy-load profile page for performance
const ProfilePage = lazy(() => import("./pages/ProfilePage"));

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem("access_token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function GameEntry() {\n  useEffect(() => { window.location.replace("/protocol-zero/index.html"); }, []);\n  return <main style={{ background: "#070b0e", color: "#dbe6e7", minHeight: "100vh", padding: 32 }}>Opening Protocol: Zero… <a href="/protocol-zero/index.html">Enter game</a></main>;\n}\n\nexport default function App() {
  return (
    <Routes>
      <Route path="/" element={<GameEntry />} />\n      <Route path="/legacy" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/home" element={<HomePage />} />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Suspense
              fallback={
                <div className="min-h-screen bg-[#050505] flex items-center justify-center">
                  <div className="font-mono text-[10px] tracking-[0.2em] text-cyan-400/50">
                    LOADING DOSSIER...
                  </div>
                </div>
              }
            >
              <ProfilePage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<LandingPage />} />
    </Routes>
  );
}
