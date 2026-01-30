import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Alert,
  Button,
  CircularProgress,
  Stack,
  TextField,
  Typography,
  MenuItem
} from "@mui/material";
import api from "../../api/client";

export default function CreateQuiz() {
  const { courseId } = useParams();
  const nav = useNavigate();

  const [lessons, setLessons] = useState([]);
  const [title, setTitle] = useState("");
  const [lessonId, setLessonId] = useState("");
  const [passingScore, setPassingScore] = useState(70);
  const [timeLimit, setTimeLimit] = useState(20);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/api/lessons/course/${courseId}`)
      .then(res => setLessons(res.data));
  }, [courseId]);

  const submit = async () => {
    setError("");
    setLoading(true);

    try {
      await api.post("/api/quizzes", {
        courseId,
        lessonId,
        title,
        passingScore,
        timeLimit
      });

      // Navigate back to quiz list - parent will reload via useEffect
      nav(`/instructor/courses/${courseId}/quizzes`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create quiz. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack spacing={2} maxWidth={500}>
      <Typography variant="h4" fontWeight={900}>
        Create Quiz
      </Typography>

      {error && <Alert severity="error">{error}</Alert>}

      <TextField
        label="Quiz Title"
        value={title}
        onChange={e => setTitle(e.target.value)}
        fullWidth
      />

      <TextField
        select
        label="Lesson"
        value={lessonId}
        onChange={e => setLessonId(e.target.value)}
        fullWidth
      >
        {lessons.map(l => (
          <MenuItem key={l.id} value={l.id}>
            {l.title}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        label="Passing Score (%)"
        type="number"
        value={passingScore}
        onChange={e => setPassingScore(e.target.value)}
      />

      <TextField
        label="Time Limit (minutes)"
        type="number"
        value={timeLimit}
        onChange={e => setTimeLimit(e.target.value)}
      />

      <Button
        variant="contained"
        onClick={submit}
        disabled={loading || !title || !lessonId}
      >
        {loading ? <CircularProgress size={24} /> : "Create Quiz"}
      </Button>
    </Stack>
  );
}
