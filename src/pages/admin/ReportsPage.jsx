import { useMemo, useState } from 'react';
import { Box, Card, CardContent, Grid, MenuItem, TextField, Typography } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend, LineChart, Line } from 'recharts';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import { useData } from '../../context/DataContext';
import { formatCurrency } from '../../utils/formatters';
import { getBookingFinancials } from '../../utils/calculations';
import PageHeader from '../../components/common/PageHeader';

dayjs.extend(isBetween);

const COLORS = ['#7A1F3D', '#C8A96A', '#2E7D5B', '#4A7FA7', '#D89B2B', '#D9534F', '#8E6C8A'];

function getRange(preset, customStart, customEnd) {
  const now = dayjs();
  switch (preset) {
    case 'this_week': return { start: now.startOf('week'), end: now.endOf('week') };
    case 'this_month': return { start: now.startOf('month'), end: now.endOf('month') };
    case 'last_month': { const lm = now.subtract(1, 'month'); return { start: lm.startOf('month'), end: lm.endOf('month') }; }
    case 'this_year': return { start: now.startOf('year'), end: now.endOf('year') };
    case 'custom': return { start: customStart ? dayjs(customStart).startOf('day') : now.startOf('year'), end: customEnd ? dayjs(customEnd).endOf('day') : now.endOf('day') };
    default: return { start: now.startOf('year'), end: now.endOf('year') };
  }
}

export default function ReportsPage() {
  const { bookings, payments, expenses, halls } = useData();
  const [preset, setPreset] = useState('this_year');
  const [customStart, setCustomStart] = useState(dayjs().startOf('month').format('YYYY-MM-DD'));
  const [customEnd, setCustomEnd] = useState(dayjs().format('YYYY-MM-DD'));

  const range = useMemo(() => getRange(preset, customStart, customEnd), [preset, customStart, customEnd]);
  const startMs = range.start.valueOf();
  const endMs = range.end.valueOf();

  const filteredBookings = useMemo(() => {
    const start = dayjs(startMs);
    const end = dayjs(endMs);
    const inRange = (date) => {
      const d = dayjs(date);
      return d.isValid() && (d.isSame(start) || d.isSame(end) || d.isBetween(start, end, 'day', '[]'));
    };
    return bookings.filter((b) => inRange(b.eventDate));
  }, [bookings, startMs, endMs]);

  const filteredPayments = useMemo(() => {
    const start = dayjs(startMs);
    const end = dayjs(endMs);
    const inRange = (date) => {
      const d = dayjs(date);
      return d.isValid() && (d.isSame(start) || d.isSame(end) || d.isBetween(start, end, 'day', '[]'));
    };
    return payments.filter((p) => inRange(p.date));
  }, [payments, startMs, endMs]);

  const filteredExpenses = useMemo(() => {
    const start = dayjs(startMs);
    const end = dayjs(endMs);
    const inRange = (date) => {
      const d = dayjs(date);
      return d.isValid() && (d.isSame(start) || d.isSame(end) || d.isBetween(start, end, 'day', '[]'));
    };
    return expenses.filter((e) => inRange(e.date));
  }, [expenses, startMs, endMs]);

  const kpis = useMemo(() => {
    const received = filteredPayments.filter((p) => p.type !== 'refund').reduce((s, p) => s + Number(p.amount || 0), 0);
    const exp = filteredExpenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    const bookingValue = filteredBookings.filter((b) => b.status !== 'cancelled').reduce((s, b) => s + Number(b.totalAmount || 0), 0);
    const outstanding = filteredBookings.filter((b) => b.status !== 'cancelled').reduce((s, b) => s + getBookingFinancials(b, payments).remaining, 0);
    return { received, expenses: exp, profit: received - exp, bookingValue, outstanding, bookings: filteredBookings.length };
  }, [filteredBookings, filteredPayments, filteredExpenses, payments]);

  const monthlyBookings = useMemo(() => {
    const map = {};
    filteredBookings.forEach((b) => {
      const k = dayjs(b.eventDate).format('YYYY-MM');
      map[k] = (map[k] || 0) + 1;
    });
    return Object.keys(map).sort().map((k) => ({ month: dayjs(k + '-01').format('MMM YY'), bookings: map[k] }));
  }, [filteredBookings]);

  const weeklyBookings = useMemo(() => {
    const map = {};
    filteredBookings.forEach((b) => {
      const d = dayjs(b.eventDate);
      const k = d.startOf('week').format('YYYY-MM-DD');
      map[k] = (map[k] || 0) + 1;
    });
    return Object.keys(map).sort().map((k) => ({ week: dayjs(k).format('DD MMM'), bookings: map[k] }));
  }, [filteredBookings]);

  const monthlyRevenue = useMemo(() => {
    const map = {};
    filteredPayments.filter((p) => p.type !== 'refund').forEach((p) => {
      const k = dayjs(p.date).format('YYYY-MM');
      map[k] = (map[k] || 0) + Number(p.amount || 0);
    });
    filteredExpenses.forEach((e) => {
      const k = dayjs(e.date).format('YYYY-MM');
      if (!map[k]) map[k] = 0;
    });
    // build combined
    const keys = new Set();
    filteredPayments.forEach((p) => keys.add(dayjs(p.date).format('YYYY-MM')));
    filteredExpenses.forEach((e) => keys.add(dayjs(e.date).format('YYYY-MM')));
    return [...keys].sort().map((k) => {
      const received = filteredPayments.filter((p) => p.type !== 'refund' && dayjs(p.date).format('YYYY-MM') === k).reduce((s, p) => s + Number(p.amount || 0), 0);
      const exp = filteredExpenses.filter((e) => dayjs(e.date).format('YYYY-MM') === k).reduce((s, e) => s + Number(e.amount || 0), 0);
      return { month: dayjs(k + '-01').format('MMM YY'), received, expenses: exp, profit: received - exp };
    });
  }, [filteredPayments, filteredExpenses]);

  const statusData = useMemo(() => {
    const counts = {};
    filteredBookings.forEach((b) => { counts[b.status] = (counts[b.status] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }));
  }, [filteredBookings]);

  const hallPerformance = useMemo(() => {
    return halls.map((h) => {
      const hb = filteredBookings.filter((b) => b.hallId === h.id && b.status !== 'cancelled');
      const revenue = hb.reduce((s, b) => s + getBookingFinancials(b, filteredPayments).paid, 0);
      return { name: h.name, bookings: hb.length, revenue };
    }).filter((x) => x.bookings > 0 || x.revenue > 0 || halls.length <= 5);
  }, [halls, filteredBookings, filteredPayments]);

  const paymentCollection = useMemo(() => {
    const methods = {};
    filteredPayments.filter((p) => p.type !== 'refund').forEach((p) => { methods[p.method] = (methods[p.method] || 0) + Number(p.amount || 0); });
    return Object.entries(methods).map(([name, value]) => ({ name, value }));
  }, [filteredPayments]);

  const expenseByCategory = useMemo(() => {
    const map = {};
    filteredExpenses.forEach((e) => { map[e.category] = (map[e.category] || 0) + Number(e.amount || 0); });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [filteredExpenses]);

  const noData = filteredBookings.length === 0 && filteredPayments.length === 0 && filteredExpenses.length === 0;

  return (
    <Box>
      <PageHeader title="Reports & Analytics" subtitle="Track bookings, revenue, expenses, and profit using real stored data." />

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField select fullWidth label="Date Range" value={preset} onChange={(e) => setPreset(e.target.value)}>
                <MenuItem value="this_week">This Week</MenuItem>
                <MenuItem value="this_month">This Month</MenuItem>
                <MenuItem value="last_month">Last Month</MenuItem>
                <MenuItem value="this_year">This Year</MenuItem>
                <MenuItem value="custom">Custom Range</MenuItem>
              </TextField>
            </Grid>
            {preset === 'custom' && (
              <>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}><TextField fullWidth type="date" label="From" value={customStart} onChange={(e) => setCustomStart(e.target.value)} InputLabelProps={{ shrink: true }} /></Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}><TextField fullWidth type="date" label="To" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} InputLabelProps={{ shrink: true }} /></Grid>
              </>
            )}
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {[
          { label: 'Booking Value', value: formatCurrency(kpis.bookingValue) },
          { label: 'Received Payments', value: formatCurrency(kpis.received) },
          { label: 'Outstanding Balance', value: formatCurrency(kpis.outstanding) },
          { label: 'Expenses', value: formatCurrency(kpis.expenses) },
          { label: 'Net Profit', value: formatCurrency(kpis.profit) },
          { label: 'Bookings', value: kpis.bookings },
        ].map((k) => (
          <Grid key={k.label} size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <Card><CardContent sx={{ p: 2.5 }}><Typography variant="body2" color="text.secondary">{k.label}</Typography><Typography variant="h5" sx={{ fontWeight: 800, mt: 0.5 }}>{k.value}</Typography></CardContent></Card>
          </Grid>
        ))}
      </Grid>

      {noData ? (
        <Card><CardContent sx={{ py: 8, textAlign: 'center' }}><Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>No data for this period</Typography><Typography color="text.secondary">Add bookings, payments, or expenses to see analytics here.</Typography></CardContent></Card>
      ) : (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 6 }}>
            <Card sx={{ height: '100%' }}><CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Monthly Bookings</Typography>
              <Box sx={{ width: '100%', height: 300 }}>
                {monthlyBookings.length === 0 ? <Typography color="text.secondary">No data.</Typography> : (
                  <ResponsiveContainer><BarChart data={monthlyBookings}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="bookings" fill="#7A1F3D" radius={[6,6,0,0]} /></BarChart></ResponsiveContainer>
                )}
              </Box>
            </CardContent></Card>
          </Grid>
          <Grid size={{ xs: 12, lg: 6 }}>
            <Card sx={{ height: '100%' }}><CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Weekly Bookings</Typography>
              <Box sx={{ width: '100%', height: 300 }}>
                {weeklyBookings.length === 0 ? <Typography color="text.secondary">No data.</Typography> : (
                  <ResponsiveContainer><LineChart data={weeklyBookings}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="week" /><YAxis allowDecimals={false} /><Tooltip /><Line type="monotone" dataKey="bookings" stroke="#C8A96A" strokeWidth={3} dot={{ r: 4 }} /></LineChart></ResponsiveContainer>
                )}
              </Box>
            </CardContent></Card>
          </Grid>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Card sx={{ height: '100%' }}><CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Revenue, Expenses & Profit</Typography>
              <Box sx={{ width: '100%', height: 320 }}>
                {monthlyRevenue.length === 0 ? <Typography color="text.secondary">No data.</Typography> : (
                  <ResponsiveContainer><BarChart data={monthlyRevenue}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" /><YAxis tickFormatter={(v) => v >= 1000 ? `${Math.round(v/1000)}k` : v} /><Tooltip formatter={(v) => formatCurrency(v)} /><Legend /><Bar dataKey="received" name="Received" fill="#2E7D5B" radius={[6,6,0,0]} /><Bar dataKey="expenses" name="Expenses" fill="#D9534F" radius={[6,6,0,0]} /><Bar dataKey="profit" name="Profit" fill="#C8A96A" radius={[6,6,0,0]} /></BarChart></ResponsiveContainer>
                )}
              </Box>
            </CardContent></Card>
          </Grid>
          <Grid size={{ xs: 12, lg: 4 }}>
            <Card sx={{ height: '100%' }}><CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Booking Status</Typography>
              <Box sx={{ width: '100%', height: 320 }}>
                {statusData.length === 0 ? <Typography color="text.secondary">No data.</Typography> : (
                  <ResponsiveContainer><PieChart><Pie data={statusData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={3}>{statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer>
                )}
              </Box>
            </CardContent></Card>
          </Grid>
          <Grid size={{ xs: 12, lg: 6 }}>
            <Card sx={{ height: '100%' }}><CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Hall Performance (Bookings)</Typography>
              <Box sx={{ width: '100%', height: 300 }}>
                {hallPerformance.length === 0 ? <Typography color="text.secondary">No data.</Typography> : (
                  <ResponsiveContainer><BarChart data={hallPerformance} layout="vertical" margin={{ left: 20 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} /><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="name" width={120} /><Tooltip /><Bar dataKey="bookings" fill="#4A7FA7" radius={[0,6,6,0]} /></BarChart></ResponsiveContainer>
                )}
              </Box>
            </CardContent></Card>
          </Grid>
          <Grid size={{ xs: 12, lg: 6 }}>
            <Card sx={{ height: '100%' }}><CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Expenses by Category</Typography>
              <Box sx={{ width: '100%', height: 300 }}>
                {expenseByCategory.length === 0 ? <Typography color="text.secondary">No data.</Typography> : (
                  <ResponsiveContainer><PieChart><Pie data={expenseByCategory} dataKey="value" nameKey="name" outerRadius={95} label>{expenseByCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip formatter={(v) => formatCurrency(v)} /><Legend /></PieChart></ResponsiveContainer>
                )}
              </Box>
            </CardContent></Card>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Card><CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Payment Collection by Method</Typography>
              <Box sx={{ width: '100%', height: 280 }}>
                {paymentCollection.length === 0 ? <Typography color="text.secondary">No data.</Typography> : (
                  <ResponsiveContainer><BarChart data={paymentCollection}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" /><YAxis tickFormatter={(v) => v >= 1000 ? `${Math.round(v/1000)}k` : v} /><Tooltip formatter={(v) => formatCurrency(v)} /><Bar dataKey="value" name="Amount" fill="#7A1F3D" radius={[6,6,0,0]} /></BarChart></ResponsiveContainer>
                )}
              </Box>
            </CardContent></Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
