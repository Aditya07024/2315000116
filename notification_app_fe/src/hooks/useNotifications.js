import { useCallback } from "react";
import { useNotificationState } from "../state/NotificationContext";
import { fetchNotifications, fetchPriorityNotifications } from "../services/notificationService";
import { Log } from "../services/logger";

export function useNotifications() {
  const { state, dispatch, markViewed } = useNotificationState();

  const loadNotifications = useCallback(async (overrides = {}) => {
    const filter = overrides.filter !== undefined ? overrides.filter : state.filter;
    const page = overrides.page !== undefined ? overrides.page : state.page;

    dispatch({ type: "SET_LOADING", payload: true });
    await Log("info", "hook", `Loading notifications filter=${filter} page=${page}`);

    try {
      const params = { page, limit: 20 };
      if (filter && filter !== "All") params.notification_type = filter;

      const data = await fetchNotifications(params);
      dispatch({ type: "SET_NOTIFICATIONS", payload: data.notifications || [] });
      await Log("info", "hook", `Notifications loaded successfully count=${data.notifications?.length}`);
    } catch (err) {
      await Log("error", "hook", `Failed to load notifications: ${err.message}`);
      dispatch({ type: "SET_ERROR", payload: "Failed to load notifications" });
    }
  }, [state.filter, state.page]);

  const loadPriorityNotifications = useCallback(async (n = 10) => {
    dispatch({ type: "SET_PRIORITY_LOADING", payload: true });
    await Log("info", "hook", `Loading priority notifications n=${n}`);

    try {
      const data = await fetchPriorityNotifications(n);
      dispatch({ type: "SET_PRIORITY_NOTIFICATIONS", payload: data.notifications || [] });
      await Log("info", "hook", `Priority notifications loaded count=${data.notifications?.length}`);
    } catch (err) {
      await Log("error", "hook", `Failed to load priority notifications: ${err.message}`);
      dispatch({ type: "SET_PRIORITY_LOADING", payload: false });
    }
  }, []);

  const setFilter = useCallback((filter) => {
    dispatch({ type: "SET_FILTER", payload: filter });
    Log("debug", "hook", `Filter changed to ${filter}`);
  }, []);

  const setPage = useCallback((page) => {
    dispatch({ type: "SET_PAGE", payload: page });
  }, []);

  return {
    ...state,
    loadNotifications,
    loadPriorityNotifications,
    setFilter,
    setPage,
    markViewed,
  };
}
