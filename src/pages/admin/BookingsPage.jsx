import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Box, Button, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, InputAdornment,
  MenuItem, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography, TablePagination,
} from '@mui/material';
import { Search, Eye, Pencil, CheckCircle2, XCircle, BadgeCheck, Trash2, Plus, RefreshCw } from 'lucide-react';
import dayjs from 'dayjs';
import { useData } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import { getBookingFinancials } from '../../utils/calculations';
import EventTimeField from '../../components/common/EventTimeField';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters';
import { validateBooking } from '../../utils/validation';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { bookingCompletionError } from '../../utils/bookingCompletion';

const statusOptions = ['all', 'pending', 'confirmed', 'cancelled', 'completed'];

export default function BookingsPage() {
  const { bookings, halls, payments, updateBooking, updateBookingStatus, deleteBooking, addBooking, refresh } = useData();
  const { notify } = useNotification();
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [hallFilter, setHallFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [view, setView] = useState(null);
  const [edit, setEdit] = useState(null);
  const [working, setWorking] = useState(false);
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState({ open: false, action: null, booking: null });

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => { if (document.visibilityState === 'visible') void refresh(); }, 15_000);
    const onFocus = () => void refresh();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [refresh]);

  useEffect(() => {
    const s = searchParams.get('status') || 'all';
    setStatusFilter(s);
    setPage(0);
  }, [searchParams]);

  const filtered = useMemo(() => {
    return bookings
      .filter((b) => {
        const matchQ = !q || [b.reference, b.customerName, b.phone, b.hallName, b.eventType].join(' ').toLowerCase().includes(q.toLowerCase());
        const matchHall = hallFilter === 'all' || b.hallId === hallFilter;
        const matchStatus = statusFilter === 'all' || b.status === statusFilter;
        return matchQ && matchHall && matchStatus;
      })
      .sort((a, b) => dayjs(b.createdAt).valueOf() - dayjs(a.createdAt).valueOf());
  }, [bookings, q, hallFilter, statusFilter]);

  const paged = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const openEdit = (booking) => {
    setEdit({ ...booking });
    setErrors({});
  };

  const openCreate = () => {
    setEdit({
      customerName: '', phone: '', email: '', eventType: 'Wedding Reception', hallId: halls[0]?.id || '', eventDate: dayjs().format('YYYY-MM-DD'),
      startTime: '18:00', endTime: '22:00', guestCount: 100, totalAmount: halls[0]?.pricePerEvent || 0,
      foodRequirements: '', cateringRequirements: '', decorationRequirements: '', stageRequirements: '', parkingRequirements: '', specialInstructions: '', status: 'pending',
      isNew: true,
    });
    setErrors({});
  };

  const saveEdit = async () => {
    if (edit.status === 'completed') {
      const existing = bookings.find((b) => b.id === edit.id);
      if (existing?.status !== 'completed') {
        const issue = bookingCompletionError(existing);
        if (issue || existing.eventDate !== edit.eventDate) {
          notify(issue || 'Save the new event date before marking this booking completed.', 'error');
          return;
        }
      }
    }
    const hall = halls.find((h) => h.id === edit.hallId);
    const { valid, errors: next } = validateBooking(edit, { hall, bookings: edit.status === 'confirmed' ? bookings : [], ignoreId: edit.isNew ? null : edit.id });
    setErrors(next);
    if (!valid || working) return;
    setWorking(true);
    try {
      if (edit.isNew) {
        await addBooking(edit);
        notify('Booking created.');
      } else {
        await updateBooking(edit.id, edit);
        notify('Booking updated.');
      }
      setEdit(null);
    } catch (err) {
      notify(err.message || 'Failed to save booking.', 'error');
    } finally {
      setWorking(false);
    }
  };

  const doAction = async () => {
    const { action, booking } = confirm;
    if (!action || !booking || working) return;
    if (action === 'complete') {
      const issue = bookingCompletionError(booking);
      if (issue) {
        setConfirm({ open: false, action: null, booking: null });
        notify(issue, 'error');
        return;
      }
    }
    setWorking(true);
    try {
      if (action === 'confirm') await updateBookingStatus(booking.id, 'confirmed');
      if (action === 'cancel') await updateBookingStatus(booking.id, 'cancelled');
      if (action === 'complete') await updateBookingStatus(booking.id, 'completed');
      if (action === 'delete') await deleteBooking(booking.id);
      notify(`Booking ${({ confirm: 'confirmed', cancel: 'cancelled', complete: 'completed', delete: 'deleted' })[action]} successfully.`);
    } catch (err) {
      notify(err.message || 'Action failed.', 'error');
    } finally {
      setWorking(false);
      setConfirm({ open: false, action: null, booking: null });
    }
  };

  const actionMeta = {
    confirm: { title: 'Confirm Booking', message: 'Confirm this booking? This will reserve the time slot.', label: 'Confirm', color: 'success' },
    cancel: { title: 'Cancel Booking', message: 'Cancel this booking? The reserved time slot will be released.', label: 'Cancel Booking', color: 'error' },
    complete: { title: 'Mark as Completed', message: 'Mark this event as completed?', label: 'Mark Completed', color: 'info' },
    delete: { title: 'Delete Booking', message: 'Delete this booking? Bookings with payment history can be cancelled from the list.', label: 'Delete', color: 'error' },
  };

  const titleMap = { all: 'All Bookings', pending: 'Pending Bookings', confirmed: 'Confirmed Bookings', cancelled: 'Cancelled Bookings', completed: 'Completed Events' };

  return (
    <Box>
      <PageHeader
        title={titleMap[statusFilter] || 'Bookings'}
        subtitle="Manage booking requests, confirmations, cancellations, and event completion."
        action={(
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" startIcon={<RefreshCw size={17} />} onClick={refresh}>Refresh</Button>
            <Button variant="contained" startIcon={<Plus size={18} />} onClick={openCreate}>Add Booking</Button>
          </Stack>
        )}
      />

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 5 }}>
              <TextField fullWidth placeholder="Search by reference, customer, phone, hall..." value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} InputProps={{ startAdornment: <InputAdornment position="start"><Search size={18} /></InputAdornment> }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField select fullWidth label="Hall" value={hallFilter} onChange={(e) => { setHallFilter(e.target.value); setPage(0); }}>
                <MenuItem value="all">All Halls</MenuItem>
                {halls.map((h) => <MenuItem key={h.id} value={h.id}>{h.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
              <TextField select fullWidth label="Status" value={statusFilter} onChange={(e) => { const v = e.target.value; setStatusFilter(v); setSearchParams(v === 'all' ? {} : { status: v }); }}>
                {statusOptions.map((s) => <MenuItem key={s} value={s}>{s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 2 }}>
              <Stack justifyContent="center" sx={{ height: '100%' }}>
                <Typography variant="body2" color="text.secondary">{filtered.length} result(s)</Typography>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 980 }}>
            <TableHead>
              <TableRow>
                <TableCell>Booking</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Hall / Event</TableCell>
                <TableCell>Date & Time</TableCell>
                <TableCell>Guests</TableCell>
                <TableCell>Total</TableCell>
                <TableCell>Paid</TableCell>
                <TableCell>Balance</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paged.map((b) => {
                const fin = getBookingFinancials(b, payments);
                return (
                  <TableRow key={b.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{b.reference}</Typography>
                      <Typography variant="caption" color="text.secondary">{formatDate(b.createdAt)}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{b.customerName}</Typography>
                      <Typography variant="caption" color="text.secondary">{b.phone}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{b.hallName}</Typography>
                      <Typography variant="caption" color="text.secondary">{b.eventType}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{formatDate(b.eventDate)}</Typography>
                      <Typography variant="caption" color="text.secondary">{formatTime(b.startTime)} - {formatTime(b.endTime)}</Typography>
                    </TableCell>
                    <TableCell>{b.guestCount}</TableCell>
                    <TableCell>{formatCurrency(fin.total)}</TableCell>
                    <TableCell sx={{ color: 'success.main', fontWeight: 600 }}>{formatCurrency(fin.paid)}</TableCell>
                    <TableCell sx={{ color: fin.remaining > 0 ? 'warning.main' : 'text.secondary', fontWeight: 600 }}>{formatCurrency(fin.remaining)}</TableCell>
                    <TableCell><StatusChip status={b.status} /></TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Tooltip title="View"><IconButton size="small" onClick={() => setView(b)}><Eye size={17} /></IconButton></Tooltip>
                      <Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(b)}><Pencil size={17} /></IconButton></Tooltip>
                      {b.status === 'pending' && <Tooltip title="Confirm"><IconButton size="small" color="success" aria-label="Confirm booking" onClick={() => setConfirm({ open: true, action: 'confirm', booking: b })}><CheckCircle2 size={17} /></IconButton></Tooltip>}
                      {(b.status === 'pending' || b.status === 'confirmed') && <Tooltip title="Cancel"><IconButton size="small" color="error" onClick={() => setConfirm({ open: true, action: 'cancel', booking: b })}><XCircle size={17} /></IconButton></Tooltip>}
                      {b.status === 'confirmed' && <Tooltip title="Mark Completed"><IconButton size="small" color="info" onClick={() => { const issue = bookingCompletionError(b); if (issue) notify(issue, 'error'); else setConfirm({ open: true, action: 'complete', booking: b }); }}><BadgeCheck size={17} /></IconButton></Tooltip>}
                      <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => setConfirm({ open: true, action: 'delete', booking: b })}><Trash2 size={17} /></IconButton></Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
              {paged.length === 0 && (
                <TableRow><TableCell colSpan={10}><Box sx={{ py: 4 }}><EmptyState title="No bookings found" description="Try adjusting filters or add a new booking." /></Box></TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={filtered.length} page={page} onPageChange={(_, p) => setPage(p)} rowsPerPage={rowsPerPage} onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }} />
      </Card>

      {/* View dialog */}
      <Dialog open={Boolean(view)} onClose={() => setView(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Booking Details</DialogTitle>
        <DialogContent dividers>
          {view && (() => {
            const fin = getBookingFinancials(view, payments);
            return (
              <Grid container spacing={2}>
                {[
                  ['Reference', view.reference], ['Status', view.status], ['Customer', view.customerName], ['Phone', view.phone], ['Email', view.email || '-'],
                  ['Hall', view.hallName], ['Event Type', view.eventType], ['Date', formatDate(view.eventDate)], ['Time', `${formatTime(view.startTime)} - ${formatTime(view.endTime)}`],
                  ['Guests', view.guestCount], ['Total Amount', formatCurrency(fin.total)], ['Paid', formatCurrency(fin.paid)], ['Remaining', formatCurrency(fin.remaining)],
                  ['Food', view.foodRequirements || '-'], ['Catering', view.cateringRequirements || '-'], ['Decoration', view.decorationRequirements || '-'],
                  ['Stage', view.stageRequirements || '-'], ['Parking', view.parkingRequirements || '-'], ['Facilities', (view.additionalFacilities || []).join(', ') || '-'],
                ].map(([k, v]) => (
                  <Grid key={k} size={{ xs: 12, sm: 6, md: 4 }}>
                    <Typography variant="caption" color="text.secondary">{k}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.25 }}>{k === 'Status' ? <StatusChip status={v} /> : v}</Typography>
                  </Grid>
                ))}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" color="text.secondary">Special Instructions</Typography>
                  <Typography variant="body2" sx={{ mt: 0.25 }}>{view.specialInstructions || '-'}</Typography>
                </Grid>
              </Grid>
            );
          })()}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}><Button onClick={() => setView(null)}>Close</Button></DialogActions>
      </Dialog>

      {/* Edit/Create dialog */}
      <Dialog open={Boolean(edit)} onClose={() => setEdit(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{edit?.isNew ? 'Add Booking' : 'Edit Booking'}</DialogTitle>
        <DialogContent dividers>
          {edit && (
            <Grid container spacing={2.5} sx={{ mt: 0 }}>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Customer Name *" value={edit.customerName} onChange={(e) => setEdit({ ...edit, customerName: e.target.value })} error={!!errors.customerName} helperText={errors.customerName} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Phone *" value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} error={!!errors.phone} helperText={errors.phone} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Email" value={edit.email || ''} onChange={(e) => setEdit({ ...edit, email: e.target.value })} error={!!errors.email} helperText={errors.email} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Event Type *" value={edit.eventType} onChange={(e) => setEdit({ ...edit, eventType: e.target.value })} error={!!errors.eventType} helperText={errors.eventType} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField select fullWidth label="Hall *" value={edit.hallId} onChange={(e) => { const hall = halls.find((h) => h.id === e.target.value); setEdit({ ...edit, hallId: e.target.value, hallName: hall?.name || '', totalAmount: edit.totalAmount || hall?.pricePerEvent || edit.totalAmount }); }} error={!!errors.hallId} helperText={errors.hallId}>
                  {halls.map((h) => <MenuItem key={h.id} value={h.id}>{h.name}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth type="date" label="Event Date *" value={edit.eventDate} onChange={(e) => setEdit({ ...edit, eventDate: e.target.value })} InputLabelProps={{ shrink: true }} error={!!errors.eventDate} helperText={errors.eventDate} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <EventTimeField label="Event Start Time" name="startTime" value={edit.startTime} onChange={(e) => setEdit({ ...edit, startTime: e.target.value })} error={errors.startTime} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <EventTimeField label="Event End Time" name="endTime" value={edit.endTime} onChange={(e) => setEdit({ ...edit, endTime: e.target.value })} error={errors.endTime} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth type="number" label="Guest Count *" value={edit.guestCount} onChange={(e) => setEdit({ ...edit, guestCount: e.target.value })} error={!!errors.guestCount} helperText={errors.guestCount} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth type="number" label="Total Amount (PKR) *" value={edit.totalAmount} onChange={(e) => setEdit({ ...edit, totalAmount: e.target.value })} error={!!errors.totalAmount} helperText={errors.totalAmount} /></Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField select fullWidth label="Status" value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>
                  {['pending', 'confirmed', 'cancelled', 'completed'].map((s) => <MenuItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12 }}><TextField fullWidth label="Special Instructions" value={edit.specialInstructions || ''} onChange={(e) => setEdit({ ...edit, specialInstructions: e.target.value })} multiline minRows={2} /></Grid>
              {errors.conflict && <Grid size={{ xs: 12 }}><Typography color="error" variant="body2">{errors.conflict}</Typography></Grid>}
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setEdit(null)} color="inherit">Cancel</Button>
          <Button onClick={saveEdit} variant="contained" disabled={working}>Save</Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={confirm.open}
        title={actionMeta[confirm.action]?.title || 'Confirm'}
        message={actionMeta[confirm.action]?.message || 'Are you sure?'}
        confirmLabel={actionMeta[confirm.action]?.label || 'Confirm'}
        color={actionMeta[confirm.action]?.color || 'primary'}
        onClose={() => setConfirm({ open: false, action: null, booking: null })}
        loading={working}
        onConfirm={doAction}
      />
    </Box>
  );
}
