import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ImageIcon } from "lucide-react";
import toast from "react-hot-toast";
import { adminAPI } from "../../services/api";
import { getErrorMessage } from "../../utils/formatters";

export default function AddCoursePage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [level, setLevel] = useState("Intermediate");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [imageBroken, setImageBroken] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Course name is required.");
      return;
    }
    if (!description.trim()) {
      setError("Course description is required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminAPI.createCourse({
        name: name.trim(),
        level,
        description: description.trim(),
        image: image.trim(),
      });
      const createdId = res.data?.data?._id;
      toast.success("Course created successfully");
      navigate(createdId ? `/admin/courses/${createdId}` : "/admin/courses");
    } catch (err) {
      const msg = getErrorMessage(err, "Failed to create course.");
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <Link
        to="/admin/courses"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3B5B40] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Courses</span>
      </Link>

      <div className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-6">
        <div className="mb-6 border-b border-[#E5E1D6] pb-4">
          <h2 className="text-lg font-semibold text-[#334E41]">
            Create New Course
          </h2>
          <p className="text-sm text-[#636963]">
            Once created, you can add batches and schedule lectures under this
            course.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-md border border-red-200 bg-red-50/80 px-3.5 py-2.5 text-sm text-[#991B1B]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="course-name" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Course Name <span className="text-[#991B1B]">*</span>
            </label>
            <input
              id="course-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. React.js Frontend Mastery"
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="course-level" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Course Level <span className="text-[#991B1B]">*</span>
            </label>
            <select
              id="course-level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label htmlFor="course-desc" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Description <span className="text-[#991B1B]">*</span>
            </label>
            <textarea
              id="course-desc"
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe curriculum goals, prerequisites, and outcomes..."
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="course-image" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Course Image URL (optional)
            </label>
            <input
              id="course-image"
              type="url"
              value={image}
              onChange={(e) => {
                setImage(e.target.value);
                setImageBroken(false);
              }}
              placeholder="https://example.com/course-cover.png"
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
            />
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium text-[#636963]">
              Image Preview
            </p>
            <div className="aspect-[16/10] max-h-52 w-full overflow-hidden rounded-md border border-[#D4D0C4] bg-[#DBD8CD]/35">
              {image.trim() && !imageBroken ? (
                <img
                  src={image.trim()}
                  alt="Course preview"
                  onError={() => setImageBroken(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-xs text-[#636963]">
                  <ImageIcon className="h-6 w-6" />
                  <span>
                    {imageBroken
                      ? "Unable to load preview for this URL"
                      : "Enter an image URL above to preview"}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-end">
            <Link
              to="/admin/courses"
              className="rounded-md border border-[#D4D0C4] bg-white px-4 py-2.5 text-center text-sm font-medium text-[#2D312E] hover:bg-[#DBD8CD]/40"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-[#3B5B40] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#334E41] disabled:opacity-60"
            >
              {submitting ? "Creating..." : "Create Course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
