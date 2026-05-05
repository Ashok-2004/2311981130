import { useState, useEffect, useMemo, useCallback } from "react";
import { fetchNotifications, fetchTopNotifications } from "../api/notificationApi.js";
import { Log } from "../utils/log.js";

export function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [topNotifications, setTopNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [isPriorityView, setIsPriorityView] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await Log("frontend", "info", "hook", "Loading notifications...");

      const response = await fetchNotifications();

      let data = [];
      if (Array.isArray(response)) {
        data = response;
      } else if (response && Array.isArray(response.data)) {
        data = response.data;
      } else if (response && response.data && Array.isArray(response.data.notifications)) {
        data = response.data.notifications;
      }

      setNotifications(data);
      await Log("frontend", "info", "hook", `Loaded ${data.length} notifications successfully`);
    } catch (err) {
      const errorMsg = err.message || "Unknown error occurred";
      setError(errorMsg);
      await Log("frontend", "error", "hook", `Failed to load notifications: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTopNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await Log("frontend", "info", "hook", "Loading top priority notifications...");

      const response = await fetchTopNotifications();

      let data = [];
      if (Array.isArray(response)) {
        data = response;
      } else if (response && Array.isArray(response.data)) {
        data = response.data;
      }

      setTopNotifications(data);
      await Log("frontend", "info", "hook", `Loaded ${data.length} top notifications`);
    } catch (err) {
      const errorMsg = err.message || "Unknown error occurred";
      setError(errorMsg);
      await Log("frontend", "error", "hook", `Failed to load top notifications: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    loadTopNotifications();
  }, [loadNotifications, loadTopNotifications]);

  const filteredNotifications = useMemo(() => {
    if (filter === "all") return notifications;
    return notifications.filter((n) => {
      const nType = (n.type || n.Type || "").toLowerCase();
      return nType === filter.toLowerCase();
    });
  }, [notifications, filter]);

  const paginatedNotifications = useMemo(() => {
    const startIndex = (page - 1) * limit;
    return filteredNotifications.slice(startIndex, startIndex + limit);
  }, [filteredNotifications, page, limit]);

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredNotifications.length / limit));
  }, [filteredNotifications.length, limit]);

  useEffect(() => {
    setPage(1);
  }, [filter]);

  const displayData = isPriorityView ? topNotifications : paginatedNotifications;

  return {
    notifications: displayData,
    allNotifications: notifications,
    totalCount: filteredNotifications.length,
    totalPages,
    loading,
    error,
    filter,
    page,
    limit,
    isPriorityView,
    setFilter,
    setPage,
    setLimit,
    setIsPriorityView,
    refresh: loadNotifications
  };
}
