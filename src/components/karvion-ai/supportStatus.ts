export interface SupportDeskStatus {
  mode: "online" | "after_hours" | "maintenance";
  shortLabel: string;
  subtitle: string;
  dotClass: string;
}

/**
 * Computes honest India business-hours availability (Mon-Sat, 09:30-19:00 IST)
 * without claiming live human chat when the desk is offline.
 */
export function getSupportDeskStatus(maintenanceMode: boolean): SupportDeskStatus {
  if (maintenanceMode) {
    return {
      mode: "maintenance",
      shortLabel: "Maintenance",
      subtitle: "Your Engineering Support Desk · Limited mode",
      dotClass: "bg-amber-400",
    };
  }

  try {
    const now = new Date();
    const istString = now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
    const istDate = new Date(istString);
    const day = istDate.getDay();
    const minutes = istDate.getHours() * 60 + istDate.getMinutes();
    const isWorkingDay = day >= 1 && day <= 6;
    const isBusinessHours = isWorkingDay && minutes >= 9 * 60 + 30 && minutes < 19 * 60;

    if (isBusinessHours) {
      return {
        mode: "online",
        shortLabel: "Team Active (IST)",
        subtitle: "Your Engineering Support Desk",
        dotClass: "bg-emerald-500",
      };
    }
  } catch {
    // Fallback cleanly if timezone API unavailable
  }

  return {
    mode: "after_hours",
    shortLabel: "Support Desk",
    subtitle: "Your Engineering Support Desk",
    dotClass: "bg-[#89AACC]",
  };
}

export function formatMessageTimestamp(iso?: string): string {
  try {
    const d = iso ? new Date(iso) : new Date();
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}
