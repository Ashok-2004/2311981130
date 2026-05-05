import React from "react";
import { Box, Typography, Chip, Paper } from "@mui/material";
import EventIcon from "@mui/icons-material/Event";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import WorkIcon from "@mui/icons-material/Work";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

const TYPE_CONFIG = {
  event: {
    gradient: "linear-gradient(135deg, #f59e0b, #fbbf24)",
    bgAlpha: "rgba(245, 158, 11, 0.08)", borderAlpha: "rgba(245, 158, 11, 0.2)",
    color: "#fbbf24", icon: EventIcon, label: "Event"
  },
  result: {
    gradient: "linear-gradient(135deg, #10b981, #34d399)",
    bgAlpha: "rgba(16, 185, 129, 0.08)", borderAlpha: "rgba(16, 185, 129, 0.2)",
    color: "#34d399", icon: EmojiEventsIcon, label: "Result"
  },
  placement: {
    gradient: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    bgAlpha: "rgba(99, 102, 241, 0.08)", borderAlpha: "rgba(99, 102, 241, 0.2)",
    color: "#818cf8", icon: WorkIcon, label: "Placement"
  }
};

const DEFAULT_CONFIG = {
  gradient: "linear-gradient(135deg, #64748b, #94a3b8)",
  bgAlpha: "rgba(100, 116, 139, 0.08)", borderAlpha: "rgba(100, 116, 139, 0.2)",
  color: "#94a3b8", icon: EventIcon, label: "Other"
};

function formatTimestamp(timestamp) {
  if (!timestamp) return "N/A";
  try {
    const date = new Date(timestamp);
    return date.toLocaleString("en-IN", {
      year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit", hour12: true
    });
  } catch {
    return timestamp;
  }
}

export default function NotificationCard({ notification, index }) {
  const type = (notification.type || notification.Type || "").toLowerCase();
  const config = TYPE_CONFIG[type] || DEFAULT_CONFIG;
  const IconComponent = config.icon;

  return (
    <Paper id={`notification-card-${index}`} elevation={0} sx={{
      p: 0, mb: 1.5, background: config.bgAlpha, borderRadius: "14px",
      border: `1px solid ${config.borderAlpha}`, overflow: "hidden",
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      animation: `fadeInUp 0.4s ease ${index * 0.05}s both`,
      "@keyframes fadeInUp": {
        from: { opacity: 0, transform: "translateY(15px)" },
        to: { opacity: 1, transform: "translateY(0)" }
      },
      "&:hover": {
        transform: "translateY(-2px)", borderColor: config.color,
        boxShadow: `0 8px 30px ${config.bgAlpha}`,
      },
    }}>
      <Box sx={{ display: "flex", alignItems: "stretch" }}>
        <Box sx={{ width: 4, background: config.gradient, flexShrink: 0 }} />
        <Box sx={{ flex: 1, p: 2, display: "flex", alignItems: "center", gap: 2 }}>
          <Box sx={{
            width: 42, height: 42, borderRadius: "12px", background: config.bgAlpha,
            border: `1px solid ${config.borderAlpha}`,
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            <IconComponent sx={{ color: config.color, fontSize: 22 }} />
          </Box>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body1" sx={{
              color: "#f1f5f9", fontWeight: 500, fontSize: "0.9rem", lineHeight: 1.5,
              overflow: "hidden", textOverflow: "ellipsis",
              display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
            }}>
              {notification.message || notification.Message || "No message available"}
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.8 }}>
              <AccessTimeIcon sx={{ fontSize: 13, color: "#64748b" }} />
              <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 400, fontSize: "0.75rem" }}>
                {formatTimestamp(notification.timestamp || notification.Timestamp || notification.createdAt)}
              </Typography>
            </Box>
          </Box>

          <Chip label={config.label} size="small" sx={{
            background: config.bgAlpha, color: config.color, fontWeight: 600, fontSize: "0.7rem",
            border: `1px solid ${config.borderAlpha}`, flexShrink: 0,
            textTransform: "uppercase", letterSpacing: "0.05em",
          }} />
        </Box>
      </Box>
    </Paper>
  );
}
