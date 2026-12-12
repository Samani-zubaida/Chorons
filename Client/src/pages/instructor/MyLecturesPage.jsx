import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, RotateCcw } from "lucide-react";
import { instructorAPI } from "../../services/api";
import DataTable from "../../components/DataTable";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import {
  formatLectureDate,
  formatTime12h,
  getErrorMessage,
  getTodayUtcDate,
  toUtcDateInputValue,
} from "../../utils/formatters";

const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "upcoming", label: "Upcoming" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

export default function MyLecturesPage() {
  const [lectures, setLectures] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadLectures() {
      setLoading(true);
      setError("");
      try {
        const res = await instructorAPI.getLectures();
        setLectures(res.data?.data || []);
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load your lectures."));
      } finally {
        setLoading(false);
      }
    }

    loadLectures();
  }, []);

  if (loading) {
    return <LoadingSpinner fullPage label="Loading your lectures..." />;
  }

  const today = getTodayUtcDate();
  const filteredLectures = lectures
    .filter((lec) => {
      const lecDate = toUtcDateInputValue(lec.date);
      if (dateFilter && lecDate !== dateFilter) return false;

      if (statusFilter === "upcoming") {
        return lec.status === "scheduled" && lecDate >= today;
      }
      if (statusFilter === "completed") return lec.status === "completed";
      if (statusFilter === "cancelled") return lec.status === "cancelled";
      return true;
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const hasFilters = statusFilter !== "all" || Boolean(dateFilter);

  const columns = [
    {
      key: "course",
      label: "Course",
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.course?.image ? (
            <img
              src={row.course.image}
              alt={row.course.name}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="h-10 w-14 shrink-0 rounded border border-[#D4D0C4] object-cover"
            />
          ) : (
            <div className="flex h-10 w-14 shrink-0 items-center justify-center rounded bg-[#DBD8CD]/45 text-[#334E41]">
              <BookOpen className="h-4 w-4" />
            </div>
          )}
          <div>
            <p className="font-medium text-[#334E41]">
              {row.course?.name || "—"}
            </p>
            <p className="text-xs text-[#636963]">{row.course?.level || ""}</p>
          </div>
        </div>
      ),
    },
    {
      key: "batch",
      label: "Batch",
      render: (row) => (
        <span className="whitespace-nowrap text-[#636963]">
          {row.batch?.batchName || "—"}
        </span>
      ),
    },
    {
      key: "date",
      label: "Date",
      render: (row) => (
        <span
          className={`whitespace-nowrap font-medium tabular-nums ${
            row.status === "cancelled"
              ? "text-[#636963] line-through"
              : "text-[#334E41]"
          }`}
        >
          {formatLectureDate(row.date)}
        </span>
      ),
    },
    {
      key: "startTime",
      label: "Start Time",
      render: (row) => (
        <span className="whitespace-nowrap tabular-nums text-[#636963]">
          {formatTime12h(row.startTime)}
        </span>
      ),
    },
    {
      key: "endTime",
      label: "End Time",
      render: (row) => (
        <span className="whitespace-nowrap tabular-nums text-[#636963]">
          {formatTime12h(row.endTime)}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "actions",
      label: "Details",
      render: (row) => (
        <Link
          to={`/instructor/lectures/${row._id}`}
          className="rounded-md border border-[#D4D0C4] bg-white px-3 py-1.5 text-xs font-medium text-[#334E41] hover:bg-[#DBD8CD]/40"
        >
          View
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      <div>
        <h2 className="text-xl font-semibold text-[#334E41]">
          My Assigned Lectures
        </h2>
        <p className="mt-1 text-sm text-[#636963]">
          Filter your teaching schedule by status or calendar date.
        </p>
      </div>

      <div className="flex flex-col gap-4 rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[#636963]">
            Status
          </p>
          <div className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === tab.key
                    ? "bg-[#3B5B40] text-white"
                    : "border border-[#D4D0C4] bg-white text-[#2D312E] hover:bg-[#DBD8CD]/40"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label
              htmlFor="my-date"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#636963]"
            >
              Date
            </label>
            <input
              id="my-date"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="rounded-md border border-[#D4D0C4] bg-white px-3 py-1.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
            />
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter("all");
                setDateFilter("");
              }}
              className="inline-flex items-center gap-1 rounded-md border border-[#D4D0C4] bg-white px-3 py-1.5 text-xs font-medium text-[#334E41] hover:bg-[#DBD8CD]/40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredLectures}
        ariaLabel="My assigned lectures"
        emptyMessage={
          hasFilters
            ? "No lectures match your current filter selection."
            : "You have no lectures assigned yet."
        }
      />
    </div>
  );
}
