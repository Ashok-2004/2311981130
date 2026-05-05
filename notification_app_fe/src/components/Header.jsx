import React from "react";
import { AppBar, Toolbar, Typography, IconButton, Box, Chip } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import { Log } from "../utils/log.js";

export default function Header({ onRefresh, totalCount, loading }) {
  const handleRefresh = async () => {
    await Log("frontend", "info", "component", "User triggered manual refresh");
    onRefresh();
  };

  return (
    <AppBar position="static" elevation={0} sx={{
      background: "linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(139, 92, 246, 0.08) 100%)",
      backdropFilter: "blur(20px)",
      borderBottom: "1px solid rgba(99, 102, 241, 0.15)",
    }}>
      <Toolbar sx={{ py: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexGrow: 1 }}>
          <Box sx={{
            width: 48, height: 48, borderRadius: "14px",
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 20px rgba(99, 102, 241, 0.3)",
          }}>
            <NotificationsActiveIcon sx={{ color: "#fff", fontSize: 26 }} />
          </Box>
          <Box>
            <Typography variant="h5" sx={{
              fontWeight: 700,
              background: "linear-gradient(135deg, #f1f5f9, #cbd5e1)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              letterSpacing: "-0.025em",
            }}>
              Notification Center
            </Typography>
            <Typography variant="caption" sx={{ color: "rgba(148, 163, 184, 0.8)", fontWeight: 400 }}>
              Real-time notification management dashboard
            </Typography>
          </Box>
        </Box>

        <Chip label={`${totalCount} notifications`} sx={{
          mr: 2, background: "rgba(99, 102, 241, 0.15)", color: "#818cf8",
          fontWeight: 600, fontSize: "0.8rem", border: "1px solid rgba(99, 102, 241, 0.2)",
        }} />

        <IconButton id="refresh-button" onClick={handleRefresh} disabled={loading} sx={{
          color: "#818cf8", background: "rgba(99, 102, 241, 0.1)",
          border: "1px solid rgba(99, 102, 241, 0.2)",
          "&:hover": { background: "rgba(99, 102, 241, 0.2)", transform: "rotate(180deg)" },
          transition: "all 0.4s ease",
        }}>
          <RefreshIcon />
        </IconButton>
      </Toolbar>
    </AppBar>
  );
}
