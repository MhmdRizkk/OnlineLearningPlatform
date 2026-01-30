import { Box, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function Unauthorized() {
  const nav = useNavigate();

  return (
    <Box
      sx={{
        minHeight: "80vh",
        display: "grid",
        placeItems: "center",
        textAlign: "center",
      }}
    >
      <Box>
        <Typography variant="h4" gutterBottom>
          Access Denied
        </Typography>
        <Typography sx={{ mb: 2 }}>
          You do not have permission to view this page.
        </Typography>
        <Button variant="contained" onClick={() => nav("/")}>
          Go Home
        </Button>
      </Box>
    </Box>
  );
}
