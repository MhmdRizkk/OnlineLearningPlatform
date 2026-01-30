import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";

export default function CreateQuizDialog({ open, onClose, onSubmit, lessons }) {
  const [title, setTitle] = useState("");
  const [lessonId, setLessonId] = useState("");
  const [passingScore, setPassingScore] = useState(70);
  const [timeLimit, setTimeLimit] = useState(20);
  const [shuffleQuestions, setShuffleQuestions] = useState(false);
  const [allowRetake, setAllowRetake] = useState(true);
  const [showCorrectAnswers, setShowCorrectAnswers] = useState(true);

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const lessonOptions = Array.isArray(lessons) ? lessons : [];
  const canCreateQuiz = lessonOptions.length >= 3;

  useEffect(() => {
    // auto-pick a lesson when dialog opens (first lesson)
    if (open && !lessonId && lessonOptions.length) {
      const first = lessonOptions[0];
      setLessonId(first.id ?? first.Id ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, lessonOptions.length]);

  const validationError = useMemo(() => {
    if (!canCreateQuiz) return "You need at least 3 lessons before creating a quiz.";
    if (!title.trim()) return "Quiz title is required.";
    if (title.trim().length < 3) return "Quiz title must be at least 3 characters.";
    if (!lessonId) return "Please select a lesson for this quiz.";
    if (Number(passingScore) <= 0) return "Passing score must be greater than 0.";
    if (Number(timeLimit) <= 0) return "Time limit must be greater than 0.";
    return "";
  }, [title, lessonId, passingScore, timeLimit, canCreateQuiz]);

  const handleSubmit = async () => {
    setErr("");
    if (validationError) return setErr(validationError);

    try {
      setLoading(true);
      await onSubmit({
        Title: title.trim(),
        LessonId: Number(lessonId),
        PassingScore: Number(passingScore),
        TimeLimit: Number(timeLimit),
        ShuffleQuestions: shuffleQuestions,
        AllowRetake: allowRetake,
        ShowCorrectAnswers: showCorrectAnswers,
      });

      setTitle("");
      setLessonId("");
      setPassingScore(70);
      setTimeLimit(20);
      setShuffleQuestions(false);
      setAllowRetake(true);
      setShowCorrectAnswers(true);
      onClose();
    } catch (e) {
      const msg = e?.response?.data?.message || e?.response?.data || "Failed to create quiz.";
      setErr(typeof msg === "string" ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 900 }}>Create Quiz</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography sx={{ opacity: 0.8 }}>
            A quiz must be attached to a lesson (backend requirement). Quiz unlocks only after 3 lessons.
          </Typography>

          {!canCreateQuiz && (
            <Alert severity="warning">
              You currently have {lessonOptions.length} lesson(s). Add {3 - lessonOptions.length} more to create a quiz.
            </Alert>
          )}

          {err && <Alert severity="error">{err}</Alert>}

          <TextField
            label="Quiz Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
          />

          <TextField
            select
            label="Attach Quiz to Lesson"
            value={lessonId}
            onChange={(e) => setLessonId(e.target.value)}
            fullWidth
            disabled={!canCreateQuiz}
          >
            {lessonOptions.map((l) => {
              const id = l.id ?? l.Id;
              const label = l.title ?? l.Title ?? `Lesson ${id}`;
              const order = l.order ?? l.Order;
              return (
                <MenuItem key={id} value={id}>
                  {order ? `Lesson ${order}: ` : ""}{label}
                </MenuItem>
              );
            })}
          </TextField>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="Passing Score"
              type="number"
              value={passingScore}
              onChange={(e) => setPassingScore(e.target.value)}
              fullWidth
              disabled={!canCreateQuiz}
            />
            <TextField
              label="Time Limit (minutes)"
              type="number"
              value={timeLimit}
              onChange={(e) => setTimeLimit(e.target.value)}
              fullWidth
              disabled={!canCreateQuiz}
            />
          </Stack>

          <FormControlLabel
            control={
              <Switch
                checked={shuffleQuestions}
                onChange={(e) => setShuffleQuestions(e.target.checked)}
                disabled={!canCreateQuiz}
              />
            }
            label="Shuffle questions (randomize order for each attempt)"
          />

          <FormControlLabel
            control={
              <Switch
                checked={allowRetake}
                onChange={(e) => setAllowRetake(e.target.checked)}
                disabled={!canCreateQuiz}
              />
            }
            label="Allow students to retake this quiz"
          />

          <FormControlLabel
            control={
              <Switch
                checked={showCorrectAnswers}
                onChange={(e) => setShowCorrectAnswers(e.target.checked)}
                disabled={!canCreateQuiz}
              />
            }
            label="Show correct answers after submission"
          />

          <Divider />

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.2 }}>
            <Button variant="outlined" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button variant="contained" onClick={handleSubmit} disabled={loading || !canCreateQuiz}>
              {loading ? "Creating..." : "Create Quiz"}
            </Button>
          </Box>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
