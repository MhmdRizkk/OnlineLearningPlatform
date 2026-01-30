import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Chip, Stack, Typography, CircularProgress } from "@mui/material";
import api from "../api/client";


export default function QuizResult() {
  const { attemptId } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get(`/api/quiz-attempts/${attemptId}/details`)
      .then(res => setData(res.data));
  }, [attemptId]);

  if (!data) return <CircularProgress />;

  return (
    <Stack spacing={3}>
      <Typography variant="h4">
        Quiz Result — {data.passed ? "Passed ✅" : "Failed ❌"}
      </Typography>

      <Typography>
        Score: {data.score}% (Passing: {data.passingScore}%)
      </Typography>

      {!data.showCorrectAnswers && (
        <Chip
          label="Correct answers are hidden by instructor"
          color="info"
          sx={{ alignSelf: "flex-start" }}
        />
      )}

      {data.questions?.map((q, i) => (
        <Box key={i}>
          <Typography fontWeight={700}>
            {i + 1}. {q.questionText}
          </Typography>

          <Typography color={q.isCorrect ? "success.main" : "error.main"}>
            Your answer: {q.studentAnswer || "—"}
            {q.isCorrect ? " ✓" : " ✗"}
          </Typography>

          {!q.isCorrect && data.showCorrectAnswers && q.correctAnswers && (
            <Typography color="success.main">
              Correct answer: {q.correctAnswers.join(", ")}
            </Typography>
          )}

          {!q.isCorrect && !data.showCorrectAnswers && (
            <Typography color="text.secondary" variant="body2">
              Correct answer hidden by instructor
            </Typography>
          )}
        </Box>
      ))}
    </Stack>
  );
}
