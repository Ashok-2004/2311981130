import React, { useEffect } from "react";
import { ThemeProvider, createTheme, CssBaseline, Container, Box } from "@mui/material";
import Header from "./components/Header.jsx";
import FilterBar from "./components/FilterBar.jsx";
import NotificationList from "./components/NotificationList.jsx";
import PaginationControls from "./components/PaginationControls.jsx";
import { useNotifications } from "./hooks/useNotifications.js";
import { Log } from "./utils/log.js";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#6366f1" },
    secondary: { main: "#8b5cf6" },
    background: { default: "#0a0e1a", paper: "#1a2035" },
    text: { primary: "#f1f5f9", secondary: "#94a3b8" },
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { backgroundColor: "#0a0e1a" } },
    },
  },
});

export default function App() {
  const {
    notifications, totalCount, totalPages, loading, error,
    filter, page, limit, isPriorityView,
    setFilter, setPage, setLimit, setIsPriorityView, refresh
  } = useNotifications();

  useEffect(() => {
    Log("frontend", "info", "page", "Notification Dashboard initialized");
  }, []);

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Header onRefresh={refresh} totalCount={totalCount} loading={loading} />
      <Container maxWidth="lg" sx={{ py: 4, minHeight: "calc(100vh - 80px)" }}>
        <FilterBar
          filter={filter} onFilterChange={setFilter}
          limit={limit} onLimitChange={setLimit}
          isPriorityView={isPriorityView} onPriorityToggle={setIsPriorityView}
        />
        <NotificationList
          notifications={notifications} loading={loading}
          error={error} isPriorityView={isPriorityView}
        />
        <PaginationControls
          page={page} totalPages={totalPages} totalCount={totalCount}
          limit={limit} onPageChange={setPage} isPriorityView={isPriorityView}
        />
        <Box component="footer" sx={{
          mt: 6, pt: 3, borderTop: "1px solid rgba(99, 102, 241, 0.08)",
          textAlign: "center", color: "#334155", fontSize: "0.75rem",
        }}>
          Notification System — Ashok Kumar Mishra (2311981130) — Chitkara University
        </Box>
      </Container>
    </ThemeProvider>
  );
}
