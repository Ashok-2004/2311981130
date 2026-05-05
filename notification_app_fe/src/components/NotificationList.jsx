import React from "react";
import { Box, Typography, CircularProgress, Alert, Paper } from "@mui/material";
import InboxIcon from "@mui/icons-material/Inbox";
import NotificationCard from "./NotificationCard.jsx";

export default function NotificationList({ notifications, loading, error, isPriorityView }) {
  if (loading) {
    return (
      <Box id="loading-state" sx={{
        display: "flex", flexDirection: "column", alignItems: "center",
        justifyContent: "center", py: 8, gap: 2,
      }}>
        <CircularProgress size={48} sx={{ color: "#6366f1", "& .MuiCircularProgress-circle": { strokeLinecap: "round" } }} />
        <Typography variant="body2" sx={{ color: "#64748b", fontWeight: 500 }}>Loading notifications...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert id="error-state" severity="error" sx={{
        mb: 2, background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)",
        color: "#fca5a5", borderRadius: "12px", "& .MuiAlert-icon": { color: "#ef4444" },
      }}>{error}</Alert>
    );
  }

  if (!notifications || notifications.length === 0) {
    return (
      <Paper id="empty-state" elevation={0} sx={{
        display: "flex", flexDirection: "column", alignItems: "center",
        justifyContent: "center", py: 8, background: "rgba(26, 32, 53, 0.5)",
        borderRadius: "16px", border: "1px solid rgba(99, 102, 241, 0.1)",
      }}>
        <InboxIcon sx={{ fontSize: 56, color: "#334155", mb: 2 }} />
        <Typography variant="h6" sx={{ color: "#64748b", fontWeight: 600, mb: 0.5 }}>No notifications found</Typography>
        <Typography variant="body2" sx={{ color: "#475569" }}>
          {isPriorityView ? "No priority notifications available" : "Try changing your filters or refresh the page"}
        </Typography>
      </Paper>
    );
  }

  return (
    <Box id="notification-list">
      {isPriorityView && (
        <Box sx={{
          display: "flex", alignItems: "center", gap: 1, mb: 2, p: 1.5, borderRadius: "10px",
          background: "rgba(245, 158, 11, 0.08)", border: "1px solid rgba(245, 158, 11, 0.15)",
        }}>
          <Typography variant="body2" sx={{ color: "#fbbf24", fontWeight: 600 }}>
            ⭐ Top 10 Priority Notifications
          </Typography>
          <Typography variant="caption" sx={{ color: "#92743a" }}>
            — Sorted by: Placement → Result → Event, then by latest timestamp
          </Typography>
        </Box>
      )}

      {notifications.map((notification, index) => (
        <NotificationCard
          key={notification.id || notification._id || notification.ID || index}
          notification={notification}
          index={index}
        />
      ))}
    </Box>
  );
}
