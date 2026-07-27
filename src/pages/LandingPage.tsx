import { useState, lazy, Suspense, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useMouseParallax } from "@/hooks/useMouseParallax";

// Lazy load heavy components
const Navbar = lazy(() => import("@/components/Navbar"));
const Hero = lazy(() => import("@/components/Hero"));
const FacilityStatus = lazy(() => import("@/components/FacilityStatus"));
const AresPanel = lazy(() => import("@/components/AresPanel"));
const WarningBanner = lazy(() => import("@/components/WarningBanner"));
const CRTOverlay = lazy(() => import("@/components/CRTOverlay"));
const FogLayer = lazy(() => import("@/components/FogLayer"));
const ParticleField = lazy(() => import("@/components/ParticleField"));
const BackgroundEffects = lazy(() => import("@/components/BackgroundEffects"));
const EntrySequence = lazy(() => import("@/components/EntrySequence"));

function LoadingFallback() {
  return null;
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [showContent, setShowContent] = useState(true);
  const [isEntering, setIsEntering] = useState(false);
  const parallax = useMouseParallax();

  const handleEnterFacility = useCallback(() => {
    // Hide landing page content
    setShowContent(false);
    // Start entry sequence
    setIsEntering(true);
  }, []);

  const handleEntryComplete = useCallback(() => {
    setIsEntering(false);
    // Navigate to /home after a microtask delay
    setTimeout(() => navigate("/home", { replace: true }), 50);
  }, [navigate]);

  // Lock scroll & hide cursor during entry sequence
  useEffect(() => {
    if (isEntering) {
      document.body.style.overflow = "hidden";
      document.body.style.cursor = "none";
    } else {
      document.body.style.overflow = "";
      document.body.style.cursor = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.body.style.cursor = "";
    };
  }, [isEntering]);

  return (
    <>
      {/* Entry overlay renders alone — nothing underneath during sequence */}
      <Suspense fallback={null}>
        {isEntering && <EntrySequence onComplete={handleEntryComplete} />}
      </Suspense>

      {/* Landing page content — unmounted during entry */}
      {showContent && (
        <motion.main
          className="relative min-h-screen overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          {/* Background */}
          <div
            className="fixed inset-0 z-0"
            style={{
              backgroundImage: "url(/src/assets/backgrounds/landing.png)",
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              filter: "brightness(1.2) contrast(1.05)",
              transform: `translate(${parallax.x * 0.3}px, ${parallax.y * 0.3}px)`,
              transition: "transform 0.1s ease-out",
            }}
          />

          {/* Vignette */}
          <div
            className="fixed inset-0 z-[1] pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 60%, rgba(5,5,5,0.35) 85%, rgba(5,5,5,0.55) 100%)",
            }}
          />

          {/* Atmospheric tone */}
          <div
            className="fixed inset-0 z-[2] pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, rgba(5,5,5,0.15) 0%, transparent 25%, transparent 75%, rgba(5,5,5,0.2) 100%)",
              transform: `translate(${parallax.x * 0.15}px, ${parallax.y * 0.15}px)`,
              transition: "transform 0.15s ease-out",
            }}
          />

          {/* Warm glow */}
          <div
            className="fixed inset-0 z-[2] pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at 50% 28%, rgba(255,180,100,0.06) 0%, rgba(255,180,100,0.02) 30%, transparent 60%)",
            }}
          />

          {/* Effects */}
          <Suspense fallback={<LoadingFallback />}>
            <FogLayer />
            <ParticleField />
            <CRTOverlay />
            <BackgroundEffects />
          </Suspense>

          {/* Content */}
          <div
            style={{
              transform: `translate(${parallax.x}px, ${parallax.y}px)`,
              transition: "transform 0.1s ease-out",
            }}
            className="relative z-10"
          >
            <Suspense fallback={<LoadingFallback />}>
              <Navbar />
              <Hero onEnterFacility={handleEnterFacility} />
              <FacilityStatus />
              <AresPanel />
              <WarningBanner />
            </Suspense>
          </div>
        </motion.main>
      )}
    </>
  );
}
