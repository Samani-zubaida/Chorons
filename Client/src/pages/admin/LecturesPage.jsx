import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Ban,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Edit,
  Plus,
  RotateCcw,
  Table2,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { adminAPI } from "../../services/api";
import DataTable from "../../components/DataTable";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import ConfirmDialog from "../../components/ConfirmDialog";
import Avatar from "../../components/Avatar";
import {
  formatLectureDate,
  formatTime12h,
  getErrorMessage,
  toUtcDateInputValue,
} from "../../utils/formatters";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function LecturesPage() {
  const [lectures, setLectures] = useState([]);
  const [courses, setCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);

  const [courseFilter, setCourseFilter] = useState("");
  const [instructorFilter, setInstructorFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [viewMode, setViewMode] = useState("table");

  const now = new Date();
  const [calendarYear, setCalendarYear] = useState(now.getUTCFullYear());
  const [calendarMonth, setCalendarMonth] = useState(now.getUTCMonth());

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function loadOptions() {
      try {
        const [courseRes, instRes] = await Promise.all([
          adminAPI.getCourses(),
          adminAPI.getInstructors(),
        ]);
        setCourses(courseRes.data?.data || []);
        setInstructors(instRes.data?.data || []);
      } catch {
        // Main fetch handles errors
      }
    }
    loadOptions();
  }, []);

  async function loadLectures() {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (courseFilter) params.course = courseFilter;
      if (instructorFilter) params.instructor = instructorFilter;
      if (dateFilter) params.date = dateFilter;
      if (statusFilter) params.status = statusFilter;

      const res = await adminAPI.getLectures(params);
      const list = res.data?.data || [];
      setLectures(list);

      if (dateFilter) {
        const d = new Date(`${dateFilter}T00:00:00.000Z`);
        if (!Number.isNaN(d.getTime())) {
          setCalendarYear(d.getUTCFullYear());
          setCalendarMonth(d.getUTCMonth());
        }
      }
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load lecture schedule."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLectures();
  }, [courseFilter, instructorFilter, dateFilter, statusFilter]);

  function resetFilters() {
    setCourseFilter("");
    setInstructorFilter("");
    setDateFilter("");
    setStatusFilter("");
  }

  function changeMonth(offset) {
    const next = new Date(Date.UTC(calendarYear, calendarMonth + offset, 1));
    setCalendarYear(next.getUTCFullYear());
    setCalendarMonth(next.getUTCMonth());
  }

  async function handleCancelLecture() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await adminAPI.cancelLecture(cancelTarget._id);
      toast.success("Lecture cancelled. Instructor's date slot is now free.");
      setCancelTarget(null);
      loadLectures();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to cancel lecture."));
    } finally {
      setCancelling(false);
    }
  }

  async function handleDeleteLecture() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminAPI.deleteLecture(deleteTarget._id);
      toast.success("Lecture deleted");
      setDeleteTarget(null);
      loadLectures();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete lecture."));
    } finally {
      setDeleting(false);
    }
  }

  const hasFilters = courseFilter || instructorFilter || dateFilter || statusFilter;

  const columns = [
    {
      key: "course",
      label: "Course",
      render: (row) => (
        <div className={row.status === "cancelled" ? "opacity-60" : ""}>
          <p className="font-medium text-[#334E41]">
            {row.course?.name || "—"}
          </p>
          <p className="text-xs text-[#636963]">{row.course?.level || ""}</p>
        </div>
      ),
    },
    {
      key: "batch",
      label: "Batch",
      render: (row) => (
        <span
          className={`text-[#636963] whitespace-nowrap ${
            row.status === "cancelled" ? "opacity-60" : ""
          }`}
        >
          {row.batch?.batchName || "—"}
        </span>
      ),
    },
    {
      key: "instructor",
      label: "Instructor",
      render: (row) => (
        <div
          className={`flex items-center gap-2.5 whitespace-nowrap ${
            row.status === "cancelled" ? "opacity-60" : ""
          }`}
        >
          <Avatar
            name={row.instructor?.name}
            src={row.instructor?.profileImage}
            size="sm"
          />
          <span className="font-medium text-[#2D312E]">
            {row.instructor?.name || "—"}
          </span>
        </div>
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
      label: "Start",
      render: (row) => (
        <span className="whitespace-nowrap tabular-nums text-[#636963]">
          {formatTime12h(row.startTime)}
        </span>
      ),
    },
    {
      key: "endTime",
      label: "End",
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
      label: "Actions",
      render: (row) => (
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <Link
            to={`/admin/lectures/${row._id}/edit`}
            className="inline-flex items-center gap-1 rounded-md border border-[#D4D0C4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#334E41] hover:bg-[#DBD8CD]/40"
          >
            <Edit className="h-3.5 w-3.5" />
            <span>Edit</span>
          </Link>
          {row.status !== "cancelled" && (
            <button
              type="button"
              onClick={() => setCancelTarget(row)}
              className="inline-flex items-center gap-1 rounded-md border border-[#D4D0C4] bg-[#DBD8CD]/45 px-2.5 py-1.5 text-xs font-medium text-[#334E41] hover:bg-[#DBD8CD]"
            >
              <Ban className="h-3.5 w-3.5" />
              <span>Cancel</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            aria-label="Delete lecture"
            className="inline-flex items-center rounded-md border border-red-200 bg-white px-2 py-1.5 text-xs font-medium text-[#991B1B] hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  // Build calendar cells for selected UTC month
  const firstDayWeekday = new Date(
    Date.UTC(calendarYear, calendarMonth, 1)
  ).getUTCDay();
  const daysInMonth = new Date(
    Date.UTC(calendarYear, calendarMonth + 1, 0)
  ).getUTCDate();
  const monthLabel = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(calendarYear, calendarMonth, 1)));

  const lecturesByDay = {};
  for (const lec of lectures) {
    const key = toUtcDateInputValue(lec.date);
    if (!lecturesByDay[key]) lecturesByDay[key] = [];
    lecturesByDay[key].push(lec);
  }

  const calendarCells = [];
  for (let i = 0; i < firstDayWeekday; i += 1) {
    calendarCells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = `${calendarYear}-${String(calendarMonth + 1).padStart(
      2,
      "0"
    )}-${String(day).padStart(2, "0")}`;
    calendarCells.push({ day, key, items: lecturesByDay[key] || [] });
  }

  return (
    <div className="space-y-6">
      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#334E41]">
            Lecture Schedule
          </h2>
          <p className="mt-1 text-sm text-[#636963]">
            One active lecture per instructor per calendar date.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-md border border-[#D4D0C4] bg-[#FCFBF8] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === "table"
                  ? "bg-[#334E41] text-white"
                  : "text-[#636963] hover:text-[#334E41]"
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>Table</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("calendar")}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === "calendar"
                  ? "bg-[#334E41] text-white"
                  : "text-[#636963] hover:text-[#334E41]"
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              <span>Calendar</span>
            </button>
          </div>

          <Link
            to="/admin/lectures/add"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#3B5B40] px-4 py-2 text-sm font-medium text-white hover:bg-[#334E41]"
          >
            <Plus className="h-4 w-4" />
            <span>Schedule Lecture</span>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="filter-course"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#636963]"
            >
              Course
            </label>
            <select
              id="filter-course"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3 py-2 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
            >
              <option value="">All Courses</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-instructor"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#636963]"
            >
              Instructor
            </label>
            <select
              id="filter-instructor"
              value={instructorFilter}
              onChange={(e) => setInstructorFilter(e.target.value)}
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3 py-2 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
            >
              <option value="">All Instructors</option>
              {instructors.map((i) => (
                <option key={i._id} value={i._id}>
                  {i.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-date"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#636963]"
            >
              Date
            </label>
            <input
              id="filter-date"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3 py-2 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="filter-status"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#636963]"
            >
              Status
            </label>
            <select
              id="filter-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3 py-2 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="scheduled">Scheduled</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {hasFilters && (
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3B5B40] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset filters</span>
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading scheduled lectures..." />
      ) : viewMode === "table" ? (
        <DataTable
          columns={columns}
          data={lectures}
          ariaLabel="Scheduled lectures"
          emptyMessage={
            hasFilters
              ? "No lectures match your active filters."
              : "No lectures scheduled yet."
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-[#D4D0C4] bg-[#FCFBF8]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4D0C4] bg-[#DBD8CD]/40 px-4 py-3">
            <h3 className="text-base font-semibold text-[#334E41]">
              {monthLabel}
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
                className="rounded border border-[#D4D0C4] bg-white p-1.5 text-[#334E41] hover:bg-[#F4F2EC]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const d = new Date();
                  setCalendarYear(d.getUTCFullYear());
                  setCalendarMonth(d.getUTCMonth());
                }}
                className="rounded border border-[#D4D0C4] bg-white px-2.5 py-1 text-xs font-medium text-[#334E41] hover:bg-[#F4F2EC]"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                className="rounded border border-[#D4D0C4] bg-white p-1.5 text-[#334E41] hover:bg-[#F4F2EC]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[680px]">
              <div className="grid grid-cols-7 border-b border-[#D4D0C4] bg-[#F4F2EC] text-center text-xs font-semibold uppercase tracking-wider text-[#636963]">
                {WEEKDAYS.map((day) => (
                  <div key={day} className="py-2">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 divide-x divide-y divide-[#E5E1D6]">
                {calendarCells.map((cell, idx) =>
                  cell === null ? (
                    <div
                      key={`empty-${idx}`}
                      className="min-h-28 bg-[#F4F2EC]/55 p-2"
                    />
                  ) : (
                    <div key={cell.key} className="min-h-28 bg-[#FCFBF8] p-2">
                      <p className="mb-1.5 text-xs font-medium tabular-nums text-[#636963]">
                        {cell.day}
                      </p>
                      <div className="space-y-1.5">
                        {cell.items.map((lec) => {
                          const chipColor =
                            lec.status === "cancelled"
                              ? "border-red-200 bg-red-50/70 text-[#991B1B] line-through"
                              : lec.status === "completed"
                              ? "border-[#A4B18B] bg-[#A4B18B]/25 text-[#334E41]"
                              : "border-[#588158]/40 bg-[#588158]/15 text-[#334E41]";

                          return (
                            <Link
                              key={lec._id}
                              to={`/admin/lectures/${lec._id}/edit`}
                              className={`block rounded border px-2 py-1 text-[11px] leading-tight transition-colors hover:border-[#3B5B40] ${chipColor}`}
                            >
                              <p className="truncate font-semibold">
                                {lec.course?.name || "Lecture"}
                              </p>
                              <p className="truncate opacity-85">
                                {lec.instructor?.name} • {lec.startTime}
                              </p>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancelLecture}
        loading={cancelling}
        variant="warning"
        title="Cancel Lecture"
        message={`Cancel "${cancelTarget?.course?.name}" (${cancelTarget?.batch?.batchName}) on ${formatLectureDate(
          cancelTarget?.date
        )}? This will free the instructor's schedule for that date.`}
        confirmLabel="Cancel Lecture"
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteLecture}
        loading={deleting}
        title="Delete Lecture"
        message="Are you sure you want to permanently delete this lecture record?"
        confirmLabel="Delete Lecture"
      />
    </div>
  );
}
