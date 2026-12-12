import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { adminAPI } from "../../services/api";
import DataTable from "../../components/DataTable";
import LoadingSpinner from "../../components/LoadingSpinner";
import ConfirmDialog from "../../components/ConfirmDialog";
import Avatar from "../../components/Avatar";
import { getErrorMessage } from "../../utils/formatters";

export default function InstructorsPage() {
  const [instructors, setInstructors] = useState([]);
  const [lectures, setLectures] = useState([]);
  const [search, setSearch] = useState("");
  const [assignmentFilter, setAssignmentFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadInstructors() {
    setLoading(true);
    setError("");
    try {
      const [instRes, lecRes] = await Promise.all([
        adminAPI.getInstructors(),
        adminAPI.getLectures(),
      ]);
      setInstructors(instRes.data?.data || []);
      setLectures(lecRes.data?.data || []);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load instructors."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInstructors();
  }, []);

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminAPI.deleteInstructor(deleteTarget._id);
      toast.success("Instructor deleted");
      setDeleteTarget(null);
      loadInstructors();
    } catch (err) {
      toast.error(getErrorMessage(err, "Unable to delete instructor."));
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <LoadingSpinner fullPage label="Loading instructors..." />;
  }

  const lectureCounts = {};
  for (const lec of lectures) {
    if (lec.status !== "cancelled") {
      const instId = lec.instructor?._id || lec.instructor;
      if (instId) {
        lectureCounts[instId] = (lectureCounts[instId] || 0) + 1;
      }
    }
  }

  const searchLower = search.trim().toLowerCase();
  const filteredInstructors = instructors
    .map((inst) => ({
      ...inst,
      assignedCount: lectureCounts[inst._id] || 0,
    }))
    .filter((inst) => {
      const matchesSearch =
        !searchLower ||
        inst.name.toLowerCase().includes(searchLower) ||
        inst.email.toLowerCase().includes(searchLower);

      if (assignmentFilter === "assigned") {
        return matchesSearch && inst.assignedCount > 0;
      }
      if (assignmentFilter === "unassigned") {
        return matchesSearch && inst.assignedCount === 0;
      }
      return matchesSearch;
    });

  const columns = [
    {
      key: "name",
      label: "Instructor",
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} src={row.profileImage} size="sm" />
          <div>
            <Link
              to={`/admin/instructors/${row._id}`}
              className="font-medium text-[#334E41] hover:underline whitespace-nowrap"
            >
              {row.name}
            </Link>
            <p className="text-xs text-[#636963] sm:hidden">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      label: "Email",
      render: (row) => (
        <span className="text-[#636963] whitespace-nowrap">{row.email}</span>
      ),
    },
    {
      key: "assignedCount",
      label: "Assigned Lectures",
      render: (row) => (
        <span className="inline-block rounded bg-[#DBD8CD]/60 px-2.5 py-0.5 text-xs font-medium tabular-nums text-[#334E41]">
          {row.assignedCount}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex items-center gap-3 whitespace-nowrap">
          <Link
            to={`/admin/instructors/${row._id}`}
            className="rounded-md border border-[#D4D0C4] bg-white px-3 py-1.5 text-xs font-medium text-[#334E41] hover:bg-[#DBD8CD]/40"
          >
            View Details
          </Link>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            aria-label={`Delete ${row.name}`}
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
      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#334E41]">
            Faculty Directory
          </h2>
          <p className="mt-1 text-sm text-[#636963]">
            {instructors.length} registered{" "}
            {instructors.length === 1 ? "instructor" : "instructors"}
          </p>
        </div>
        <Link
          to="/admin/instructors/add"
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#3B5B40] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#334E41]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Instructor</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-4 sm:grid-cols-12">
        <div className="sm:col-span-8">
          <label
            htmlFor="search-instructors"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#636963]"
          >
            Search Faculty
          </label>
          <search className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#636963]" />
            <input
              id="search-instructors"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by instructor name or email..."
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              className="w-full rounded-md border border-[#D4D0C4] bg-white py-2 pl-9 pr-3.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
            />
          </search>
        </div>

        <div className="sm:col-span-4">
          <label
            htmlFor="filter-assignments"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#636963]"
          >
            Schedule Status
          </label>
          <select
            id="filter-assignments"
            value={assignmentFilter}
            onChange={(e) => setAssignmentFilter(e.target.value)}
            className="w-full rounded-md border border-[#D4D0C4] bg-white px-3 py-2 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
          >
            <option value="all">All Instructors</option>
            <option value="assigned">With Active Lectures</option>
            <option value="unassigned">No Active Lectures</option>
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredInstructors}
        ariaLabel="Instructors list"
        emptyMessage="No instructors match your search or filter criteria."
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Instructor"
        message={`Are you sure you want to delete ${deleteTarget?.name}? Instructors with scheduled lectures cannot be deleted.`}
        confirmLabel="Delete Instructor"
      />
    </div>
  );
}
