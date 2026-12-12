import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./layouts/AdminLayout";
import InstructorLayout from "./layouts/InstructorLayout";
import LoginPage from "./pages/LoginPage";
import LoadingSpinner from "./components/LoadingSpinner";

import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import InstructorsPage from "./pages/admin/InstructorsPage";
import AddInstructorPage from "./pages/admin/AddInstructorPage";
import InstructorDetailsPage from "./pages/admin/InstructorDetailsPage";
import CoursesPage from "./pages/admin/CoursesPage";
import AddCoursePage from "./pages/admin/AddCoursePage";
import CourseDetailsPage from "./pages/admin/CourseDetailsPage";
import CourseBatchesPage from "./pages/admin/CourseBatchesPage";
import LecturesPage from "./pages/admin/LecturesPage";
import LectureFormPage from "./pages/admin/LectureFormPage";

import InstructorDashboardPage from "./pages/instructor/InstructorDashboardPage";
import MyLecturesPage from "./pages/instructor/MyLecturesPage";
import InstructorLectureDetailsPage from "./pages/instructor/InstructorLectureDetailsPage";
import InstructorProfilePage from "./pages/instructor/InstructorProfilePage";

function RoleRedirect() {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F2EC]">
        <LoadingSpinner label="Loading application..." />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Navigate
      to={user.role === "admin" ? "/admin/dashboard" : "/instructor/dashboard"}
      replace
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: "8px",
              border: "1px solid #D4D0C4",
              background: "#FCFBF8",
              color: "#2D312E",
              fontSize: "14px",
            },
          }}
        />
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="instructors" element={<InstructorsPage />} />
              <Route path="instructors/add" element={<AddInstructorPage />} />
              <Route path="instructors/:id" element={<InstructorDetailsPage />} />
              <Route path="courses" element={<CoursesPage />} />
              <Route path="courses/add" element={<AddCoursePage />} />
              <Route path="courses/:id" element={<CourseDetailsPage />} />
              <Route path="courses/:id/batches" element={<CourseBatchesPage />} />
              <Route path="lectures" element={<LecturesPage />} />
              <Route path="lectures/add" element={<LectureFormPage />} />
              <Route path="lectures/:id/edit" element={<LectureFormPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["instructor"]} />}>
            <Route path="/instructor" element={<InstructorLayout />}>
              <Route
                index
                element={<Navigate to="/instructor/dashboard" replace />}
              />
              <Route path="dashboard" element={<InstructorDashboardPage />} />
              <Route path="lectures" element={<MyLecturesPage />} />
              <Route
                path="lectures/:id"
                element={<InstructorLectureDetailsPage />}
              />
              <Route path="profile" element={<InstructorProfilePage />} />
            </Route>
          </Route>

          <Route path="/" element={<RoleRedirect />} />
          <Route path="*" element={<RoleRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
