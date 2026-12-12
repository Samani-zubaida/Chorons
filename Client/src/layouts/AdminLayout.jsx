import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, CalendarClock, LayoutDashboard, Users } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

const navItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/instructors", label: "Instructors", icon: Users },
  { to: "/admin/courses", label: "Courses", icon: BookOpen },
  { to: "/admin/lectures", label: "Lecture Schedule", icon: CalendarClock },
];

function getPageTitle(pathname) {
  if (pathname.startsWith("/admin/instructors/add")) return "Add Instructor";
  if (pathname.startsWith("/admin/instructors/")) return "Instructor Profile";
  if (pathname.startsWith("/admin/instructors")) return "Instructors";
  if (pathname.startsWith("/admin/courses/add")) return "New Course";
  if (pathname.includes("/batches")) return "Course Batches";
  if (pathname.startsWith("/admin/courses/")) return "Course Overview";
  if (pathname.startsWith("/admin/courses")) return "Courses";
  if (pathname.startsWith("/admin/lectures/add")) return "Schedule Lecture";
  if (pathname.includes("/edit")) return "Edit Lecture";
  if (pathname.startsWith("/admin/lectures")) return "Lecture Schedule";
  return "Overview";
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    toast.success("Logged out");
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-[#F4F2EC]">
      <Sidebar
        navItems={navItems}
        roleLabel="Administration"
        user={user}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Navbar
          title={getPageTitle(location.pathname)}
          user={user}
          onMenuOpen={() => setSidebarOpen(true)}
          onLogout={handleLogout}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
