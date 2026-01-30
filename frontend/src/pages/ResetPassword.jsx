import { useState } from "react";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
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
import { resetPasswordApi } from "../api/authApi";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();

  // Pre-fill from navigation state if available
  const [email, setEmail] = useState(location.state?.email || "");
  const [token, setToken] = useState(location.state?.token || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    if (!email.trim()) {
      setErr("Email is required.");
      return;
    }
    if (!token.trim()) {
      setErr("Reset token is required.");
      return;
    }
    if (newPassword.length < 6) {
      setErr("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErr("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      await resetPasswordApi({ email, token, newPassword });
      setSuccess(true);
    } catch (e2) {
      const msg =
        e2?.response?.data?.message ||
        e2?.response?.data ||
        "Password reset failed.";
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
                <Chip label="New Password" color="secondary" variant="outlined" />
              </Stack>

              <Typography variant="h4">Reset Password</Typography>
              <Typography sx={{ opacity: 0.8 }}>
                Enter your reset token and choose a new password.
              </Typography>

              {err && <Alert severity="error">{err}</Alert>}

              {success ? (
                <Stack spacing={2}>
                  <Alert severity="success">
                    Password has been reset successfully!
                  </Alert>
                  <Button
                    variant="contained"
                    size="large"
                    onClick={() => navigate("/login")}
                  >
                    Go to Login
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
                    <TextField
                      label="Reset Token"
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                      fullWidth
                      multiline
                      rows={3}
                      helperText="Paste the reset token you received"
                    />
                    <TextField
                      label="New Password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      type="password"
                      fullWidth
                    />
                    <TextField
                      label="Confirm New Password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      type="password"
                      fullWidth
                    />
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={loading}
                    >
                      {loading ? "Resetting..." : "Reset Password"}
                    </Button>
                  </Stack>
                </Box>
              )}

              <Divider />

              <Typography sx={{ opacity: 0.85 }}>
                Don't have a token?{" "}
                <RouterLink to="/forgot-password" style={{ fontWeight: 800 }}>
                  Request one
                </RouterLink>
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
