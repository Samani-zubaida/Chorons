import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Edit, Mail, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { adminAPI } from "../../services/api";
import Avatar from "../../components/Avatar";
import DataTable from "../../components/DataTable";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";
import {
  formatLectureDate,
  formatTime12h,
  getErrorMessage,
} from "../../utils/formatters";

export default function InstructorDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [instructor, setInstructor] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    profileImage: "",
    password: "",
  });
  const [saving, setSaving] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function loadDetails() {
    setLoading(true);
    setError("");
    try {
      const [instRes, lecRes] = await Promise.all([
        adminAPI.getInstructorById(id),
        adminAPI.getLectures({ instructor: id }),
      ]);
      const data = instRes.data?.data;
      setInstructor(data);
      setLectures(lecRes.data?.data || []);
      setEditForm({
        name: data?.name || "",
        email: data?.email || "",
        profileImage: data?.profileImage || "",
        password: "",
      });
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load instructor details."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDetails();
  }, [id]);

  async function handleUpdate(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        profileImage: editForm.profileImage.trim(),
      };
      if (editForm.password) payload.password = editForm.password;

      await adminAPI.updateInstructor(id, payload);
      toast.success("Instructor updated");
      setEditOpen(false);
      loadDetails();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update instructor."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await adminAPI.deleteInstructor(id);
      toast.success("Instructor deleted");
      navigate("/admin/instructors");
    } catch (err) {
      toast.error(getErrorMessage(err, "Unable to delete instructor."));
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <LoadingSpinner fullPage label="Loading instructor profile..." />;
  }

  if (error || !instructor) {
    return (
      <div className="space-y-4">
        <Link
          to="/admin/instructors"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3B5B40] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Instructors</span>
        </Link>
        <div role="alert" className="rounded-md border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-[#991B1B]">
          {error || "Instructor not found."}
        </div>
      </div>
    );
  }

  const columns = [
    {
      key: "course",
      label: "Course",
      render: (row) => (
        <span className="font-medium text-[#2D312E]">
          {row.course?.name || "—"}
        </span>
      ),
    },
    {
      key: "batch",
      label: "Batch",
      render: (row) => (
        <span className="text-[#636963]">{row.batch?.batchName || "—"}</span>
      ),
    },
    {
      key: "date",
      label: "Date",
      render: (row) => (
        <span className="whitespace-nowrap font-medium tabular-nums text-[#334E41]">
          {formatLectureDate(row.date)}
        </span>
      ),
    },
    {
      key: "time",
      label: "Time",
      render: (row) => (
        <span className="whitespace-nowrap tabular-nums text-[#636963]">
          {formatTime12h(row.startTime)} – {formatTime12h(row.endTime)}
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
        <Link
          to={`/admin/lectures/${row._id}/edit`}
          className="text-xs font-medium text-[#3B5B40] hover:underline"
        >
          Edit
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Link
        to="/admin/instructors"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3B5B40] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Instructors</span>
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-6 lg:col-span-4 lg:self-start">
          <div className="flex items-center gap-4">
            <Avatar
              name={instructor.name}
              src={instructor.profileImage}
              size="lg"
            />
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold text-[#334E41]">
                {instructor.name}
              </h2>
              <p className="mt-0.5 text-xs uppercase tracking-wider text-[#588158]">
                {instructor.role}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-2 border-t border-[#E5E1D6] pt-4 text-sm text-[#636963]">
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0" />
              <span className="truncate">{instructor.email}</span>
            </p>
            <p className="text-xs">
              Joined {formatLectureDate(instructor.createdAt)}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-[#E5E1D6] pt-4">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#A4B18B]/35 px-3 py-2 text-xs font-medium text-[#334E41] hover:bg-[#A4B18B]/55"
            >
              <Edit className="h-3.5 w-3.5" />
              <span>Edit Profile</span>
            </button>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-red-200 bg-white px-3 py-2 text-xs font-medium text-[#991B1B] hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </aside>

        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-semibold text-[#334E41]">
                Assigned Lectures ({lectures.length})
              </h3>
              <p className="text-xs text-[#636963]">
                Sessions currently assigned to {instructor.name}
              </p>
            </div>
            <Link
              to="/admin/lectures/add"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#3B5B40] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#334E41]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Schedule Lecture</span>
            </Link>
          </div>

          <DataTable
            columns={columns}
            data={lectures}
            ariaLabel="Instructor assigned lectures"
            emptyMessage="This instructor currently has no assigned lectures."
          />
        </div>
      </div>

      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Instructor"
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label htmlFor="edit-inst-name" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Full Name
            </label>
            <input
              id="edit-inst-name"
              type="text"
              required
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm focus:border-[#3B5B40] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="edit-inst-email" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Email Address
            </label>
            <input
              id="edit-inst-email"
              type="email"
              required
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm focus:border-[#3B5B40] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="edit-inst-img" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Profile Image URL
            </label>
            <input
              id="edit-inst-img"
              type="url"
              value={editForm.profileImage}
              onChange={(e) =>
                setEditForm({ ...editForm, profileImage: e.target.value })
              }
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm focus:border-[#3B5B40] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="edit-inst-pass" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              New Password (optional)
            </label>
            <input
              id="edit-inst-pass"
              type="password"
              value={editForm.password}
              placeholder="Leave blank to keep existing password"
              onChange={(e) =>
                setEditForm({ ...editForm, password: e.target.value })
              }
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
              disabled={saving}
              className="rounded-md bg-[#3B5B40] px-4 py-2 text-sm font-medium text-white hover:bg-[#334E41] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Instructor"
        message={`Are you sure you want to delete ${instructor.name}?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
