import { useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Chip, Rating, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import { RefreshCw } from 'lucide-react';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import { loadCustomerInbox } from '../../services/customerInbox';
import { storage, STORAGE_KEYS } from '../../services/localStorage';
import { formatDate } from '../../utils/formatters';

export default function CustomerInboxPage() {
  const [tab, setTab] = useState('messages');
  const [entries, setEntries] = useState(null);
  const [password, setPassword] = useState('');
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const [legacy] = useState(() => storage.getCollection(STORAGE_KEYS.CONTACT_MESSAGES)
    .filter((entry) => entry && typeof entry.message === 'string')
    .map((entry) => ({ ...entry, type: 'messages', legacy: true })));

  const refresh = async (event) => {
    event.preventDefault();
    setError('');
    setWorking(true);
    try {
      const inbox = await loadCustomerInbox(password);
      setEntries(inbox.entries);
    } catch (failure) {
      setEntries(null);
      setError(failure.message);
    } finally {
      setWorking(false);
    }
  };

  const rows = [...(entries || []), ...legacy]
    .filter((entry) => entry.type === tab)
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

  return (
    <Box>
      <PageHeader title="Customer Inbox" subtitle="Read contact messages and customer ratings." />
      <Stack spacing={2.5}>
        <Card>
          <CardContent>
            <Stack component="form" direction={{ xs: 'column', sm: 'row' }} spacing={2} onSubmit={refresh}>
              {entries === null && (
                <TextField
                  required type="password" label="Inbox Password" value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="off" size="small"
                />
              )}
              <Button
                type="submit" variant="contained" disabled={working}
                startIcon={entries !== null ? <RefreshCw size={16} /> : undefined}
              >
                {working ? 'Loading…' : entries === null ? 'Open Shared Inbox' : 'Refresh Inbox'}
              </Button>
            </Stack>
            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
          </CardContent>
        </Card>
        <Tabs value={tab} onChange={(_, value) => setTab(value)} aria-label="Inbox sections">
          <Tab value="messages" label="Contact Messages" />
          <Tab value="feedback" label="Feedback & Ratings" />
        </Tabs>
        {rows.length === 0 && (
          <EmptyState
            title={tab === 'messages' ? 'No messages to display' : 'No feedback to display'}
            description={entries === null ? 'Open the shared inbox to check for customer submissions.' : 'New customer submissions will appear here.'}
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
              {entry.message && <Typography sx={{ mt: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{entry.message}</Typography>}
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
