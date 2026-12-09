"use client";

import { motion } from "framer-motion";

export function AmbientBackdrop({ variant = "default" }: { variant?: "default" | "subtle" | "intense" }) {
  const op1 = variant === "intense" ? "opacity-45" : variant === "subtle" ? "opacity-28" : "opacity-38";
  const op2 = variant === "intense" ? "opacity-40" : variant === "subtle" ? "opacity-24" : "opacity-32";

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0" aria-hidden="true">
      <div
        className="absolute inset-0 opacity-[0.075] animate-grid-drift"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(137, 170, 204, 0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(137, 170, 204, 0.35) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />
      <motion.div
        animate={{ x: [0, 45, -20, 0], y: [0, 30, -25, 0], scale: [1, 1.12, 0.96, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute -top-24 -left-20 w-[440px] h-[440px] rounded-full blur-[120px] ${op1}`}
        style={{
          background:
            "radial-gradient(circle, rgba(6,182,212,0.42) 0%, rgba(137,170,204,0.28) 45%, transparent 75%)",
        }}
      />
      <motion.div
        animate={{ x: [0, -40, 25, 0], y: [0, -35, 20, 0], scale: [1, 0.94, 1.1, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute -bottom-24 -right-20 w-[480px] h-[480px] rounded-full blur-[130px] ${op2}`}
        style={{
          background:
            "radial-gradient(circle, rgba(139,92,246,0.38) 0%, rgba(78,133,191,0.24) 50%, transparent 75%)",
        }}
      />
      <span className="ambient-mote top-[16%] left-[12%]" style={{ animationDelay: "0s" }} />
      <span className="ambient-mote top-[28%] right-[16%]" style={{ animationDelay: "2.2s" }} />
      <span className="ambient-mote top-[52%] left-[8%]" style={{ animationDelay: "3.8s" }} />
      <span className="ambient-mote bottom-[24%] left-[26%]" style={{ animationDelay: "4.5s" }} />
      <span className="ambient-mote bottom-[18%] right-[22%]" style={{ animationDelay: "1.4s" }} />
      <span className="ambient-mote top-[64%] right-[10%]" style={{ animationDelay: "5.2s" }} />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/65 via-transparent to-[#0a0a0a]/65" />
    </div>
  );
}
