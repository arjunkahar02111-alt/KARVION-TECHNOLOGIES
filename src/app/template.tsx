import React from "react";

/**
 * Featherweight GPU-only route transition wrapper applied across all App Router pages.
 * Keeps SSR output immediately visible (opacity starts at 0.94) with zero hydration mismatch.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-glide-in">{children}</div>;
}
