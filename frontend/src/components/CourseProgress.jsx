import { LinearProgress, Typography, Box } from "@mui/material";

export default function CourseProgress({ progress }) {
  if (!progress) return null;

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="body2">
        {progress.completedLessons} / {progress.totalLessons} lessons completed
      </Typography>

      <LinearProgress
        variant="determinate"
        value={progress.percentage}
        sx={{ height: 10, borderRadius: 5, mt: 1 }}
      />

      <Typography variant="caption">
        {progress.percentage}% completed
      </Typography>
    </Box>
  );
}
