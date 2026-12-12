import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import { adminAPI } from "../../services/api";
import Avatar from "../../components/Avatar";
import { getErrorMessage } from "../../utils/formatters";

export default function AddInstructorPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      await adminAPI.createInstructor({
        name: name.trim(),
        email: email.trim(),
        password,
        profileImage: profileImage.trim(),
      });
      toast.success("Instructor account created");
      navigate("/admin/instructors");
    } catch (err) {
      const msg = getErrorMessage(err, "Failed to create instructor.");
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <Link
        to="/admin/instructors"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3B5B40] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Instructors</span>
      </Link>

      <div className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-6">
        <div className="mb-6 flex items-center gap-4 border-b border-[#E5E1D6] pb-4">
          <Avatar name={name || "Instructor"} src={profileImage} size="lg" />
          <div>
            <h2 className="text-lg font-semibold text-[#334E41]">
              New Instructor Account
            </h2>
            <p className="text-sm text-[#636963]">
              Instructors can log in to view their assigned lecture schedule.
            </p>
          </div>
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
            <label htmlFor="inst-name" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Full Name <span className="text-[#991B1B]">*</span>
            </label>
            <input
              id="inst-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              autoComplete="name"
              required
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="inst-email" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Email Address <span className="text-[#991B1B]">*</span>
            </label>
            <input
              id="inst-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="instructor@institution.edu"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="inst-password" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Password <span className="text-[#991B1B]">*</span>
            </label>
            <input
              id="inst-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              autoComplete="new-password"
              required
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="inst-image" className="mb-1.5 block text-sm font-medium text-[#2D312E]">
              Profile Image URL (optional)
            </label>
            <input
              id="inst-image"
              type="url"
              value={profileImage}
              onChange={(e) => setProfileImage(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              className="w-full rounded-md border border-[#D4D0C4] bg-white px-3.5 py-2.5 text-sm text-[#2D312E] focus:border-[#3B5B40] focus:outline-none"
            />
          </div>

          <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-end">
            <Link
              to="/admin/instructors"
              className="rounded-md border border-[#D4D0C4] bg-white px-4 py-2.5 text-center text-sm font-medium text-[#2D312E] hover:bg-[#DBD8CD]/40"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-[#3B5B40] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#334E41] disabled:opacity-60"
            >
              {submitting ? "Creating..." : "Create Instructor"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
