import { motion } from "framer-motion";

interface AnimatedButtonProps {
  children: React.ReactNode;
  variant: "primary" | "secondary";
  onClick?: () => void;
  className?: string;
}

export default function AnimatedButton({
  children,
  variant,
  onClick,
  className = "",
}: AnimatedButtonProps) {
  const base =
    "relative px-8 py-3 font-orbitron text-sm tracking-[0.15em] uppercase transition-all duration-300 cursor-pointer select-none";

  const variants = {
    primary:
      "bg-[#111] border border-[#7b0000] text-[#eeeeee] shadow-[0_0_10px_rgba(255,27,27,0.15)] hover:shadow-[0_0_25px_rgba(255,27,27,0.35)] hover:border-[#ff1b1b] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none",
    secondary:
      "bg-transparent border border-[#8d8d8d]/40 text-[#8d8d8d] hover:border-[#ff1b1b]/50 hover:text-[#eeeeee] hover:shadow-[0_0_15px_rgba(255,27,27,0.1)]",
  };

  return (
    <motion.button
      className={`${base} ${variants[variant]} ${className}`}
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
    >
      {/* Subtle glow line on hover */}
      <span className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-red-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      {children}
    </motion.button>
  );
}
