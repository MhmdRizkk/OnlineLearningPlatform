import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";

import CourseProgress from "../components/CourseProgress";
import { useAuth } from "../auth/AuthContext";
import { getCourseByIdApi, enrollInCourse, getQuizzesByCourseApi } from "../api/coursesApi";
import { getLessonsByCourseApi, createLessonApi } from "../api/lessonsApi";
import { createQuizApi } from "../api/quizzesApi";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import QuizIcon from "@mui/icons-material/Quiz";
import { getCourseProgress } from "../api/progressApi";
import CreateLessonDialog from "../components/lessons/CreateLessonDialog";
import CreateQuizDialog from "../components/quizzes/CreateQuizDialog";

function hasRole(user, role) {
  if (!user) return false;
  const target = String(role).toLowerCase();
  if (typeof user.role === "string" && user.role.toLowerCase() === target) return true;
  if (Array.isArray(user.roles) && user.roles.some(r => String(r).toLowerCase() === target)) return true;
  return false;
}

export default function CourseDetails() {
  const { id } = useParams();
  const courseId = Number(id);
  const navigate = useNavigate();

  const { user } = useAuth();
  const isInstructor = hasRole(user, "Instructor") || hasRole(user, "Admin");

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [progress, setProgress] = useState(null);

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [openLesson, setOpenLesson] = useState(false);
  const [openQuiz, setOpenQuiz] = useState(false);

  // Calculate enrollment status safely
  // If progress data exists and matches this course, student is enrolled
  // (Progress API now returns 404 if not enrolled)
  const isEnrolled = useMemo(() => {
    if (isInstructor) return false; // Instructors don't "enroll"
    if (!course || !progress) return false;
    return progress.courseId === course.id;
  }, [isInstructor, course, progress]);

  const loadAll = async () => {
    setErr("");
    setLoading(true);
    try {
      const c = await getCourseByIdApi(courseId);
      setCourse(c);

      const ls = await getLessonsByCourseApi(courseId);
      const arr = Array.isArray(ls) ? ls : [];
      arr.sort((a, b) => (a.order ?? a.Order ?? 0) - (b.order ?? b.Order ?? 0));
      setLessons(arr);

      // Load quizzes for this course
      const qz = await getQuizzesByCourseApi(courseId);
      setQuizzes(Array.isArray(qz) ? qz : []);
    } catch {
      setErr("Failed to load course details.");
    } finally {
      setLoading(false);
    }
  };
const refreshProgress = async () => {
  if (!course || !course.id) return;
  try {
    const progressData = await getCourseProgress(course.id);
    setProgress(progressData);
  } catch {
    // 404 means not enrolled, which is fine
    setProgress(null);
  }
};

// Load course + lessons (AND reset enrollment state)
useEffect(() => {
  setProgress(null); // 🔥 reset enrollment when course changes

  if (Number.isFinite(courseId)) {
    loadAll();
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [courseId]);


  // Load progress AFTER course exists (only for students)
  useEffect(() => {
    if (!course || isInstructor) return;

    getCourseProgress(course.id)
      .then(progressData => setProgress(progressData))
      .catch(() => setProgress(null)); // 404 = not enrolled
  }, [course, isInstructor]);

  const lessonCount = lessons.length;
  const canCreateQuiz = lessonCount >= 3;

  const nextOrder = useMemo(() => {
    const maxOrder = lessons.reduce((mx, l) => {
      const v = l.order ?? l.Order ?? 0;
      return Math.max(mx, Number(v) || 0);
    }, 0);
    return maxOrder + 1;
  }, [lessons]);

  const handleCreateLesson = async ({ Title, Content, Order }) => {
    await createLessonApi({ CourseId: courseId, Title, Content, Order });
    await loadAll();
  };

  const handleCreateQuiz = async ({ Title, LessonId, PassingScore, TimeLimit }) => {
    await createQuizApi({
      CourseId: courseId,
      LessonId,
      Title,
      PassingScore,
      TimeLimit,
    });
    await loadAll();
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (err) return <Alert severity="error">{err}</Alert>;
  if (!course) return <Alert severity="warning">Course not found.</Alert>;

  return (
    <Stack spacing={2}>
      <Card elevation={0}>
        <CardContent>
          <Stack spacing={1}>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              <Chip label={course.category || "General"} color="primary" />
              <Chip label={course.difficulty || "Beginner"} color="secondary" variant="outlined" />
              {course.estimatedDuration && (
                <Chip label={`${course.estimatedDuration} min`} variant="outlined" />
              )}
              {course.isPublished === false && <Chip label="Draft" color="warning" />}
            </Stack>

            <Typography variant="h5" sx={{ fontWeight: 900 }}>
              {course.title}
            </Typography>

            {/* ✅ PROGRESS BAR (STUDENTS ONLY) */}
            {!isInstructor && <CourseProgress progress={progress} />}

            <Typography sx={{ opacity: 0.85 }}>
              {course.longDescription || course.shortDescription}
            </Typography>

            {!isInstructor && (
              <Button
  variant="contained"
  disabled={isEnrolled}
  onClick={async () => {
    try {
      await enrollInCourse(course.id);

      // 🔥 Re-fetch everything that depends on enrollment
      await loadAll();
      await refreshProgress();

    } catch (e) {
      console.error(e);
    }
  }}
>
  {isEnrolled ? "Enrolled" : "Enroll"}
</Button>

            )}

            {isInstructor && (
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.2} sx={{ pt: 1 }}>
                <Button variant="contained" onClick={() => setOpenLesson(true)}>
                  + Add Lesson
                </Button>
                <Button variant="outlined" onClick={() => setOpenQuiz(true)} disabled={!canCreateQuiz}>
                  + Create Quiz
                </Button>
              </Stack>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Lessons Section */}
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={900} sx={{ mb: 2 }}>
            Course Lessons ({lessons.length})
          </Typography>

          {lessons.length === 0 ? (
            <Typography sx={{ opacity: 0.7 }}>
              No lessons available yet. {isInstructor && "Click 'Add Lesson' to create one."}
            </Typography>
          ) : (
            <Stack spacing={2}>
              {lessons.map((lesson) => (
                <Card
                  key={lesson.id}
                  elevation={0}
                  sx={{
                    border: "1px solid",
                    borderColor: "divider",
                    cursor: (isInstructor || isEnrolled) ? "pointer" : "not-allowed",
                    transition: "all 0.2s",
                    opacity: (isInstructor || isEnrolled) ? 1 : 0.6,
                    "&:hover": (isInstructor || isEnrolled) ? {
                      borderColor: "primary.main",
                      boxShadow: 1
                    } : {}
                  }}
                  onClick={(isInstructor || isEnrolled) ? () => navigate(`/courses/${courseId}/lessons/${lesson.id}`) : undefined}
                >
                  <CardContent>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Chip
                        label={`Lesson ${lesson.order || lesson.Order || "?"}`}
                        size="small"
                        color="primary"
                      />
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography fontWeight={700}>
                          {lesson.title || lesson.Title}
                        </Typography>
                        {lesson.estimatedDuration > 0 && (
                          <Typography variant="body2" color="text.secondary">
                            {lesson.estimatedDuration} minutes
                          </Typography>
                        )}
                      </Box>
                      <Button variant="outlined" size="small">
                        View Lesson
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* Quizzes Section */}
      {quizzes.length > 0 && (
        <Card>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h6" fontWeight={900}>
                <QuizIcon sx={{ verticalAlign: "middle", mr: 1 }} />
                Course Quizzes ({quizzes.length})
              </Typography>
              {isInstructor && (
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => navigate(`/instructor/courses/${courseId}/quizzes`)}
                >
                  Manage Quizzes
                </Button>
              )}
            </Stack>

            <Stack spacing={2}>
              {quizzes.map((quiz) => (
                <Card
                  key={quiz.id}
                  elevation={0}
                  sx={{
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <CardContent>
                    <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography fontWeight={700}>{quiz.title}</Typography>
                        <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                          <Chip label={`Passing: ${quiz.passingScore}%`} size="small" variant="outlined" />
                          <Chip label={`${quiz.timeLimit} min`} size="small" variant="outlined" />
                        </Stack>
                      </Box>
                      {!isInstructor && isEnrolled && (
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={<PlayArrowIcon />}
                          onClick={() => navigate(`/quizzes/${quiz.id}/take`)}
                        >
                          Take Quiz
                        </Button>
                      )}
                      {isInstructor && (
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => navigate(`/instructor/quizzes/${quiz.id}/questions`)}
                        >
                          Edit Questions
                        </Button>
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}

      <CreateLessonDialog
        open={openLesson}
        onClose={() => setOpenLesson(false)}
        onSubmit={handleCreateLesson}
        nextOrder={nextOrder}
      />

      <CreateQuizDialog
        open={openQuiz}
        onClose={() => setOpenQuiz(false)}
        onSubmit={handleCreateQuiz}
        lessons={lessons}
      />
    </Stack>
  );
}
