import { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Stack,
  Typography,
  Alert,
  Button,
  Chip,
  CircularProgress,
  Snackbar,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import VerifiedIcon from "@mui/icons-material/Verified";
import SchoolIcon from "@mui/icons-material/School";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";

import api from "../api/client";
import { useAuth } from "../auth/AuthContext";

function hasRole(user, role) {
  if (!user) return false;
  const target = String(role).toLowerCase();
  if (typeof user.role === "string" && user.role.toLowerCase() === target) return true;
  if (Array.isArray(user.roles) && user.roles.some((r) => String(r).toLowerCase() === target)) return true;
  return false;
}

export default function Certificates() {
  const { user } = useAuth();
  const isInstructor = hasRole(user, "Instructor") || hasRole(user, "Admin");

  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [downloading, setDownloading] = useState(null);
  const [downloadError, setDownloadError] = useState("");
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  useEffect(() => {
    // Only load certificates for students
    if (!isInstructor) {
      loadCertificates();
    } else {
      setLoading(false);
    }
  }, [isInstructor]);

  const loadCertificates = async () => {
    try {
      const res = await api.get("/api/certificates/my");
      setCertificates(Array.isArray(res.data) ? res.data : []);
    } catch {
      setErr("Failed to load certificates.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (certId, courseTitle) => {
    setDownloading(certId);
    setDownloadError("");

    try {
      const res = await api.get(`/api/certificates/${certId}/download`, {
        responseType: "blob",
      });

      if (res.data.type !== "application/pdf") {
        const text = await res.data.text();
        try {
          const errorData = JSON.parse(text);
          throw new Error(errorData.message || "Download failed");
        } catch {
          throw new Error("Download failed - invalid response");
        }
      }

      const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      const safeName = (courseTitle || "certificate").replace(/[^a-zA-Z0-9\s]/g, "").replace(/\s+/g, "_");
      link.setAttribute("download", `Certificate_${safeName}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setDownloadSuccess(true);
    } catch (e) {
      const message = e.response?.data?.message || e.message || "Failed to download certificate.";
      setDownloadError(message);
    } finally {
      setDownloading(null);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  // Instructor-specific view
  if (isInstructor) {
    return (
      <Stack spacing={3}>
        <Typography variant="h4" fontWeight={900}>
          Certificates
        </Typography>

        <Card
          elevation={0}
          sx={{
            border: "1px solid",
            borderColor: "divider",
            textAlign: "center",
            py: 6,
            px: 3,
          }}
        >
          <CardContent>
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: "50%",
                bgcolor: "primary.50",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mx: "auto",
                mb: 3,
              }}
            >
              <SchoolIcon sx={{ fontSize: 40, color: "primary.main" }} />
            </Box>

            <Typography variant="h5" fontWeight={700} gutterBottom>
              You teach the courses — certificates are for learners!
            </Typography>

            <Typography color="text.secondary" sx={{ maxWidth: 500, mx: "auto", mb: 3 }}>
              As an instructor, you create the learning experiences that help students earn their certificates.
              Keep up the great work building courses that make a difference!
            </Typography>

            <Stack
              direction="row"
              spacing={2}
              justifyContent="center"
              flexWrap="wrap"
              sx={{ mb: 3 }}
            >
              <Chip
                icon={<EmojiEventsIcon />}
                label="Course Creator"
                color="primary"
                variant="outlined"
              />
              <Chip
                icon={<VerifiedIcon />}
                label="Instructor"
                color="secondary"
                variant="outlined"
              />
            </Stack>

            <Button
              variant="contained"
              href="/instructor/courses"
              sx={{ fontWeight: 600 }}
            >
              Manage Your Courses
            </Button>
          </CardContent>
        </Card>
      </Stack>
    );
  }

  // Student view - error state
  if (err) {
    return <Alert severity="error">{err}</Alert>;
  }

  // Student view - no certificates
  if (certificates.length === 0) {
    return (
      <Stack spacing={2}>
        <Typography variant="h4" fontWeight={900}>
          My Certificates
        </Typography>
        <Alert severity="info">
          You haven't earned any certificates yet. Complete all lessons and pass all quizzes in a course to earn a certificate!
        </Alert>
      </Stack>
    );
  }

  // Student view - with certificates
  return (
    <Stack spacing={3}>
      <Typography variant="h4" fontWeight={900}>
        My Certificates
      </Typography>

      <Typography color="text.secondary">
        Congratulations on completing these courses! Download your professional certificates below.
      </Typography>

      {downloadError && (
        <Alert severity="error" onClose={() => setDownloadError("")}>
          {downloadError}
        </Alert>
      )}

      <Stack spacing={2}>
        {certificates.map((cert) => (
          <Card key={cert.id} elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
            <CardContent>
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between" alignItems="start" flexWrap="wrap" gap={1}>
                  <Box>
                    <Typography variant="h6" fontWeight={700}>
                      {cert.courseTitle || "Course Certificate"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Issued: {new Date(cert.generatedAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric"
                      })}
                    </Typography>
                  </Box>
                  <Chip
                    icon={<VerifiedIcon />}
                    label="Verified"
                    color="success"
                    variant="outlined"
                  />
                </Stack>

                {cert.verificationCode && (
                  <Box sx={{
                    bgcolor: "action.hover",
                    p: 1.5,
                    borderRadius: 1,
                    display: "inline-block",
                    alignSelf: "flex-start"
                  }}>
                    <Typography variant="body2" color="text.secondary">
                      Verification Code
                    </Typography>
                    <Typography variant="body1" fontWeight={700} fontFamily="monospace">
                      {cert.verificationCode}
                    </Typography>
                  </Box>
                )}

                <Button
                  variant="contained"
                  startIcon={downloading === cert.id ? <CircularProgress size={16} color="inherit" /> : <DownloadIcon />}
                  onClick={() => handleDownload(cert.id, cert.courseTitle)}
                  disabled={downloading === cert.id}
                  sx={{ alignSelf: "flex-start" }}
                >
                  {downloading === cert.id ? "Downloading..." : "Download Certificate"}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>

      <Snackbar
        open={downloadSuccess}
        autoHideDuration={3000}
        onClose={() => setDownloadSuccess(false)}
        message="Certificate downloaded successfully!"
      />
    </Stack>
  );
}
