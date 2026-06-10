import { useEffect } from "react";
import {
  Box, Container, Typography, CircularProgress, Alert,
  Chip, Stack, Card, CardContent, Divider,
} from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import { useNotifications } from "../hooks/useNotifications";
import { Log } from "../services/logger";

const TYPE_COLOR = {
  Placement: "success",
  Result: "warning",
  Event: "info",
};

const TYPE_WEIGHT_LABEL = {
  Placement: "High Priority",
  Result: "Medium Priority",
  Event: "Low Priority",
};

function PriorityCard({ notification, rank }) {
  return (
    <Card
      variant="outlined"
      sx={{
        mb: 1.5,
        border: 2,
        borderColor: `${TYPE_COLOR[notification.Type] || "primary"}.main`,
        transition: "box-shadow 0.2s",
        "&:hover": { boxShadow: 3 },
        background: rank === 1
          ? "linear-gradient(90deg, rgba(255,193,7,0.07) 0%, transparent 100%)"
          : undefined,
      }}
    >
      <CardContent sx={{ py: 1.5, "&:last-child": { pb: 1.5 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
          <Box flex={1}>
            <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
              {rank <= 3 && (
                <StarIcon
                  sx={{ fontSize: 16, color: rank === 1 ? "warning.main" : "action.disabled" }}
                />
              )}
              <Typography variant="body1" fontWeight={600}>
                {notification.Message}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip
                label={notification.Type}
                color={TYPE_COLOR[notification.Type] || "default"}
                size="small"
              />
              <Chip
                label={TYPE_WEIGHT_LABEL[notification.Type] || "Normal"}
                size="small"
                variant="outlined"
                sx={{ fontSize: "0.7rem" }}
              />
              <Typography variant="caption" color="text.secondary">
                {new Date(notification.Timestamp).toLocaleString()}
              </Typography>
            </Stack>
          </Box>
          <Typography
            variant="caption"
            color="text.disabled"
            sx={{ whiteSpace: "nowrap", mt: 0.5 }}
          >
            #{rank}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function PriorityInboxPage() {
  const { priorityNotifications, priorityLoading, error, loadPriorityNotifications } =
    useNotifications();

  const uniqueNotifications = Array.from(
    new Map(priorityNotifications.map((n) => [n.ID, n])).values()
  );

  useEffect(() => {
    Log("info", "page", "PriorityInboxPage mounted");
    loadPriorityNotifications(10);
  }, []);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Stack direction="row" spacing={1} alignItems="center" mb={1}>
        <StarIcon color="warning" />
        <Typography variant="h5" fontWeight={700}>
          Priority Inbox
        </Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Top notifications ranked by type weight and recency.
        Placement &gt; Result &gt; Event.
      </Typography>

      <Divider sx={{ mb: 2 }} />

      {priorityLoading && (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress color="warning" />
        </Box>
      )}

      {error && !priorityLoading && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!priorityLoading && !error && uniqueNotifications.length === 0 && (
        <Box display="flex" flexDirection="column" alignItems="center" py={8} color="text.secondary">
          <StarIcon sx={{ fontSize: 56, mb: 1, opacity: 0.3 }} />
          <Typography variant="body1">No priority notifications yet</Typography>
        </Box>
      )}

      {!priorityLoading &&
        uniqueNotifications.map((n, idx) => (
          <PriorityCard
            key={n.ID}
            notification={n}
            rank={idx + 1}
          />
        ))}
    </Container>
  );
}
