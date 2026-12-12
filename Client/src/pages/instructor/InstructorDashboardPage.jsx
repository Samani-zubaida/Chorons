import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Calendar, Clock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { instructorAPI } from "../../services/api";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import {
  formatLectureDate,
  formatTime12h,
  getErrorMessage,
  getTodayUtcDate,
  toUtcDateInputValue,
} from "../../utils/formatters";

export default function InstructorDashboardPage() {
  const { user } = useAuth();
  const [lectures, setLectures] = useState([]);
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
    return <LoadingSpinner fullPage label="Loading your teaching schedule..." />;
  }

  const today = getTodayUtcDate();
  const upcoming = lectures.filter(
    (l) => l.status === "scheduled" && toUtcDateInputValue(l.date) >= today
  );
  const completedCount = lectures.filter((l) => l.status === "completed").length;
  const nextLecture = upcoming[0] || null;

  return (
    <div className="space-y-8">
      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      {/* Welcome Header */}
      <div className="border-b border-[#D4D0C4] pb-5">
        <p className="text-xs font-medium uppercase tracking-wider text-[#588158]">
          Faculty Workspace
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-[#334E41]">
          Hello, {user?.name || "Instructor"}
        </h2>
        <p className="mt-1 text-sm text-[#636963]">
          Review your next scheduled session and upcoming teaching dates.
        </p>
      </div>

      {/* Spotlight Next Lecture + Compact Metrics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="flex flex-col justify-between rounded-lg border border-[#D4D0C4] border-t-4 border-t-[#3B5B40] bg-[#FCFBF8] p-6 lg:col-span-8">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#588158]">
                Next Scheduled Lecture
              </p>
              {nextLecture && <StatusBadge status={nextLecture.status} />}
            </div>

            {nextLecture ? (
              <div className="mt-4 space-y-4">
                <div>
                  <h3 className="text-xl font-semibold text-[#334E41]">
                    {nextLecture.course?.name || "Course"}
                  </h3>
                  <p className="mt-1 text-sm text-[#636963]">
                    Batch: {nextLecture.batch?.batchName || "—"} • Level:{" "}
                    {nextLecture.course?.level || "—"}
                  </p>
                </div>

                <div className="flex flex-wrap gap-6 rounded-md border border-[#E5E1D6] bg-[#DBD8CD]/35 px-4 py-3 text-sm">
                  <div className="flex items-center gap-2 text-[#334E41]">
                    <Calendar className="h-4 w-4 text-[#588158]" />
                    <span className="font-medium tabular-nums">
                      {formatLectureDate(nextLecture.date)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[#334E41]">
                    <Clock className="h-4 w-4 text-[#588158]" />
                    <span className="tabular-nums">
                      {formatTime12h(nextLecture.startTime)} –{" "}
                      {formatTime12h(nextLecture.endTime)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8">
                <p className="text-base font-medium text-[#334E41]">
                  No upcoming lectures scheduled
                </p>
                <p className="mt-1 text-sm text-[#636963]">
                  New assignments from administration will appear here.
                </p>
              </div>
            )}
          </div>

          {nextLecture && (
            <div className="mt-6 flex items-center justify-between border-t border-[#E5E1D6] pt-4">
              <Link
                to={`/instructor/lectures/${nextLecture._id}`}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#3B5B40] px-4 py-2 text-xs font-medium text-white hover:bg-[#334E41]"
              >
                <span>Open Session Details</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/instructor/lectures"
                className="text-xs font-medium text-[#3B5B40] hover:underline"
              >
                View all lectures
              </Link>
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1">
          <div className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] px-5 py-4">
            <p className="text-xs font-medium text-[#636963]">
              Total Assigned Lectures
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#334E41]">
              {lectures.length}
            </p>
          </div>

          <div className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] px-5 py-4">
            <p className="text-xs font-medium text-[#636963]">
              Upcoming Sessions
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#588158]">
              {upcoming.length}
            </p>
          </div>

          <div className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] px-5 py-4">
            <p className="text-xs font-medium text-[#636963]">
              Completed Lectures
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#334E41]">
              {completedCount}
            </p>
          </div>
        </div>
      </div>

      {/* Upcoming List */}
      <section className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-6">
        <div className="mb-4 flex items-center justify-between border-b border-[#E5E1D6] pb-3">
          <h3 className="text-base font-semibold text-[#334E41]">
            Upcoming Schedule
          </h3>
          <Link
            to="/instructor/lectures"
            className="text-xs font-medium text-[#3B5B40] hover:underline"
          >
            Full schedule →
          </Link>
        </div>

        {upcoming.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#636963]">
            You currently have no upcoming lectures scheduled.
          </p>
        ) : (
          <div className="divide-y divide-[#E5E1D6]">
            {upcoming.slice(0, 5).map((lec) => (
              <div
                key={lec._id}
                className="flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3.5">
                  {lec.course?.image ? (
                    <img
                      src={lec.course.image}
                      alt={lec.course.name}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="h-12 w-16 shrink-0 rounded border border-[#D4D0C4] object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded bg-[#DBD8CD]/45 text-[#334E41]">
                      <BookOpen className="h-5 w-5" />
                    </div>
                  )}
                  <div>
                    <Link
                      to={`/instructor/lectures/${lec._id}`}
                      className="text-sm font-semibold text-[#334E41] hover:underline"
                    >
                      {lec.course?.name || "Course"}
                    </Link>
                    <p className="text-xs text-[#636963]">
                      Batch: {lec.batch?.batchName || "—"} •{" "}
                      {lec.course?.level || "—"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="text-left sm:text-right">
                    <p className="text-sm font-medium tabular-nums text-[#334E41]">
                      {formatLectureDate(lec.date)}
                    </p>
                    <p className="text-xs tabular-nums text-[#636963]">
                      {formatTime12h(lec.startTime)} –{" "}
                      {formatTime12h(lec.endTime)}
                    </p>
                  </div>
                  <StatusBadge status={lec.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
