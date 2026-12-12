import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, Calendar, Clock, Layers } from "lucide-react";
import { instructorAPI } from "../../services/api";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import {
  formatLectureDate,
  formatTime12h,
  getErrorMessage,
} from "../../utils/formatters";

export default function InstructorLectureDetailsPage() {
  const { id } = useParams();

  const [lecture, setLecture] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadLecture() {
      setLoading(true);
      setError("");
      try {
        const res = await instructorAPI.getLectureById(id);
        setLecture(res.data?.data);
      } catch (err) {
        setError(getErrorMessage(err, "Unable to load lecture details."));
      } finally {
        setLoading(false);
      }
    }

    loadLecture();
  }, [id]);

  if (loading) {
    return <LoadingSpinner fullPage label="Loading session details..." />;
  }

  if (error || !lecture) {
    return (
      <div className="max-w-3xl space-y-4">
        <Link
          to="/instructor/lectures"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3B5B40] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to My Lectures</span>
        </Link>
        <div role="alert" className="rounded-md border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-[#991B1B]">
          {error || "Lecture not found."}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        to="/instructor/lectures"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3B5B40] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to My Lectures</span>
      </Link>

      <div className="overflow-hidden rounded-lg border border-[#D4D0C4] bg-[#FCFBF8]">
        {lecture.course?.image && (
          <div className="aspect-[21/9] w-full border-b border-[#E5E1D6] bg-[#DBD8CD]/35">
            <img
              src={lecture.course.image}
              alt={lecture.course.name}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="space-y-6 p-6">
          <div className="border-b border-[#E5E1D6] pb-4">
            <div className="mb-2 flex items-center gap-2.5">
              <span className="rounded bg-[#A4B18B]/25 px-2.5 py-0.5 text-xs font-medium text-[#334E41]">
                {lecture.course?.level || "Course"}
              </span>
              <StatusBadge status={lecture.status} />
            </div>
            <h2 className="text-xl font-semibold text-[#334E41]">
              {lecture.course?.name || "Lecture Session"}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-md border border-[#D4D0C4] bg-[#DBD8CD]/35 p-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#636963]">
                <Calendar className="h-3.5 w-3.5 text-[#588158]" />
                <span>Lecture Date</span>
              </p>
              <p className="mt-1 text-sm font-semibold tabular-nums text-[#334E41]">
                {formatLectureDate(lecture.date)}
              </p>
            </div>

            <div className="rounded-md border border-[#D4D0C4] bg-[#DBD8CD]/35 p-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#636963]">
                <Clock className="h-3.5 w-3.5 text-[#588158]" />
                <span>Start Time</span>
              </p>
              <p className="mt-1 text-sm font-semibold tabular-nums text-[#334E41]">
                {formatTime12h(lecture.startTime)}
              </p>
            </div>

            <div className="rounded-md border border-[#D4D0C4] bg-[#DBD8CD]/35 p-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#636963]">
                <Clock className="h-3.5 w-3.5 text-[#588158]" />
                <span>End Time</span>
              </p>
              <p className="mt-1 text-sm font-semibold tabular-nums text-[#334E41]">
                {formatTime12h(lecture.endTime)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-[#E5E1D6] pt-5 sm:grid-cols-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[#334E41]">
                <BookOpen className="h-4 w-4 text-[#588158]" />
                <span>Course Details</span>
              </h3>
              <p className="mt-2 text-sm font-medium text-[#2D312E]">
                {lecture.course?.name || "—"}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#636963]">
                {lecture.course?.description ||
                  "No course description provided."}
              </p>
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[#334E41]">
                <Layers className="h-4 w-4 text-[#588158]" />
                <span>Batch Information</span>
              </h3>
              <p className="mt-2 text-sm font-medium text-[#2D312E]">
                {lecture.batch?.batchName || "—"}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#636963]">
                {lecture.batch?.description || "No batch description provided."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
