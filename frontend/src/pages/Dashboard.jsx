import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardContent,
  LinearProgress,
  Stack,
  Typography,
  Alert,
  Button,
  Divider,
  Chip,
  CircularProgress,
} from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";
import AddIcon from "@mui/icons-material/Add";
import QuizIcon from "@mui/icons-material/Quiz";

import api from "../api/client";
import { getUpcomingQuizzesApi } from "../api/quizzesApi";
import { createCourseApi } from "../api/coursesApi";
import { useAuth } from "../auth/AuthContext";
import CreateCourseDialog from "../components/courses/CreateCourseDialog";

function hasRole(user, role) {
  if (!user) return false;
  const target = String(role).toLowerCase();
  if (typeof user.role === "string" && user.role.toLowerCase() === target) return true;
  if (Array.isArray(user.roles) && user.roles.some((r) => String(r).toLowerCase() === target)) return true;
  return false;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const isInstructor = hasRole(user, "Instructor") || hasRole(user, "Admin");

  const [progress, setProgress] = useState([]);
  const [upcomingQuizzes, setUpcomingQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [openCreate, setOpenCreate] = useState(false);

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadDashboard = async () => {
    try {
      // Both endpoints now return 200 for all roles (empty array for instructors)
      const [progressRes, quizzesRes] = await Promise.all([
        api.get("/api/progress/my").catch(() => ({ data: [] })),
        getUpcomingQuizzesApi().catch(() => [])
      ]);

      setProgress(Array.isArray(progressRes.data) ? progressRes.data : []);
      setUpcomingQuizzes(Array.isArray(quizzesRes) ? quizzesRes : []);
    } catch {
      setErr("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = async (payload) => {
    await createCourseApi(payload);
    // Navigate to courses page to see the new course
    navigate("/courses");
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  // Instructor/Admin Dashboard
  if (isInstructor) {
    return (
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" fontWeight={900} gutterBottom>
            Instructor Dashboard
          </Typography>
          <Typography color="text.secondary">
            Manage your courses, create lessons, and track student progress.
          </Typography>
        </Box>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <Card
            elevation={0}
            sx={{
              flex: 1,
              cursor: "pointer",
              transition: "all 0.2s",
              "&:hover": { boxShadow: 3, borderColor: "primary.main" },
              border: "1px solid",
              borderColor: "divider",
            }}
            onClick={() => navigate("/instructor/courses")}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={2}>
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    bgcolor: "primary.50",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <SchoolIcon sx={{ fontSize: 28, color: "primary.main" }} />
                </Box>
                <Typography variant="h6" fontWeight={700}>
                  My Courses
                </Typography>
                <Typography color="text.secondary">
                  View and manage all courses you've created.
                </Typography>
                <Button variant="outlined" sx={{ alignSelf: "flex-start" }}>
                  View Courses
                </Button>
              </Stack>
            </CardContent>
          </Card>

          <Card
            elevation={0}
            sx={{
              flex: 1,
              cursor: "pointer",
              transition: "all 0.2s",
              "&:hover": { boxShadow: 3, borderColor: "secondary.main" },
              border: "1px solid",
              borderColor: "divider",
            }}
            onClick={() => setOpenCreate(true)}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={2}>
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    bgcolor: "secondary.50",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <AddIcon sx={{ fontSize: 28, color: "secondary.main" }} />
                </Box>
                <Typography variant="h6" fontWeight={700}>
                  Create Course
                </Typography>
                <Typography color="text.secondary">
                  Start building a new course for your students.
                </Typography>
                <Button variant="contained" color="secondary" sx={{ alignSelf: "flex-start" }}>
                  Create New
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Stack>

        <Alert severity="info" sx={{ mt: 2 }}>
          As an instructor, you can create courses, add lessons, design quizzes, and monitor student progress.
        </Alert>

        <CreateCourseDialog
          open={openCreate}
          onClose={() => setOpenCreate(false)}
          onSubmit={handleCreateCourse}
        />
      </Stack>
    );
  }

  // Student Dashboard
  if (err) {
    return <Alert severity="error">{err}</Alert>;
  }

  if (progress.length === 0) {
    return (
      <Stack spacing={3}>
        <Typography variant="h4" fontWeight={900}>
          My Learning Progress
        </Typography>
        <Alert severity="info">
          You are not enrolled in any courses yet. Browse our courses to get started!
        </Alert>
        <Button
          variant="contained"
          onClick={() => navigate("/courses")}
          sx={{ alignSelf: "flex-start" }}
        >
          Browse Courses
        </Button>
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      <Typography variant="h4" fontWeight={900}>
        My Learning Progress
      </Typography>

      {progress.map((c) => (
        <Card key={c.courseId} elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
          <CardContent>
            <Stack spacing={1.5}>
              <Typography fontWeight={700} variant="h6">
                {c.courseTitle}
              </Typography>

              <Box>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">
                    Progress
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {c.progressPercent}%
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={c.progressPercent}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>

              <Typography variant="body2" color="text.secondary">
                {c.completedLessons}/{c.totalLessons} lessons completed
              </Typography>

              <Stack direction="row" spacing={1} flexWrap="wrap">
                <Chip
                  label={c.quizPassed ? "Quiz Passed" : "Quiz Pending"}
                  color={c.quizPassed ? "success" : "warning"}
                  size="small"
                />
                <Chip
                  label={c.certificateAvailable ? "Certificate Ready" : "Certificate Locked"}
                  color={c.certificateAvailable ? "success" : "default"}
                  size="small"
                  variant={c.certificateAvailable ? "filled" : "outlined"}
                />
              </Stack>

              <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 1 }}>
                {c.lastAccessedLessonId && (
                  <Button
                    size="small"
                    variant="contained"
                    onClick={() => navigate(`/courses/${c.courseId}/lessons/${c.lastAccessedLessonId}`)}
                  >
                    Continue: {c.lastAccessedLessonTitle}
                  </Button>
                )}

                {c.certificateAvailable && (
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => navigate("/certificates")}
                  >
                    View Certificate
                  </Button>
                )}

                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => navigate(`/courses/${c.courseId}`)}
                >
                  Course Details
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      ))}

      {upcomingQuizzes.length > 0 && (
        <>
          <Divider sx={{ my: 2 }} />

          <Stack direction="row" alignItems="center" spacing={1}>
            <QuizIcon color="primary" />
            <Typography variant="h5" fontWeight={800}>
              Upcoming Quizzes
            </Typography>
          </Stack>

          <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
            <CardContent>
              <Stack spacing={2}>
                {upcomingQuizzes.map((quiz) => (
                  <Box
                    key={quiz.id}
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: "action.hover",
                    }}
                  >
                    <Box>
                      <Typography fontWeight={600}>
                        {quiz.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {quiz.courseTitle}
                      </Typography>
                      <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                        <Chip label={`Passing: ${quiz.passingScore}%`} size="small" />
                        <Chip label={`${quiz.timeLimit} min`} size="small" variant="outlined" />
                      </Stack>
                    </Box>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => navigate(`/quizzes/${quiz.id}/take`)}
                    >
                      Start Quiz
                    </Button>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </>
      )}
    </Stack>
  );
}
