import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Mail, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { updateProfile, getErrorMessage } from "@/services/api";
import { showToast } from "@/components/ui/Toast";

interface EditProfileModalProps {
  open: boolean;
  onClose: () => void;
  currentUsername: string;
  currentEmail: string;
  onUpdated: (username: string, email: string) => void;
}

interface FormValues {
  username: string;
  email: string;
}

export default function EditProfileModal({
  open,
  onClose,
  currentUsername,
  currentEmail,
  onUpdated,
}: EditProfileModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { username: currentUsername, email: currentEmail },
  });

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      const payload: { username?: string; email?: string } = {};
      if (values.username !== currentUsername)
        payload.username = values.username;
      if (values.email !== currentEmail) payload.email = values.email;

      if (Object.keys(payload).length === 0) {
        showToast("error", "No changes to save");
        setIsSubmitting(false);
        return;
      }

      const response = await updateProfile(payload);
      const updatedUser = response.data?.user;
      if (updatedUser) {
        onUpdated(updatedUser.username, updatedUser.email);
        localStorage.setItem("current_user", JSON.stringify(updatedUser));
      }
      showToast("success", "Profile updated successfully");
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
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="relative w-full max-w-md rounded-xl border border-cyan-800/40 bg-[#0a0a0a] p-6 shadow-2xl"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-cyan-400" />
                <h2 className="font-orbitron text-sm tracking-[0.15em] text-slate-100">
                  EDIT PROFILE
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
              {/* Username */}
              <div>
                <label className="block font-mono text-[10px] tracking-[0.15em] text-slate-500 mb-1.5 uppercase">
                  Username
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
                  <input
                    type="text"
                    {...register("username", {
                      required: "Username is required",
                      minLength: { value: 3, message: "Min 3 characters" },
                      maxLength: { value: 20, message: "Max 20 characters" },
                      pattern: {
                        value: /^[a-zA-Z0-9_]+$/,
                        message: "Letters, numbers, underscores only",
                      },
                    })}
                    className="w-full bg-black/60 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 font-mono text-sm text-slate-200 placeholder:text-slate-600 outline-none focus:border-cyan-700/50 transition-colors"
                  />
                </div>
                {errors.username && (
                  <p className="font-mono text-[9px] text-red-400/70 mt-1">
                    {errors.username.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block font-mono text-[10px] tracking-[0.15em] text-slate-500 mb-1.5 uppercase">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
                  <input
                    type="email"
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: "Invalid email format",
                      },
                    })}
                    className="w-full bg-black/60 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 font-mono text-sm text-slate-200 placeholder:text-slate-600 outline-none focus:border-cyan-700/50 transition-colors"
                  />
                </div>
                {errors.email && (
                  <p className="font-mono text-[9px] text-red-400/70 mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-lg bg-cyan-700/30 border border-cyan-700/50 font-orbitron text-xs tracking-[0.15em] text-cyan-300 hover:bg-cyan-700/50 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    SAVING...
                  </>
                ) : (
                  "SAVE CHANGES"
                )}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
