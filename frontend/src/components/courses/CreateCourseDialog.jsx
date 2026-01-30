import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  MenuItem,
  Typography,
  Paper,
} from "@mui/material";
import ImageIcon from "@mui/icons-material/Image";

const difficulties = ["Beginner", "Intermediate", "Advanced"];

export default function CreateCourseDialog({ open, onClose, onSubmit }) {
  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [longDescription, setLongDescription] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("Beginner");
  const [thumbnail, setThumbnail] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [estimatedDuration, setEstimatedDuration] = useState("");

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [thumbnailError, setThumbnailError] = useState(false);

const validationError = useMemo(() => {
  if (!title.trim()) return "Title is required.";

  const sd = shortDescription.trim();
  if (!sd) return "Short description is required.";
  if (sd.length < 10) return "Short description must be at least 10 characters.";

  const ld = longDescription.trim();
  if (!ld) return "Long description is required.";
  if (ld.length < 10) return "Long description must be at least 10 characters.";

  if (!category.trim()) return "Category is required.";
  if (!difficulty) return "Difficulty is required.";

  const t = thumbnail.trim();
  if (!t) return "Thumbnail URL is required.";
  const ok = /^https?:\/\/|^ftp:\/\//i.test(t);
  if (!ok) return "Thumbnail must start with http://, https://, or ftp://";

  return "";
}, [title, shortDescription, longDescription, category, difficulty, thumbnail]);

  const handleSubmit = async () => {
    setErr("");
    if (validationError) {
      setErr(validationError);
      return;
    }

    try {
      setLoading(true);

      await onSubmit({
  Title: title.trim(),
  ShortDescription: shortDescription.trim(),
  LongDescription: longDescription.trim(),
  Category: category.trim(),
  Difficulty: difficulty,
  Thumbnail: thumbnail.trim(),
  IsPublished: isPublished,
  EstimatedDuration: estimatedDuration ? Number(estimatedDuration) : null,
});


      // reset after success
      setTitle("");
      setShortDescription("");
      setLongDescription("");
      setCategory("");
      setDifficulty("Beginner");
      setThumbnail("");
      setThumbnailError(false);
      setIsPublished(true);
      setEstimatedDuration("");

      onClose();
    } catch (e) {
      const msg =
        e?.response?.data?.message ||
        e?.response?.data ||
        "Failed to create course.";
      setErr(typeof msg === "string" ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 900 }}>Create New Course</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography sx={{ opacity: 0.8 }}>
            Only instructors can create courses. Fill the details below.
          </Typography>

          {err && <Alert severity="error">{err}</Alert>}

          <TextField
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
          />

          <TextField
            label="Short Description"
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            fullWidth
          />

          <TextField
            label="Long Description"
            value={longDescription}
            onChange={(e) => setLongDescription(e.target.value)}
            multiline
            minRows={3}
            fullWidth
          />

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              fullWidth
            />
            <TextField
              select
              label="Difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              fullWidth
            >
              {difficulties.map((d) => (
                <MenuItem key={d} value={d}>
                  {d}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          <Box>
            <TextField
              label="Thumbnail URL"
              value={thumbnail}
              onChange={(e) => {
                setThumbnail(e.target.value);
                setThumbnailError(false);
              }}
              fullWidth
              helperText="Enter a valid image URL (http:// or https://)"
            />
            {/* Thumbnail Preview */}
            {thumbnail.trim() && /^https?:\/\//i.test(thumbnail.trim()) && (
              <Paper
                elevation={0}
                sx={{
                  mt: 2,
                  p: 1,
                  border: "1px solid",
                  borderColor: thumbnailError ? "error.main" : "divider",
                  borderRadius: 2,
                  bgcolor: "action.hover",
                }}
              >
                <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: "block" }}>
                  Thumbnail Preview
                </Typography>
                {thumbnailError ? (
                  <Box
                    sx={{
                      height: 150,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      bgcolor: "action.disabledBackground",
                      borderRadius: 1,
                    }}
                  >
                    <Stack alignItems="center" spacing={1}>
                      <ImageIcon sx={{ fontSize: 40, opacity: 0.5 }} />
                      <Typography variant="body2" color="error">
                        Failed to load image
                      </Typography>
                    </Stack>
                  </Box>
                ) : (
                  <Box
                    component="img"
                    src={thumbnail.trim()}
                    alt="Course thumbnail preview"
                    onError={() => setThumbnailError(true)}
                    onLoad={() => setThumbnailError(false)}
                    sx={{
                      width: "100%",
                      height: 150,
                      objectFit: "cover",
                      borderRadius: 1,
                      display: "block",
                    }}
                  />
                )}
              </Paper>
            )}
          </Box>

          <TextField
            label="Estimated Duration (minutes)"
            type="number"
            value={estimatedDuration}
            onChange={(e) => setEstimatedDuration(e.target.value)}
            fullWidth
            helperText="Optional: How long will it take to complete this course?"
          />

          <FormControlLabel
            control={
              <Switch
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
            }
            label="Published"
          />

          <Divider />

          <Box sx={{ display: "flex", gap: 1.5, justifyContent: "flex-end" }}>
            <Button variant="outlined" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button variant="contained" onClick={handleSubmit} disabled={loading}>
              {loading ? "Creating..." : "Create Course"}
            </Button>
          </Box>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
