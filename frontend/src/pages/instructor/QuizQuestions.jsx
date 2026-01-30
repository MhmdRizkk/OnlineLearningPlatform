import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { getQuizByIdApi } from "../../api/quizzesApi";
import { createQuestionApi, deleteQuestionApi } from "../../api/questionsApi";

export default function QuizQuestions() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // New question form
  const [questionText, setQuestionText] = useState("");
  const [questionType, setQuestionType] = useState("MCQ");
  const [answers, setAnswers] = useState([
    { text: "", isCorrect: false },
    { text: "", isCorrect: false },
    { text: "", isCorrect: false },
    { text: "", isCorrect: false },
  ]);

  useEffect(() => {
    loadQuiz();
  }, [quizId]);

  const loadQuiz = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getQuizByIdApi(quizId);
      setQuiz(data);
    } catch {
      setError("Failed to load quiz.");
    } finally {
      setLoading(false);
    }
  };

  const addAnswer = () =>
    setAnswers([...answers, { text: "", isCorrect: false }]);

  const removeAnswer = (index) => {
    if (answers.length <= 2) return; // Minimum 2 answers
    setAnswers(answers.filter((_, i) => i !== index));
  };

  const updateAnswer = (i, field, value) => {
    const copy = [...answers];
    if (field === "isCorrect" && questionType === "MCQ") {
      // For MCQ, only one answer can be correct
      copy.forEach((a, idx) => (a.isCorrect = idx === i ? value : false));
    } else {
      copy[i][field] = value;
    }
    setAnswers(copy);
  };

  const validateQuestion = () => {
    if (!questionText.trim()) {
      setError("Question text is required.");
      return false;
    }

    const filledAnswers = answers.filter((a) => a.text.trim());
    if (filledAnswers.length < 2) {
      setError("At least 2 answers are required.");
      return false;
    }

    const hasCorrect = answers.some((a) => a.isCorrect && a.text.trim());
    if (!hasCorrect) {
      setError("At least one answer must be marked as correct.");
      return false;
    }

    return true;
  };

  const saveQuestion = async () => {
    setError("");
    if (!validateQuestion()) return;

    setSaving(true);
    try {
      // Filter out empty answers
      const validAnswers = answers
        .filter((a) => a.text.trim())
        .map((a) => ({ text: a.text.trim(), isCorrect: a.isCorrect }));

      await createQuestionApi({
        quizId: Number(quizId),
        questionText: questionText.trim(),
        questionType,
        answers: validAnswers,
      });

      // Reset form
      setQuestionText("");
      setAnswers([
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
      ]);
      await loadQuiz();
    } catch (e) {
      setError(e.response?.data?.message || "Failed to save question.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    if (!window.confirm("Are you sure you want to delete this question?")) return;

    try {
      await deleteQuestionApi(questionId);
      await loadQuiz();
    } catch {
      setError("Failed to delete question.");
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!quiz) {
    return <Alert severity="error">Quiz not found.</Alert>;
  }

  const questionCount = quiz.questions?.length || 0;
  const hasMinimumQuestions = questionCount >= 3;

  return (
    <Box maxWidth={900}>
      <Stack spacing={3}>
        {/* Header */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Box>
            <Typography variant="h5" fontWeight={900}>
              {quiz.title}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <Chip
                label={`${questionCount} Questions`}
                color={hasMinimumQuestions ? "success" : "warning"}
              />
              <Chip label={`Passing: ${quiz.passingScore}%`} variant="outlined" />
              <Chip label={`Time: ${quiz.timeLimit} min`} variant="outlined" />
            </Stack>
          </Box>
          <Button variant="outlined" onClick={() => navigate(-1)}>
            Back
          </Button>
        </Stack>

        {!hasMinimumQuestions && (
          <Alert severity="warning">
            A quiz requires at least 3 questions. Add {3 - questionCount} more question(s).
          </Alert>
        )}

        {error && <Alert severity="error">{error}</Alert>}

        {/* Existing Questions */}
        {questionCount > 0 && (
          <>
            <Typography variant="h6" fontWeight={700}>
              Existing Questions
            </Typography>
            {quiz.questions.map((q, index) => (
              <Card key={q.id} variant="outlined">
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box sx={{ flex: 1 }}>
                      <Typography fontWeight={700}>
                        {index + 1}. {q.questionText}
                      </Typography>
                      <Stack spacing={0.5} sx={{ mt: 1, ml: 2 }}>
                        {q.answers?.map((a) => (
                          <Stack key={a.id} direction="row" spacing={1} alignItems="center">
                            {a.isCorrect && (
                              <CheckCircleIcon color="success" fontSize="small" />
                            )}
                            <Typography
                              variant="body2"
                              sx={{
                                color: a.isCorrect ? "success.main" : "text.secondary",
                                fontWeight: a.isCorrect ? 700 : 400,
                              }}
                            >
                              {a.answerText}
                            </Typography>
                          </Stack>
                        ))}
                      </Stack>
                    </Box>
                    <IconButton
                      color="error"
                      onClick={() => handleDeleteQuestion(q.id)}
                      size="small"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </>
        )}

        <Divider />

        {/* Add New Question Form */}
        <Typography variant="h6" fontWeight={700}>
          Add New Question
        </Typography>

        <Card>
          <CardContent>
            <Stack spacing={2}>
              <TextField
                label="Question Text"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                fullWidth
                multiline
                rows={2}
                placeholder="Enter your question here..."
              />

              <TextField
                select
                label="Question Type"
                value={questionType}
                onChange={(e) => setQuestionType(e.target.value)}
                fullWidth
              >
                <MenuItem value="MCQ">Multiple Choice (Single Answer)</MenuItem>
                <MenuItem value="TF">True / False</MenuItem>
              </TextField>

              <Typography variant="subtitle2" fontWeight={600}>
                Answer Options (mark the correct answer)
              </Typography>

              {answers.map((a, i) => (
                <Stack key={i} direction="row" spacing={1} alignItems="center">
                  <TextField
                    label={`Option ${i + 1}`}
                    value={a.text}
                    onChange={(e) => updateAnswer(i, "text", e.target.value)}
                    fullWidth
                    size="small"
                  />
                  <Button
                    variant={a.isCorrect ? "contained" : "outlined"}
                    color={a.isCorrect ? "success" : "inherit"}
                    onClick={() => updateAnswer(i, "isCorrect", !a.isCorrect)}
                    sx={{ minWidth: 50 }}
                  >
                    {a.isCorrect ? "✓" : "○"}
                  </Button>
                  {answers.length > 2 && (
                    <IconButton
                      color="error"
                      onClick={() => removeAnswer(i)}
                      size="small"
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  )}
                </Stack>
              ))}

              <Stack direction="row" spacing={2}>
                <Button onClick={addAnswer} variant="text">
                  + Add Option
                </Button>
              </Stack>

              <Button
                variant="contained"
                onClick={saveQuestion}
                disabled={saving}
                size="large"
              >
                {saving ? "Saving..." : "Save Question"}
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}
