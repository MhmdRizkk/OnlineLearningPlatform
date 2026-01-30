import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { createCourseApi } from "../../api/coursesApi";

export default function CreateCourse() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("Beginner");

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setSuccess("");

    if (!title.trim() || !shortDescription.trim()) {
      setErr("Title and description are required.");
      return;
    }

    try {
      setLoading(true);

      await createCourseApi({
        title,
        shortDescription,
        category,
        difficulty,
      });

      setSuccess("Course created successfully!");
      setTimeout(() => navigate("/instructor/courses"), 800);
    } catch (e) {
      setErr(
        e?.response?.data?.message ||
        "Failed to create course. Check backend."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxWidth={700}>
      <Card elevation={0}>
        <CardContent>
          <Stack spacing={2.5}>
            <Typography variant="h5" fontWeight={900}>
              Create New Course
            </Typography>

            <Typography sx={{ opacity: 0.8 }}>
              Fill in the details below to publish a new course.
            </Typography>

            {err && <Alert severity="error">{err}</Alert>}
            {success && <Alert severity="success">{success}</Alert>}

            <Box component="form" onSubmit={onSubmit}>
              <Stack spacing={2}>
                <TextField
                  label="Course Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  fullWidth
                />

                <TextField
                  label="Short Description"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  fullWidth
                  multiline
                  minRows={2}
                />

                <TextField
                  label="Category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  fullWidth
                  placeholder="e.g. Programming, Design"
                />

                <TextField
                  select
                  label="Difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  fullWidth
                >
                  <MenuItem value="Beginner">Beginner</MenuItem>
                  <MenuItem value="Intermediate">Intermediate</MenuItem>
                  <MenuItem value="Advanced">Advanced</MenuItem>
                </TextField>

                <Stack direction="row" spacing={1}>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={loading}
                  >
                    {loading ? "Creating..." : "Create Course"}
                  </Button>

                  <Button
                    variant="outlined"
                    onClick={() => navigate("/instructor/courses")}
                  >
                    Cancel
                  </Button>
                </Stack>
              </Stack>
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
