import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Stack,
  Typography,
  useTheme,
  alpha,
} from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import QuizIcon from "@mui/icons-material/Quiz";
import VerifiedIcon from "@mui/icons-material/Verified";

import { useAuth } from "../auth/AuthContext";
import { getCoursesApi } from "../api/coursesApi";

export default function Home() {
  const nav = useNavigate();
  const { user } = useAuth();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  useEffect(() => {
    loadFeaturedCourses();
  }, []);

  const loadFeaturedCourses = async () => {
    try {
      const data = await getCoursesApi({ sortBy: "newest" });
      const courses = Array.isArray(data) ? data.slice(0, 4) : [];
      setFeaturedCourses(courses);
    } catch {
      setFeaturedCourses([]);
    } finally {
      setLoadingCourses(false);
    }
  };

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          background: isDark
            ? "linear-gradient(135deg, #4c5fd5 0%, #5d3a8a 100%)"
            : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          borderRadius: 3,
          p: { xs: 4, sm: 6, md: 8 },
          mb: 4,
          color: "white",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Background decorations */}
        <Box
          sx={{
            position: "absolute",
            top: -50,
            right: -50,
            width: 200,
            height: 200,
            borderRadius: "50%",
            bgcolor: "rgba(255,255,255,0.1)",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: -30,
            left: "30%",
            width: 150,
            height: 150,
            borderRadius: "50%",
            bgcolor: "rgba(255,255,255,0.08)",
          }}
        />

        <Stack spacing={3} sx={{ position: "relative", zIndex: 1 }}>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            <Chip
              icon={<SchoolIcon sx={{ color: "inherit !important" }} />}
              label="Learn"
              sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white", fontWeight: 600 }}
            />
            <Chip
              icon={<TrendingUpIcon sx={{ color: "inherit !important" }} />}
              label="Track Progress"
              sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white", fontWeight: 600 }}
            />
            <Chip
              icon={<EmojiEventsIcon sx={{ color: "inherit !important" }} />}
              label="Earn Certificates"
              sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white", fontWeight: 600 }}
            />
          </Stack>

          <Typography
            variant="h2"
            sx={{
              fontWeight: 900,
              fontSize: { xs: "2rem", sm: "2.5rem", md: "3rem" },
              lineHeight: 1.2,
            }}
          >
            Unlock Your Potential with <br />
            Online Learning
          </Typography>

          <Typography
            sx={{
              opacity: 0.9,
              maxWidth: 600,
              fontSize: { xs: "1rem", sm: "1.1rem" },
              lineHeight: 1.7,
            }}
          >
            Discover world-class courses, track your progress, pass quizzes, and earn professional
            certificates. Start your learning journey today and achieve your goals.
          </Typography>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ pt: 1 }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<PlayArrowIcon />}
              onClick={() => nav("/courses")}
              sx={{
                bgcolor: "white",
                color: "#667eea",
                fontWeight: 700,
                px: 4,
                py: 1.5,
                "&:hover": { bgcolor: "rgba(255,255,255,0.9)" },
              }}
            >
              Browse Courses
            </Button>

            {user ? (
              <Button
                variant="outlined"
                size="large"
                endIcon={<ArrowForwardIcon />}
                onClick={() => nav("/dashboard")}
                sx={{
                  borderColor: "white",
                  color: "white",
                  fontWeight: 600,
                  px: 4,
                  py: 1.5,
                  "&:hover": { bgcolor: "rgba(255,255,255,0.1)", borderColor: "white" },
                }}
              >
                Go to Dashboard
              </Button>
            ) : (
              <Button
                variant="outlined"
                size="large"
                endIcon={<ArrowForwardIcon />}
                onClick={() => nav("/register")}
                sx={{
                  borderColor: "white",
                  color: "white",
                  fontWeight: 600,
                  px: 4,
                  py: 1.5,
                  "&:hover": { bgcolor: "rgba(255,255,255,0.1)", borderColor: "white" },
                }}
              >
                Create Free Account
              </Button>
            )}
          </Stack>
        </Stack>
      </Box>

      {/* Features Section */}
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 3 }}>
        Why Choose Our Platform?
      </Typography>

      <Grid container spacing={3} sx={{ mb: 5 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card
            elevation={0}
            sx={{
              height: "100%",
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              transition: "all 0.2s",
              "&:hover": { borderColor: "primary.main", boxShadow: 2 },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.primary.main, isDark ? 0.2 : 0.1),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 2,
                }}
              >
                <MenuBookIcon sx={{ fontSize: 28, color: "primary.main" }} />
              </Box>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Interactive Lessons
              </Typography>
              <Typography color="text.secondary">
                Engage with well-structured lessons designed to help you understand concepts
                clearly. Track your progress as you learn.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card
            elevation={0}
            sx={{
              height: "100%",
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              transition: "all 0.2s",
              "&:hover": { borderColor: "secondary.main", boxShadow: 2 },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.secondary.main, isDark ? 0.2 : 0.1),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 2,
                }}
              >
                <QuizIcon sx={{ fontSize: 28, color: "secondary.main" }} />
              </Box>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Quizzes & Assessments
              </Typography>
              <Typography color="text.secondary">
                Test your knowledge with comprehensive quizzes. Get instant feedback and
                track your scores to measure improvement.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card
            elevation={0}
            sx={{
              height: "100%",
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              transition: "all 0.2s",
              "&:hover": { borderColor: "success.main", boxShadow: 2 },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.success.main, isDark ? 0.2 : 0.1),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 2,
                }}
              >
                <VerifiedIcon sx={{ fontSize: 28, color: "success.main" }} />
              </Box>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Verified Certificates
              </Typography>
              <Typography color="text.secondary">
                Earn professional certificates upon course completion. Each certificate
                includes a unique verification code.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Featured Courses Section */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          Featured Courses
        </Typography>
        <Button endIcon={<ArrowForwardIcon />} onClick={() => nav("/courses")}>
          View All
        </Button>
      </Stack>

      {loadingCourses ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress />
        </Box>
      ) : featuredCourses.length === 0 ? (
        <Card
          elevation={0}
          sx={{
            textAlign: "center",
            py: 4,
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <CardContent>
            <Typography color="text.secondary">
              No courses available yet. Check back soon!
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {featuredCourses.map((course) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={course.id}>
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  border: "1px solid",
                  borderColor: "divider",
                  bgcolor: "background.paper",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  "&:hover": {
                    borderColor: "primary.main",
                    boxShadow: 3,
                    transform: "translateY(-4px)",
                  },
                }}
                onClick={() => nav(`/courses/${course.id}`)}
              >
                <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                  <Stack direction="row" spacing={0.5} flexWrap="wrap">
                    <Chip label={course.category || "General"} color="primary" size="small" />
                    <Chip
                      label={course.difficulty || "Beginner"}
                      variant="outlined"
                      size="small"
                    />
                  </Stack>

                  <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.3 }}>
                    {course.title}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ flexGrow: 1 }}
                  >
                    {course.shortDescription?.slice(0, 80)}
                    {course.shortDescription?.length > 80 ? "..." : ""}
                  </Typography>

                  {course.estimatedDuration && (
                    <Chip
                      label={`${course.estimatedDuration} min`}
                      variant="outlined"
                      size="small"
                      sx={{ alignSelf: "flex-start" }}
                    />
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Call to Action */}
      <Card
        elevation={0}
        sx={{
          mt: 5,
          p: { xs: 3, sm: 4 },
          background: isDark
            ? `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.15)} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`
            : `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
          border: "1px solid",
          borderColor: isDark ? alpha(theme.palette.primary.main, 0.3) : "divider",
          borderRadius: 3,
          textAlign: "center",
        }}
      >
        <Typography variant="h5" fontWeight={800} gutterBottom>
          Ready to Start Learning?
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3, maxWidth: 500, mx: "auto" }}>
          Join thousands of learners and start your journey today. It's free to create an account
          and browse our courses.
        </Typography>
        <Button
          variant="contained"
          size="large"
          onClick={() => nav(user ? "/courses" : "/register")}
          sx={{ fontWeight: 700, px: 4 }}
        >
          {user ? "Explore Courses" : "Get Started Free"}
        </Button>
      </Card>
    </Box>
  );
}
