import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { adminAPI } from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/StatusBadge";
import Avatar from "../../components/Avatar";
import {
  formatLectureDate,
  formatTime12h,
  getErrorMessage,
  getTodayUtcDate,
  toUtcDateInputValue,
} from "../../utils/formatters";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [instructors, setInstructors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [lectures, setLectures] = useState([]);
  const [totalBatches, setTotalBatches] = useState(0);
  const [availabilityDate, setAvailabilityDate] = useState(getTodayUtcDate());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const [instRes, courseRes, lectureRes] = await Promise.all([
        adminAPI.getInstructors(),
        adminAPI.getCourses(),
        adminAPI.getLectures(),
      ]);

      const instList = instRes.data?.data || [];
      const courseList = courseRes.data?.data || [];
      const lectureList = lectureRes.data?.data || [];

      const batchResults = await Promise.all(
        courseList.map((course) =>
          adminAPI
            .getBatchesByCourse(course._id)
            .then((res) => res.data?.data?.length || 0)
            .catch(() => 0)
        )
      );

      let batchSum = 0;
      const coursesWithCounts = courseList.map((course, index) => {
        const count = batchResults[index];
        batchSum += count;
        return { ...course, batchCount: count };
      });

      setInstructors(instList);
      setCourses(coursesWithCounts);
      setLectures(lectureList);
      setTotalBatches(batchSum);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load dashboard data."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner fullPage label="Loading overview..." />;
  }

  const today = getTodayUtcDate();
  const scheduledLectures = lectures.filter((l) => l.status === "scheduled");
  const upcomingLectures = scheduledLectures
    .filter((l) => toUtcDateInputValue(l.date) >= today)
    .slice(0, 6);
  const recentCourses = courses.slice(0, 4);
  const recentActivity = [...lectures]
    .sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
    )
    .slice(0, 5);

  const bookedByInstructor = {};
  for (const lec of lectures) {
    if (
      lec.status !== "cancelled" &&
      toUtcDateInputValue(lec.date) === availabilityDate
    ) {
      const instId = lec.instructor?._id || lec.instructor;
      if (instId) bookedByInstructor[instId] = lec;
    }
  }

  return (
    <div className="space-y-8">
      {error && (
        <div
          role="alert"
          className="flex items-center justify-between rounded-md border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-[#991B1B]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={loadDashboard}
            className="rounded border border-red-300 bg-white px-3 py-1 text-xs font-medium hover:bg-red-50"
          >
            Retry
          </button>
        </div>
      )}

      {/* Welcome & Quick Actions */}
      <div className="flex flex-col gap-4 border-b border-[#D4D0C4] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#588158]">
            Administration Workspace
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-[#334E41]">
            Welcome back, {user?.name || "Admin"}
          </h2>
          <p className="mt-1 text-sm text-[#636963]">
            Track faculty assignments, courses, and upcoming academic sessions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/lectures/add"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#3B5B40] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#334E41]"
          >
            <Plus className="h-4 w-4" />
            <span>Schedule Lecture</span>
          </Link>
          <Link
            to="/admin/courses/add"
            className="inline-flex items-center rounded-md bg-[#A4B18B]/35 px-4 py-2 text-sm font-medium text-[#334E41] transition-colors hover:bg-[#A4B18B]/55"
          >
            New Course
          </Link>
          <Link
            to="/admin/instructors/add"
            className="inline-flex items-center rounded-md border border-[#D4D0C4] bg-[#FCFBF8] px-4 py-2 text-sm font-medium text-[#334E41] transition-colors hover:bg-[#DBD8CD]/40"
          >
            Add Instructor
          </Link>
        </div>
      </div>

      {/* Asymmetric Statistics Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-lg border border-[#D4D0C4] border-l-4 border-l-[#3B5B40] bg-[#FCFBF8] p-5 lg:col-span-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#636963]">
              Active Schedule
            </p>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-3xl font-semibold tabular-nums text-[#334E41]">
                {scheduledLectures.length}
              </span>
              <span className="text-sm text-[#636963]">
                scheduled lectures ({lectures.length} total recorded)
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#E5E1D6]">
            <Link
              to="/admin/lectures"
              className="text-xs font-medium text-[#3B5B40] hover:underline"
            >
              Open full lecture schedule →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
          <div className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-5">
            <p className="text-xs font-medium text-[#636963]">Instructors</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[#334E41]">
              {instructors.length}
            </p>
            <Link
              to="/admin/instructors"
              className="mt-3 inline-block text-xs text-[#588158] hover:underline"
            >
              Manage faculty
            </Link>
          </div>

          <div className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-5">
            <p className="text-xs font-medium text-[#636963]">Courses</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[#334E41]">
              {courses.length}
            </p>
            <Link
              to="/admin/courses"
              className="mt-3 inline-block text-xs text-[#588158] hover:underline"
            >
              Browse catalog
            </Link>
          </div>

          <div className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-5">
            <p className="text-xs font-medium text-[#636963]">Batches</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[#334E41]">
              {totalBatches}
            </p>
            <p className="mt-3 text-xs text-[#636963]">Across all courses</p>
          </div>
        </div>
      </div>

      {/* Main Content Split (7 / 5 asymmetric) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Upcoming Lectures */}
        <section className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between border-b border-[#E5E1D6] pb-3">
            <div>
              <h3 className="text-base font-semibold text-[#334E41]">
                Upcoming Lectures
              </h3>
              <p className="text-xs text-[#636963]">
                Chronological view of next scheduled sessions
              </p>
            </div>
            <Link
              to="/admin/lectures"
              className="text-xs font-medium text-[#3B5B40] hover:underline"
            >
              View all
            </Link>
          </div>

          {upcomingLectures.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#636963]">
              No upcoming scheduled lectures.
            </p>
          ) : (
            <ul className="divide-y divide-[#E5E1D6]">
              {upcomingLectures.map((lec) => {
                const dateLabel = formatLectureDate(lec.date);
                return (
                  <li
                    key={lec._id}
                    className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="min-w-[88px] rounded border border-[#D4D0C4] bg-[#DBD8CD]/40 px-2.5 py-1.5 text-center">
                        <p className="text-xs font-semibold tabular-nums text-[#334E41]">
                          {dateLabel}
                        </p>
                        <p className="text-[11px] tabular-nums text-[#636963]">
                          {lec.startTime}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-[#2D312E]">
                          {lec.course?.name || "Course"}
                        </p>
                        <p className="text-xs text-[#636963]">
                          Batch: {lec.batch?.batchName || "—"} •{" "}
                          {formatTime12h(lec.startTime)} –{" "}
                          {formatTime12h(lec.endTime)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span className="text-xs font-medium text-[#334E41]">
                        {lec.instructor?.name || "Unassigned"}
                      </span>
                      <Link
                        to={`/admin/lectures/${lec._id}/edit`}
                        className="text-xs text-[#588158] hover:underline"
                      >
                        Edit
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Right Column: Availability + Recent Courses */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-5">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#334E41]">
                  Instructor Availability
                </h3>
                <p className="text-xs text-[#636963]">
                  Max one lecture per instructor per day
                </p>
              </div>
              <input
                aria-label="Check instructor availability date"
                type="date"
                value={availabilityDate}
                onChange={(e) => setAvailabilityDate(e.target.value)}
                className="rounded-md border border-[#D4D0C4] bg-white px-2.5 py-1.5 text-xs text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
              />
            </div>

            {instructors.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#636963]">
                No instructors registered.
              </p>
            ) : (
              <ul className="divide-y divide-[#E5E1D6]">
                {instructors.slice(0, 5).map((inst) => {
                  const booked = bookedByInstructor[inst._id];
                  return (
                    <li
                      key={inst._id}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar
                          name={inst.name}
                          src={inst.profileImage}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <Link
                            to={`/admin/instructors/${inst._id}`}
                            className="block truncate text-sm font-medium text-[#2D312E] hover:text-[#334E41] hover:underline"
                          >
                            {inst.name}
                          </Link>
                          <p className="truncate text-xs text-[#636963]">
                            {booked
                              ? `${booked.course?.name} (${booked.startTime})`
                              : "Open for assignment"}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={booked ? "booked" : "available"} />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#334E41]">
                Recent Courses
              </h3>
              <Link
                to="/admin/courses"
                className="text-xs font-medium text-[#3B5B40] hover:underline"
              >
                All courses
              </Link>
            </div>
            {recentCourses.length === 0 ? (
              <p className="py-4 text-center text-sm text-[#636963]">
                No courses created yet.
              </p>
            ) : (
              <ul className="divide-y divide-[#E5E1D6]">
                {recentCourses.map((course) => (
                  <li
                    key={course._id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/admin/courses/${course._id}`}
                        className="block truncate text-sm font-medium text-[#2D312E] hover:underline"
                      >
                        {course.name}
                      </Link>
                      <p className="text-xs text-[#636963]">{course.level}</p>
                    </div>
                    <span className="shrink-0 rounded bg-[#DBD8CD]/55 px-2 py-0.5 text-xs font-medium text-[#334E41]">
                      {course.batchCount}{" "}
                      {course.batchCount === 1 ? "Batch" : "Batches"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {/* Recent Scheduling Activity */}
      <section className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#334E41]">
            Recent Scheduling Activity
          </h3>
          <Link
            to="/admin/lectures"
            className="text-xs font-medium text-[#3B5B40] hover:underline"
          >
            Manage schedule
          </Link>
        </div>
        {recentActivity.length === 0 ? (
          <p className="py-4 text-center text-sm text-[#636963]">
            No recent scheduling activity.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recentActivity.map((lec) => (
              <div
                key={lec._id}
                className="flex items-start justify-between gap-2 rounded-md border border-[#E5E1D6] bg-white p-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#2D312E]">
                    {lec.course?.name || "Course"}
                  </p>
                  <p className="truncate text-xs text-[#636963]">
                    {lec.instructor?.name || "Instructor"} •{" "}
                    {formatLectureDate(lec.date)}
                  </p>
                </div>
                <StatusBadge status={lec.status} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
