import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ImageIcon from "@mui/icons-material/Image";

import { getMyCourseByIdApi, updateCourseApi } from "../../api/coursesApi";

export default function EditCourse() {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form state
  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [longDescription, setLongDescription] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("Beginner");
  const [thumbnail, setThumbnail] = useState("");
  const [estimatedDuration, setEstimatedDuration] = useState("");
  const [isPublished, setIsPublished] = useState(false);

  useEffect(() => {
    loadCourse();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const loadCourse = async () => {
    setLoading(true);
    setError("");
    try {
      const course = await getMyCourseByIdApi(courseId);
      if (!course) {
        setError("Course not found or you don't have permission to edit it.");
        return;
      }

      setTitle(course.title || "");
      setShortDescription(course.shortDescription || "");
      setLongDescription(course.longDescription || "");
      setCategory(course.category || "");
      setDifficulty(course.difficulty || "Beginner");
      setThumbnail(course.thumbnail || "");
      setEstimatedDuration(course.estimatedDuration || "");
      setIsPublished(course.isPublished || false);
    } catch {
      setError("Failed to load course. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("Course title is required.");
      return;
    }

    setSaving(true);
    try {
      await updateCourseApi(courseId, {
        Title: title.trim(),
        ShortDescription: shortDescription.trim(),
        LongDescription: longDescription.trim(),
        Category: category.trim(),
        Difficulty: difficulty,
        Thumbnail: thumbnail.trim(),
        EstimatedDuration: estimatedDuration ? Number(estimatedDuration) : null,
        IsPublished: isPublished,
      });

      setSuccess("Course updated successfully!");

      // Navigate back after short delay
      setTimeout(() => {
        navigate("/instructor/courses");
      }, 1000);
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to update course.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error && !title) {
    return (
      <Stack spacing={2}>
        <Alert severity="error">{error}</Alert>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/instructor/courses")}
        >
          Back to My Courses
        </Button>
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      <Stack direction="row" alignItems="center" spacing={2}>
        <Button
          variant="text"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/instructor/courses")}
        >
          Back
        </Button>
        <Typography variant="h4" fontWeight={900}>
          Edit Course
        </Typography>
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}
      {success && <Alert severity="success">{success}</Alert>}

      <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={3}>
              <TextField
                label="Course Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                fullWidth
                required
                placeholder="e.g., Introduction to Web Development"
              />

              <TextField
                label="Short Description"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                fullWidth
                multiline
                rows={2}
                placeholder="Brief overview shown in course listings"
              />

              <TextField
                label="Long Description"
                value={longDescription}
                onChange={(e) => setLongDescription(e.target.value)}
                fullWidth
                multiline
                rows={4}
                placeholder="Detailed description shown on the course page"
              />

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  label="Category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  fullWidth
                  placeholder="e.g., Programming, Business, Design"
                />

                <FormControl fullWidth>
                  <InputLabel>Difficulty</InputLabel>
                  <Select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    label="Difficulty"
                  >
                    <MenuItem value="Beginner">Beginner</MenuItem>
                    <MenuItem value="Intermediate">Intermediate</MenuItem>
                    <MenuItem value="Advanced">Advanced</MenuItem>
                  </Select>
                </FormControl>
              </Stack>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  label="Estimated Duration (minutes)"
                  value={estimatedDuration}
                  onChange={(e) => setEstimatedDuration(e.target.value)}
                  type="number"
                  fullWidth
                  placeholder="e.g., 120"
                  inputProps={{ min: 0 }}
                />

                <TextField
                  label="Thumbnail URL"
                  value={thumbnail}
                  onChange={(e) => setThumbnail(e.target.value)}
                  fullWidth
                  placeholder="https://example.com/image.jpg"
                />
              </Stack>

              {/* Thumbnail Preview */}
              {thumbnail && (
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Thumbnail Preview
                  </Typography>
                  <Box
                    sx={{
                      width: "100%",
                      maxWidth: 300,
                      height: 160,
                      borderRadius: 2,
                      overflow: "hidden",
                      bgcolor: "action.hover",
                      border: "1px solid",
                      borderColor: "divider",
                    }}
                  >
                    <Box
                      component="img"
                      src={thumbnail}
                      alt="Thumbnail preview"
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  </Box>
                </Box>
              )}

              {!thumbnail && (
                <Box
                  sx={{
                    width: "100%",
                    maxWidth: 300,
                    height: 160,
                    borderRadius: 2,
                    bgcolor: "action.hover",
                    border: "1px dashed",
                    borderColor: "divider",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                    gap: 1,
                  }}
                >
                  <ImageIcon sx={{ fontSize: 40, opacity: 0.3 }} />
                  <Typography variant="caption" color="text.secondary">
                    No thumbnail set
                  </Typography>
                </Box>
              )}

              <Box sx={{ pt: 2, borderTop: "1px solid", borderColor: "divider" }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={isPublished}
                      onChange={(e) => setIsPublished(e.target.checked)}
                      color="success"
                    />
                  }
                  label={
                    <Stack>
                      <Typography fontWeight={600}>
                        {isPublished ? "Published" : "Draft"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {isPublished
                          ? "Course is visible to students"
                          : "Course is hidden from students"}
                      </Typography>
                    </Stack>
                  }
                />
              </Box>

              <Stack direction="row" spacing={2} sx={{ pt: 2 }}>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={saving}
                  startIcon={saving ? <CircularProgress size={20} /> : <SaveIcon />}
                  sx={{ fontWeight: 700, minWidth: 150 }}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => navigate("/instructor/courses")}
                  disabled={saving}
                >
                  Cancel
                </Button>
              </Stack>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Stack>
  );
}
