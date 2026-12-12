import { useState } from "react";

export default function Avatar({ name = "", src = "", size = "md" }) {
  const [imgError, setImgError] = useState(false);

  const sizeClasses = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-14 w-14 text-base",
  }[size];

  const initials = (name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name || "User avatar"}
        onError={() => setImgError(true)}
        className={`${sizeClasses} shrink-0 rounded-full border border-[#D4D0C4] object-cover bg-[#DBD8CD]/40`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${sizeClasses} inline-flex shrink-0 items-center justify-center rounded-full border border-[#588158]/40 bg-[#588158] font-medium text-white`}
    >
      {initials || "U"}
    </span>
  );
}
