import { useMemo, useState } from 'react';
import { Box, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, Grid, InputAdornment, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography, Button } from '@mui/material';
import { Search, Eye } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { getBookingFinancials } from '../../utils/calculations';
import { formatCurrency, formatDate } from '../../utils/formatters';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';

export default function CustomersPage() {
  const { customers, bookings, payments } = useData();
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);

  const rows = useMemo(() => {
    return customers.map((c) => {
      const custBookings = bookings.filter((b) => b.customerId === c.id || b.phone === c.phone);
      const totalSpent = custBookings.reduce((s, b) => s + getBookingFinancials(b, payments).paid, 0);
      const outstanding = custBookings.filter((b) => b.status !== 'cancelled').reduce((s, b) => s + getBookingFinancials(b, payments).remaining, 0);
      return { ...c, bookingCount: custBookings.length, totalSpent, outstanding, custBookings };
    }).filter((c) => {
      const hay = `${c.name} ${c.phone} ${c.email}`.toLowerCase();
      return !q || hay.includes(q.toLowerCase());
    }).sort((a, b) => b.bookingCount - a.bookingCount);
  }, [customers, bookings, payments, q]);

  return (
    <Box>
      <PageHeader title="Customers" subtitle="Customers are created automatically from bookings. View history, spending, and balances." />

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField fullWidth placeholder="Search by name, phone, or email..." value={q} onChange={(e) => setQ(e.target.value)} InputProps={{ startAdornment: <InputAdornment position="start"><Search size={18} /></InputAdornment> }} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Stack justifyContent="center" sx={{ height: '100%' }}><Typography variant="body2" color="text.secondary">{rows.length} customer(s)</Typography></Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 760 }}>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Bookings</TableCell>
                <TableCell>Total Paid</TableCell>
                <TableCell>Outstanding</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((c) => (
                <TableRow key={c.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{c.name}</TableCell>
                  <TableCell>{c.phone}</TableCell>
                  <TableCell>{c.email || '-'}</TableCell>
                  <TableCell>{c.bookingCount}</TableCell>
                  <TableCell sx={{ color: 'success.main', fontWeight: 600 }}>{formatCurrency(c.totalSpent)}</TableCell>
                  <TableCell sx={{ color: c.outstanding > 0 ? 'warning.main' : 'text.secondary', fontWeight: 600 }}>{formatCurrency(c.outstanding)}</TableCell>
                  <TableCell align="right"><Button size="small" startIcon={<Eye size={16} />} onClick={() => setSelected(c)}>View</Button></TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && <TableRow><TableCell colSpan={7} sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>No customers found.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Customer Details</DialogTitle>
        <DialogContent dividers>
          {selected && (
            <Box>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, sm: 4 }}><Typography variant="caption" color="text.secondary">Name</Typography><Typography sx={{ fontWeight: 600 }}>{selected.name}</Typography></Grid>
                <Grid size={{ xs: 12, sm: 4 }}><Typography variant="caption" color="text.secondary">Phone</Typography><Typography sx={{ fontWeight: 600 }}>{selected.phone}</Typography></Grid>
                <Grid size={{ xs: 12, sm: 4 }}><Typography variant="caption" color="text.secondary">Email</Typography><Typography sx={{ fontWeight: 600 }}>{selected.email || '-'}</Typography></Grid>
              </Grid>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>Booking History</Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead><TableRow><TableCell>Reference</TableCell><TableCell>Hall</TableCell><TableCell>Date</TableCell><TableCell>Amount</TableCell><TableCell>Status</TableCell></TableRow></TableHead>
                  <TableBody>
                    {selected.custBookings.map((b) => (
                      <TableRow key={b.id}>
                        <TableCell sx={{ fontWeight: 600 }}>{b.reference}</TableCell>
                        <TableCell>{b.hallName}</TableCell>
                        <TableCell>{formatDate(b.eventDate)}</TableCell>
                        <TableCell>{formatCurrency(b.totalAmount)}</TableCell>
                        <TableCell><StatusChip status={b.status} /></TableCell>
                      </TableRow>
                    ))}
                    {selected.custBookings.length === 0 && <TableRow><TableCell colSpan={5} sx={{ py: 3, textAlign: 'center', color: 'text.secondary' }}>No bookings.</TableCell></TableRow>}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}><Button onClick={() => setSelected(null)}>Close</Button></DialogActions>
      </Dialog>
    </Box>
  );
}
