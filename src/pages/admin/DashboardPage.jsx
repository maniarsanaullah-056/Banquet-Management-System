import { useMemo } from 'react';
import { Box, Button, Card, CardContent, Grid, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { CalendarDays, BookOpen, Clock, CheckCircle2, XCircle, Wallet, TrendingUp, Banknote, Receipt, BadgeDollarSign, RotateCcw, ClipboardCheck } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import dayjs from 'dayjs';
import { useData } from '../../context/DataContext';
import { calculateNetProfit, getDashboardStats, getBookingFinancials } from '../../utils/calculations';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters';
import StatCard from '../../components/common/StatCard';
import StatusChip from '../../components/common/StatusChip';
import PageHeader from '../../components/common/PageHeader';

const COLORS = ['#D89B2B', '#2E7D5B', '#D9534F', '#4A7FA7'];

export default function DashboardPage() {
  const { bookings, payments, expenses } = useData();
  const stats = useMemo(() => getDashboardStats(bookings, payments, expenses), [bookings, payments, expenses]);

  const recentBookings = useMemo(() => {
    return [...bookings].sort((a, b) => dayjs(b.createdAt).valueOf() - dayjs(a.createdAt).valueOf()).slice(0, 6);
  }, [bookings]);

  const monthlyRevenue = useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const m = dayjs().subtract(i, 'month');
      const key = m.format('YYYY-MM');
      const label = m.format('MMM');
      const monthPayments = payments.filter((p) => dayjs(p.date).format('YYYY-MM') === key);
      const monthExpenses = expenses.filter((e) => dayjs(e.date).format('YYYY-MM') === key);
      const { received, refunded, totalExpenses } = calculateNetProfit(monthPayments, monthExpenses);
      months.push({ month: label, received, refunded, expenses: totalExpenses });
    }
    return months;
  }, [payments, expenses]);

  const statusData = useMemo(() => {
    const counts = { pending: 0, confirmed: 0, cancelled: 0, completed: 0 };
    bookings.forEach((b) => { if (counts[b.status] !== undefined) counts[b.status] += 1; });
    return [
      { name: 'Pending', value: counts.pending },
      { name: 'Confirmed', value: counts.confirmed },
      { name: 'Cancelled', value: counts.cancelled },
      { name: 'Completed', value: counts.completed },
    ].filter((d) => d.value > 0);
  }, [bookings]);

  const cards = [
    { title: 'Total Bookings', value: stats.totalBookings, icon: <BookOpen size={22} />, color: 'primary.main', to: '/admin/bookings' },
    { title: "Today's Bookings", value: stats.todaysBookings, icon: <CalendarDays size={22} />, color: '#4A7FA7', to: '/admin/calendar' },
    { title: 'Upcoming Events', value: stats.upcomingEvents, icon: <TrendingUp size={22} />, color: '#2E7D5B', to: '/admin/bookings?status=confirmed' },
    { title: 'Pending Bookings', value: stats.pendingBookings, icon: <Clock size={22} />, color: '#D89B2B', to: '/admin/bookings?status=pending' },
    { title: 'Confirmed', value: stats.confirmedBookings, icon: <CheckCircle2 size={22} />, color: '#2E7D5B', to: '/admin/bookings?status=confirmed' },
    { title: 'Cancelled', value: stats.cancelledBookings, icon: <XCircle size={22} />, color: '#D9534F', to: '/admin/bookings?status=cancelled' },
    { title: 'Completed Bookings', value: stats.completedBookings, icon: <ClipboardCheck size={22} />, color: '#08776D', to: '/admin/bookings?status=completed' },
    { title: 'Total Revenue (Received)', value: formatCurrency(stats.totalRevenue), icon: <Banknote size={22} />, color: 'primary.main', to: '/admin/payments' },
    { title: 'Total Refunds', value: formatCurrency(stats.totalRefunds), icon: <RotateCcw size={22} />, color: '#D9534F', to: '/admin/payments' },
    { title: 'Advance Payments Received', value: formatCurrency(stats.advanceReceived), icon: <BadgeDollarSign size={22} />, color: '#2E7D5B', to: '/admin/payments' },
    { title: 'Outstanding Balance', value: formatCurrency(stats.outstandingBalance), icon: <Receipt size={22} />, color: '#D89B2B', to: '/admin/payments' },
    { title: 'Total Expenses', value: formatCurrency(stats.totalExpenses), icon: <Wallet size={22} />, color: '#D9534F', to: '/admin/expenses' },
    { title: 'Net Profit', value: formatCurrency(stats.netProfit), icon: <TrendingUp size={22} />, color: stats.netProfit >= 0 ? '#2E7D5B' : '#D9534F', to: '/admin/reports' },
  ];

  return (
    <Box>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your banquet operations, bookings, and financial performance."
        action={<Button component={RouterLink} to="/admin/bookings" variant="contained">Manage Bookings</Button>}
      />

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {cards.map((c) => (
          <Grid key={c.title} size={{ xs: 12, sm: 6, md: 4, xl: 3 }}>
            <Box component={RouterLink} to={c.to} sx={{ textDecoration: 'none', display: 'block', height: '100%' }}>
              <StatCard title={c.title} value={c.value} icon={c.icon} color={c.color} />
            </Box>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>Revenue, Refunds & Expenses (Last 6 Months)</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>Track received payments, refunds, and recorded expenses.</Typography>
              <Box sx={{ width: '100%', height: 320 }}>
                <ResponsiveContainer>
                  <BarChart data={monthlyRevenue} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(v) => v >= 1000 ? `${Math.round(v / 1000)}k` : v} />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend />
                    <Bar dataKey="received" name="Received" fill="#7A1F3D" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="refunded" name="Refunds" fill="#D9534F" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="expenses" name="Expenses" fill="#C8A96A" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>Booking Status</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>Distribution of all bookings.</Typography>
              <Box sx={{ width: '100%', height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {statusData.length === 0 ? (
                  <Typography color="text.secondary">No booking data yet.</Typography>
                ) : (
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={65} outerRadius={100} paddingAngle={3}>
                        {statusData.map((entry, index) => <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2} sx={{ mb: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Recent Bookings</Typography>
              <Typography variant="body2" color="text.secondary">Latest booking requests and updates.</Typography>
            </Box>
            <Button component={RouterLink} to="/admin/bookings" variant="outlined">View All</Button>
          </Stack>
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 680 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Reference</TableCell>
                  <TableCell>Customer</TableCell>
                  <TableCell>Hall</TableCell>
                  <TableCell>Event Date</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentBookings.map((b) => {
                  const fin = getBookingFinancials(b, payments);
                  return (
                    <TableRow key={b.id} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{b.reference}</TableCell>
                      <TableCell>{b.customerName}</TableCell>
                      <TableCell>{b.hallName}</TableCell>
                      <TableCell>{formatDate(b.eventDate)} <Typography component="span" variant="caption" color="text.secondary" sx={{ display: 'block' }}>{formatTime(b.startTime)}</Typography></TableCell>
                      <TableCell>{formatCurrency(fin.total)}</TableCell>
                      <TableCell><StatusChip status={b.status} /></TableCell>
                    </TableRow>
                  );
                })}
                {recentBookings.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>No bookings yet.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
}
