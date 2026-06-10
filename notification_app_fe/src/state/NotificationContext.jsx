import { createContext, useContext, useReducer } from "react";
import { Log } from "../services/logger";

const NotificationContext = createContext(null);

const initialState = {
  notifications: [],
  priorityNotifications: [],
  viewedIds: new Set(),
  loading: false,
  priorityLoading: false,
  error: null,
  page: 1,
  totalLoaded: 0,
  filter: "All",
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_PRIORITY_LOADING":
      return { ...state, priorityLoading: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload, loading: false };
    case "SET_NOTIFICATIONS":
      return {
        ...state,
        notifications: action.payload,
        loading: false,
        error: null,
      };
    case "SET_PRIORITY_NOTIFICATIONS":
      return {
        ...state,
        priorityNotifications: action.payload,
        priorityLoading: false,
        error: null,
      };
    case "MARK_VIEWED":
      return {
        ...state,
        viewedIds: new Set([...state.viewedIds, action.payload]),
      };
    case "SET_PAGE":
      return { ...state, page: action.payload };
    case "SET_FILTER":
      return { ...state, filter: action.payload, page: 1, notifications: [] };
    default:
      return state;
  }
}

export function NotificationProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const markViewed = (id) => {
    if (!state.viewedIds.has(id)) {
      dispatch({ type: "MARK_VIEWED", payload: id });
      Log("debug", "state", `Notification ${id} marked as viewed`);
    }
  };

  return (
    <NotificationContext.Provider value={{ state, dispatch, markViewed }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotificationState() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotificationState must be used inside NotificationProvider");
  return ctx;
}
