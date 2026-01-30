import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import api from "../../api/client";
import { deleteCourseApi } from "../../api/coursesApi";

export default function InstructorCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const nav = useNavigate();

  // Delete confirmation state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const res = await api.get("/api/courses/my");
      setCourses(Array.isArray(res.data) ? res.data : []);
    } catch {
      setError("Failed to load courses. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (e, course) => {
    e.stopPropagation(); // Prevent card click navigation
    setCourseToDelete(course);
    setDeleteDialogOpen(true);
    setDeleteError("");
  };

  const handleDeleteConfirm = async () => {
    if (!courseToDelete) return;

    setDeleting(true);
    setDeleteError("");

    try {
      await deleteCourseApi(courseToDelete.id);
      // Remove course from UI immediately
      setCourses((prev) => prev.filter((c) => c.id !== courseToDelete.id));
      setDeleteDialogOpen(false);
      setCourseToDelete(null);
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to delete course.";
      setDeleteError(msg);
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setCourseToDelete(null);
    setDeleteError("");
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Stack spacing={2}>
      <Typography variant="h4" fontWeight={900}>
        My Courses
      </Typography>

      {courses.length === 0 ? (
        <Alert severity="info">
          No courses created yet. Create your first course to get started.
        </Alert>
      ) : (
        courses.map((c) => (
          <Card
            key={c.id}
            sx={{
              cursor: "pointer",
              transition: "all 0.2s",
              "&:hover": { boxShadow: 3 },
            }}
            onClick={() => nav(`/instructor/courses/${c.id}/quizzes`)}
          >
            <CardContent>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="flex-start"
              >
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                    <Typography fontWeight={800}>{c.title}</Typography>
                    <Chip
                      label={c.isPublished ? "Published" : "Draft"}
                      color={c.isPublished ? "success" : "default"}
                      size="small"
                      variant="outlined"
                    />
                  </Stack>
                  <Typography variant="body2" sx={{ opacity: 0.7 }}>
                    {c.category || "General"} • {c.difficulty || "Beginner"}
                  </Typography>
                  {c.shortDescription && (
                    <Typography variant="body2" sx={{ opacity: 0.6, mt: 0.5 }}>
                      {c.shortDescription.slice(0, 100)}
                      {c.shortDescription.length > 100 ? "..." : ""}
                    </Typography>
                  )}
                </Box>

                <Stack direction="row" spacing={0.5}>
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      nav(`/instructor/courses/${c.id}/edit`);
                    }}
                    sx={{ color: "primary.main" }}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={(e) => handleDeleteClick(e, c)}
                    sx={{
                      color: "error.main",
                      "&:hover": { bgcolor: "error.lighter" },
                    }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        ))
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <WarningAmberIcon color="error" />
          Delete Course
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete{" "}
            <strong>"{courseToDelete?.title}"</strong>?
          </DialogContentText>
          <Alert severity="warning" sx={{ mt: 2 }}>
            This action is <strong>irreversible</strong>. Deleting this course will permanently remove:
            <ul style={{ margin: "8px 0 0 0", paddingLeft: "20px" }}>
              <li>All lessons and lesson content</li>
              <li>All quizzes and questions</li>
              <li>All student enrollments</li>
              <li>All issued certificates</li>
              <li>All student progress data</li>
            </ul>
          </Alert>
          {deleteError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {deleteError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={handleDeleteCancel} disabled={deleting}>
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={16} /> : <DeleteIcon />}
          >
            {deleting ? "Deleting..." : "Delete Course"}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
