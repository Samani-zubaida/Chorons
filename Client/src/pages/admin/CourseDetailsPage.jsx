import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, Edit, Layers, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { adminAPI } from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";
import { getErrorMessage } from "../../utils/formatters";

export default function CourseDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [courseLectures, setCourseLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    level: "Intermediate",
    description: "",
    image: "",
  });
  const [savingCourse, setSavingCourse] = useState(false);

  const [addBatchOpen, setAddBatchOpen] = useState(false);
  const [batchName, setBatchName] = useState("");
  const [batchDesc, setBatchDesc] = useState("");
  const [creatingBatch, setCreatingBatch] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingCourse, setDeletingCourse] = useState(false);

  async function loadCourse() {
    setLoading(true);
    setError("");
    try {
      const [courseRes, lecRes] = await Promise.all([
        adminAPI.getCourseById(id),
        adminAPI.getLectures({ course: id }),
      ]);
      const data = courseRes.data?.data;
      setCourse(data);
      setCourseLectures(lecRes.data?.data || []);
      setEditForm({
        name: data?.name || "",
        level: data?.level || "Intermediate",
        description: data?.description || "",
        image: data?.image || "",
      });
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load course details."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourse();
  }, [id]);

  async function handleUpdateCourse(e) {
    e.preventDefault();
    setSavingCourse(true);
    try {
      await adminAPI.updateCourse(id, {
        name: editForm.name.trim(),
        level: editForm.level,
        description: editForm.description.trim(),
        image: editForm.image.trim(),
      });
      toast.success("Course updated");
      setEditOpen(false);
      loadCourse();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update course."));
    } finally {
      setSavingCourse(false);
    }
  }

  async function handleAddBatch(e) {
    e.preventDefault();
    if (!batchName.trim()) {
      toast.error("Batch name is required.");
      return;
    }

    setCreatingBatch(true);
    try {
      await adminAPI.createBatch(id, {
        batchName: batchName.trim(),
        description: batchDesc.trim(),
      });
      toast.success("Batch added to course");
      setBatchName("");
      setBatchDesc("");
      setAddBatchOpen(false);
      loadCourse();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to add batch."));
    } finally {
      setCreatingBatch(false);
    }
  }

  async function handleDeleteCourse() {
    setDeletingCourse(true);
    try {
      await adminAPI.deleteCourse(id);
      toast.success("Course and associated batches deleted");
      navigate("/admin/courses");
    } catch (err) {
      toast.error(getErrorMessage(err, "Unable to delete course."));
    } finally {
      setDeletingCourse(false);
    }
  }

  if (loading) {
    return <LoadingSpinner fullPage label="Loading course details..." />;
  }

  if (error || !course) {
    return (
      <div className="space-y-4">
        <Link
          to="/admin/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3B5B40] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Courses</span>
        </Link>
        <div role="alert" className="rounded-md border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-[#991B1B]">
          {error || "Course not found."}
        </div>
      </div>
    );
  }

  const batches = course.batches || [];
  const lectureCountByBatch = {};
  for (const lec of courseLectures) {
    if (lec.status === "scheduled") {
      const bId = lec.batch?._id || lec.batch;
      if (bId) lectureCountByBatch[bId] = (lectureCountByBatch[bId] || 0) + 1;
    }
  }

  return (
    <div className="space-y-8">
      <Link
        to="/admin/courses"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3B5B40] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Courses</span>
      </Link>

      <div className="overflow-hidden rounded-lg border border-[#D4D0C4] bg-[#FCFBF8]">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="aspect-[16/10] border-b border-[#E5E1D6] bg-[#DBD8CD]/40 md:col-span-5 md:aspect-auto md:border-b-0 md:border-r">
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
              <div className="flex h-full min-h-52 w-full items-center justify-center text-[#636963]">
                <BookOpen className="h-12 w-12" />
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between p-6 md:col-span-7">
            <div>
              <div className="mb-2.5 flex flex-wrap items-center gap-2.5 text-xs">
                <span className="rounded bg-[#A4B18B]/25 px-2.5 py-0.5 font-medium text-[#334E41]">
                  {course.level}
                </span>
                <span className="text-[#636963]">
                  {batches.length} {batches.length === 1 ? "Batch" : "Batches"}
                </span>
              </div>
              <h2 className="text-xl font-semibold text-[#334E41]">
                {course.name}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#636963]">
                {course.description}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#E5E1D6] pt-4">
              <button
                type="button"
                onClick={() => setAddBatchOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#3B5B40] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#334E41]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Batch</span>
              </button>
              <Link
                to={`/admin/courses/${course._id}/batches`}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#A4B18B]/35 px-3.5 py-2 text-sm font-medium text-[#334E41] hover:bg-[#A4B18B]/55"
              >
                <Layers className="h-4 w-4" />
                <span>Manage Batches</span>
              </Link>
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2 text-sm font-medium text-[#334E41] hover:bg-[#DBD8CD]/40"
              >
                <Edit className="h-4 w-4" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-white px-3.5 py-2 text-sm font-medium text-[#991B1B] hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#334E41]">
            Associated Batches ({batches.length})
          </h3>
          <Link
            to={`/admin/courses/${course._id}/batches`}
            className="text-xs font-medium text-[#3B5B40] hover:underline"
          >
            Edit or delete batches →
          </Link>
        </div>

        {batches.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#D4D0C4] bg-[#FCFBF8] px-6 py-10 text-center">
            <p className="text-sm font-medium text-[#334E41]">No batches yet</p>
            <p className="mt-1 text-xs text-[#636963]">
              Add a batch to start scheduling lectures for this course.
            </p>
            <button
              type="button"
              onClick={() => setAddBatchOpen(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#3B5B40] px-4 py-2 text-sm font-medium text-white hover:bg-[#334E41]"
            >
              <Plus className="h-4 w-4" />
              <span>Add Batch</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch) => {
              const scheduled = lectureCountByBatch[batch._id] || 0;
              return (
                <div
                  key={batch._id}
                  className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-[#334E41]">
                      {batch.batchName}
                    </h4>
                    <span className="rounded bg-[#DBD8CD]/60 px-2 py-0.5 text-xs font-medium tabular-nums text-[#334E41]">
                      {scheduled} scheduled
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#636963]">
                    {batch.description || "No description provided."}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Course"
      >
        <form onSubmit={handleUpdateCourse} className="space-y-4">
          <div>
            <label htmlFor="edit-course-name" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Course Name
            </label>
            <input
              id="edit-course-name"
              type="text"
              required
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm focus:border-[#3B5B40] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="edit-course-level" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Course Level
            </label>
            <select
              id="edit-course-level"
              value={editForm.level}
              onChange={(e) => setEditForm({ ...editForm, level: e.target.value })}
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm focus:border-[#3B5B40] focus:outline-none"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label htmlFor="edit-course-desc" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Description
            </label>
            <textarea
              id="edit-course-desc"
              rows={4}
              required
              value={editForm.description}
              onChange={(e) =>
                setEditForm({ ...editForm, description: e.target.value })
              }
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm focus:border-[#3B5B40] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="edit-course-img" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Course Image URL
            </label>
            <input
              id="edit-course-img"
              type="url"
              value={editForm.image}
              onChange={(e) => setEditForm({ ...editForm, image: e.target.value })}
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm focus:border-[#3B5B40] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="rounded-md border border-[#D4D0C4] bg-white px-4 py-2 text-sm font-medium text-[#2D312E] hover:bg-[#DBD8CD]/40"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingCourse}
              className="rounded-md bg-[#3B5B40] px-4 py-2 text-sm font-medium text-white hover:bg-[#334E41] disabled:opacity-60"
            >
              {savingCourse ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={addBatchOpen}
        onClose={() => setAddBatchOpen(false)}
        title={`Add Batch to ${course.name}`}
      >
        <form onSubmit={handleAddBatch} className="space-y-4">
          <div>
            <label htmlFor="quick-batch-name" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Batch Name <span className="text-[#991B1B]">*</span>
            </label>
            <input
              id="quick-batch-name"
              type="text"
              required
              value={batchName}
              onChange={(e) => setBatchName(e.target.value)}
              placeholder="e.g. Batch A - Morning"
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm focus:border-[#3B5B40] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="quick-batch-desc" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Description (optional)
            </label>
            <textarea
              id="quick-batch-desc"
              rows={3}
              value={batchDesc}
              onChange={(e) => setBatchDesc(e.target.value)}
              placeholder="Cohort schedule or notes..."
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm focus:border-[#3B5B40] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddBatchOpen(false)}
              className="rounded-md border border-[#D4D0C4] bg-white px-4 py-2 text-sm font-medium text-[#2D312E] hover:bg-[#DBD8CD]/40"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingBatch}
              className="rounded-md bg-[#3B5B40] px-4 py-2 text-sm font-medium text-white hover:bg-[#334E41] disabled:opacity-60"
            >
              {creatingBatch ? "Adding..." : "Add Batch"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteCourse}
        loading={deletingCourse}
        title="Delete Course"
        message={`Deleting "${course.name}" will also remove its associated batches. Courses with scheduled lectures cannot be deleted.`}
        confirmLabel="Delete Course"
      />
    </div>
  );
}
