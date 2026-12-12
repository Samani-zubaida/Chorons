import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { CalendarDays, LayoutDashboard, UserCircle } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

const navItems = [
  { to: "/instructor/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/instructor/lectures", label: "My Lectures", icon: CalendarDays },
  { to: "/instructor/profile", label: "My Profile", icon: UserCircle },
];

function getPageTitle(pathname) {
  if (pathname.startsWith("/instructor/lectures/")) return "Session Details";
  if (pathname.startsWith("/instructor/lectures")) return "My Lectures";
  if (pathname.startsWith("/instructor/profile")) return "Profile";
  return "Teaching Schedule";
}

export default function InstructorLayout() {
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
        roleLabel="Faculty Portal"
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
