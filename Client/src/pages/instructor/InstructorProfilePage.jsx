import { useEffect, useState } from "react";
import { Mail } from "lucide-react";
import { instructorAPI } from "../../services/api";
import Avatar from "../../components/Avatar";
import LoadingSpinner from "../../components/LoadingSpinner";
import { formatLectureDate, getErrorMessage } from "../../utils/formatters";

export default function InstructorProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      setError("");
      try {
        const res = await instructorAPI.getProfile();
        setProfile(res.data?.data);
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load profile."));
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  if (loading) {
    return <LoadingSpinner fullPage label="Loading your profile..." />;
  }

  return (
    <div className="max-w-3xl space-y-6">
      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      {profile && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-6 md:col-span-5">
            <div className="flex items-center gap-4">
              <Avatar
                name={profile.name}
                src={profile.profileImage}
                size="lg"
              />
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold text-[#334E41]">
                  {profile.name}
                </h2>
                <p className="mt-0.5 text-xs uppercase tracking-wider text-[#588158]">
                  {profile.role}
                </p>
              </div>
            </div>
            <p className="mt-5 flex items-center gap-2 border-t border-[#E5E1D6] pt-4 text-sm text-[#636963]">
              <Mail className="h-4 w-4 shrink-0" />
              <span className="truncate">{profile.email}</span>
            </p>
          </div>

          <div className="rounded-lg border border-[#D4D0C4] bg-[#FCFBF8] p-6 md:col-span-7">
            <h3 className="border-b border-[#E5E1D6] pb-3 text-sm font-semibold text-[#334E41]">
              Account Information
            </h3>
            <dl className="mt-4 divide-y divide-[#E5E1D6] text-sm">
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#636963]">Full Name</dt>
                <dd className="font-medium text-[#2D312E]">{profile.name}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#636963]">Email</dt>
                <dd className="font-medium text-[#2D312E]">{profile.email}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#636963]">Role</dt>
                <dd className="font-medium capitalize text-[#2D312E]">
                  {profile.role}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#636963]">Member Since</dt>
                <dd className="font-medium tabular-nums text-[#2D312E]">
                  {formatLectureDate(profile.createdAt)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
