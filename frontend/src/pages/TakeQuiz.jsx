import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
  Checkbox,
  Radio,
  FormControlLabel,
  Chip,
} from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

import { getQuizByIdApi } from "../api/quizzesApi";
import { submitQuizAttempt } from "../api/quizAttemptApi";

export default function TakeQuiz() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState("");
  const [timeLeft, setTimeLeft] = useState(null);
  const timerRef = useRef(null);
  const hasAutoSubmitted = useRef(false);

  useEffect(() => {
    loadQuiz();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [quizId]);

  const loadQuiz = async () => {
    try {
      const data = await getQuizByIdApi(quizId);
      setQuiz(data);
      // Initialize timer if quiz has a time limit
      if (data.timeLimit && data.timeLimit > 0) {
        setTimeLeft(data.timeLimit * 60); // Convert minutes to seconds
      }
    } catch (e) {
      if (e.response?.status === 403) {
        setErr(e.response?.data || "You must complete the lesson before taking this quiz.");
      } else {
        setErr("Failed to load quiz.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Timer countdown effect
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || result) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          // Auto-submit when time runs out
          if (!hasAutoSubmitted.current && !result) {
            hasAutoSubmitted.current = true;
            handleAutoSubmit();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timeLeft, result]);

  const handleAutoSubmit = async () => {
    setSubmitting(true);
    setErr("");
    try {
      // Backend expects { questionId, answerId } (singular), not answerIds (array)
      const payload = {
        quizId: Number(quizId),
        answers: Object.entries(answers).map(([questionId, answerIds]) => ({
          questionId: Number(questionId),
          answerId: Array.isArray(answerIds) && answerIds.length > 0 ? answerIds[0] : null,
        })),
      };
      const res = await submitQuizAttempt(payload);
      setResult(res);
    } catch {
      setErr("Time's up! Failed to submit quiz.");
    } finally {
      setSubmitting(false);
    }
  };

  // Format time as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const selectAnswer = (question, answerId) => {
    setAnswers((prev) => {
      if (question.questionType === "MSQ") {
        const current = prev[question.id] || [];
        return {
          ...prev,
          [question.id]: current.includes(answerId)
            ? current.filter((id) => id !== answerId)
            : [...current, answerId],
        };
      }
      return { ...prev, [question.id]: [answerId] };
    });
  };

  const submitQuiz = async () => {
    setSubmitting(true);
    setErr("");

    try {
      // Backend expects { questionId, answerId } (singular), not answerIds (array)
      const payload = {
        quizId: Number(quizId),
        answers: Object.entries(answers).map(([questionId, answerIds]) => ({
          questionId: Number(questionId),
          answerId: Array.isArray(answerIds) && answerIds.length > 0 ? answerIds[0] : null,
        })),
      };

      const res = await submitQuizAttempt(payload);
      setResult(res);
    } catch (e) {
      setErr(e.response?.data?.message || "Failed to submit quiz.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (err) return <Alert severity="error">{err}</Alert>;

  if (!quiz) return <Alert severity="warning">Quiz not found.</Alert>;

  if (result) {
    return (
      <Stack spacing={3} maxWidth={700}>
        <Alert severity={result.passed ? "success" : "error"}>
          Your Score: {result.score}% (Passing: {result.passingScore}%)
        </Alert>

        <Button
          variant="contained"
          onClick={() => navigate(`/courses/${quiz?.courseId || ""}`)}
        >
          Back to Course
        </Button>
      </Stack>
    );
  }

  return (
    <Stack spacing={3} maxWidth={900}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
        <Typography variant="h5" fontWeight={900}>
          {quiz.title}
        </Typography>

        {timeLeft !== null && (
          <Chip
            icon={<AccessTimeIcon />}
            label={formatTime(timeLeft)}
            color={timeLeft < 60 ? "error" : timeLeft < 300 ? "warning" : "primary"}
            sx={{
              fontSize: "1.1rem",
              fontWeight: 700,
              px: 1,
              "& .MuiChip-icon": { fontSize: "1.2rem" },
            }}
          />
        )}
      </Stack>

      {timeLeft === 0 && !result && (
        <Alert severity="error">Time's up! Your quiz has been auto-submitted.</Alert>
      )}

      {err && <Alert severity="error">{err}</Alert>}

      {quiz.questions.map((q, index) => (
        <Card key={q.id}>
          <CardContent>
            <Stack spacing={1.5}>
              <Typography fontWeight={700}>
                {index + 1}. {q.questionText}
              </Typography>

              {q.answers.map((a) => {
                const selected =
                  answers[q.id]?.includes(a.id) ?? false;

                const Control =
                  q.questionType === "MSQ" ? Checkbox : Radio;

                return (
                  <FormControlLabel
                    key={a.id}
                    control={
                      <Control
                        checked={selected}
                        onChange={() => selectAnswer(q, a.id)}
                      />
                    }
                    label={a.answerText}
                  />
                );
              })}
            </Stack>
          </CardContent>
        </Card>
      ))}

      <Button
        variant="contained"
        disabled={submitting}
        onClick={submitQuiz}
      >
        {submitting ? "Submitting..." : "Submit Quiz"}
      </Button>
    </Stack>
  );
}
