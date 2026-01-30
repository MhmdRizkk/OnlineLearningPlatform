import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { forgotPasswordApi } from "../api/authApi";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setSuccess(null);

    if (!email.trim()) {
      setErr("Email is required.");
      return;
    }

    try {
      setLoading(true);
      const data = await forgotPasswordApi(email);
      setSuccess(data);
    } catch (e2) {
      const msg =
        e2?.response?.data?.message ||
        e2?.response?.data ||
        "Failed to request password reset.";
      setErr(typeof msg === "string" ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        background:
          "radial-gradient(900px 500px at 20% 10%, rgba(124,58,237,0.30), transparent 60%), radial-gradient(900px 500px at 80% 20%, rgba(249,115,22,0.20), transparent 55%), radial-gradient(1000px 600px at 50% 90%, rgba(34,197,94,0.12), transparent 60%)",
      }}
    >
      <Container
        maxWidth="sm"
        sx={{
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Card
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: 520,
          }}
        >
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Stack spacing={2.2}>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Chip label="Online Learning Platform" color="primary" />
                <Chip label="Password Reset" color="secondary" variant="outlined" />
              </Stack>

              <Typography variant="h4">Forgot Password?</Typography>
              <Typography sx={{ opacity: 0.8 }}>
                Enter your email address and we'll send you a reset token.
              </Typography>

              {err && <Alert severity="error">{err}</Alert>}

              {success ? (
                <Stack spacing={2}>
                  <Alert severity="success">{success.message}</Alert>

                  {/* For development - show token. Remove in production */}
                  {success.token && (
                    <Alert severity="info">
                      <Typography variant="body2" sx={{ wordBreak: "break-all" }}>
                        <strong>Reset Token (dev only):</strong><br />
                        {success.token}
                      </Typography>
                    </Alert>
                  )}

                  <Button
                    component={RouterLink}
                    to="/reset-password"
                    state={{ email: success.email, token: success.token }}
                    variant="contained"
                    size="large"
                  >
                    Reset Password
                  </Button>
                </Stack>
              ) : (
                <Box component="form" onSubmit={onSubmit}>
                  <Stack spacing={2}>
                    <TextField
                      label="Email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      type="email"
                      fullWidth
                    />
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={loading}
                    >
                      {loading ? "Sending..." : "Request Reset Token"}
                    </Button>
                  </Stack>
                </Box>
              )}

              <Divider />

              <Typography sx={{ opacity: 0.85 }}>
                Remember your password?{" "}
                <RouterLink to="/login" style={{ fontWeight: 800 }}>
                  Login
                </RouterLink>
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
