const STATUS_STYLES = {
  scheduled: "border-[#588158]/35 bg-[#588158]/15 text-[#334E41]",
  completed: "border-[#A4B18B]/60 bg-[#A4B18B]/25 text-[#334E41]",
  cancelled: "border-red-200 bg-red-50/80 text-[#991B1B] line-through",
  available: "border-[#588158]/35 bg-[#588158]/15 text-[#334E41]",
  booked: "border-[#D4D0C4] bg-[#DBD8CD]/60 text-[#334E41]",
};

const STATUS_LABELS = {
  scheduled: "Scheduled",
  completed: "Completed",
  cancelled: "Cancelled",
  available: "Available",
  booked: "Booked",
};

export default function StatusBadge({ status }) {
  const key = (status || "").toLowerCase();
  const styles =
    STATUS_STYLES[key] || "border-[#D4D0C4] bg-[#F4F2EC] text-[#334E41]";
  const label = STATUS_LABELS[key] || status || "Unknown";

  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${styles}`}
    >
      {label}
    </span>
  );
}
