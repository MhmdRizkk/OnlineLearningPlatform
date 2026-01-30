import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Stack,
  Typography,
  Chip,
} from "@mui/material";
import { getCourseByIdApi } from "../../api/coursesApi";
import { getLessonsByCourseApi } from "../../api/lessonsApi";

export default function CourseLessons() {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    loadData();
  }, [courseId]);

  const loadData = async () => {
    setLoading(true);
    setErr("");
    try {
      const courseRes = await getCourseByIdApi(courseId);
      setCourse(courseRes);

      const lessonsRes = await getLessonsByCourseApi(courseId);
      const list = Array.isArray(lessonsRes) ? lessonsRes : [];

      // Sort by lesson order
      list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setLessons(list);
    } catch {
      setErr("Failed to load course lessons.");
    } finally {
      setLoading(false);
    }
  };

  const nextOrder = useMemo(() => {
    if (lessons.length === 0) return 1;
    return Math.max(...lessons.map(l => l.order ?? 0)) + 1;
  }, [lessons]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (err) return <Typography color="error">{err}</Typography>;
  if (!course) return <Typography>Course not found.</Typography>;

  return (
    <Stack spacing={3}>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Stack>
          <Typography variant="h5" fontWeight={900}>
            {course.title}
          </Typography>
          <Typography sx={{ opacity: 0.7 }}>
            Manage lessons for this course
          </Typography>
        </Stack>

        <Button
          variant="contained"
          onClick={() =>
            navigate(`/instructor/courses/${courseId}/lessons/create`, {
              state: { nextOrder },
            })
          }
        >
          + Add Lesson
        </Button>
      </Stack>

      <Divider />

      {lessons.length === 0 ? (
        <Typography sx={{ opacity: 0.7 }}>
          No lessons yet. Add the first lesson to start building this course.
        </Typography>
      ) : (
        <Stack spacing={2}>
          {lessons.map((lesson) => (
            <Card key={lesson.id} elevation={0} sx={{ border: "1px solid #ddd" }}>
              <CardContent>
                <Stack spacing={0.8}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip label={`Lesson ${lesson.order}`} size="small" />
                    <Typography fontWeight={800}>
                      {lesson.title}
                    </Typography>
                  </Stack>

                  <Typography sx={{ opacity: 0.8 }}>
                    {(lesson.content || "").slice(0, 120)}
                    {(lesson.content || "").length > 120 && "..."}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
