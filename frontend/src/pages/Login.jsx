import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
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
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const nav = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      setLoading(true);
      await login(email, password);
      nav("/"); // Always redirect to Home after login
    } catch (e2) {
      const msg =
        e2?.response?.data?.message ||
        e2?.response?.data ||
        "Login failed. Check credentials.";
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
                <Chip label="Login" color="secondary" variant="outlined" />
              </Stack>

              <Typography variant="h4">Welcome back</Typography>
              <Typography sx={{ opacity: 0.8 }}>
                Login to continue your learning journey.
              </Typography>

              {err && <Alert severity="error">{err}</Alert>}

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
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={loading}
                  >
                    {loading ? "Signing in..." : "Login"}
                  </Button>

                  <Typography sx={{ textAlign: "center" }}>
                    <RouterLink to="/forgot-password" style={{ fontWeight: 600, opacity: 0.8 }}>
                      Forgot Password?
                    </RouterLink>
                  </Typography>
                </Stack>
              </Box>

              <Divider />

              <Typography sx={{ opacity: 0.85 }}>
                No account yet?{" "}
                <RouterLink to="/register" style={{ fontWeight: 800 }}>
                  Create one
                </RouterLink>
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
