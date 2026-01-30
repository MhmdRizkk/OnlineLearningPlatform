import { createContext, useContext, useMemo, useState, useEffect } from "react";
import { CssBaseline } from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";

const ThemeModeContext = createContext(null);

export function useThemeMode() {
  return useContext(ThemeModeContext);
}

export default function AppTheme({ children }) {
  const [mode, setMode] = useState(() => localStorage.getItem("themeMode") || "dark");

  useEffect(() => {
    localStorage.setItem("themeMode", mode);
  }, [mode]);

  const theme = useMemo(() => {
    const isDark = mode === "dark";

    return createTheme({
      palette: {
        mode,
        primary: { main: "#7C3AED" },   // purple
        secondary: { main: "#F97316" }, // orange
        success: { main: "#22C55E" },
        info: { main: "#38BDF8" },
        warning: { main: "#FBBF24" },
        background: {
          default: isDark ? "#0B1020" : "#F6F7FB",
          paper: isDark ? "#111A33" : "#FFFFFF",
        },
        text: {
          primary: isDark ? "#F1F5F9" : "#1E293B",
          secondary: isDark ? "#94A3B8" : "#64748B",
        },
        divider: isDark ? "rgba(148, 163, 184, 0.12)" : "rgba(30, 41, 59, 0.12)",
      },
      shape: { borderRadius: 16 },
      typography: {
        fontFamily: ["Inter", "system-ui", "Segoe UI", "Roboto", "Arial"].join(","),
        h4: { fontWeight: 900 },
        h5: { fontWeight: 800 },
        h6: { fontWeight: 800 },
        button: { fontWeight: 800, textTransform: "none" },
      },
      components: {
        MuiPaper: {
          styleOverrides: {
            root: {
              borderRadius: 16,
              border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid rgba(0,0,0,0.06)",
            },
          },
        },
        MuiCard: {
          styleOverrides: {
            root: {
              borderRadius: 20,
              overflow: "hidden",
            },
          },
        },
        MuiButton: {
          styleOverrides: {
            root: { borderRadius: 14 },
          },
        },
      },
    });
  }, [mode]);

  const value = useMemo(
    () => ({
      mode,
      toggleMode: () => setMode((m) => (m === "dark" ? "light" : "dark")),
      setMode,
    }),
    [mode]
  );

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
}
