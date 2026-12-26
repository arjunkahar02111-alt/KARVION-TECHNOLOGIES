export function AmbientBackdrop({ variant = "default" }: { variant?: "default" | "subtle" | "intense" }) {
  const alpha = variant === "intense" ? 0.06 : variant === "subtle" ? 0.025 : 0.04;

  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0"
      aria-hidden="true"
      style={{
        backgroundImage: `radial-gradient(700px circle at 18% 0%, rgba(59,130,246,${alpha}) 0%, transparent 65%)`,
      }}
    />
  );
}
