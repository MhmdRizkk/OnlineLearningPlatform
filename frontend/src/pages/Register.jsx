import { useMemo, useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { registerApi } from "../api/authApi";
import { useAuth } from "../auth/AuthContext";

export default function Register() {
  const nav = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Student");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  const validationError = useMemo(() => {
    if (!fullName.trim()) return "Full name is required.";
    if (!email.trim()) return "Email is required.";
    if (!password) return "Password is required.";
    if (password.length < 6) return "Password must be at least 6 characters.";
      if (!/[^a-zA-Z0-9]/.test(password)) {
    return "Password must include at least one special character (!@#$%).";
  }
    if (password !== confirm) return "Passwords do not match.";
    return "";
  }, [fullName, email, password, confirm]);
const passwordStrength = useMemo(() => {
  let score = 0;
  if (password.length >= 6) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  if (score <= 1) return { label: "Weak", color: "error" };
  if (score === 2) return { label: "Medium", color: "warning" };
  return { label: "Strong", color: "success" };
}, [password]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setOk("");

    if (validationError) {
      setErr(validationError);
      return;
    }

    try {
      setLoading(true);
      await registerApi({ fullName, email, password, role });

      // Auto-login after successful registration
      await login(email, password);

      // Redirect to Home page
      nav("/");

    } catch (e2) {
      const msg =
        e2?.response?.data?.message ||
        e2?.response?.data ||
        "Registration failed. Please check your inputs.";
      setErr(typeof msg === "string" ? msg : JSON.stringify(msg));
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
        px: 2,
        background:
          "radial-gradient(900px 500px at 20% 10%, rgba(124,58,237,0.30), transparent 60%), radial-gradient(900px 500px at 80% 20%, rgba(249,115,22,0.20), transparent 55%), radial-gradient(1000px 600px at 50% 90%, rgba(56,189,248,0.14), transparent 60%)",
      }}
    >
      <Container maxWidth="sm">
        <Card elevation={0}>
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Stack spacing={2.2}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Chip label="Online Learning Platform" color="primary" />
                <Chip label="Register" color="secondary" variant="outlined" />
              </Stack>

              <Typography variant="h4">Create your account</Typography>
              <Typography sx={{ opacity: 0.8 }}>
                Fill in your details to start learning.
              </Typography>

              {err && <Alert severity="error">{err}</Alert>}
              {ok && <Alert severity="success">{ok}</Alert>}

              <Box component="form" onSubmit={onSubmit}>
                <Stack spacing={2}>
                  <TextField
                    label="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    fullWidth
                  />

                  <TextField
                    label="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    fullWidth
                  />

                  <TextField
                    select
                    label="Account Type"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    helperText="Use Student for normal accounts."
                    fullWidth
                  >
                    <MenuItem value="Student">Student</MenuItem>
                    <MenuItem value="Instructor">Instructor</MenuItem>
                  </TextField>

                  <TextField
                    label="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type={showPassword ? "text" : "password"}
                    fullWidth
                    InputProps={{
                      sx: {
                        "& input::-ms-reveal, & input::-ms-clear": { display: "none" },
                        "& input::-webkit-credentials-auto-fill-button": { display: "none" },
                      },
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                  {password && (
  <Typography color={passwordStrength.color} variant="caption">
    Password strength: {passwordStrength.label}
  </Typography>
)}


                  <TextField
                    label="Confirm Password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    type={showConfirm ? "text" : "password"}
                    fullWidth
                    InputProps={{
                      sx: {
                        "& input::-ms-reveal, & input::-ms-clear": { display: "none" },
                        "& input::-webkit-credentials-auto-fill-button": { display: "none" },
                      },
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowConfirm(!showConfirm)}
                            edge="end"
                          >
                            {showConfirm ? <VisibilityOffIcon /> : <VisibilityIcon />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={loading}
                  >
                    {loading ? "Creating..." : "Create Account"}
                  </Button>
                </Stack>
              </Box>

              <Divider />

              <Typography sx={{ opacity: 0.85 }}>
                Already have an account?{" "}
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
