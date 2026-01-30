import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import SchoolIcon from "@mui/icons-material/School";

import { getLessonByIdApi, getLessonsByCourseApi, recordLessonAccessApi } from "../api/lessonsApi";
import { markLessonCompleted, getMyLessonCompletionsApi } from "../api/lessonCompletionsApi";
import { useAuth } from "../auth/AuthContext";

function hasRole(user, role) {
  if (!user) return false;
  const target = String(role).toLowerCase();
  if (typeof user.role === "string" && user.role.toLowerCase() === target) return true;
  if (Array.isArray(user.roles) && user.roles.some((r) => String(r).toLowerCase() === target)) return true;
  return false;
}

export default function LessonViewer() {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isInstructor = hasRole(user, "Instructor") || hasRole(user, "Admin");

  const [lesson, setLesson] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    loadLesson();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

  const loadLesson = async () => {
    setLoading(true);
    setError("");
    try {
      const lessonData = await getLessonByIdApi(lessonId);
      setLesson(lessonData);

      const lessonsData = await getLessonsByCourseApi(courseId);
      const ordered = Array.isArray(lessonsData)
        ? [...lessonsData].sort((a, b) => (a.order || 0) - (b.order || 0))
        : [];
      setLessons(ordered);

      // Only load completions for students
      if (!isInstructor) {
        const completionRes = await getMyLessonCompletionsApi();
        const completions = Array.isArray(completionRes) ? completionRes : [];
        const isDone = completions.some(
          (c) => c.lessonId === Number(lessonId)
        );
        setCompleted(isDone);

        // Record lesson access for "continue where you left off" - students only
        await recordLessonAccessApi(lessonId).catch(() => {});
      }
    } catch (err) {
      if (err.response?.status === 403) {
        alert("Please enroll in the course to access this lesson.");
        navigate(`/courses/${courseId}`);
      } else if (err.response?.status === 404) {
        setError("Lesson not found.");
      } else {
        setError("Failed to load lesson. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const index = useMemo(
    () => lessons.findIndex((l) => l.id === Number(lessonId)),
    [lessons, lessonId]
  );

  const handleMarkCompleted = async () => {
    if (isInstructor) return; // Safety check
    setMarking(true);
    try {
      await markLessonCompleted(lessonId);
      setCompleted(true);
    } catch {
      setError("Failed to mark lesson as completed. Please try again.");
    } finally {
      setMarking(false);
    }
  };

  const prevLesson = lessons[index - 1];
  const nextLesson = lessons[index + 1];

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ maxWidth: 800, mx: "auto" }}>
        <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
        <Button component={Link} to={`/courses/${courseId}`} variant="outlined">
          Back to Course
        </Button>
      </Box>
    );
  }

  if (!lesson) {
    return (
      <Box sx={{ maxWidth: 800, mx: "auto" }}>
        <Alert severity="warning">Lesson not found.</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 900, mx: "auto" }}>
      {/* Back Navigation */}
      <Button
        component={Link}
        to={`/courses/${courseId}`}
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2, fontWeight: 600 }}
      >
        Back to Course
      </Button>

      {/* Lesson Header Card */}
      <Card elevation={0} sx={{ mb: 3, bgcolor: "primary.main", color: "white" }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack spacing={2}>
            {/* Meta Info Row */}
            <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
              <Chip
                icon={<MenuBookIcon sx={{ color: "inherit !important" }} />}
                label={`Lesson ${index + 1} of ${lessons.length}`}
                sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white", fontWeight: 600 }}
              />
              {lesson.estimatedDuration && (
                <Chip
                  icon={<AccessTimeIcon sx={{ color: "inherit !important" }} />}
                  label={`${lesson.estimatedDuration} min`}
                  sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white" }}
                />
              )}
              {/* Show completed chip for students only */}
              {!isInstructor && completed && (
                <Chip
                  icon={<CheckCircleIcon />}
                  label="Completed"
                  sx={{ bgcolor: "success.main", color: "white", fontWeight: 700 }}
                />
              )}
              {/* Show instructor badge */}
              {isInstructor && (
                <Chip
                  icon={<SchoolIcon sx={{ color: "inherit !important" }} />}
                  label="Instructor View"
                  sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white" }}
                />
              )}
            </Stack>

            {/* Lesson Title */}
            <Typography variant="h4" fontWeight={900} sx={{ lineHeight: 1.2 }}>
              {lesson.title}
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      {/* Lesson Content Card */}
      <Paper elevation={0} sx={{ p: { xs: 2, sm: 4 }, mb: 3, borderRadius: 2, border: "1px solid", borderColor: "divider" }}>
        <Typography
          component="div"
          sx={{
            whiteSpace: "pre-line",
            fontSize: "1.1rem",
            lineHeight: 1.8,
            color: "text.primary",
            "& p": { mb: 2 },
          }}
        >
          {lesson.content}
        </Typography>

        {/* Video URL if available */}
        {lesson.videoUrl && (
          <Box sx={{ mt: 3 }}>
            <Divider sx={{ mb: 2 }} />
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Video Resource
            </Typography>
            <Button
              variant="outlined"
              href={lesson.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Watch Video
            </Button>
          </Box>
        )}
      </Paper>

      {/* Mark as Completed Section - STUDENTS ONLY */}
      {!isInstructor && !completed && (
        <Card
          elevation={0}
          sx={{
            mb: 3,
            p: 2,
            bgcolor: "success.50",
            border: "2px solid",
            borderColor: "success.main",
            borderRadius: 2,
          }}
        >
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems="center" justifyContent="space-between">
            <Box>
              <Typography variant="h6" fontWeight={700} color="success.dark">
                Ready to continue?
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Click the button when you've finished studying this lesson.
              </Typography>
            </Box>
            <Button
              variant="contained"
              color="success"
              size="large"
              startIcon={marking ? <CircularProgress size={20} color="inherit" /> : <CheckCircleIcon />}
              onClick={handleMarkCompleted}
              disabled={marking}
              sx={{ fontWeight: 700, px: 4, py: 1.5, minWidth: 200 }}
            >
              {marking ? "Marking..." : "Mark as Completed"}
            </Button>
          </Stack>
        </Card>
      )}

      {/* Completed Confirmation - STUDENTS ONLY */}
      {!isInstructor && completed && (
        <Alert
          icon={<CheckCircleIcon />}
          severity="success"
          sx={{ mb: 3, fontWeight: 600 }}
        >
          You have completed this lesson!
        </Alert>
      )}

      {/* Navigation Buttons */}
      <Stack direction="row" justifyContent="space-between" spacing={2}>
        <Button
          variant="outlined"
          size="large"
          startIcon={<ArrowBackIcon />}
          disabled={!prevLesson}
          onClick={() => navigate(`/courses/${courseId}/lessons/${prevLesson.id}`)}
          sx={{ fontWeight: 600, flex: 1, maxWidth: 200 }}
        >
          Previous
        </Button>

        <Button
          variant="contained"
          size="large"
          endIcon={<ArrowForwardIcon />}
          disabled={!nextLesson}
          onClick={() => navigate(`/courses/${courseId}/lessons/${nextLesson.id}`)}
          sx={{ fontWeight: 600, flex: 1, maxWidth: 200 }}
        >
          Next Lesson
        </Button>
      </Stack>

      {/* Lesson Progress Indicator */}
      <Box sx={{ mt: 3, textAlign: "center" }}>
        <Typography variant="body2" color="text.secondary">
          Lesson {index + 1} of {lessons.length}
        </Typography>
        <Stack direction="row" spacing={0.5} justifyContent="center" sx={{ mt: 1 }}>
          {lessons.map((l, i) => (
            <Box
              key={l.id}
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                bgcolor: i === index ? "primary.main" : i < index ? "success.main" : "grey.300",
                cursor: "pointer",
                transition: "all 0.2s",
                "&:hover": { transform: "scale(1.3)" },
              }}
              onClick={() => navigate(`/courses/${courseId}/lessons/${l.id}`)}
            />
          ))}
        </Stack>
      </Box>
    </Box>
  );
}
