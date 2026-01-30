import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

export default function CreateLessonDialog({ open, onClose, onSubmit, nextOrder }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [order, setOrder] = useState(nextOrder || 1);

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const validationError = useMemo(() => {
    if (!title.trim()) return "Lesson title is required.";
    if (title.trim().length < 3) return "Lesson title must be at least 3 characters.";
    if (!content.trim()) return "Lesson content is required.";
    if (content.trim().length < 10) return "Lesson content must be at least 10 characters.";
    if (!Number.isFinite(Number(order)) || Number(order) <= 0) return "Order must be a positive number.";
    return "";
  }, [title, content, order]);

  const handleSubmit = async () => {
    setErr("");
    if (validationError) return setErr(validationError);

    try {
      setLoading(true);
      await onSubmit({
        Title: title.trim(),
        Content: content.trim(),
        Order: Number(order),
      });

      setTitle("");
      setContent("");
      setOrder(nextOrder || 1);
      onClose();
    } catch (e) {
      const msg = e?.response?.data?.message || e?.response?.data || "Failed to create lesson.";
      setErr(typeof msg === "string" ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 900 }}>Add Lesson</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography sx={{ opacity: 0.8 }}>
            Add lessons in order. Students will see them in this sequence.
          </Typography>

          {err && <Alert severity="error">{err}</Alert>}

          <TextField
            label="Lesson Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
          />

          <TextField
            label="Lesson Content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            multiline
            minRows={4}
            fullWidth
          />

          <TextField
            label="Order"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            type="number"
            fullWidth
            helperText="Tip: Use 1, 2, 3... to control lesson sequence."
          />

          <Divider />

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.2 }}>
            <Button variant="outlined" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button variant="contained" onClick={handleSubmit} disabled={loading}>
              {loading ? "Adding..." : "Add Lesson"}
            </Button>
          </Box>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
