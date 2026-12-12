import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, CheckCircle2, Info } from "lucide-react";
import toast from "react-hot-toast";
import { adminAPI } from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/StatusBadge";
import {
  formatLectureDate,
  formatTime12h,
  getErrorMessage,
  toUtcDateInputValue,
} from "../../utils/formatters";

export default function LectureFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [instructorLectures, setInstructorLectures] = useState([]);

  const [courseId, setCourseId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [instructorId, setInstructorId] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [status, setStatus] = useState("scheduled");

  const [loadingPage, setLoadingPage] = useState(true);
  const [loadingBatches, setLoadingBatches] = useState(false);
  const [checkingSchedule, setCheckingSchedule] = useState(false);
  const [conflictLecture, setConflictLecture] = useState(null);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadFormData() {
      setLoadingPage(true);
      setError("");
      try {
        const [courseRes, instRes] = await Promise.all([
          adminAPI.getCourses(),
          adminAPI.getInstructors(),
        ]);
        setCourses(courseRes.data?.data || []);
        setInstructors(instRes.data?.data || []);

        if (isEditMode) {
          const lecRes = await adminAPI.getLectureById(id);
          const lec = lecRes.data?.data;
          if (lec) {
            const cId = lec.course?._id || lec.course || "";
            const bId = lec.batch?._id || lec.batch || "";
            const iId = lec.instructor?._id || lec.instructor || "";

            if (cId) {
              const batchRes = await adminAPI.getBatchesByCourse(cId);
              setBatches(batchRes.data?.data || []);
            }

            setCourseId(cId);
            setBatchId(bId);
            setInstructorId(iId);
            setDate(toUtcDateInputValue(lec.date));
            setStartTime(lec.startTime || "");
            setEndTime(lec.endTime || "");
            setStatus(lec.status || "scheduled");
          }
        }
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load scheduling form data."));
      } finally {
        setLoadingPage(false);
      }
    }

    loadFormData();
  }, [id, isEditMode]);

  async function handleCourseChange(e) {
    const selectedCourseId = e.target.value;
    setCourseId(selectedCourseId);
    setBatchId("");
    setError("");

    if (!selectedCourseId) {
      setBatches([]);
      return;
    }

    setLoadingBatches(true);
    try {
      const res = await adminAPI.getBatchesByCourse(selectedCourseId);
      setBatches(res.data?.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to load course batches."));
      setBatches([]);
    } finally {
      setLoadingBatches(false);
    }
  }

  async function loadInstructorSchedule(targetInstructor, targetDate, targetStatus) {
    if (!targetInstructor) {
      setInstructorLectures([]);
      setConflictLecture(null);
      return;
    }

    setCheckingSchedule(true);
    try {
      const res = await adminAPI.getLectures({ instructor: targetInstructor });
      const list = (res.data?.data || []).filter((lec) => lec.status !== "cancelled");
      setInstructorLectures(list);

      if (targetDate && targetStatus !== "cancelled") {
        const match = list.find(
          (lec) =>
            toUtcDateInputValue(lec.date) === targetDate &&
            (!isEditMode || lec._id !== id)
        );
        setConflictLecture(match || null);
      } else {
        setConflictLecture(null);
      }
    } catch {
      setConflictLecture(null);
    } finally {
      setCheckingSchedule(false);
    }
  }

  useEffect(() => {
    if (!loadingPage) {
      loadInstructorSchedule(instructorId, date, status);
    }
  }, [instructorId, date, status, loadingPage]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!courseId || !batchId || !instructorId || !date || !startTime || !endTime) {
      setError("Please fill in all required fields.");
      return;
    }
    if (endTime <= startTime) {
      setError("End time must be later than start time.");
      return;
    }
    if (conflictLecture) {
      const msg =
        "This instructor is already assigned to another lecture on this date.";
      setError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        courseId,
        batchId,
        instructorId,
        date,
        startTime,
        endTime,
      };

      if (isEditMode) {
        payload.status = status;
        await adminAPI.updateLecture(id, payload);
        toast.success("Lecture updated successfully");
      } else {
        await adminAPI.scheduleLecture(payload);
        toast.success("Lecture scheduled successfully");
      }
      navigate("/admin/lectures");
    } catch (err) {
      const msg = getErrorMessage(err, "Failed to save lecture.");
      setError(msg);
      toast.error(msg);

      if (err.response?.status === 409) {
        loadInstructorSchedule(instructorId, date, status);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingPage) {
    return <LoadingSpinner fullPage label="Loading lecture scheduler..." />;
  }

  const selectedInstructor = instructors.find((i) => i._id === instructorId);

  return (
    <div className="space-y-6">
      <Link
        to="/admin/lectures"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3B5B40] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Lecture Schedule</span>
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Scheduling Form */}
        <div className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-6 lg:col-span-7">
          <div className="mb-6 border-b border-[#E5E1D6] pb-4">
            <h2 className="text-lg font-semibold text-[#334E41]">
              {isEditMode ? "Edit Scheduled Lecture" : "Schedule New Lecture"}
            </h2>
            <p className="mt-1 text-sm text-[#636963]">
              Assign a course batch and instructor for a single calendar date.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-md border border-red-200 bg-red-50/80 px-3.5 py-2.5 text-sm text-[#991B1B]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="lec-course"
                  className="mb-1.5 block text-sm font-medium text-[#2D312E]"
                >
                  Course <span className="text-[#991B1B]">*</span>
                </label>
                <select
                  id="lec-course"
                  value={courseId}
                  onChange={handleCourseChange}
                  required
                  className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
                >
                  <option value="">Select a course</option>
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.level})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="lec-batch"
                  className="mb-1.5 block text-sm font-medium text-[#2D312E]"
                >
                  Batch <span className="text-[#991B1B]">*</span>
                </label>
                <select
                  id="lec-batch"
                  value={batchId}
                  onChange={(e) => setBatchId(e.target.value)}
                  disabled={!courseId || loadingBatches}
                  required
                  className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none disabled:bg-[#F4F2EC] disabled:text-[#636963]"
                >
                  <option value="">
                    {!courseId
                      ? "Select a course first"
                      : loadingBatches
                      ? "Loading batches..."
                      : batches.length === 0
                      ? "No batches available"
                      : "Select a batch"}
                  </option>
                  {batches.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.batchName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="lec-instructor"
                  className="mb-1.5 block text-sm font-medium text-[#2D312E]"
                >
                  Instructor <span className="text-[#991B1B]">*</span>
                </label>
                <select
                  id="lec-instructor"
                  value={instructorId}
                  onChange={(e) => setInstructorId(e.target.value)}
                  required
                  className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
                >
                  <option value="">Select an instructor</option>
                  {instructors.map((inst) => (
                    <option key={inst._id} value={inst._id}>
                      {inst.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="lec-date"
                  className="mb-1.5 block text-sm font-medium text-[#2D312E]"
                >
                  Lecture Date <span className="text-[#991B1B]">*</span>
                </label>
                <input
                  id="lec-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
                />
              </div>
            </div>

            {instructorId && date && status !== "cancelled" && (
              <div>
                {checkingSchedule ? (
                  <div className="flex items-center gap-2 rounded-md border border-[#D4D0C4] bg-[#F4F2EC] px-3.5 py-2.5 text-xs text-[#636963]">
                    <Info className="h-4 w-4 shrink-0" />
                    <span>Checking availability for {date}...</span>
                  </div>
                ) : conflictLecture ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-md border border-[#A4B18B] bg-[#DBD8CD]/60 px-3.5 py-3 text-sm text-[#334E41]"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]" />
                    <div>
                      <p className="font-semibold text-[#991B1B]">
                        Instructor Already Scheduled on {date}
                      </p>
                      <p className="mt-0.5 text-xs text-[#2D312E]">
                        Assigned to{" "}
                        <strong>
                          {conflictLecture.course?.name || "another course"}
                        </strong>{" "}
                        ({conflictLecture.batch?.batchName || "batch"},{" "}
                        {formatTime12h(conflictLecture.startTime)} –{" "}
                        {formatTime12h(conflictLecture.endTime)}). Choose another
                        date or instructor to continue.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-md border border-[#588158]/35 bg-[#588158]/10 px-3.5 py-2.5 text-xs font-medium text-[#334E41]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#588158]" />
                    <span>Instructor is available on {date}.</span>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="lec-start"
                  className="mb-1.5 block text-sm font-medium text-[#2D312E]"
                >
                  Start Time <span className="text-[#991B1B]">*</span>
                </label>
                <input
                  id="lec-start"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                  className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="lec-end"
                  className="mb-1.5 block text-sm font-medium text-[#2D312E]"
                >
                  End Time <span className="text-[#991B1B]">*</span>
                </label>
                <input
                  id="lec-end"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                  className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
                />
              </div>
            </div>

            {isEditMode && (
              <div>
                <label
                  htmlFor="lec-status"
                  className="mb-1.5 block text-sm font-medium text-[#2D312E]"
                >
                  Status
                </label>
                <select
                  id="lec-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-end">
              <Link
                to="/admin/lectures"
                className="rounded-md border border-[#D4D0C4] bg-white px-4 py-2.5 text-center text-sm font-medium text-[#2D312E] hover:bg-[#DBD8CD]/40"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting || Boolean(conflictLecture)}
                className="rounded-md bg-[#3B5B40] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#334E41] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? "Saving..."
                  : isEditMode
                  ? "Update Lecture"
                  : "Submit Schedule"}
              </button>
            </div>
          </form>
        </div>

        {/* Instructor Availability Context Panel */}
        <aside className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-5 lg:col-span-5 lg:self-start">
          <h3 className="text-base font-semibold text-[#334E41]">
            Instructor Schedule Reference
          </h3>
          <p className="mt-1 text-xs text-[#636963]">
            {selectedInstructor
              ? `Active dates currently booked for ${selectedInstructor.name}`
              : "Select an instructor to view their existing booked dates."}
          </p>

          <div className="mt-4 border-t border-[#E5E1D6] pt-4">
            {!instructorId ? (
              <p className="py-6 text-center text-sm text-[#636963]">
                No instructor selected yet.
              </p>
            ) : checkingSchedule ? (
              <p className="py-6 text-center text-sm text-[#636963]">
                Loading schedule...
              </p>
            ) : instructorLectures.length === 0 ? (
              <p className="rounded-md bg-[#588158]/10 px-3.5 py-4 text-center text-sm text-[#334E41]">
                {selectedInstructor?.name} has no active dates booked yet.
              </p>
            ) : (
              <ul className="divide-y divide-[#E5E1D6]">
                {instructorLectures.map((lec) => {
                  const isConflictDate =
                    date && toUtcDateInputValue(lec.date) === date && lec._id !== id;
                  return (
                    <li
                      key={lec._id}
                      className={`flex items-center justify-between gap-2 py-2.5 ${
                        isConflictDate ? "bg-[#DBD8CD]/45 px-2 rounded" : ""
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#2D312E]">
                          {formatLectureDate(lec.date)}
                        </p>
                        <p className="truncate text-xs text-[#636963]">
                          {lec.course?.name} • {lec.startTime}–{lec.endTime}
                        </p>
                      </div>
                      <StatusBadge status={lec.status} />
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
