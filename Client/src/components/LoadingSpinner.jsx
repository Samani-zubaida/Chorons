import { Loader2 } from "lucide-react";

export default function LoadingSpinner({ label = "Loading...", fullPage = false }) {
  const wrapperClass = fullPage
    ? "flex min-h-[60vh] flex-col items-center justify-center gap-3 p-8"
    : "flex flex-col items-center justify-center gap-2 py-12";

  return (
    <div className={wrapperClass} role="status" aria-live="polite">
      <Loader2 className="h-6 w-6 animate-spin text-[#3B5B40]" aria-hidden="true" />
      <p className="text-sm text-[#636963]">{label}</p>
    </div>
  );
}
