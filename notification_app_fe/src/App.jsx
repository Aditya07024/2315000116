import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import {
  ThemeProvider, createTheme, CssBaseline,
  AppBar, Toolbar, Typography, Box, Button, Container,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import StarIcon from "@mui/icons-material/Star";
import NotificationsPage from "./pages/NotificationsPage";
import PriorityInboxPage from "./pages/PriorityInboxPage";
import { NotificationProvider } from "./state/NotificationContext";
import { setLoggerToken } from "./services/logger";

const ACCESS_TOKEN = process.env.REACT_APP_ACCESS_TOKEN || "";
setLoggerToken(ACCESS_TOKEN);

const theme = createTheme({
  palette: {
    primary: { main: "#1976d2" },
    success: { main: "#2e7d32" },
    warning: { main: "#ed6c02" },
    info: { main: "#0288d1" },
    background: { default: "#f5f7fa" },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", sans-serif',
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 8 },
      },
    },
  },
});

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <NotificationProvider>
        <BrowserRouter>
          <AppBar position="sticky" elevation={1}>
            <Toolbar>
              <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1 }}>
                Campus Notifications
              </Typography>
              <Box display="flex" gap={1}>
                <Button
                  component={NavLink}
                  to="/"
                  color="inherit"
                  startIcon={<NotificationsIcon />}
                  style={({ isActive }) => ({ opacity: isActive ? 1 : 0.7 })}
                >
                  All
                </Button>
                <Button
                  component={NavLink}
                  to="/priority"
                  color="inherit"
                  startIcon={<StarIcon />}
                  style={({ isActive }) => ({ opacity: isActive ? 1 : 0.7 })}
                >
                  Priority
                </Button>
              </Box>
            </Toolbar>
          </AppBar>
          <Routes>
            <Route path="/" element={<NotificationsPage />} />
            <Route path="/priority" element={<PriorityInboxPage />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </ThemeProvider>
  );
}
