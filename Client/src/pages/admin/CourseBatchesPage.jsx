import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Edit, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { adminAPI } from "../../services/api";
import DataTable from "../../components/DataTable";
import LoadingSpinner from "../../components/LoadingSpinner";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";
import { formatLectureDate, getErrorMessage } from "../../utils/formatters";

export default function CourseBatchesPage() {
  const { id: courseId } = useParams();

  const [course, setCourse] = useState(null);
  const [batches, setBatches] = useState([]);
  const [scheduledCounts, setScheduledCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [batchName, setBatchName] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadBatches() {
    setLoading(true);
    setError("");
    try {
      const [courseRes, batchRes, lecRes] = await Promise.all([
        adminAPI.getCourseById(courseId),
        adminAPI.getBatchesByCourse(courseId),
        adminAPI.getLectures({ course: courseId, status: "scheduled" }),
      ]);

      const counts = {};
      for (const lec of lecRes.data?.data || []) {
        const bId = lec.batch?._id || lec.batch;
        if (bId) counts[bId] = (counts[bId] || 0) + 1;
      }

      setCourse(courseRes.data?.data);
      setBatches(batchRes.data?.data || []);
      setScheduledCounts(counts);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load course batches."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBatches();
  }, [courseId]);

  function openCreateModal() {
    setEditingBatch(null);
    setBatchName("");
    setDescription("");
    setFormError("");
    setModalOpen(true);
  }

  function openEditModal(batch) {
    setEditingBatch(batch);
    setBatchName(batch.batchName || "");
    setDescription(batch.description || "");
    setFormError("");
    setModalOpen(true);
  }

  async function handleSaveBatch(e) {
    e.preventDefault();
    setFormError("");
    if (!batchName.trim()) {
      setFormError("Batch name is required.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        batchName: batchName.trim(),
        description: description.trim(),
      };

      if (editingBatch) {
        await adminAPI.updateBatch(editingBatch._id, payload);
        toast.success("Batch updated");
      } else {
        await adminAPI.createBatch(courseId, payload);
        toast.success("Batch added");
      }
      setModalOpen(false);
      loadBatches();
    } catch (err) {
      const msg = getErrorMessage(err, "Failed to save batch.");
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteBatch() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminAPI.deleteBatch(deleteTarget._id);
      toast.success("Batch deleted");
      setDeleteTarget(null);
      loadBatches();
    } catch (err) {
      toast.error(getErrorMessage(err, "Unable to delete batch."));
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <LoadingSpinner fullPage label="Loading course batches..." />;
  }

  const columns = [
    {
      key: "batchName",
      label: "Batch Name",
      render: (row) => (
        <span className="font-medium text-[#334E41] whitespace-nowrap">
          {row.batchName}
        </span>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: (row) => (
        <span className="text-[#636963]">
          {row.description || "No description"}
        </span>
      ),
    },
    {
      key: "scheduledCount",
      label: "Scheduled Lectures",
      render: (row) => (
        <span className="inline-block rounded bg-[#DBD8CD]/60 px-2.5 py-0.5 text-xs font-medium tabular-nums text-[#334E41]">
          {scheduledCounts[row._id] || 0}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Created",
      render: (row) => (
        <span className="whitespace-nowrap tabular-nums text-[#636963]">
          {formatLectureDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex items-center gap-2 whitespace-nowrap">
          <button
            type="button"
            onClick={() => openEditModal(row)}
            className="inline-flex items-center gap-1 rounded-md border border-[#D4D0C4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#334E41] hover:bg-[#DBD8CD]/40"
          >
            <Edit className="h-3.5 w-3.5" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#991B1B] hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Link
        to={`/admin/courses/${courseId}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3B5B40] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Course Details</span>
      </Link>

      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#588158]">
            Parent Course
          </p>
          <h2 className="mt-1 text-lg font-semibold text-[#334E41]">
            {course?.name || "Course"} — Batches
          </h2>
          <p className="text-sm text-[#636963]">
            {batches.length} {batches.length === 1 ? "batch" : "batches"} configured
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#3B5B40] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#334E41]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Batch</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        data={batches}
        ariaLabel="Course batches"
        emptyMessage="No batches added yet. Create a batch before scheduling lectures."
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingBatch ? "Edit Batch" : "Add New Batch"}
      >
        <form onSubmit={handleSaveBatch} className="space-y-4">
          {formError && (
            <div role="alert" className="rounded-md border border-red-200 bg-red-50/80 px-3 py-2 text-sm text-[#991B1B]">
              {formError}
            </div>
          )}
          <div>
            <label htmlFor="batch-name" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Batch Name <span className="text-[#991B1B]">*</span>
            </label>
            <input
              id="batch-name"
              type="text"
              required
              value={batchName}
              onChange={(e) => setBatchName(e.target.value)}
              placeholder="e.g. React Batch A"
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm focus:border-[#3B5B40] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="batch-desc" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Description (optional)
            </label>
            <textarea
              id="batch-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Cohort timing or notes..."
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm focus:border-[#3B5B40] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-md border border-[#D4D0C4] bg-white px-4 py-2 text-sm font-medium text-[#2D312E] hover:bg-[#DBD8CD]/40"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-[#3B5B40] px-4 py-2 text-sm font-medium text-white hover:bg-[#334E41] disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingBatch
                ? "Update Batch"
                : "Create Batch"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteBatch}
        loading={deleting}
        title="Delete Batch"
        message={`Are you sure you want to delete "${deleteTarget?.batchName}"? Batches with scheduled lectures cannot be deleted.`}
        confirmLabel="Delete Batch"
      />
    </div>
  );
}
