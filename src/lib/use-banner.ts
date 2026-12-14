import { useEffect, useState } from "react";

export type Banner = { type: "success" | "error"; text: string } | null;

export function useBanner(durationMs = 4000) {
  const [banner, setBanner] = useState<Banner>(null);

  useEffect(() => {
    if (!banner) return;
    const timer = setTimeout(() => setBanner(null), durationMs);
    return () => clearTimeout(timer);
  }, [banner, durationMs]);

  return { banner, setBanner };
}
