import { useMemo, useState } from 'react';
import {
  Box, Button, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Stack, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TextField, Typography, Chip,
} from '@mui/material';
import { Plus, Receipt } from 'lucide-react';
import dayjs from 'dayjs';
import { useData } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import { getBookingFinancials } from '../../utils/calculations';
import { formatCurrency, formatDate } from '../../utils/formatters';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import EmptyState from '../../components/common/EmptyState';

const methods = ['Cash', 'Bank Transfer', 'Online Payment'];
const types = ['advance', 'partial', 'final', 'payment', 'refund'];

export default function PaymentsPage() {
  const { bookings, payments, addPayment, deletePayment } = useData();
  const { notify } = useNotification();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ bookingId: '', amount: '', method: 'Cash', type: 'advance', date: dayjs().format('YYYY-MM-DD'), reference: '', notes: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const bookingOptions = useMemo(() => bookings.filter((b) => b.status !== 'cancelled'), [bookings]);

  const rows = useMemo(() => {
    return bookingOptions.map((b) => ({ booking: b, fin: getBookingFinancials(b, payments) }))
      .sort((a, b) => b.fin.remaining - a.fin.remaining || dayjs(b.booking.eventDate).valueOf() - dayjs(a.booking.eventDate).valueOf());
  }, [bookingOptions, payments]);

  const totals = useMemo(() => {
    const received = payments.filter((p) => p.type !== 'refund').reduce((s, p) => s + Number(p.amount || 0), 0);
    const outstanding = rows.reduce((s, r) => s + r.fin.remaining, 0);
    return { received, outstanding, count: payments.length };
  }, [payments, rows]);

  const openDialog = (bookingId = '', type = 'advance') => {
    setForm({ bookingId, amount: '', method: 'Cash', type, date: dayjs().format('YYYY-MM-DD'), reference: '', notes: '' });
    setError('');
    setOpen(true);
  };

  const save = async () => {
    if (saving) return;
    setError('');
    if (!form.bookingId) return setError('Please select a booking.');
    if (!form.amount || Number(form.amount) <= 0) return setError('Amount must be greater than 0.');
    setSaving(true);
    try {
      await addPayment(form);
      notify(form.type === 'refund' ? 'Refund recorded successfully.' : 'Payment recorded successfully.');
      setOpen(false);
    } catch (err) {
      setError(err.message || 'Failed to record payment.');
    } finally {
      setSaving(false);
    }
  };

  const selectedBooking = bookings.find((b) => b.id === form.bookingId);
  const selectedFin = selectedBooking ? getBookingFinancials(selectedBooking, payments) : null;
  const isRefund = form.type === 'refund';

  const changePaymentType = (type) => {
    const bookingId = type !== 'refund' && selectedBooking?.status === 'cancelled' ? '' : form.bookingId;
    setForm({ ...form, type, bookingId });
    setError('');
  };

  const removePayment = async (id) => {
    try {
      await deletePayment(id);
      notify('Payment deleted.');
    } catch (err) {
      notify(err.message || 'Failed to delete payment.', 'error');
    }
  };

  return (
    <Box>
      <PageHeader
        title="Payments"
        subtitle="Record payments and refunds. Balances update automatically."
        action={<Button variant="contained" startIcon={<Plus size={18} />} onClick={() => openDialog()}>Record Payment</Button>}
      />

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}><Card><CardContent sx={{ p: 2.5 }}><Typography variant="body2" color="text.secondary">Total Received</Typography><Typography variant="h5" sx={{ fontWeight: 800, color: 'success.main' }}>{formatCurrency(totals.received)}</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 4 }}><Card><CardContent sx={{ p: 2.5 }}><Typography variant="body2" color="text.secondary">Outstanding Balance</Typography><Typography variant="h5" sx={{ fontWeight: 800, color: 'warning.main' }}>{formatCurrency(totals.outstanding)}</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 4 }}><Card><CardContent sx={{ p: 2.5 }}><Typography variant="body2" color="text.secondary">Payment Transactions</Typography><Typography variant="h5" sx={{ fontWeight: 800 }}>{totals.count}</Typography></CardContent></Card></Grid>
      </Grid>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Booking Balances</Typography>
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 860 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Reference</TableCell>
                  <TableCell>Customer</TableCell>
                  <TableCell>Event Date</TableCell>
                  <TableCell>Total</TableCell>
                  <TableCell>Paid</TableCell>
                  <TableCell>Remaining</TableCell>
                  <TableCell>Payment Status</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map(({ booking: b, fin }) => (
                  <TableRow key={b.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{b.reference}</TableCell>
                    <TableCell>{b.customerName}</TableCell>
                    <TableCell>{formatDate(b.eventDate)}</TableCell>
                    <TableCell>{formatCurrency(fin.total)}</TableCell>
                    <TableCell sx={{ color: 'success.main', fontWeight: 600 }}>{formatCurrency(fin.paid)}</TableCell>
                    <TableCell sx={{ color: fin.remaining > 0 ? 'warning.main' : 'text.secondary', fontWeight: 600 }}>{formatCurrency(fin.remaining)}</TableCell>
                    <TableCell><StatusChip status={fin.paymentStatus} type="payment" /></TableCell>
                    <TableCell align="right">
                      {fin.remaining <= 0 && fin.paid > 0 ? (
                        <Button size="small" variant="outlined" onClick={() => openDialog(b.id, 'refund')}>Record Refund</Button>
                      ) : (
                        <Button size="small" variant="outlined" onClick={() => openDialog(b.id)} disabled={fin.remaining <= 0}>Add Payment</Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {rows.length === 0 && <TableRow><TableCell colSpan={8} sx={{ py: 5, textAlign: 'center', color: 'text.secondary' }}>No bookings available.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Payment History</Typography>
          {payments.length === 0 ? (
            <EmptyState title="No payments recorded" description="Record an advance or payment to see history here." icon={<Receipt size={28} />} />
          ) : (
            <TableContainer sx={{ overflowX: 'auto' }}>
              <Table size="small" sx={{ minWidth: 860 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Booking Ref</TableCell>
                    <TableCell>Customer</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Method</TableCell>
                    <TableCell>Reference</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell align="right">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[...payments].sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf()).map((p) => {
                    const b = bookings.find((x) => x.id === p.bookingId);
                    return (
                      <TableRow key={p.id} hover>
                        <TableCell>{formatDate(p.date)}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{b?.reference || '-'}</TableCell>
                        <TableCell>{b?.customerName || 'Unknown'}</TableCell>
                        <TableCell><Chip label={p.type} size="small" variant="outlined" sx={{ textTransform: 'capitalize' }} /></TableCell>
                        <TableCell>{p.method}</TableCell>
                        <TableCell>{p.reference || '-'}</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: p.type === 'refund' ? 'error.main' : 'success.main' }}>{p.type === 'refund' ? '-' : ''}{formatCurrency(p.amount)}</TableCell>
                        <TableCell align="right"><Button size="small" color="error" onClick={() => removePayment(p.id)}>Delete</Button></TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Record Payment</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField select label="Payment Type" value={form.type} onChange={(e) => changePaymentType(e.target.value)} fullWidth>
              {types.map((t) => <MenuItem key={t} value={t} sx={{ textTransform: 'capitalize' }}>{t}</MenuItem>)}
            </TextField>
            <TextField select label="Booking *" value={form.bookingId} onChange={(e) => setForm({ ...form, bookingId: e.target.value })} fullWidth>
              {(isRefund ? bookings : bookingOptions).map((b) => {
                const fin = getBookingFinancials(b, payments);
                const balanceLabel = isRefund ? 'Refundable' : 'Remaining';
                const balance = isRefund ? Math.max(fin.paid, 0) : fin.remaining;
                return <MenuItem key={b.id} value={b.id}>{b.reference} — {b.customerName} ({balanceLabel}: {formatCurrency(balance)})</MenuItem>;
              })}
            </TextField>
            {selectedFin && (
              <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'action.hover' }}>
                <Typography variant="body2">Total: <b>{formatCurrency(selectedFin.total)}</b> • Paid: <b>{formatCurrency(selectedFin.paid)}</b> • Remaining: <b>{formatCurrency(selectedFin.remaining)}</b></Typography>
              </Box>
            )}
            <TextField label="Amount (PKR) *" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} fullWidth />
            <TextField select label="Payment Method" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} fullWidth>
              {methods.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
            </TextField>
            <TextField label="Payment Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} InputLabelProps={{ shrink: true }} fullWidth />
            <TextField label="Transaction Reference" value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} fullWidth />
            <TextField label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} fullWidth multiline minRows={2} />
            {error && <Typography color="error" variant="body2">{error}</Typography>}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={save} variant="contained" disabled={saving}>{isRefund ? 'Save Refund' : 'Save Payment'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
