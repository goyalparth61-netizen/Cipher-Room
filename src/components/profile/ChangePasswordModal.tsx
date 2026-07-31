import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { changePassword, getErrorMessage } from "@/services/api";
import { showToast } from "@/components/ui/Toast";

interface ChangePasswordModalProps {
  open: boolean;
  onClose: () => void;
}

interface FormValues {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

export default function ChangePasswordModal({
  open,
  onClose,
}: ChangePasswordModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>();

  const newPassword = watch("new_password");

  const passwordChecks = {
    minLength: (newPassword?.length ?? 0) >= 8,
    hasUpper: /[A-Z]/.test(newPassword ?? ""),
    hasLower: /[a-z]/.test(newPassword ?? ""),
    hasNumber: /\d/.test(newPassword ?? ""),
  };

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      await changePassword({
        current_password: values.current_password,
        new_password: values.new_password,
      });
      showToast("success", "Password changed successfully");
      onClose();
    } catch (err) {
      showToast("error", getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            className="relative w-full max-w-md rounded-xl border border-cyan-800/40 bg-[#0a0a0a] p-6 shadow-2xl"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Lock className="w-4 h-4 text-cyan-400" />
                <h2 className="font-orbitron text-sm tracking-[0.15em] text-slate-100">
                  CHANGE PASSWORD
                </h2>
              </div>
              <button
                onClick={onClose}
                className="text-slate-500 hover:text-slate-300 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Current Password */}
              <div>
                <label className="block font-mono text-[10px] tracking-[0.15em] text-slate-500 mb-1.5 uppercase">
                  Current Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
                  <input
                    type={showCurrent ? "text" : "password"}
                    {...register("current_password", {
                      required: "Current password is required",
                    })}
                    className="w-full bg-black/60 border border-slate-800 rounded-lg pl-10 pr-10 py-2.5 font-mono text-sm text-slate-200 placeholder:text-slate-600 outline-none focus:border-cyan-700/50 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400"
                  >
                    {showCurrent ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                {errors.current_password && (
                  <p className="font-mono text-[9px] text-red-400/70 mt-1">
                    {errors.current_password.message}
                  </p>
                )}
              </div>

              {/* New Password */}
              <div>
                <label className="block font-mono text-[10px] tracking-[0.15em] text-slate-500 mb-1.5 uppercase">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
                  <input
                    type={showNew ? "text" : "password"}
                    {...register("new_password", {
                      required: "New password is required",
                      minLength: {
                        value: 8,
                        message: "Min 8 characters",
                      },
                      validate: {
                        hasUpper: (v) =>
                          /[A-Z]/.test(v) || "Must contain uppercase letter",
                        hasLower: (v) =>
                          /[a-z]/.test(v) || "Must contain lowercase letter",
                        hasNumber: (v) =>
                          /\d/.test(v) || "Must contain a number",
                      },
                    })}
                    className="w-full bg-black/60 border border-slate-800 rounded-lg pl-10 pr-10 py-2.5 font-mono text-sm text-slate-200 placeholder:text-slate-600 outline-none focus:border-cyan-700/50 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400"
                  >
                    {showNew ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                {errors.new_password && (
                  <p className="font-mono text-[9px] text-red-400/70 mt-1">
                    {errors.new_password.message}
                  </p>
                )}
                {newPassword && (
                  <div className="mt-2 space-y-1">
                    {Object.entries(passwordChecks).map(([key, passed]) => (
                      <div
                        key={key}
                        className="flex items-center gap-2 font-mono text-[9px]"
                      >
                        <span
                          className={
                            passed ? "text-emerald-400/70" : "text-slate-600"
                          }
                        >
                          {passed ? "✓" : "○"}
                        </span>
                        <span
                          className={
                            passed ? "text-emerald-400/50" : "text-slate-600"
                          }
                        >
                          {key === "minLength" && "8+ characters"}
                          {key === "hasUpper" && "Uppercase letter"}
                          {key === "hasLower" && "Lowercase letter"}
                          {key === "hasNumber" && "Number"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block font-mono text-[10px] tracking-[0.15em] text-slate-500 mb-1.5 uppercase">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
                  <input
                    type="password"
                    {...register("confirm_password", {
                      required: "Please confirm your password",
                      validate: (v) =>
                        v === newPassword || "Passwords do not match",
                    })}
                    className="w-full bg-black/60 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 font-mono text-sm text-slate-200 placeholder:text-slate-600 outline-none focus:border-cyan-700/50 transition-colors"
                  />
                </div>
                {errors.confirm_password && (
                  <p className="font-mono text-[9px] text-red-400/70 mt-1">
                    {errors.confirm_password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-lg bg-cyan-700/30 border border-cyan-700/50 font-orbitron text-xs tracking-[0.15em] text-cyan-300 hover:bg-cyan-700/50 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    UPDATING...
                  </>
                ) : (
                  "UPDATE PASSWORD"
                )}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
