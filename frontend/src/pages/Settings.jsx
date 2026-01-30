import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import LockIcon from "@mui/icons-material/Lock";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { useThemeMode } from "../theme/AppTheme";
import { changePasswordApi } from "../api/usersApi";

export default function Settings() {
  const { mode, toggleMode } = useThemeMode();

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  // Password validation
  const getPasswordStrength = (password) => {
    if (!password) return { label: "", color: "inherit", score: 0 };

    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;

    if (score <= 2) return { label: "Weak", color: "error.main", score };
    if (score <= 3) return { label: "Medium", color: "warning.main", score };
    return { label: "Strong", color: "success.main", score };
  };

  const passwordStrength = getPasswordStrength(newPassword);

  const validatePassword = () => {
    if (!currentPassword) return "Current password is required.";
    if (!newPassword) return "New password is required.";
    if (newPassword.length < 6) return "Password must be at least 6 characters.";
    if (!/[^a-zA-Z0-9]/.test(newPassword)) return "Password must include at least one special character.";
    if (newPassword !== confirmPassword) return "Passwords do not match.";
    return "";
  };

  const handleChangePassword = async () => {
    const validationError = validatePassword();
    if (validationError) {
      setPasswordError(validationError);
      return;
    }

    setPasswordLoading(true);
    setPasswordError("");
    setPasswordSuccess("");

    try {
      await changePasswordApi({
        CurrentPassword: currentPassword,
        NewPassword: newPassword,
        ConfirmPassword: confirmPassword,
      });

      setPasswordSuccess("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to change password.";
      setPasswordError(msg);
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <Stack spacing={3}>
      {/* Header */}
      <Box>
        <Typography variant="h4" fontWeight={900} gutterBottom>
          Settings
        </Typography>
        <Typography color="text.secondary">
          Manage your account preferences and security settings.
        </Typography>
      </Box>

      {/* Appearance Settings */}
      <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={3}>
            <Box>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Appearance
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Customize how AfterLearn looks on your device.
              </Typography>
            </Box>

            <Divider />

            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={2}
            >
              <Stack direction="row" spacing={2} alignItems="center">
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    bgcolor: "action.hover",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {mode === "dark" ? (
                    <Brightness4Icon color="primary" />
                  ) : (
                    <Brightness7Icon color="secondary" />
                  )}
                </Box>
                <Box>
                  <Typography fontWeight={600}>Theme Mode</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Currently using {mode === "dark" ? "dark" : "light"} theme
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="body2" color="text.secondary">
                  Light
                </Typography>
                <Switch
                  checked={mode === "dark"}
                  onChange={toggleMode}
                  color="primary"
                />
                <Typography variant="body2" color="text.secondary">
                  Dark
                </Typography>
              </Stack>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={3}>
            <Box>
              <Stack direction="row" spacing={1} alignItems="center">
                <LockIcon color="primary" />
                <Typography variant="h6" fontWeight={700}>
                  Security
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Update your password to keep your account secure.
              </Typography>
            </Box>

            <Divider />

            {passwordError && (
              <Alert severity="error" onClose={() => setPasswordError("")}>
                {passwordError}
              </Alert>
            )}

            {passwordSuccess && (
              <Alert
                severity="success"
                icon={<CheckCircleIcon />}
                onClose={() => setPasswordSuccess("")}
              >
                {passwordSuccess}
              </Alert>
            )}

            <Stack spacing={2.5} maxWidth={480}>
              <TextField
                label="Current Password"
                type={showCurrentPassword ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                fullWidth
                InputProps={{
                  sx: {
                    "& input::-ms-reveal, & input::-ms-clear": { display: "none" },
                    "& input::-webkit-credentials-auto-fill-button": { display: "none" },
                  },
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        edge="end"
                      >
                        {showCurrentPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="New Password"
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                fullWidth
                helperText={
                  newPassword ? (
                    <Typography
                      component="span"
                      variant="caption"
                      sx={{ color: passwordStrength.color }}
                    >
                      Password strength: {passwordStrength.label}
                    </Typography>
                  ) : (
                    "Must be at least 6 characters with a special character"
                  )
                }
                InputProps={{
                  sx: {
                    "& input::-ms-reveal, & input::-ms-clear": { display: "none" },
                    "& input::-webkit-credentials-auto-fill-button": { display: "none" },
                  },
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        edge="end"
                      >
                        {showNewPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="Confirm New Password"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                fullWidth
                error={confirmPassword && newPassword !== confirmPassword}
                helperText={
                  confirmPassword && newPassword !== confirmPassword
                    ? "Passwords do not match"
                    : ""
                }
                InputProps={{
                  sx: {
                    "& input::-ms-reveal, & input::-ms-clear": { display: "none" },
                    "& input::-webkit-credentials-auto-fill-button": { display: "none" },
                  },
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        edge="end"
                      >
                        {showConfirmPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                variant="contained"
                onClick={handleChangePassword}
                disabled={passwordLoading || !currentPassword || !newPassword || !confirmPassword}
                sx={{ fontWeight: 600, alignSelf: "flex-start" }}
              >
                {passwordLoading ? "Changing Password..." : "Change Password"}
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Account Info */}
      <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={2}>
            <Typography variant="h6" fontWeight={700}>
              Account Information
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Need to update your profile information?{" "}
              <Typography
                component="a"
                href="/profile"
                variant="body2"
                sx={{
                  color: "primary.main",
                  textDecoration: "none",
                  fontWeight: 600,
                  "&:hover": { textDecoration: "underline" },
                }}
              >
                Visit your Profile page
              </Typography>
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
