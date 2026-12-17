import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Divider, Grid, MenuItem, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { Printer, FileText } from 'lucide-react';
import dayjs from 'dayjs';
import { useData } from '../../context/DataContext';
import { api } from '../../services/api';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import { createInvoiceNumber } from '../../utils/id';

export default function InvoicesPage() {
  const { bookings } = useData();
  const [selectedBookingId, setBookingId] = useState('');
  const [request, setRequest] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [invoiceNo] = useState(() => createInvoiceNumber());
  const printRef = useRef(null);
  const bookingId = bookings.some((entry) => entry.id === selectedBookingId)
    ? selectedBookingId : bookings[0]?.id || '';

  useEffect(() => {
    if (!bookingId) return undefined;
    const controller = new AbortController();
    api('/admin/invoices/' + encodeURIComponent(bookingId), { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setRequest({ bookingId, attempt, data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setRequest({ bookingId, attempt, error: error.message });
      });
    return () => controller.abort();
  }, [bookingId, attempt]);

  const current = request?.bookingId === bookingId && request?.attempt === attempt ? request : null;
  const { booking, financials: fin, settings } = current?.data || {};
  const bookingPayments = useMemo(() => [...(current?.data?.payments || [])]
    .sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf()), [current]);

  const handlePrint = () => {
    if (!printRef.current) return;
    const content = printRef.current.innerHTML;
    const win = window.open('', '_blank', 'width=980,height=800');
    if (!win) return;
    win.document.write(`
      <html><head><title>Invoice ${invoiceNo}</title>
      <style>
        @page { size: A4; margin: 14mm; }
        * { box-sizing: border-box; }
        body { font-family: Arial, Helvetica, sans-serif; padding: 24px; color: #1f1f1f; line-height: 1.45; }
        h1,h2,h3,h4,h5,h6,p { margin: 0; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; }
        th, td { border: 1px solid #ddd; padding: 10px 12px; text-align: left; font-size: 13px; vertical-align: top; }
        th { background: #f7f3ef; font-weight: 700; }
        .muted { color: #666; }
        .row { display: flex; justify-content: space-between; gap: 24px; }
        .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: #eee; font-size: 12px; font-weight: 700; }
        .total { font-size: 18px; font-weight: 700; }
        .brand { color: #7A1F3D; }
        .section { margin-top: 20px; }
        .no-break { break-inside: avoid; page-break-inside: avoid; }
        .header { display: flex; justify-content: space-between; gap: 24px; align-items: flex-start; margin-bottom: 16px; }
        .summary { max-width: 320px; margin-left: auto; }
        @media print {
          body { padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      </style></head><body>
        <div class="no-break">${content}</div>
        <script>window.onload=()=>{window.focus(); window.print();}</script>
      </body></html>
    `);
    win.document.close();
  };

  return (
    <Box>
      <PageHeader
        title="Invoices & Receipts"
        subtitle="Generate and print professional invoices for bookings."
        action={<Button variant="contained" startIcon={<Printer size={18} />} onClick={handlePrint} disabled={!booking}>Print Invoice</Button>}
      />

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField select fullWidth label="Select Booking" value={bookingId} onChange={(e) => { setRequest(null); setBookingId(e.target.value); }}>
                {bookings.map((b) => <MenuItem key={b.id} value={b.id}>{b.reference} — {b.customerName} ({formatDate(b.eventDate)})</MenuItem>)}
              </TextField>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {current?.error && (
        <Alert severity="error" sx={{ mb: 3 }} action={<Button color="inherit" onClick={() => setAttempt((value) => value + 1)}>Retry</Button>}>
          {current.error}
        </Alert>
      )}
      {!booking ? (
        <Card><CardContent sx={{ py: 6, textAlign: 'center' }}><FileText size={32} /><Typography sx={{ mt: 2 }} color="text.secondary">{!bookingId ? 'No bookings are available to invoice.' : current?.error ? 'Invoice unavailable.' : 'Loading invoice…'}</Typography></CardContent></Card>
      ) : (
        <Card>
          <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
            <div ref={printRef}>
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2} sx={{ mb: 3 }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: 'primary.main', fontFamily: '"Playfair Display", serif' }}>{settings.businessName || 'Multi-Talent Banquet'}</Typography>
                  <Typography color="text.secondary">{settings.tagline || 'Where Every Celebration Becomes a Memory'}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{settings.address}</Typography>
                  <Typography variant="body2" color="text.secondary">{settings.phone} | {settings.email}</Typography>
                </Box>
                <Box sx={{ textAlign: { sm: 'right' } }}>
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>INVOICE</Typography>
                  <Typography variant="body2" color="text.secondary">Invoice No: <b>{invoiceNo}</b></Typography>
                  <Typography variant="body2" color="text.secondary">Invoice Date: <b>{formatDate(dayjs())}</b></Typography>
                  <Typography variant="body2" color="text.secondary">Booking Ref: <b>{booking.reference}</b></Typography>
                  <Box sx={{ mt: 1 }}><StatusChip status={fin.paymentStatus} type="payment" /></Box>
                </Box>
              </Stack>

              <Divider sx={{ mb: 3 }} />

              <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">Bill To</Typography>
                  <Typography sx={{ fontWeight: 700, mt: 0.5 }}>{booking.customerName}</Typography>
                  <Typography variant="body2" color="text.secondary">{booking.phone}</Typography>
                  {booking.email && <Typography variant="body2" color="text.secondary">{booking.email}</Typography>}
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">Event Details</Typography>
                  <Typography sx={{ fontWeight: 700, mt: 0.5 }}>{booking.hallName}</Typography>
                  <Typography variant="body2" color="text.secondary">{booking.eventType}</Typography>
                  <Typography variant="body2" color="text.secondary">{formatDate(booking.eventDate)} • {formatTime(booking.startTime)} - {formatTime(booking.endTime)}</Typography>
                  <Typography variant="body2" color="text.secondary">Guests: {booking.guestCount}</Typography>
                </Grid>
              </Grid>

              <TableContainer sx={{ mb: 3 }}>
                <Table size="small" sx={{ minWidth: 520 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Description</TableCell>
                      <TableCell>Details</TableCell>
                      <TableCell align="right">Amount</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Hall Booking ({booking.hallName})</TableCell>
                      <TableCell>{booking.eventType} • {formatDate(booking.eventDate)}</TableCell>
                      <TableCell align="right">{formatCurrency(booking.totalAmount)}</TableCell>
                    </TableRow>
                    {booking.cateringRequirements && (
                      <TableRow>
                        <TableCell>Catering</TableCell>
                        <TableCell>{booking.cateringRequirements}</TableCell>
                        <TableCell align="right">Included</TableCell>
                      </TableRow>
                    )}
                    {booking.decorationRequirements && (
                      <TableRow>
                        <TableCell>Decoration</TableCell>
                        <TableCell>{booking.decorationRequirements}</TableCell>
                        <TableCell align="right">Included</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>Payment History</Typography>
                  {bookingPayments.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">No payments recorded.</Typography>
                  ) : (
                    <Stack spacing={1}>
                      {bookingPayments.map((p) => (
                        <Stack key={p.id} direction="row" justifyContent="space-between" sx={{ fontSize: 14 }}>
                          <Typography variant="body2" color="text.secondary">{formatDate(p.date)} • {p.method} ({p.type})</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatCurrency(p.type === 'refund' ? -p.amount : p.amount)}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  )}
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Box sx={{ p: 2.5, borderRadius: 2, bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : '#FAF7F4', border: '1px solid', borderColor: 'divider' }}>
                    <Stack spacing={1}>
                      <Stack direction="row" justifyContent="space-between"><Typography color="text.secondary">Total Amount</Typography><Typography sx={{ fontWeight: 600 }}>{formatCurrency(fin.total)}</Typography></Stack>
                      <Stack direction="row" justifyContent="space-between"><Typography color="text.secondary">Net Paid</Typography><Typography sx={{ fontWeight: 600, color: 'success.main' }}>{formatCurrency(fin.paid)}</Typography></Stack>
                      <Divider />
                      <Stack direction="row" justifyContent="space-between"><Typography sx={{ fontWeight: 700 }}>Remaining Balance</Typography><Typography sx={{ fontWeight: 800, color: fin.remaining > 0 ? 'warning.main' : 'success.main' }}>{formatCurrency(fin.remaining)}</Typography></Stack>
                    </Stack>
                  </Box>
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                Thank you for choosing {settings.businessName || 'Multi-Talent Banquet'}. For queries, contact {settings.phone}.
              </Typography>
            </div>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
