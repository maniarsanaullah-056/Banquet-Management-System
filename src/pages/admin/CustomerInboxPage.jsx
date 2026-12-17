import { useEffect, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Rating, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import { RefreshCw } from 'lucide-react';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import { loadCustomerInbox, moderateReview } from '../../services/customerInbox';
import { storage, STORAGE_KEYS } from '../../services/localStorage';
import { formatDate } from '../../utils/formatters';

export default function CustomerInboxPage() {
  const [tab, setTab] = useState('messages');
  const [entries, setEntries] = useState(null);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState('');
  const [moderation, setModeration] = useState(null);
  const [moderationError, setModerationError] = useState('');
  const [saving, setSaving] = useState(false);

  const openModeration = (entry) => {
    setModerationError('');
    setModeration({ entry, approved: entry.reviewStatus !== 'approved', text: entry.publicReviewText ?? entry.message ?? '' });
  };

  const saveModeration = async () => {
    if (!moderation || saving) return;
    setSaving(true);
    setModerationError('');
    try {
      const { review } = await moderateReview(moderation.entry.id,
        moderation.approved ? { approved: true, text: moderation.text } : { approved: false });
      setEntries((current) => current && {
        ...current, list: current.list.map((entry) => entry.id === review.id ? review : entry),
      });
      setModeration(null);
    } catch (failure) {
      setModerationError(failure.message || 'Could not update review visibility.');
    } finally {
      setSaving(false);
    }
  };
  const [legacy] = useState(() => storage.getCollection(STORAGE_KEYS.CONTACT_MESSAGES)
    .filter((entry) => entry && typeof entry.message === 'string')
    .map((entry) => ({ ...entry, type: 'messages', legacy: true })));

  useEffect(() => {
    const controller = new AbortController();
    loadCustomerInbox(controller.signal)
      .then((inbox) => { if (!controller.signal.aborted) setEntries({ revision, list: inbox.entries }); })
      .catch((failure) => { if (!controller.signal.aborted) setError({ revision, message: failure.message }); });
    return () => controller.abort();
  }, [revision]);

  const currentError = error?.revision === revision ? error.message : '';
  const working = entries?.revision !== revision && !currentError;
  const rows = [...(entries?.list || []), ...legacy]
    .filter((entry) => entry.type === tab)
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

  return (
    <Box>
      <PageHeader title="Customer Inbox" subtitle="Read private messages and choose which guest reviews appear on the public website." />
      <Stack spacing={2.5}>
        <Card>
          <CardContent>
            <Button
              variant="contained" disabled={working}
              startIcon={<RefreshCw size={16} />} onClick={() => setRevision((version) => version + 1)}
            >
              {working ? 'Loading…' : 'Refresh Inbox'}
            </Button>
            {currentError && <Alert severity="error" sx={{ mt: 2 }}>{currentError}</Alert>}
          </CardContent>
        </Card>
        <Tabs value={tab} onChange={(_, value) => setTab(value)} aria-label="Inbox sections">
          <Tab value="messages" label="Contact Messages" />
          <Tab value="feedback" label="Feedback & Ratings" />
        </Tabs>
        {rows.length === 0 && (
          <EmptyState
            title={tab === 'messages' ? 'No messages to display' : 'No feedback to display'}
            description={working ? 'Checking for customer submissions.' : 'New customer submissions will appear here.'}
          />
        )}
        {rows.map((entry, index) => (
          <Card key={entry.legacy ? `local-${entry.id}-${index}` : entry.id}>
            <CardContent>
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1}>
                <Typography variant="h6">{entry.name}</Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  {entry.legacy && <Chip label="Saved on this browser" size="small" />}
                  <Typography variant="body2" color="text.secondary">{formatDate(entry.createdAt, 'DD MMM YYYY, h:mm A')}</Typography>
                </Stack>
              </Stack>
              {entry.phone && <Typography variant="body2" color="text.secondary">{entry.phone}</Typography>}
              {entry.email && <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>{entry.email}</Typography>}
              {entry.rating && <Rating value={entry.rating} readOnly size="small" sx={{ mt: 1 }} />}
              {entry.type === 'feedback' && !entry.legacy && (
                <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1} sx={{ mt: 1 }}>
                  <Chip size="small" color={entry.reviewStatus === 'approved' ? 'success' : 'default'}
                    label={entry.reviewStatus === 'approved' ? 'Published' : entry.reviewStatus === 'hidden' ? 'Hidden' : 'Pending approval'} />
                  <Button size="small" onClick={() => openModeration(entry)} disabled={working}>
                    {entry.reviewStatus === 'approved' ? 'Unpublish' : 'Approve & publish'}
                  </Button>
                </Stack>
              )}
              {entry.message && <Typography sx={{ mt: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{entry.message}</Typography>}
            </CardContent>
          </Card>
        ))}
      </Stack>
      <Dialog open={Boolean(moderation)} onClose={saving ? undefined : () => setModeration(null)} fullWidth maxWidth="sm">
        <DialogTitle>{moderation?.approved ? 'Approve and publish review' : 'Unpublish review'}</DialogTitle>
        <DialogContent dividers>
          {moderationError && <Alert severity="error" sx={{ mb: 2 }}>{moderationError}</Alert>}
          {moderation?.approved ? (
            <Stack spacing={2}>
              <Typography>Stars, the original submission date and time, and the comment below become public. A guest name appears only if the guest opted in. Remove other personal details before publishing.</Typography>
              <Rating value={moderation.entry.rating} readOnly />
              <TextField label="Public comment" multiline minRows={3} fullWidth
                slotProps={{ htmlInput: { maxLength: 2000 } }}
                value={moderation.text} onChange={(event) => setModeration({ ...moderation, text: event.target.value })} />
            </Stack>
          ) : <Typography>The review will be hidden from the website but kept in the inbox.</Typography>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModeration(null)} disabled={saving}>Cancel</Button>
          <Button variant="contained" onClick={saveModeration} disabled={saving}>
            {saving ? 'Saving…' : moderation?.approved ? 'Publish review' : 'Unpublish review'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
