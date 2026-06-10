import { useEffect } from "react";
import {
  Box, Container, Typography, CircularProgress, Alert,
  Chip, Stack, Card, CardContent, Divider, Pagination,
} from "@mui/material";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import { useNotifications } from "../hooks/useNotifications";
import { Log } from "../services/logger";

const FILTERS = ["All", "Placement", "Result", "Event"];

const TYPE_COLOR = {
  Placement: "success",
  Result: "warning",
  Event: "info",
};

function NotificationCard({ notification, viewed, onView }) {
  useEffect(() => {
    onView(notification.ID);
  }, [notification.ID, onView]);

  return (
    <Card
      variant="outlined"
      sx={{
        mb: 1.5,
        opacity: viewed ? 0.7 : 1,
        borderLeft: 4,
        borderColor: `${TYPE_COLOR[notification.Type] || "primary"}.main`,
        transition: "box-shadow 0.2s",
        "&:hover": { boxShadow: 3 },
      }}
    >
      <CardContent sx={{ py: 1.5, "&:last-child": { pb: 1.5 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
          <Box flex={1}>
            <Typography variant="body1" fontWeight={600} gutterBottom>
              {notification.Message}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip
                label={notification.Type}
                color={TYPE_COLOR[notification.Type] || "default"}
                size="small"
              />
              <Typography variant="caption" color="text.secondary">
                {new Date(notification.Timestamp).toLocaleString()}
              </Typography>
              {viewed && (
                <Typography variant="caption" color="text.disabled">
                  • Viewed
                </Typography>
              )}
            </Stack>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function NotificationsPage() {
  const {
    notifications, loading, error, filter, page,
    loadNotifications, setFilter, setPage, markViewed, viewedIds,
  } = useNotifications();

  useEffect(() => {
    Log("info", "page", `NotificationsPage mounted filter=${filter}`);
    loadNotifications({ filter, page });
  }, [filter, page]);

  useEffect(() => {
    if (notifications.length > 0) {
      console.log("notifications", notifications);
    }
  }, [notifications]);

  const handleFilterChange = (f) => {
    Log("debug", "page", `Filter changed to ${f}`);
    setFilter(f);
  };

  const handlePageChange = (_e, value) => {
    setPage(value);
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        All Notifications
      </Typography>

      <Stack direction="row" spacing={1} mb={3} flexWrap="wrap">
        {FILTERS.map((f) => (
          <Chip
            key={f}
            label={f}
            clickable
            color={filter === f ? "primary" : "default"}
            variant={filter === f ? "filled" : "outlined"}
            onClick={() => handleFilterChange(f)}
          />
        ))}
      </Stack>

      <Divider sx={{ mb: 2 }} />

      {loading && (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      )}

      {error && !loading && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!loading && !error && notifications.length === 0 && (
        <Box display="flex" flexDirection="column" alignItems="center" py={8} color="text.secondary">
          <NotificationsNoneIcon sx={{ fontSize: 56, mb: 1, opacity: 0.4 }} />
          <Typography variant="body1">No notifications found</Typography>
        </Box>
      )}

      {!loading && notifications.map((n, idx) => (
        <NotificationCard
          key={n.ID ?? idx}
          notification={n}
          viewed={viewedIds.has(n.ID)}
          onView={markViewed}
        />
      ))}

      {!loading && notifications.length > 0 && (
        <Box display="flex" justifyContent="center" mt={3}>
          <Pagination
            count={10}
            page={page}
            onChange={handlePageChange}
            color="primary"
            shape="rounded"
          />
        </Box>
      )}
    </Container>
  );
}
