import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Plus, Search } from "lucide-react";
import { adminAPI } from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import { getErrorMessage } from "../../utils/formatters";

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadCourses() {
    setLoading(true);
    setError("");
    try {
      const res = await adminAPI.getCourses();
      const courseList = res.data?.data || [];

      const counts = await Promise.all(
        courseList.map((course) =>
          adminAPI
            .getBatchesByCourse(course._id)
            .then((r) => r.data?.data?.length || 0)
            .catch(() => 0)
        )
      );

      setCourses(
        courseList.map((course, idx) => ({
          ...course,
          batchCount: counts[idx],
        }))
      );
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load courses."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourses();
  }, []);

  if (loading) {
    return <LoadingSpinner fullPage label="Loading courses..." />;
  }

  const levels = Array.from(
    new Set(courses.map((c) => c.level).filter(Boolean))
  );
  const searchLower = search.trim().toLowerCase();
  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      !searchLower ||
      course.name.toLowerCase().includes(searchLower) ||
      course.description.toLowerCase().includes(searchLower);
    const matchesLevel = levelFilter === "all" || course.level === levelFilter;
    return matchesSearch && matchesLevel;
  });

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
            Course Catalog
          </h2>
          <p className="mt-1 text-sm text-[#636963]">
            {courses.length} {courses.length === 1 ? "course" : "courses"} in
            curriculum
          </p>
        </div>
        <Link
          to="/admin/courses/add"
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#3B5B40] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#334E41]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Course</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-4 sm:grid-cols-12">
        <div className="sm:col-span-8">
          <label
            htmlFor="search-courses"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#636963]"
          >
            Search Courses
          </label>
          <search className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#636963]" />
            <input
              id="search-courses"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by course title or description..."
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              className="w-full rounded-md border border-[#D4D0C4] bg-white py-2 pl-9 pr-3.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
            />
          </search>
        </div>

        <div className="sm:col-span-4">
          <label
            htmlFor="filter-level"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#636963]"
          >
            Level
          </label>
          <select
            id="filter-level"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="w-full rounded-md border border-[#D4D0C4] bg-white px-3 py-2 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
          >
            <option value="all">All Levels</option>
            {levels.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#D4D0C4] bg-[#FCFBF8] px-6 py-12 text-center">
          <p className="text-base font-medium text-[#334E41]">
            No courses found
          </p>
          <p className="mt-1 text-sm text-[#636963]">
            Create your first course or adjust your search filters.
          </p>
          <Link
            to="/admin/courses/add"
            className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#3B5B40] px-4 py-2 text-sm font-medium text-white hover:bg-[#334E41]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Course</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course) => (
            <article
              key={course._id}
              className="flex flex-col overflow-hidden rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] transition-colors hover:border-[#A4B18B]"
            >
              <div className="aspect-[16/10] w-full border-b border-[#E5E1D6] bg-[#DBD8CD]/40">
                {course.image ? (
                  <img
                    src={course.image}
                    alt={course.name}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#636963]">
                    <BookOpen className="h-9 w-9" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2.5 flex items-center justify-between gap-2 text-xs">
                  <span className="rounded bg-[#A4B18B]/25 px-2 py-0.5 font-medium text-[#334E41]">
                    {course.level}
                  </span>
                  <span className="text-[#636963]">
                    {course.batchCount}{" "}
                    {course.batchCount === 1 ? "Batch" : "Batches"}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-[#334E41]">
                  {course.name}
                </h3>
                <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-[#636963]">
                  {course.description}
                </p>

                <div className="mt-5 flex items-center gap-2.5 border-t border-[#E5E1D6] pt-4">
                  <Link
                    to={`/admin/courses/${course._id}`}
                    className="flex-1 rounded-md bg-[#3B5B40] px-3 py-2 text-center text-xs font-medium text-white hover:bg-[#334E41]"
                  >
                    View Details
                  </Link>
                  <Link
                    to={`/admin/courses/${course._id}/batches`}
                    className="rounded-md border border-[#D4D0C4] bg-white px-3 py-2 text-xs font-medium text-[#334E41] hover:bg-[#DBD8CD]/40"
                  >
                    Batches
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
