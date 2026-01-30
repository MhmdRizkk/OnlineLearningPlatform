import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import { getQuizzesByCourseApi } from "../../api/coursesApi";

export default function CourseQuizzes() {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    loadQuizzes();
  }, [courseId]);

  const loadQuizzes = async () => {
    setLoading(true);
    setErr("");
    try {
      const data = await getQuizzesByCourseApi(courseId);
      setQuizzes(Array.isArray(data) ? data : []);
    } catch {
      setErr("Failed to load quizzes.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Stack spacing={3}>
      <Stack direction="row" justifyContent="space-between">
        <Typography variant="h5" fontWeight={900}>
          Course Quizzes
        </Typography>

        <Button
          variant="contained"
          onClick={() =>
            navigate(`/instructor/courses/${courseId}/quizzes/create`)
          }
        >
          + Create Quiz
        </Button>
      </Stack>

      {err && <Typography color="error">{err}</Typography>}

      {quizzes.length === 0 ? (
        <Typography sx={{ opacity: 0.7 }}>
          No quizzes yet for this course.
        </Typography>
      ) : (
        <Stack spacing={2}>
          {quizzes.map((quiz) => (
            <Card
              key={quiz.id}
              sx={{ cursor: "pointer" }}
              onClick={() =>
                navigate(`/instructor/quizzes/${quiz.id}/questions`)
              }
            >
              <CardContent>
                <Typography fontWeight={800}>{quiz.title}</Typography>
                <Typography sx={{ opacity: 0.8 }}>
                  Passing Score: {quiz.passingScore}% • Time Limit:{" "}
                  {quiz.timeLimit} min
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
