"use client";

import { motion } from "framer-motion";

export function AmbientBackdrop({ variant = "default" }: { variant?: "default" | "subtle" | "intense" }) {
  const op1 = variant === "intense" ? "opacity-30" : variant === "subtle" ? "opacity-15" : "opacity-25";
  const op2 = variant === "intense" ? "opacity-25" : variant === "subtle" ? "opacity-10" : "opacity-20";

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0" aria-hidden="true">
      <div
        className="absolute inset-0 opacity-[0.045] animate-grid-drift"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(137, 170, 204, 0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(137, 170, 204, 0.35) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />
      <motion.div
        animate={{ x: [0, 45, -20, 0], y: [0, 30, -25, 0], scale: [1, 1.12, 0.96, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute -top-28 -left-24 w-[420px] h-[420px] rounded-full blur-[120px] ${op1}`}
        style={{
          background:
            "radial-gradient(circle, rgba(137,170,204,0.45) 0%, rgba(78,133,191,0.18) 45%, transparent 75%)",
        }}
      />
      <motion.div
        animate={{ x: [0, -40, 25, 0], y: [0, -35, 20, 0], scale: [1, 0.94, 1.1, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute -bottom-32 -right-24 w-[460px] h-[460px] rounded-full blur-[130px] ${op2}`}
        style={{
          background:
            "radial-gradient(circle, rgba(78,133,191,0.45) 0%, rgba(137,170,204,0.16) 50%, transparent 75%)",
        }}
      />
      <span className="ambient-mote top-[18%] left-[14%]" style={{ animationDelay: "0s" }} />
      <span className="ambient-mote top-[32%] right-[18%]" style={{ animationDelay: "2.5s" }} />
      <span className="ambient-mote bottom-[24%] left-[26%]" style={{ animationDelay: "4.5s" }} />
      <span className="ambient-mote bottom-[18%] right-[24%]" style={{ animationDelay: "1.5s" }} />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-transparent to-[#0a0a0a] opacity-80" />
    </div>
  );
}
