import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

export default function Modal({ isOpen, onClose, title, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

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

  function isOutside(event, dialog) {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  }

  // Fallback for browsers without <dialog closedby="any">
  function handlePointerDown(event) {
    if ("closedBy" in HTMLDialogElement.prototype) return;
    pressedOutsideRef.current = dialogRef.current
      ? isOutside(event, dialogRef.current)
      : false;
  }

  function handlePointerUp(event) {
    if ("closedBy" in HTMLDialogElement.prototype) return;
    if (
      pressedOutsideRef.current &&
      dialogRef.current &&
      isOutside(event, dialogRef.current)
    ) {
      dialogRef.current.close();
    }
    pressedOutsideRef.current = false;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      closedby="any"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-0 text-[#2D312E] shadow-lg"
    >
      <div className="flex items-center justify-between border-b border-[#D4D0C4] bg-[#DBD8CD]/35 px-5 py-4">
        <h1 id={titleId} className="text-base font-semibold text-[#334E41]">
          {title}
        </h1>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close dialog"
          className="rounded-md p-1.5 text-[#636963] hover:bg-[#DBD8CD]/50 hover:text-[#334E41]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}
