export function AmbientBackdrop({ variant = "default" }: { variant?: "default" | "subtle" | "intense" }) {
  const primaryAlpha = variant === "intense" ? 0.075 : variant === "subtle" ? 0.035 : 0.055;
  const secondaryAlpha = variant === "intense" ? 0.065 : variant === "subtle" ? 0.03 : 0.045;

  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0"
      aria-hidden="true"
      style={{
        backgroundImage: [
          "linear-gradient(to bottom, rgba(10,10,10,0.3) 0%, transparent 25%, transparent 75%, rgba(10,10,10,0.3) 100%)",
          `radial-gradient(440px circle at 10% 10%, rgba(137,170,204,${primaryAlpha}) 0%, rgba(78,133,191,${primaryAlpha * 0.45}) 45%, transparent 72%)`,
          `radial-gradient(480px circle at 90% 90%, rgba(78,133,191,${secondaryAlpha}) 0%, rgba(137,170,204,${secondaryAlpha * 0.4}) 50%, transparent 72%)`,
          "linear-gradient(to right, rgba(137, 170, 204, 0.022) 1px, transparent 1px)",
          "linear-gradient(to bottom, rgba(137, 170, 204, 0.022) 1px, transparent 1px)",
        ].join(", "),
        backgroundSize: "100% 100%, 100% 100%, 100% 100%, 64px 64px, 64px 64px",
      }}
    >
      {variant !== "subtle" ? (
        <>
          <span className="hidden md:block ambient-mote top-[16%] left-[12%]" style={{ animationDelay: "0s" }} />
          <span className="hidden md:block ambient-mote bottom-[24%] right-[16%]" style={{ animationDelay: "2.2s" }} />
          <svg
            viewBox="0 0 240 240"
            className="hidden md:block absolute top-10 right-[6%] w-48 h-48 opacity-[0.09] animate-orbit-slow text-[#89AACC]"
            fill="none"
          >
            <circle cx="120" cy="120" r="108" stroke="currentColor" strokeWidth="0.75" strokeDasharray="4 10" />
            <circle cx="120" cy="120" r="76" stroke="rgba(78,133,191,0.55)" strokeWidth="0.75" strokeDasharray="18 14" />
            <circle cx="120" cy="12" r="2.5" fill="#89AACC" />
          </svg>
        </>
      ) : null}
    </div>
  );
}
