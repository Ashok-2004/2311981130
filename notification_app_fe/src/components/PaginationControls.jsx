import React from "react";
import { Box, Typography, Pagination, Paper } from "@mui/material";

export default function PaginationControls({ page, totalPages, totalCount, limit, onPageChange, isPriorityView }) {
  if (isPriorityView) return null;

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalCount);

  return (
    <Paper id="pagination-controls" elevation={0} sx={{
      mt: 3, p: 2, display: "flex", alignItems: "center", justifyContent: "space-between",
      flexWrap: "wrap", gap: 2, background: "rgba(26, 32, 53, 0.85)", backdropFilter: "blur(20px)",
      borderRadius: "14px", border: "1px solid rgba(99, 102, 241, 0.1)",
    }}>
      <Typography variant="body2" sx={{ color: "#64748b", fontWeight: 400, fontSize: "0.85rem" }}>
        Showing{" "}
        <Box component="span" sx={{ color: "#94a3b8", fontWeight: 600 }}>{totalCount > 0 ? startItem : 0}–{endItem}</Box>
        {" "}of{" "}
        <Box component="span" sx={{ color: "#94a3b8", fontWeight: 600 }}>{totalCount}</Box>
        {" "}notifications
      </Typography>

      <Pagination count={totalPages} page={page} onChange={(_event, value) => onPageChange(value)}
        shape="rounded" size="medium" sx={{
          "& .MuiPaginationItem-root": {
            color: "#94a3b8", border: "1px solid rgba(99, 102, 241, 0.12)", fontWeight: 500,
            "&:hover": { background: "rgba(99, 102, 241, 0.1)" },
            "&.Mui-selected": {
              background: "rgba(99, 102, 241, 0.2)", color: "#818cf8",
              borderColor: "rgba(99, 102, 241, 0.3)",
              "&:hover": { background: "rgba(99, 102, 241, 0.25)" },
            },
          },
        }} />
    </Paper>
  );
}
