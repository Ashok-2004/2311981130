import React from "react";
import {
  Box, ToggleButton, ToggleButtonGroup, FormControl,
  InputLabel, Select, MenuItem, Switch, FormControlLabel, Typography, Paper
} from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import StarIcon from "@mui/icons-material/Star";
import { Log } from "../utils/log.js";

const FILTER_OPTIONS = [
  { value: "all", label: "All", color: "#818cf8" },
  { value: "event", label: "Event", color: "#f59e0b" },
  { value: "result", label: "Result", color: "#10b981" },
  { value: "placement", label: "Placement", color: "#6366f1" }
];

export default function FilterBar({ filter, onFilterChange, limit, onLimitChange, isPriorityView, onPriorityToggle }) {
  const handleFilterChange = async (_event, newFilter) => {
    if (newFilter !== null) {
      await Log("frontend", "info", "component", `Filter changed to: ${newFilter}`);
      onFilterChange(newFilter);
    }
  };

  const handleLimitChange = async (event) => {
    const newLimit = event.target.value;
    await Log("frontend", "info", "component", `Page limit changed to: ${newLimit}`);
    onLimitChange(newLimit);
  };

  const handlePriorityToggle = async () => {
    const newState = !isPriorityView;
    await Log("frontend", "info", "component", `Priority view toggled: ${newState}`);
    onPriorityToggle(newState);
  };

  return (
    <Paper id="filter-bar" elevation={0} sx={{
      p: 2.5, mb: 3, background: "rgba(26, 32, 53, 0.85)", backdropFilter: "blur(20px)",
      borderRadius: "16px", border: "1px solid rgba(99, 102, 241, 0.12)",
      display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2.5,
    }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <FilterListIcon sx={{ color: "#818cf8", fontSize: 20 }} />
        <Typography variant="subtitle2" sx={{
          color: "#94a3b8", fontWeight: 600, textTransform: "uppercase", fontSize: "0.7rem", letterSpacing: "0.08em"
        }}>Filters</Typography>
      </Box>

      <ToggleButtonGroup value={filter} exclusive onChange={handleFilterChange} size="small" disabled={isPriorityView} sx={{
        "& .MuiToggleButton-root": {
          color: "#94a3b8", border: "1px solid rgba(99, 102, 241, 0.15)",
          textTransform: "none", fontWeight: 500, fontSize: "0.8rem", px: 2, py: 0.6,
          "&.Mui-selected": {
            background: "rgba(99, 102, 241, 0.15)", color: "#818cf8",
            borderColor: "rgba(99, 102, 241, 0.3)",
            "&:hover": { background: "rgba(99, 102, 241, 0.2)" },
          },
          "&:hover": { background: "rgba(99, 102, 241, 0.08)" },
        },
      }}>
        {FILTER_OPTIONS.map((opt) => (
          <ToggleButton key={opt.value} value={opt.value} id={`filter-${opt.value}`}>
            <Box sx={{ width: 8, height: 8, borderRadius: "50%", background: opt.color, mr: 1 }} />
            {opt.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      <Box sx={{ flexGrow: 1 }} />

      <FormControlLabel
        control={
          <Switch id="priority-toggle" checked={isPriorityView} onChange={handlePriorityToggle} sx={{
            "& .MuiSwitch-switchBase.Mui-checked": { color: "#f59e0b" },
            "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#f59e0b" },
          }} />
        }
        label={
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <StarIcon sx={{ fontSize: 16, color: isPriorityView ? "#f59e0b" : "#64748b" }} />
            <Typography variant="body2" sx={{ color: isPriorityView ? "#f59e0b" : "#94a3b8", fontWeight: 500 }}>
              Top 10 Priority
            </Typography>
          </Box>
        }
      />

      <FormControl size="small" disabled={isPriorityView} sx={{
        minWidth: 100,
        "& .MuiOutlinedInput-root": {
          color: "#94a3b8", fontSize: "0.85rem",
          "& fieldset": { borderColor: "rgba(99, 102, 241, 0.15)" },
          "&:hover fieldset": { borderColor: "rgba(99, 102, 241, 0.3)" },
          "&.Mui-focused fieldset": { borderColor: "#6366f1" },
        },
        "& .MuiInputLabel-root": { color: "#64748b", fontSize: "0.85rem" },
      }}>
        <InputLabel id="limit-label">Per Page</InputLabel>
        <Select labelId="limit-label" id="limit-select" value={limit} label="Per Page" onChange={handleLimitChange}
          MenuProps={{ PaperProps: { sx: {
            background: "#1a2035", border: "1px solid rgba(99, 102, 241, 0.15)",
            "& .MuiMenuItem-root": {
              color: "#94a3b8", "&:hover": { background: "rgba(99, 102, 241, 0.1)" },
              "&.Mui-selected": { background: "rgba(99, 102, 241, 0.15)" },
            },
          }}}}>
          <MenuItem value={5}>5</MenuItem>
          <MenuItem value={10}>10</MenuItem>
          <MenuItem value={20}>20</MenuItem>
          <MenuItem value={50}>50</MenuItem>
        </Select>
      </FormControl>
    </Paper>
  );
}
