import { useEffect, useId, useRef } from "react";
import { AlertTriangle } from "lucide-react";

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  message = "Are you sure you want to continue?",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  loading = false,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClose]);

  const btnStyle =
    variant === "danger"
      ? "bg-[#B42318] hover:bg-[#912018] text-white"
      : "bg-[#3B5B40] hover:bg-[#334E41] text-white";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descId}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-6 text-[#2D312E] shadow-lg"
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
            variant === "danger"
              ? "bg-red-50 text-[#B42318]"
              : "bg-[#DBD8CD]/60 text-[#334E41]"
          }`}
        >
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div>
          <h1 id={titleId} className="text-base font-semibold text-[#334E41]">
            {title}
          </h1>
          <p id={descId} className="mt-1.5 text-sm text-[#636963]">
            {message}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          autoFocus
          disabled={loading}
          onClick={() => dialogRef.current?.close()}
          className="rounded-md border border-[#D4D0C4] bg-white px-4 py-2 text-sm font-medium text-[#2D312E] hover:bg-[#F4F2EC] disabled:opacity-60"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onConfirm}
          className={`rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60 ${btnStyle}`}
        >
          {loading ? "Processing..." : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
