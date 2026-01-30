import { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  TextField,
  Typography,
  Alert,
  Stack,
} from "@mui/material";
import api from "../api/client";

export default function VerifyCertificate() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleVerify = async () => {
    if (!code.trim()) {
      setError("Please enter a verification code.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const res = await api.get(`/api/certificates/verify/${code}`);
      setResult(res.data);
    } catch (err) {
      setResult(null);
      setError(
        err?.response?.data?.message ||
          "Certificate not found or invalid code."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background:
          "radial-gradient(900px 500px at 20% 10%, rgba(124,58,237,0.30), transparent 60%), radial-gradient(900px 500px at 80% 20%, rgba(249,115,22,0.20), transparent 55%)",
        px: 2,
      }}
    >
      <Container maxWidth="sm">
        <Card elevation={3}>
          <CardContent>
            <Stack spacing={3}>
              <Typography variant="h4" fontWeight={700} align="center">
                Certificate Verification
              </Typography>

              <Typography align="center" sx={{ opacity: 0.8 }}>
                Enter a certificate verification code to validate its
                authenticity.
              </Typography>

              <TextField
                label="Verification Code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                fullWidth
              />

              <Button
                variant="contained"
                size="large"
                onClick={handleVerify}
                disabled={loading}
              >
                {loading ? "Verifying..." : "Verify Certificate"}
              </Button>

              {error && <Alert severity="error">{error}</Alert>}

              {result?.isValid && (
                <Alert severity="success">
                  <Stack spacing={1}>
                    <Typography fontWeight={600}>
                      ✅ Certificate is valid
                    </Typography>
                    <Typography>
                      <strong>Student:</strong> {result.studentName}
                    </Typography>
                    <Typography>
                      <strong>Course:</strong> {result.courseTitle}
                    </Typography>
                    <Typography>
                      <strong>Issued on:</strong>{" "}
                      {new Date(result.issuedAt).toLocaleDateString()}
                    </Typography>

                    {result.certificateUrl && (
                      <Button
                        href={result.certificateUrl}
                        target="_blank"
                        variant="outlined"
                        sx={{ mt: 1 }}
                      >
                        View Certificate
                      </Button>
                    )}
                  </Stack>
                </Alert>
              )}
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
