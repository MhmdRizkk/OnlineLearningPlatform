import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import ClearIcon from "@mui/icons-material/Clear";
import RefreshIcon from "@mui/icons-material/Refresh";
import ImageIcon from "@mui/icons-material/Image";

import { useAuth } from "../auth/AuthContext";
import { getCoursesApi, createCourseApi } from "../api/coursesApi";
import CreateCourseDialog from "../components/courses/CreateCourseDialog";

function hasRole(user, role) {
  if (!user) return false;
  const target = String(role).toLowerCase();
  if (typeof user.role === "string" && user.role.toLowerCase() === target) return true;
  if (Array.isArray(user.roles) && user.roles.some((r) => String(r).toLowerCase() === target)) return true;
  if (Array.isArray(user.Roles) && user.Roles.some((r) => String(r).toLowerCase() === target)) return true;
  return false;
}

export default function Courses() {
  const { user } = useAuth();
  const isInstructor = hasRole(user, "Instructor") || hasRole(user, "Admin");

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // Applied filters (what's actually being used for API calls)
  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedCategory, setAppliedCategory] = useState("");
  const [appliedDifficulty, setAppliedDifficulty] = useState("");

  // Pending filters (what's in the form inputs)
  const [pendingSearch, setPendingSearch] = useState("");
  const [pendingCategory, setPendingCategory] = useState("");
  const [pendingDifficulty, setPendingDifficulty] = useState("");

  // Create dialog
  const [openCreate, setOpenCreate] = useState(false);

  const loadCourses = async () => {
    setErr("");
    setLoading(true);
    try {
      const params = { sortBy: "newest" };
      if (appliedSearch) params.search = appliedSearch;
      if (appliedCategory) params.category = appliedCategory;
      if (appliedDifficulty) params.difficulty = appliedDifficulty;

      const data = await getCoursesApi(params);
      setCourses(Array.isArray(data) ? data : []);
    } catch {
      setErr("Failed to load courses. Make sure the API is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appliedSearch, appliedCategory, appliedDifficulty]);

  // Extract unique categories from courses for the dropdown
  const categories = useMemo(() => {
    const set = new Set();
    courses.forEach((c) => {
      if (c?.category) set.add(c.category);
    });
    return Array.from(set).sort();
  }, [courses]);

  const handleApplyFilters = () => {
    setAppliedCategory(pendingCategory);
    setAppliedDifficulty(pendingDifficulty);
  };

  const handleClearFilters = () => {
    setPendingCategory("");
    setPendingDifficulty("");
    setAppliedCategory("");
    setAppliedDifficulty("");
  };

  const handleApplySearch = () => {
    setAppliedSearch(pendingSearch);
  };

  const handleClearSearch = () => {
    setPendingSearch("");
    setAppliedSearch("");
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter") {
      handleApplySearch();
    }
  };

  const handleCreate = async (payload) => {
    await createCourseApi(payload);
    await loadCourses();
  };

  const hasActiveFilters = appliedCategory || appliedDifficulty;
  const hasActiveSearch = appliedSearch;
  const hasPendingChanges = pendingCategory !== appliedCategory || pendingDifficulty !== appliedDifficulty;

  return (
    <Box>
      {/* Header */}
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        alignItems={{ xs: "stretch", md: "center" }}
        justifyContent="space-between"
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 900 }}>
            Browse Courses
          </Typography>
          <Typography sx={{ opacity: 0.8 }}>
            Discover courses and continue your learning journey.
          </Typography>
        </Box>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.2}>
          {isInstructor && (
            <Button
              variant="contained"
              onClick={() => setOpenCreate(true)}
              sx={{ fontWeight: 700 }}
            >
              + Add Course
            </Button>
          )}
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadCourses}
            sx={{ fontWeight: 600 }}
          >
            Refresh
          </Button>
        </Stack>
      </Stack>

      {/* Search Bar */}
      <Card elevation={0} sx={{ mb: 2, border: "1px solid", borderColor: "divider" }}>
        <CardContent sx={{ py: 2 }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems="center">
            <TextField
              fullWidth
              placeholder="Search courses by title, description, or category..."
              value={pendingSearch}
              onChange={(e) => setPendingSearch(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{ maxWidth: { sm: 500 } }}
            />
            <Stack direction="row" spacing={1}>
              <Button
                variant="contained"
                onClick={handleApplySearch}
                disabled={pendingSearch === appliedSearch}
                sx={{ fontWeight: 600 }}
              >
                Search
              </Button>
              {hasActiveSearch && (
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<ClearIcon />}
                  onClick={handleClearSearch}
                  sx={{ fontWeight: 600 }}
                >
                  Clear
                </Button>
              )}
            </Stack>
          </Stack>
          {hasActiveSearch && (
            <Chip
              label={`Searching: "${appliedSearch}"`}
              color="secondary"
              onDelete={handleClearSearch}
              sx={{ mt: 1.5 }}
            />
          )}
        </CardContent>
      </Card>

      {/* Filters */}
      <Card elevation={0} sx={{ mb: 3, border: "1px solid", borderColor: "divider" }}>
        <CardContent>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
            <FilterAltIcon color="primary" />
            <Typography variant="subtitle1" fontWeight={700}>
              Filters
            </Typography>
            {hasActiveFilters && (
              <Chip
                label={`${[appliedCategory, appliedDifficulty].filter(Boolean).length} active`}
                color="primary"
                size="small"
              />
            )}
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems={{ md: "flex-end" }}>
            <FormControl fullWidth sx={{ maxWidth: { md: 250 } }}>
              <InputLabel>Category</InputLabel>
              <Select
                value={pendingCategory}
                onChange={(e) => setPendingCategory(e.target.value)}
                label="Category"
              >
                <MenuItem value="">All Categories</MenuItem>
                {categories.map((cat) => (
                  <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth sx={{ maxWidth: { md: 250 } }}>
              <InputLabel>Difficulty</InputLabel>
              <Select
                value={pendingDifficulty}
                onChange={(e) => setPendingDifficulty(e.target.value)}
                label="Difficulty"
              >
                <MenuItem value="">All Levels</MenuItem>
                <MenuItem value="Beginner">Beginner</MenuItem>
                <MenuItem value="Intermediate">Intermediate</MenuItem>
                <MenuItem value="Advanced">Advanced</MenuItem>
              </Select>
            </FormControl>

            <Stack direction="row" spacing={1}>
              <Button
                variant="contained"
                onClick={handleApplyFilters}
                disabled={!hasPendingChanges}
                sx={{ fontWeight: 600, minWidth: 100 }}
              >
                Apply
              </Button>
              {(hasActiveFilters || hasPendingChanges) && (
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<ClearIcon />}
                  onClick={handleClearFilters}
                  sx={{ fontWeight: 600 }}
                >
                  Clear
                </Button>
              )}
            </Stack>
          </Stack>

          {/* Active Filter Pills */}
          {hasActiveFilters && (
            <Stack direction="row" spacing={1} sx={{ mt: 2 }} flexWrap="wrap">
              {appliedCategory && (
                <Chip
                  label={`Category: ${appliedCategory}`}
                  color="primary"
                  variant="outlined"
                  onDelete={() => {
                    setPendingCategory("");
                    setAppliedCategory("");
                  }}
                />
              )}
              {appliedDifficulty && (
                <Chip
                  label={`Difficulty: ${appliedDifficulty}`}
                  color="secondary"
                  variant="outlined"
                  onDelete={() => {
                    setPendingDifficulty("");
                    setAppliedDifficulty("");
                  }}
                />
              )}
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* Results Summary */}
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
        <Typography variant="body1" fontWeight={600}>
          {loading ? "Loading..." : `${courses.length} course${courses.length !== 1 ? "s" : ""} found`}
        </Typography>
      </Stack>

      {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}

      {/* Loading */}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : courses.length === 0 ? (
        <Card elevation={0} sx={{ textAlign: "center", py: 6 }}>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              No courses found
            </Typography>
            <Typography sx={{ opacity: 0.7, mb: 2 }}>
              Try adjusting your search or filters to find what you're looking for.
            </Typography>
            {(hasActiveFilters || hasActiveSearch) && (
              <Button
                variant="outlined"
                onClick={() => {
                  handleClearSearch();
                  handleClearFilters();
                }}
              >
                Clear All Filters
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {courses.map((c) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={c.id}>
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  border: "1px solid",
                  borderColor: "divider",
                  transition: "all 0.2s",
                  "&:hover": {
                    borderColor: "primary.main",
                    boxShadow: 2,
                  },
                }}
              >
                {/* Course Thumbnail */}
                <Box
                  sx={{
                    position: "relative",
                    width: "100%",
                    height: 160,
                    bgcolor: "action.hover",
                    overflow: "hidden",
                  }}
                >
                  {c.thumbnail ? (
                    <Box
                      component="img"
                      src={c.thumbnail}
                      alt={c.title}
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                      onError={(e) => {
                        e.target.style.display = "none";
                        e.target.nextSibling.style.display = "flex";
                      }}
                    />
                  ) : null}
                  <Box
                    sx={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                      display: c.thumbnail ? "none" : "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      bgcolor: "action.hover",
                    }}
                  >
                    <ImageIcon sx={{ fontSize: 48, opacity: 0.3 }} />
                  </Box>
                </Box>

                <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1.5, flexGrow: 1 }}>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    <Chip label={c.category || "General"} color="primary" size="small" />
                    <Chip
                      label={c.difficulty || "Beginner"}
                      color="secondary"
                      variant="outlined"
                      size="small"
                    />
                    {c.estimatedDuration && (
                      <Chip label={`${c.estimatedDuration} min`} variant="outlined" size="small" />
                    )}
                    {c.isPublished === false && (
                      <Chip label="Draft" color="warning" size="small" />
                    )}
                  </Stack>

                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    {c.title}
                  </Typography>

                  <Typography sx={{ opacity: 0.82, flexGrow: 1 }}>
                    {c.shortDescription}
                  </Typography>

                  <Button
                    component={Link}
                    to={`/courses/${c.id}`}
                    variant="contained"
                    sx={{ fontWeight: 700, mt: "auto" }}
                  >
                    View Course
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Instructor-only dialog */}
      <CreateCourseDialog
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        onSubmit={handleCreate}
      />
    </Box>
  );
}
