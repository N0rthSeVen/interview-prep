import type { Banner } from "@/lib/use-banner";

export function StatusBanner({ banner }: { banner: Banner }) {
  if (!banner) return null;
  return (
    <div
      role="status"
      className={`mt-4 rounded-md px-4 py-2 text-sm ${
        banner.type === "success"
          ? "bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-300"
          : "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-300"
      }`}
    >
      {banner.text}
    </div>
  );
}
