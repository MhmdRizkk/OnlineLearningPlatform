import { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";
import EmailIcon from "@mui/icons-material/Email";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import BadgeIcon from "@mui/icons-material/Badge";

import { getMyProfileApi, updateMyProfileApi } from "../api/usersApi";
import { useAuth } from "../auth/AuthContext";

export default function Profile() {
  const { user: authUser, updateUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Edit mode
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getMyProfileApi();
      setProfile(data);
      setEditName(data.fullName || "");
    } catch {
      setError("Failed to load profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditName(profile?.fullName || "");
    setSaveError("");
    setSaveSuccess("");
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditName(profile?.fullName || "");
    setSaveError("");
  };

  const handleSave = async () => {
    if (!editName.trim()) {
      setSaveError("Name cannot be empty.");
      return;
    }

    setSaving(true);
    setSaveError("");
    setSaveSuccess("");

    try {
      const result = await updateMyProfileApi({ fullName: editName.trim() });
      setProfile(result.user);
      setIsEditing(false);
      setSaveSuccess("Profile updated successfully!");

      // Update global auth state immediately (updates navbar and all components)
      updateUser({ fullName: editName.trim() });
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to update profile.";
      setSaveError(msg);
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleColor = (role) => {
    switch (role?.toLowerCase()) {
      case "admin":
        return "error";
      case "instructor":
        return "secondary";
      default:
        return "primary";
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="contained" onClick={loadProfile}>
          Retry
        </Button>
      </Box>
    );
  }

  const displayRole = profile?.roles?.[0] || authUser?.role || "Student";

  return (
    <Stack spacing={3}>
      {/* Header */}
      <Box>
        <Typography variant="h4" fontWeight={900} gutterBottom>
          My Profile
        </Typography>
        <Typography color="text.secondary">
          View and manage your account information.
        </Typography>
      </Box>

      {/* Success/Error Messages */}
      {saveSuccess && (
        <Alert severity="success" onClose={() => setSaveSuccess("")}>
          {saveSuccess}
        </Alert>
      )}

      {/* Profile Card */}
      <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={4}>
            {/* Avatar & Basic Info */}
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={3}
              alignItems={{ xs: "center", sm: "flex-start" }}
            >
              <Avatar
                sx={{
                  width: 100,
                  height: 100,
                  fontSize: 36,
                  fontWeight: 700,
                  background: "linear-gradient(135deg, #7c3aed 0%, #f97316 100%)",
                }}
              >
                {getInitials(profile?.fullName)}
              </Avatar>

              <Box sx={{ textAlign: { xs: "center", sm: "left" }, flex: 1 }}>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  justifyContent={{ xs: "center", sm: "flex-start" }}
                  flexWrap="wrap"
                  sx={{ mb: 1 }}
                >
                  <Typography variant="h5" fontWeight={800}>
                    {profile?.fullName || "User"}
                  </Typography>
                  <Chip
                    label={displayRole}
                    color={getRoleColor(displayRole)}
                    size="small"
                  />
                </Stack>
                <Typography color="text.secondary">
                  {profile?.email}
                </Typography>
              </Box>

              {!isEditing && (
                <Button
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={handleEdit}
                  sx={{ fontWeight: 600 }}
                >
                  Edit Profile
                </Button>
              )}
            </Stack>

            <Divider />

            {/* Profile Details */}
            {isEditing ? (
              <Stack spacing={3}>
                <Typography variant="h6" fontWeight={700}>
                  Edit Profile
                </Typography>

                {saveError && <Alert severity="error">{saveError}</Alert>}

                <TextField
                  label="Full Name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  fullWidth
                  error={!!saveError && !editName.trim()}
                  helperText="Enter your full name as you want it displayed."
                />

                <TextField
                  label="Email"
                  value={profile?.email || ""}
                  fullWidth
                  disabled
                  helperText="Email cannot be changed."
                />

                <Stack direction="row" spacing={2}>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={handleSave}
                    disabled={saving}
                    sx={{ fontWeight: 600 }}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<CancelIcon />}
                    onClick={handleCancel}
                    disabled={saving}
                    sx={{ fontWeight: 600 }}
                  >
                    Cancel
                  </Button>
                </Stack>
              </Stack>
            ) : (
              <Stack spacing={3}>
                <Typography variant="h6" fontWeight={700}>
                  Account Details
                </Typography>

                <Stack spacing={2.5}>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 2,
                        bgcolor: "action.hover",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <PersonIcon color="primary" />
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Full Name
                      </Typography>
                      <Typography fontWeight={600}>
                        {profile?.fullName || "Not set"}
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack direction="row" spacing={2} alignItems="center">
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 2,
                        bgcolor: "action.hover",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <EmailIcon color="primary" />
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Email Address
                      </Typography>
                      <Typography fontWeight={600}>
                        {profile?.email || "Not set"}
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack direction="row" spacing={2} alignItems="center">
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 2,
                        bgcolor: "action.hover",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <BadgeIcon color="primary" />
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Account Type
                      </Typography>
                      <Typography fontWeight={600}>{displayRole}</Typography>
                    </Box>
                  </Stack>

                  <Stack direction="row" spacing={2} alignItems="center">
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 2,
                        bgcolor: "action.hover",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <CalendarTodayIcon color="primary" />
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Member Since
                      </Typography>
                      <Typography fontWeight={600}>
                        {formatDate(profile?.createdAt)}
                      </Typography>
                    </Box>
                  </Stack>
                </Stack>
              </Stack>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
