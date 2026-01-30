import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useThemeMode } from "../theme/AppTheme";

import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Drawer,
  IconButton,
  Link,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";

import MenuIcon from "@mui/icons-material/Menu";
import HomeIcon from "@mui/icons-material/Home";
import SchoolIcon from "@mui/icons-material/School";
import DashboardIcon from "@mui/icons-material/Dashboard";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import SettingsIcon from "@mui/icons-material/Settings";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import GitHubIcon from "@mui/icons-material/GitHub";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import TwitterIcon from "@mui/icons-material/Twitter";
import EmailIcon from "@mui/icons-material/Email";

const drawerWidth = 270;

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { mode, toggleMode } = useThemeMode();

  const nav = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const displayName = user?.fullName || user?.email || "Account";
  const roleLabel = user?.role || (Array.isArray(user?.roles) ? user.roles[0] : null) || "Student";

  const isSelected = (to) => {
    if (to === "/") return location.pathname === "/";
    return location.pathname === to || location.pathname.startsWith(to + "/");
  };

  const baseItems = [
    { label: "Home", to: "/", icon: <HomeIcon /> },
    { label: "Browse Courses", to: "/courses", icon: <SchoolIcon /> },
  ];

  const authedItems = [
    { label: "Dashboard", to: "/dashboard", icon: <DashboardIcon /> },
    { label: "Certificates", to: "/certificates", icon: <WorkspacePremiumIcon /> },
    { label: "Settings", to: "/settings", icon: <SettingsIcon /> },
  ];

  const items = user ? [...baseItems, ...authedItems] : baseItems;

  const handleDrawerToggle = () => setMobileOpen((v) => !v);

  const handleNav = (to) => {
    nav(to);
    setMobileOpen(false);
  };

  const drawer = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Box sx={{ p: 2.2 }}>
        <Typography variant="h6" sx={{ fontWeight: 900,
           background: "linear-gradient(135deg, #7c3aed 15%, #f97316 45%)"
           ,backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent", letterSpacing: 0.2 }}>
          AfterLearn
        </Typography>
      </Box>

      <Divider />

      <List sx={{ px: 1, py: 1 }}>
        {items.map((item) => (
          <ListItemButton
            key={item.to}
            selected={isSelected(item.to)}
            onClick={() => handleNav(item.to)}
            sx={{
              borderRadius: 2,
              mb: 0.6,
              "&.Mui-selected": {
                bgcolor: "rgba(124,58,237,0.16)",
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 800 }} />
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Divider />

      <Box sx={{ p: 2 }}>
        <Typography variant="caption" sx={{ opacity: 0.7 }}>
          © {new Date().getFullYear()} Online Learning Platform
        </Typography>
      </Box>
    </Box>
  );

  const pageBg =
    mode === "dark"
      ? "radial-gradient(1200px 600px at 10% 10%, rgba(124,58,237,0.25), transparent 60%), radial-gradient(900px 500px at 90% 20%, rgba(249,115,22,0.18), transparent 55%)"
      : "radial-gradient(1200px 600px at 10% 10%, rgba(124,58,237,0.12), transparent 60%), radial-gradient(900px 500px at 90% 20%, rgba(249,115,22,0.10), transparent 55%)";

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* Top App Bar */}
<AppBar
  position="fixed"
  elevation={0}
  sx={{
    borderBottom: "1px solid",
    borderColor: "divider",
    bgcolor: "background.paper",
    color: "text.primary",
    backdropFilter: "blur(10px)",
    zIndex: (theme) => theme.zIndex.drawer + 1,
    width: { md: `calc(100% - ${drawerWidth}px)` },
    ml: { md: `${drawerWidth}px` },
  }}
>
  <Container maxWidth="lg" disableGutters sx={{ px: 2 }}>
    <Toolbar sx={{ gap: 1.5, minHeight: 64, px: "0 !important" }}>
      <IconButton
        edge="start"
        onClick={handleDrawerToggle}
        sx={{ display: { md: "none" } }}
      >
        <MenuIcon />
      </IconButton>

      {/* Professional Tagline */}
      <Box sx={{ flexGrow: 1, display: { xs: "none", md: "flex" }, alignItems: "center" }}>
        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: 600,
            background: "linear-gradient(135deg, #7c3aed 0%, #f97316 100%)",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            letterSpacing: 0.5,
            fontSize: 32,
          }}
        >
          Learning that stays with you
        </Typography>
      </Box>

      <Box sx={{ flexGrow: 1, display: { xs: "block", md: "none" } }} />

      <Tooltip title={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
        <IconButton onClick={toggleMode}>
          {mode === "dark" ? <Brightness7Icon /> : <Brightness4Icon />}
        </IconButton>
      </Tooltip>

      {user ? (
        <>
          <Chip size="small" label={roleLabel} variant="outlined" />
          <Button
            startIcon={<AccountCircleIcon />}
            onClick={(e) => setAnchorEl(e.currentTarget)}
            sx={{ fontWeight: 900 }}
          >
            {displayName}
          </Button>

          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
            <MenuItem
              onClick={() => {
                setAnchorEl(null);
                nav("/profile");
              }}
            >
              Profile
            </MenuItem>
            <MenuItem
              onClick={() => {
                setAnchorEl(null);
                nav("/settings");
              }}
            >
              Settings
            </MenuItem>
            <Divider />
            <MenuItem
              onClick={() => {
                setAnchorEl(null);
                logout();
                nav("/login");
              }}
            >
              Logout
            </MenuItem>
          </Menu>
        </>
      ) : (
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={() => nav("/login")} sx={{ fontWeight: 900 }}>
            Login
          </Button>
          <Button variant="contained" onClick={() => nav("/register")} sx={{ fontWeight: 900 }}>
            Register
          </Button>
        </Box>
      )}
    </Toolbar>
  </Container>
</AppBar>


      {/* Sidebar */}
      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": { width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>

        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              borderRight: "1px solid",
              borderColor: "divider",
            },
          }}
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Content */}
      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          background: pageBg,
        }}
      >
        <Toolbar /> {/* spacer for AppBar */}

<Container maxWidth="lg" sx={{ py: 3, flexGrow: 1 }}>
          <Outlet />
        </Container>

        {/* Professional Footer */}
        <Box
          component="footer"
          sx={{
            borderTop: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
            mt: "auto",
          }}
        >
          <Container maxWidth="lg" sx={{ py: 4 }}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={4}
              justifyContent="space-between"
              alignItems={{ xs: "center", md: "flex-start" }}
            >
              {/* Brand Section */}
              <Box sx={{ textAlign: { xs: "center", md: "left" } }}>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 900,
                    background: "linear-gradient(135deg, #7c3aed 15%, #f97316 45%)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    mb: 1,
                  }}
                >
                  AfterLearn
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 280 }}>
                  Empowering learners worldwide with quality education that stays with you.
                </Typography>
              </Box>

              {/* Navigation Links */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={{ xs: 2, sm: 4 }}
                alignItems={{ xs: "center", sm: "flex-start" }}
              >
                <Box>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                    Platform
                  </Typography>
                  <Stack spacing={1}>
                    <Link
                      component="button"
                      variant="body2"
                      color="text.secondary"
                      underline="hover"
                      onClick={() => nav("/")}
                      sx={{ textAlign: "left" }}
                    >
                      Home
                    </Link>
                    <Link
                      component="button"
                      variant="body2"
                      color="text.secondary"
                      underline="hover"
                      onClick={() => nav("/courses")}
                      sx={{ textAlign: "left" }}
                    >
                      Browse Courses
                    </Link>
                    <Link
                      component="button"
                      variant="body2"
                      color="text.secondary"
                      underline="hover"
                      onClick={() => nav("/dashboard")}
                      sx={{ textAlign: "left" }}
                    >
                      Dashboard
                    </Link>
                  </Stack>
                </Box>

                <Box>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                    Support
                  </Typography>
                  <Stack spacing={1}>
                    <Link
                      component="button"
                      variant="body2"
                      color="text.secondary"
                      underline="hover"
                      sx={{ textAlign: "left" }}
                    >
                      Help Center
                    </Link>
                    <Link
                      component="button"
                      variant="body2"
                      color="text.secondary"
                      underline="hover"
                      sx={{ textAlign: "left" }}
                    >
                      Contact Us
                    </Link>
                    <Link
                      component="button"
                      variant="body2"
                      color="text.secondary"
                      underline="hover"
                      sx={{ textAlign: "left" }}
                    >
                      FAQ
                    </Link>
                  </Stack>
                </Box>

                <Box>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                    Legal
                  </Typography>
                  <Stack spacing={1}>
                    <Link
                      component="button"
                      variant="body2"
                      color="text.secondary"
                      underline="hover"
                      sx={{ textAlign: "left" }}
                    >
                      Terms of Service
                    </Link>
                    <Link
                      component="button"
                      variant="body2"
                      color="text.secondary"
                      underline="hover"
                      sx={{ textAlign: "left" }}
                    >
                      Privacy Policy
                    </Link>
                  </Stack>
                </Box>
              </Stack>

              {/* Social Icons */}
              <Box sx={{ textAlign: { xs: "center", md: "right" } }}>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                  Connect With Us
                </Typography>
                <Stack direction="row" spacing={1} justifyContent={{ xs: "center", md: "flex-end" }}>
                  <IconButton size="small" sx={{ color: "text.secondary", "&:hover": { color: "primary.main" } }}>
                    <GitHubIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" sx={{ color: "text.secondary", "&:hover": { color: "primary.main" } }}>
                    <LinkedInIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" sx={{ color: "text.secondary", "&:hover": { color: "primary.main" } }}>
                    <TwitterIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" sx={{ color: "text.secondary", "&:hover": { color: "primary.main" } }}>
                    <EmailIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Box>
            </Stack>

            {/* Copyright */}
            <Divider sx={{ my: 3 }} />
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems="center"
              spacing={1}
            >
              <Typography variant="caption" color="text.secondary">
                © {new Date().getFullYear()} AfterLearn. All rights reserved.
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Made with passion for learning
              </Typography>
            </Stack>
          </Container>
        </Box>

      </Box>
    </Box>
  );
}
