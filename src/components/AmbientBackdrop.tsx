export function AmbientBackdrop({ variant = "default" }: { variant?: "default" | "subtle" | "intense" }) {
  const op1 = variant === "intense" ? "opacity-40" : variant === "subtle" ? "opacity-25" : "opacity-35";
  const op2 = variant === "intense" ? "opacity-35" : variant === "subtle" ? "opacity-20" : "opacity-30";

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0" aria-hidden="true">
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(137, 170, 204, 0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(137, 170, 204, 0.35) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />
      <div
        className={`absolute -top-24 -left-20 w-[440px] h-[440px] rounded-full ${op1}`}
        style={{
          background:
            "radial-gradient(circle, rgba(6,182,212,0.22) 0%, rgba(137,170,204,0.12) 45%, transparent 72%)",
        }}
      />
      <div
        className={`absolute -bottom-24 -right-20 w-[480px] h-[480px] rounded-full ${op2}`}
        style={{
          background:
            "radial-gradient(circle, rgba(139,92,246,0.2) 0%, rgba(78,133,191,0.12) 50%, transparent 72%)",
        }}
      />
      <span className="hidden md:block ambient-mote top-[16%] left-[12%]" style={{ animationDelay: "0s" }} />
      <span className="hidden md:block ambient-mote bottom-[24%] right-[16%]" style={{ animationDelay: "2.2s" }} />
      {/* Minimal geometric orbital ring in corner whitespace */}
      <svg
        viewBox="0 0 240 240"
        className="hidden md:block absolute top-10 right-[6%] w-48 h-48 opacity-[0.14] animate-orbit-slow text-[#89AACC]"
        fill="none"
      >
        <circle cx="120" cy="120" r="108" stroke="currentColor" strokeWidth="0.75" strokeDasharray="4 10" />
        <circle cx="120" cy="120" r="76" stroke="rgba(139,92,246,0.7)" strokeWidth="0.75" strokeDasharray="18 14" />
        <circle cx="120" cy="12" r="2.5" fill="#06b6d4" />
      </svg>
      <svg
        viewBox="0 0 200 200"
        className="hidden lg:block absolute bottom-8 left-[5%] w-40 h-40 opacity-[0.11] animate-orbit-reverse text-[#4E85BF]"
        fill="none"
      >
        <circle cx="100" cy="100" r="88" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 12" />
        <circle cx="100" cy="12" r="2" fill="#8b5cf6" />
      </svg>
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/30 via-transparent to-[#0a0a0a]/30" />
    </div>
  );
}
