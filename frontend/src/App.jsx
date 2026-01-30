import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";

import AppTheme from "./theme/AppTheme";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./auth/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Courses from "./pages/Courses";
import CourseDetails from "./pages/CourseDetails";
import LessonViewer from "./pages/LessonViewer";
import RequireRole from "./auth/RequireRole";
import Dashboard from "./pages/Dashboard";
import Certificates from "./pages/Certificates";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import InstructorDashboard from "./pages/instructor/InstructorDashboard";
import InstructorCourses from "./pages/instructor/InstructorCourses";
import CreateCourse from "./pages/instructor/CreateCourse";
import CourseLessons from "./pages/instructor/CourseLessons";
import CreateLesson from "./pages/instructor/CreateLesson";
import VerifyCertificate from "./pages/VerifyCertificate";
import QuizResult from "./pages/QuizResult";
import TakeQuiz from "./pages/TakeQuiz";
import CourseQuizzes from "./pages/instructor/CourseQuizzes";
import CreateQuiz from "./pages/instructor/CreateQuiz";
import QuizQuestions from "./pages/instructor/QuizQuestions";
import EditCourse from "./pages/instructor/EditCourse";

export default function App() {
  return (
    <AppTheme>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Layout wrapper */}
            <Route element={<AppLayout />}>
              <Route path="/home" element={<Navigate to="/" replace />} />
              <Route path="/" element={<Home />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/courses/:id" element={<CourseDetails />} />
              <Route path="/verify-certificate" element={<VerifyCertificate />} />
<Route
  path="/quiz-attempts/:attemptId/result"
  element={<QuizResult />}
/>

{/* Instructor-only (AUTH + ROLE) */}
<Route
  element={
    <ProtectedRoute>
      <RequireRole role="Instructor" />
    </ProtectedRoute>
  }
>
  <Route path="/instructor" element={<InstructorDashboard />} />
  <Route path="/instructor/courses" element={<InstructorCourses />} />
  <Route path="/instructor/courses/create" element={<CreateCourse />} />
  <Route path="/instructor/courses/:courseId" element={<CourseLessons />} />
  <Route path="/instructor/courses/:courseId/edit" element={<EditCourse />} />
  <Route
    path="/instructor/courses/:courseId/lessons/create"
    element={<CreateLesson />}
  />
  <Route
    path="/instructor/courses/:courseId/quizzes"
    element={<CourseQuizzes />}
  />
  <Route
    path="/instructor/courses/:courseId/quizzes/create"
    element={<CreateQuiz />}
  />
  <Route
    path="/instructor/quizzes/:quizId/questions"
    element={<QuizQuestions />}
  />
</Route>


              {/* Protected */}
              <Route
                path="/courses/:courseId/lessons/:lessonId"
                element={
                  <ProtectedRoute>
                    <LessonViewer />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/quizzes/:quizId/take"
                element={
                  <ProtectedRoute>
                    <TakeQuiz />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/certificates"
                element={
                  <ProtectedRoute>
                    <Certificates />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </AppTheme>
  );
}
