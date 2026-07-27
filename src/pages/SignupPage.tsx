import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { signupUser, getErrorMessage } from "@/services/api";
import FogLayer from "@/components/FogLayer";
import CRTOverlay from "@/components/CRTOverlay";
import BackgroundEffects from "@/components/BackgroundEffects";
import ParticleField from "@/components/ParticleField";
import type { SignupFormValues } from "@/types";

// ---------------------------------------------------------------------------
// Animations (reused from LoginPage)
// ---------------------------------------------------------------------------

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.8, ease: "easeOut", staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

const panelVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

const errorVariants = {
  hidden: { opacity: 0, y: -8, height: 0 },
  visible: { opacity: 1, y: 0, height: "auto", transition: { duration: 0.3 } },
  exit: { opacity: 0, y: -8, height: 0, transition: { duration: 0.2 } },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function SignupPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [glitchTrigger, setGlitchTrigger] = useState(0);
  const cursorRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignupFormValues>({
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = watch("password");

  // Password strength checks
  const passwordChecks = {
    minLength: (passwordValue?.length ?? 0) >= 8,
    hasUpper: /[A-Z]/.test(passwordValue ?? ""),
    hasLower: /[a-z]/.test(passwordValue ?? ""),
    hasNumber: /\d/.test(passwordValue ?? ""),
  };

  const allPasswordChecksPassed = Object.values(passwordChecks).every(Boolean);

  // -------------------------------------------------------------------------
  // Cursor glow follow
  // -------------------------------------------------------------------------

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (cursorRef.current) {
      cursorRef.current.style.left = `${e.clientX}px`;
      cursorRef.current.style.top = `${e.clientY}px`;
    }
  }, []);

  // -------------------------------------------------------------------------
  // Submit
  // -------------------------------------------------------------------------

  const onSubmit = async (values: SignupFormValues) => {
    setError(null);
    setIsSubmitting(true);

    try {
      await signupUser({
        username: values.username,
        email: values.email,
        password: values.password,
      });

      // Success flow
      setIsSuccess(true);
      setGlitchTrigger((p) => p + 1);

      // Auto-redirect to login after ~2 seconds
      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 2200);
    } catch (err) {
      setError(getErrorMessage(err));
      setIsSubmitting(false);
    }
  };

  // -------------------------------------------------------------------------
  // Periodic tiny screen glitch
  // -------------------------------------------------------------------------

  useEffect(() => {
    if (isSubmitting || isSuccess) return;
    const interval = setInterval(
      () => {
        setGlitchTrigger((p) => p + 1);
      },
      25000 + Math.random() * 20000,
    );
    return () => clearInterval(interval);
  }, [isSubmitting, isSuccess]);

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <motion.main
      className="relative min-h-screen overflow-hidden bg-[#050505]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      onMouseMove={handleMouseMove}
    >
      {/* ===== BACKGROUND ===== */}
      <div
        className="fixed inset-0 z-0"
        style={{
          backgroundImage:
            "url(/src/assets/backgrounds/login_page_background.jpeg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          filter: "brightness(1.05) contrast(1.02)",
        }}
      />

      {/* Subtle vignette — very light, keeps image visible */}
      <div
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 55%, rgba(5,5,5,0.25) 85%, rgba(5,5,5,0.4) 100%)",
        }}
      />

      {/* Top atmospheric gradient — subtle */}
      <div
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(5,5,5,0.1) 0%, transparent 30%, transparent 70%, rgba(5,5,5,0.1) 100%)",
        }}
      />

      {/* Cinematic warm glow at center-top */}
      <div
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 25%, rgba(255,180,100,0.05) 0%, transparent 50%)",
        }}
      />

      {/* ===== EFFECTS ===== */}
      <FogLayer />
      <ParticleField />
      <CRTOverlay />
      <BackgroundEffects />

      {/* Periodic glitch flash */}
      <AnimatePresence mode="wait">
        {glitchTrigger > 0 && (
          <motion.div
            key={glitchTrigger}
            className="fixed inset-0 z-[9] pointer-events-none"
            initial={{ opacity: 0.04 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            style={{
              background:
                "linear-gradient(180deg, transparent 0%, rgba(255,27,27,0.08) 50%, transparent 100%)",
              transform: "translateY(-1px)",
            }}
          />
        )}
      </AnimatePresence>

      {/* ===== CUSTOM CURSOR GLOW ===== */}
      <div
        ref={cursorRef}
        className="fixed z-[10] pointer-events-none hidden md:block"
        style={{
          width: 300,
          height: 300,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,27,27,0.04) 0%, transparent 70%)",
          transform: "translate(-50%, -50%)",
          transition: "left 0.08s ease-out, top 0.08s ease-out",
        }}
      />

      {/* ===== AUTH PANEL ===== */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-12">
        <motion.div
          className="w-full max-w-[420px]"
          variants={containerVariants}
          initial="hidden"
          animate={isSuccess ? "visible" : "visible"}
        >
          <motion.div
            variants={panelVariants}
            className="relative rounded-xl border border-red-800/40 bg-black/60 backdrop-blur-xl p-8 md:p-10 shadow-[0_0_40px_rgba(255,27,27,0.1)]"
            style={{
              boxShadow:
                "0 0 30px rgba(255,27,27,0.08), inset 0 1px 0 rgba(255,27,27,0.1)",
            }}
          >
            {/* Glowing border overlay */}
            <div
              className="absolute inset-0 rounded-xl pointer-events-none"
              style={{
                boxShadow:
                  "inset 0 0 20px rgba(255,27,27,0.05), 0 0 60px rgba(255,27,27,0.06)",
              }}
            />

            {/* Holographic line top */}
            <div className="absolute top-0 left-[10%] right-[10%] h-[1px] bg-gradient-to-r from-transparent via-red-500/30 to-transparent" />

            {/* ===== SUCCESS STATE ===== */}
            <AnimatePresence mode="wait">
              {isSuccess ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="flex flex-col items-center justify-center py-8"
                >
                  {/* Success checkmark animation */}
                  <motion.div
                    className="w-20 h-20 rounded-full border-2 border-green-500/60 flex items-center justify-center mb-6"
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 200,
                      damping: 15,
                    }}
                  >
                    <motion.svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="36"
                      height="36"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-green-400"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.5, delay: 0.3 }}
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </motion.svg>
                  </motion.div>

                  {/* Success message */}
                  <motion.p
                    className="font-orbitron text-lg tracking-[0.15em] text-green-400/90 text-center"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    Operator Profile
                    <br />
                    Created Successfully
                  </motion.p>

                  {/* Redirect countdown */}
                  <motion.p
                    className="font-mono text-[9px] tracking-[0.2em] text-green-400/40 mt-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                  >
                    REDIRECTING TO AUTHENTICATION TERMINAL...
                  </motion.p>

                  {/* Loading dots */}
                  <div className="flex gap-1.5 mt-3">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-green-500/60"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{
                          duration: 1.2,
                          repeat: Infinity,
                          delay: i * 0.3,
                        }}
                      />
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {/* ===== TOP: ARES TITLE ===== */}
                  <motion.div
                    variants={itemVariants}
                    className="text-center mb-8"
                  >
                    <h1 className="font-orbitron text-3xl md:text-4xl font-bold tracking-[0.2em] text-white">
                      <span className="text-red-500">A</span>RES
                    </h1>
                    <p className="font-mono text-[9px] md:text-[10px] tracking-[0.25em] text-red-400/50 mt-2 uppercase leading-relaxed">
                      Artificial Reconnaissance &amp; Escape System
                    </p>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-4">
                      <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-red-800/40 to-transparent" />
                      <span className="font-mono text-[9px] tracking-[0.3em] text-red-500/60">
                        OPERATOR REGISTRATION
                      </span>
                      <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-red-800/40 to-transparent" />
                    </div>
                  </motion.div>

                  {/* ===== ERROR ===== */}
                  <AnimatePresence mode="wait">
                    {error && (
                      <motion.div
                        key={error}
                        variants={errorVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="mb-5 px-4 py-2.5 rounded border border-red-900/60 bg-red-950/40"
                      >
                        <span className="font-mono text-[11px] text-red-400/90 tracking-[0.05em]">
                          <span className="text-red-500 mr-1">[!]</span>
                          {error}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* ===== FORM ===== */}
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* USERNAME */}
                    <motion.div variants={itemVariants}>
                      <label className="block font-mono text-[10px] tracking-[0.15em] text-red-400/70 mb-1.5 uppercase">
                        Username
                      </label>
                      <div className="relative group">
                        <input
                          type="text"
                          autoComplete="username"
                          placeholder="Choose your operator ID..."
                          {...register("username", {
                            required: "Username is required",
                          })}
                          className="w-full bg-black/50 border border-red-900/50 rounded-lg px-4 py-2.5 font-mono text-sm text-white placeholder:text-[#8d8d8d]/40 tracking-[0.05em] outline-none transition-all duration-300 focus:border-red-500/60 focus:shadow-[0_0_15px_rgba(255,27,27,0.15)] focus:bg-black/70"
                        />
                        <div className="absolute inset-0 rounded-lg pointer-events-none opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 shadow-[0_0_20px_rgba(255,27,27,0.08)]" />
                      </div>
                      {errors.username && (
                        <p className="font-mono text-[10px] text-red-400/70 mt-1 tracking-[0.05em]">
                          {errors.username.message}
                        </p>
                      )}
                    </motion.div>

                    {/* EMAIL */}
                    <motion.div variants={itemVariants}>
                      <label className="block font-mono text-[10px] tracking-[0.15em] text-red-400/70 mb-1.5 uppercase">
                        Email
                      </label>
                      <div className="relative group">
                        <input
                          type="email"
                          autoComplete="email"
                          placeholder="Enter your email address..."
                          {...register("email", {
                            required: "Email is required",
                            pattern: {
                              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                              message: "Invalid email format",
                            },
                          })}
                          className="w-full bg-black/50 border border-red-900/50 rounded-lg px-4 py-2.5 font-mono text-sm text-white placeholder:text-[#8d8d8d]/40 tracking-[0.05em] outline-none transition-all duration-300 focus:border-red-500/60 focus:shadow-[0_0_15px_rgba(255,27,27,0.15)] focus:bg-black/70"
                        />
                        <div className="absolute inset-0 rounded-lg pointer-events-none opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 shadow-[0_0_20px_rgba(255,27,27,0.08)]" />
                      </div>
                      {errors.email && (
                        <p className="font-mono text-[10px] text-red-400/70 mt-1 tracking-[0.05em]">
                          {errors.email.message}
                        </p>
                      )}
                    </motion.div>

                    {/* PASSWORD */}
                    <motion.div variants={itemVariants}>
                      <label className="block font-mono text-[10px] tracking-[0.15em] text-red-400/70 mb-1.5 uppercase">
                        Password
                      </label>
                      <div className="relative group">
                        <input
                          type={showPassword ? "text" : "password"}
                          autoComplete="new-password"
                          placeholder="Create a strong passkey..."
                          {...register("password", {
                            required: "Password is required",
                            minLength: {
                              value: 8,
                              message: "Password must be at least 8 characters",
                            },
                            validate: {
                              hasUpper: (v: string) =>
                                /[A-Z]/.test(v) ||
                                "Must contain an uppercase letter",
                              hasLower: (v: string) =>
                                /[a-z]/.test(v) ||
                                "Must contain a lowercase letter",
                              hasNumber: (v: string) =>
                                /\d/.test(v) || "Must contain a number",
                            },
                          })}
                          className="w-full bg-black/50 border border-red-900/50 rounded-lg px-4 py-2.5 font-mono text-sm text-white placeholder:text-[#8d8d8d]/40 tracking-[0.05em] outline-none transition-all duration-300 focus:border-red-500/60 focus:shadow-[0_0_15px_rgba(255,27,27,0.15)] focus:bg-black/70 pr-11"
                        />
                        {/* Show/Hide toggle */}
                        <button
                          type="button"
                          onClick={() => setShowPassword((p) => !p)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-red-400/50 hover:text-red-400/80 transition-colors duration-200 cursor-pointer"
                          tabIndex={-1}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                        >
                          {showPassword ? (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                              <line x1="1" y1="1" x2="23" y2="23" />
                              <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                            </svg>
                          ) : (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          )}
                        </button>
                        <div className="absolute inset-0 rounded-lg pointer-events-none opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 shadow-[0_0_20px_rgba(255,27,27,0.08)]" />
                      </div>
                      {errors.password && (
                        <p className="font-mono text-[10px] text-red-400/70 mt-1 tracking-[0.05em]">
                          {errors.password.message}
                        </p>
                      )}

                      {/* Password strength indicators */}
                      {passwordValue && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="mt-2 space-y-1"
                        >
                          <PasswordCheck
                            label="8+ characters"
                            passed={passwordChecks.minLength}
                          />
                          <PasswordCheck
                            label="Uppercase letter"
                            passed={passwordChecks.hasUpper}
                          />
                          <PasswordCheck
                            label="Lowercase letter"
                            passed={passwordChecks.hasLower}
                          />
                          <PasswordCheck
                            label="Number"
                            passed={passwordChecks.hasNumber}
                          />
                        </motion.div>
                      )}
                    </motion.div>

                    {/* CONFIRM PASSWORD */}
                    <motion.div variants={itemVariants}>
                      <label className="block font-mono text-[10px] tracking-[0.15em] text-red-400/70 mb-1.5 uppercase">
                        Confirm Password
                      </label>
                      <div className="relative group">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          autoComplete="new-password"
                          placeholder="Re-enter your passkey..."
                          {...register("confirmPassword", {
                            required: "Please confirm your password",
                            validate: (v: string) =>
                              v === passwordValue || "Passwords do not match",
                          })}
                          className="w-full bg-black/50 border border-red-900/50 rounded-lg px-4 py-2.5 font-mono text-sm text-white placeholder:text-[#8d8d8d]/40 tracking-[0.05em] outline-none transition-all duration-300 focus:border-red-500/60 focus:shadow-[0_0_15px_rgba(255,27,27,0.15)] focus:bg-black/70 pr-11"
                        />
                        {/* Show/Hide toggle */}
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((p) => !p)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-red-400/50 hover:text-red-400/80 transition-colors duration-200 cursor-pointer"
                          tabIndex={-1}
                          aria-label={
                            showConfirmPassword
                              ? "Hide confirmation"
                              : "Show confirmation"
                          }
                        >
                          {showConfirmPassword ? (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                              <line x1="1" y1="1" x2="23" y2="23" />
                              <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                            </svg>
                          ) : (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          )}
                        </button>
                        <div className="absolute inset-0 rounded-lg pointer-events-none opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 shadow-[0_0_20px_rgba(255,27,27,0.08)]" />
                      </div>
                      {errors.confirmPassword && (
                        <p className="font-mono text-[10px] text-red-400/70 mt-1 tracking-[0.05em]">
                          {errors.confirmPassword.message}
                        </p>
                      )}
                    </motion.div>

                    {/* ===== CREATE ACCOUNT BUTTON ===== */}
                    <motion.div variants={itemVariants} className="pt-2">
                      <motion.button
                        type="submit"
                        disabled={
                          isSubmitting ||
                          (!!passwordValue && !allPasswordChecksPassed)
                        }
                        className="relative w-full overflow-hidden rounded-lg px-6 py-3 font-orbitron text-sm tracking-[0.2em] uppercase text-white border border-red-700/60 transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        whileHover={{
                          scale: 1.015,
                          boxShadow: "0 0 30px rgba(255,27,27,0.25)",
                        }}
                        whileTap={{
                          scale: 0.98,
                          boxShadow: "0 0 10px rgba(255,27,27,0.1)",
                        }}
                        style={{
                          background:
                            "linear-gradient(135deg, rgba(123,0,0,0.6) 0%, rgba(17,17,17,0.9) 50%, rgba(123,0,0,0.4) 100%)",
                        }}
                      >
                        {/* Metallic reflection overlay */}
                        <span
                          className="absolute inset-0 pointer-events-none"
                          style={{
                            background:
                              "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, transparent 40%, transparent 60%, rgba(255,255,255,0.04) 100%)",
                          }}
                        />

                        {/* Top shine line on hover */}
                        <span className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-red-400/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                        <span className="relative z-[1] flex items-center justify-center gap-2">
                          {isSubmitting ? (
                            <>
                              <motion.span
                                className="inline-block w-4 h-4 border-2 border-t-transparent border-red-400 rounded-full"
                                animate={{ rotate: 360 }}
                                transition={{
                                  duration: 0.8,
                                  repeat: Infinity,
                                  ease: "linear",
                                }}
                              />
                              <span className="text-[10px] tracking-[0.3em]">
                                REGISTERING...
                              </span>
                            </>
                          ) : (
                            "CREATE ACCOUNT"
                          )}
                        </span>
                      </motion.button>
                    </motion.div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ===== BOTTOM: STATUS ===== (only when not in success state) */}
            {!isSuccess && (
              <motion.div variants={itemVariants} className="mt-6">
                <div className="flex items-center justify-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                  <span className="font-mono text-[9px] tracking-[0.2em] text-green-400/40">
                    ENCRYPTED CONNECTION
                  </span>
                  <span className="text-[9px] text-red-500/30">•</span>
                  <span className="font-mono text-[9px] tracking-[0.15em] text-green-400/40">
                    AES-256
                  </span>
                  <span className="text-[9px] text-red-500/30">•</span>
                  <span className="font-mono text-[9px] tracking-[0.15em] text-green-400/40">
                    ARES ONLINE
                  </span>
                </div>
              </motion.div>
            )}

            {/* ===== LINKS ===== */}
            {!isSuccess && (
              <motion.div variants={itemVariants} className="mt-6 text-center">
                <div className="flex items-center justify-center gap-4 text-[10px] font-mono tracking-[0.1em]">
                  <Link
                    to="/login"
                    className="text-red-400/60 hover:text-red-400/90 transition-colors duration-200"
                  >
                    Already have an account? Authenticate
                  </Link>
                </div>
              </motion.div>
            )}

            {/* Holographic line bottom */}
            <div className="absolute bottom-0 left-[10%] right-[10%] h-[1px] bg-gradient-to-r from-transparent via-red-500/30 to-transparent" />
          </motion.div>

          {/* Subtle bottom text */}
          {!isSuccess && (
            <motion.p
              variants={itemVariants}
              className="text-center mt-4 font-mono text-[8px] tracking-[0.25em] text-red-400/20"
            >
              ARES // CLASSIFIED FACILITY NETWORK // LEVEL V
            </motion.p>
          )}
        </motion.div>
      </div>
    </motion.main>
  );
}

// ---------------------------------------------------------------------------
// PasswordCheck Sub-component
// ---------------------------------------------------------------------------

function PasswordCheck({ label, passed }: { label: string; passed: boolean }) {
  return (
    <div className="flex items-center gap-2 font-mono text-[9px] tracking-[0.1em]">
      <span
        className={`transition-colors duration-300 ${
          passed ? "text-green-400/70" : "text-red-400/50"
        }`}
      >
        {passed ? "✓" : "○"}
      </span>
      <span
        className={`transition-colors duration-300 ${
          passed ? "text-green-400/50" : "text-[#8d8d8d]/40"
        }`}
      >
        {label}
      </span>
    </div>
  );
}
