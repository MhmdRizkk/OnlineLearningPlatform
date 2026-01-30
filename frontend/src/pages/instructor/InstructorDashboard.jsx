import { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Stack,
  Divider,
  Alert,
} from "@mui/material";
import api from "../../api/client";

export default function InstructorDashboard() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const res = await api.get("/api/instructor/analytics");
      setData(res.data);
    } catch {
      setErr("Failed to load instructor analytics.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Typography sx={{ py: 4 }}>Loading analytics…</Typography>;
  }

  if (err) {
    return <Alert severity="error">{err}</Alert>;
  }

  if (!data) {
    return <Alert severity="info">No analytics data available.</Alert>;
  }

  return (
    <Stack spacing={3}>
      <Typography variant="h4" fontWeight={900}>
        Instructor Dashboard
      </Typography>

      {/* Summary cards */}
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <SummaryCard label="Courses" value={data.totalCourses || 0} />
        <SummaryCard label="Students" value={data.totalStudents || 0} />
        <SummaryCard
          label="Certificates Issued"
          value={data.totalCertificates || 0}
        />
      </Stack>

      <Divider />

      {/* Per-course analytics */}
      <Typography variant="h6" fontWeight={800}>
        Course Performance
      </Typography>

      {!data.courseBreakdown || data.courseBreakdown.length === 0 ? (
        <Typography sx={{ opacity: 0.7 }}>
          No courses created yet. Create your first course to see analytics.
        </Typography>
      ) : (
        data.courseBreakdown.map((c) => (
          <Card key={c.courseId}>
            <CardContent>
              <Stack spacing={1}>
                <Typography fontWeight={800}>{c.courseTitle}</Typography>

                <Typography variant="body2">
                  Lessons: {c.lessonsCount}
                </Typography>

                <Typography variant="body2">
                  Students Enrolled: {c.studentsEnrolled}
                </Typography>

                <Typography variant="body2">
                  Certificates Issued: {c.certificatesIssued}
                </Typography>

                <Typography variant="body2" fontWeight={700}>
                  Completion Rate: {c.completionRate.toFixed(1)}%
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        ))
      )}
    </Stack>
  );
}

function SummaryCard({ label, value }) {
  return (
    <Card sx={{ flex: 1 }}>
      <CardContent>
        <Typography variant="h6" fontWeight={900}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
      </CardContent>
    </Card>
  );
}
