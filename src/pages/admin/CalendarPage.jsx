import { useMemo, useRef, useState } from 'react';
import { Box, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Stack, TextField, Typography, Button, alpha, ToggleButton, ToggleButtonGroup, IconButton, Tooltip } from '@mui/material';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import timeGridPlugin from '@fullcalendar/react/timegrid';
import listPlugin from '@fullcalendar/react/list';
import interactionPlugin from '@fullcalendar/react/interaction';
import classicThemePlugin from '@fullcalendar/react/themes/classic';
import '@fullcalendar/react/skeleton.css';
import '@fullcalendar/react/themes/classic/theme.css';
import '@fullcalendar/react/themes/classic/palette.css';
import dayjs from 'dayjs';
import { CalendarDays, Clock3, MapPin, User, ChevronLeft, ChevronRight } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import { bookingCompletionError } from '../../utils/bookingCompletion';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters';
import { getBookingFinancials } from '../../utils/calculations';
import StatusChip from '../../components/common/StatusChip';
import PageHeader from '../../components/common/PageHeader';

const statusColors = {
  pending: '#D89B2B',
  confirmed: '#2E7D5B',
  cancelled: '#D9534F',
  completed: '#4A7FA7',
};

// Event box colors by local calendar date (no timezone shift)
const getEventCardStyle = (eventDate, status) => {
  if (status === 'completed') return { bg: '#DBEAFE', text: '#1E3A8A' };
  const today = dayjs().startOf('day');
  const eventDay = dayjs(eventDate).startOf('day');
  if (!eventDay.isValid()) return { bg: '#6B7280', text: '#FFFFFF' };
  const diff = eventDay.diff(today, 'day');
  if (diff === 0) return { bg: '#FACC15', text: '#1F2937' }; // today: yellow + dark text
  if (diff > 0) return { bg: '#22C55E', text: '#FFFFFF' }; // upcoming: green + white text
  return { bg: '#6B7280', text: '#FFFFFF' }; // past (kept neutral)
};

export default function CalendarPage() {
  const { bookings, halls, payments, updateBookingStatus } = useData();
  const { notify } = useNotification();
  const calendarRef = useRef(null);
  const [hallFilter, setHallFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [showCompleted, setShowCompleted] = useState(true);
  const [completing, setCompleting] = useState(false);
  const selected = bookings.find((booking) => booking.id === selectedId) || null;

  const completeEvent = async () => {
    if (completing) return;
    const issue = bookingCompletionError(selected);
    if (issue) {
      notify(issue, 'error');
      return;
    }
    setCompleting(true);
    try {
      await updateBookingStatus(selected.id, 'completed');
      notify('Booking completed and saved in calendar history.');
    } catch (error) {
      notify(error.message || 'Unable to complete this booking.', 'error');
    } finally {
      setCompleting(false);
    }
  };
  const [calendarTitle, setCalendarTitle] = useState('');
  const [currentView, setCurrentView] = useState('dayGridMonth');

  const getApi = () => calendarRef.current?.getApi();
  const handlePrev = () => getApi()?.prev();
  const handleNext = () => getApi()?.next();
  const handleToday = () => getApi()?.today();
  const handleViewChange = (_, view) => {
    if (!view) return;
    getApi()?.changeView(view);
    setCurrentView(view);
  };

  const filteredBookings = useMemo(
    () => bookings.filter((b) => hallFilter === 'all' || b.hallId === hallFilter),
    [bookings, hallFilter]
  );

  const stats = useMemo(() => {
    const total = filteredBookings.length;
    const confirmed = filteredBookings.filter((b) => b.status === 'confirmed').length;
    const pending = filteredBookings.filter((b) => b.status === 'pending').length;
    const today = filteredBookings.filter((b) => (b.status === 'pending' || b.status === 'confirmed') && dayjs(b.eventDate).isSame(dayjs(), 'day')).length;
    return { total, confirmed, pending, today };
  }, [filteredBookings]);

  const events = useMemo(() => {
    return filteredBookings
      .filter((b) => b.status !== 'cancelled' && (showCompleted || b.status !== 'completed'))
      .map((b) => {
        const date = dayjs(b.eventDate);
        if (!date.isValid()) return null;
        const dateStr = date.format('YYYY-MM-DD');
        const startTime = /^\d{2}:\d{2}$/.test(b.startTime || '') ? b.startTime : '00:00';
        const endTime = /^\d{2}:\d{2}$/.test(b.endTime || '') ? b.endTime : '23:59';
        const safeEnd = endTime > startTime ? endTime : '23:59';
        const cardStyle = getEventCardStyle(dateStr, b.status);

        return {
          id: b.id,
          title: b.eventType || b.customerName || 'Event',
          start: `${dateStr}T${startTime}`,
          end: `${dateStr}T${safeEnd}`,
          backgroundColor: cardStyle.bg,
          borderColor: cardStyle.bg,
          textColor: cardStyle.text,
          extendedProps: { booking: b, cardTextColor: cardStyle.text },
        };
      })
      .filter(Boolean);
  }, [filteredBookings, showCompleted]);

  return (
    <Box>
      <PageHeader
        title="Booking Calendar"
        subtitle="Track hall bookings, event timings, and booking statuses in one premium calendar view."
      />

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Total Bookings', value: stats.total, color: '#7A1F3D' },
          { label: 'Confirmed', value: stats.confirmed, color: '#2E7D5B' },
          { label: 'Pending', value: stats.pending, color: '#D89B2B' },
          { label: "Today's Active Events", value: stats.today, color: '#4A7FA7' },
        ].map((item) => (
          <Grid key={item.label} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Card sx={{ height: '100%', borderLeft: `4px solid ${item.color}` }}>
              <CardContent sx={{ py: 2, px: 2.5, '&:last-child': { pb: 2 } }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>{item.label}</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.5 }}>{item.value}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card sx={{ mb: 3, overflow: 'hidden' }}>
        <CardContent sx={{ p: 2.5 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                select
                fullWidth
                label="Filter by hall"
                value={hallFilter}
                onChange={(e) => setHallFilter(e.target.value)}
              >
                <MenuItem value="all">All Halls</MenuItem>
                {halls.map((h) => <MenuItem key={h.id} value={h.id}>{h.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 8 }}>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap justifyContent={{ md: 'flex-end' }}>
                {[
                  { label: "Today's Event", color: '#854D0E', bg: '#FACC15' },
                  { label: 'Upcoming Event', color: '#166534', bg: '#22C55E' },
                  { label: 'Completed', color: '#1E3A8A', bg: '#DBEAFE' },
                ].map((item) => (
                  <Chip
                    key={item.label}
                    label={item.label}
                    size="small"
                    sx={{
                      bgcolor: item.bg,
                      color: item.color,
                      fontWeight: 700,
                      border: `1px solid ${alpha(item.color, 0.28)}`,
                    }}
                  />
                ))}
                <Button size="small" aria-pressed={showCompleted} onClick={() => setShowCompleted((value) => !value)}>
                  {showCompleted ? 'Hide completed' : 'Show completed'}
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ overflow: 'hidden' }}>
        <Box
          sx={{
            px: { xs: 2, md: 3 },
            py: 2,
            borderBottom: '1px solid',
            borderColor: 'divider',
            background: (t) => t.palette.mode === 'dark'
              ? 'linear-gradient(135deg, rgba(200,169,106,0.10), rgba(122,31,61,0.08))'
              : 'linear-gradient(135deg, rgba(122,31,61,0.05), rgba(200,169,106,0.10))',
          }}
        >
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>Event Schedule</Typography>
              <Typography variant="body2" color="text.secondary">Click any booking to view full details.</Typography>
            </Box>
            <Chip
              icon={<CalendarDays size={14} />}
              label={`${events.length} event${events.length === 1 ? '' : 's'} shown`}
              sx={{ fontWeight: 700 }}
              variant="outlined"
            />
          </Stack>
        </Box>
        <CardContent sx={{
          p: { xs: 1, sm: 1.5, md: 2.5 },
          '& .fc': { fontFamily: 'inherit', fontSize: { xs: '0.8rem', sm: '0.9rem' } },
          '& .fc .fc-toolbar': { flexWrap: 'wrap', gap: 1.2, mb: 2 },
          '& .fc .fc-toolbar-title': { fontSize: { xs: '1.05rem', sm: '1.35rem' }, fontWeight: 800, color: 'text.primary' },
          '& .fc .fc-button': { textTransform: 'capitalize', borderRadius: '10px', padding: '7px 12px', fontSize: '0.82rem', fontWeight: 700, boxShadow: 'none' },
          '& .fc .fc-button-primary': { backgroundColor: '#7A1F3D', borderColor: '#7A1F3D' },
          '& .fc .fc-button-primary:hover': { backgroundColor: '#5A1630', borderColor: '#5A1630' },
          '& .fc .fc-button-primary:not(:disabled).fc-button-active, & .fc .fc-button-primary:not(:disabled):active': { backgroundColor: '#5A1630', borderColor: '#5A1630' },
          '& .fc .fc-button-primary:disabled': { opacity: 0.65 },
          '& .fc .fc-col-header-cell': { py: 1, backgroundColor: (t) => t.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : '#FAF7F4' },
          '& .fc .fc-col-header-cell-cushion': { color: 'text.secondary', fontWeight: 700, textDecoration: 'none', padding: '10px 4px' },
          '& .fc .fc-daygrid-day-number': { color: 'text.primary', fontWeight: 600, textDecoration: 'none', padding: '8px' },
          '& .fc .fc-day-today': { backgroundColor: 'rgba(200,169,106,0.12) !important' },
          '& .fc .fc-daygrid-day-frame': { minHeight: { xs: 92, md: 120 } },
          '& .fc .fc-event': { borderRadius: '8px', padding: '2px 4px', fontSize: '0.74rem', borderWidth: 0, boxShadow: '0 4px 10px rgba(0,0,0,0.08)', cursor: 'pointer' },
          '& .fc .fc-daygrid-event': { whiteSpace: 'normal', margin: '2px 4px' },
          '& .fc .fc-daygrid-more-link': { color: 'primary.main', fontWeight: 700 },
          '& .fc .fc-list-event:hover td': { backgroundColor: 'action.hover' },
          '& .fc .fc-list-day-cushion': { backgroundColor: (t) => t.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : '#FAF7F4' },
          '& .fc-theme-standard td, & .fc-theme-standard th, & .fc-theme-standard .fc-scrollgrid': { borderColor: 'divider' },
          '& .fc .fc-scrollgrid': { borderRadius: '14px', overflow: 'hidden' },
          '& .fc .fc-timegrid-slot, & .fc .fc-daygrid-day': { transition: 'background-color 0.15s ease' },
          '& .fc .fc-daygrid-day:hover': { backgroundColor: 'action.hover' },
          overflowX: 'auto',
        }}>
          <Box
            sx={{
              mb: 2.5,
              p: { xs: 1.5, md: 2 },
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: (t) => t.palette.mode === 'dark' ? alpha('#fff', 0.02) : '#FCFAF8',
            }}
          >
            <Stack direction={{ xs: 'column', lg: 'row' }} spacing={2} alignItems={{ lg: 'center' }} justifyContent="space-between">
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Tooltip title="Previous">
                  <IconButton onClick={handlePrev} sx={{ border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', borderRadius: 2.5 }}>
                    <ChevronLeft size={18} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Next">
                  <IconButton onClick={handleNext} sx={{ border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', borderRadius: 2.5 }}>
                    <ChevronRight size={18} />
                  </IconButton>
                </Tooltip>
                <Button variant="outlined" onClick={handleToday} sx={{ borderRadius: 2.5, minWidth: 88, fontWeight: 700 }}>
                  Today
                </Button>
              </Stack>

              <Box sx={{ textAlign: { xs: 'left', lg: 'center' } }}>
                <Typography sx={{ fontSize: { xs: '1.2rem', md: '1.6rem' }, fontWeight: 800, lineHeight: 1.2, fontFamily: '"Playfair Display", serif' }}>
                  {calendarTitle || 'Calendar'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Manage bookings by month, week, day, or list
                </Typography>
              </Box>

              <ToggleButtonGroup
                exclusive
                value={currentView}
                onChange={handleViewChange}
                size="small"
                sx={{
                  flexWrap: 'wrap',
                  gap: 1,
                  '& .MuiToggleButtonGroup-grouped': {
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '10px !important',
                    mx: 0,
                    px: 1.75,
                    py: 0.9,
                    textTransform: 'none',
                    fontWeight: 700,
                    color: 'text.secondary',
                    bgcolor: 'background.paper',
                  },
                  '& .MuiToggleButtonGroup-grouped.Mui-selected': {
                    bgcolor: 'primary.main',
                    color: '#fff',
                    borderColor: 'primary.main',
                    '&:hover': { bgcolor: 'primary.dark' },
                  },
                }}
              >
                <ToggleButton value="dayGridMonth">Month</ToggleButton>
                <ToggleButton value="timeGridWeek">Week</ToggleButton>
                <ToggleButton value="timeGridDay">Day</ToggleButton>
                <ToggleButton value="listWeek">List</ToggleButton>
              </ToggleButtonGroup>
            </Stack>
          </Box>

          <FullCalendar
            ref={calendarRef}
            plugins={[classicThemePlugin, dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={false}
            events={events}
            eventClick={(info) => setSelectedId(info.event.id)}
            datesSet={(arg) => {
              setCalendarTitle(arg.view.title);
              setCurrentView(arg.view.type);
            }}
            height="auto"
            nowIndicator
            dayMaxEvents={2}
            eventDisplay="block"
            eventTimeFormat={{ hour: '2-digit', minute: '2-digit', meridiem: 'short' }}
            eventDidMount={(info) => {
              const bg = info.event.backgroundColor;
              const text = info.event.textColor || info.event.extendedProps?.cardTextColor;
              if (bg) {
                info.el.style.setProperty('background-color', bg, 'important');
                info.el.style.setProperty('border-color', bg, 'important');
              }
              if (text) {
                info.el.style.setProperty('color', text, 'important');
              }
            }}
            eventContent={(arg) => {
              const booking = arg.event.extendedProps.booking;
              const textColor = arg.event.extendedProps.cardTextColor || '#FFFFFF';
              const subTextColor = textColor === '#FFFFFF' ? 'rgba(255,255,255,0.92)' : textColor;
              return (
                <Box sx={{ px: 0.5, py: 0.25, overflow: 'hidden' }}>
                  <Typography sx={{ fontSize: '0.72rem', fontWeight: 800, lineHeight: 1.2, color: textColor }} noWrap>
                    {booking?.status === 'completed' && 'Completed · '}{booking?.eventType || arg.event.title}
                  </Typography>
                  <Typography sx={{ fontSize: '0.66rem', lineHeight: 1.2, color: subTextColor }} noWrap>
                    {booking?.customerName || ''}{booking?.startTime ? ` • ${formatTime(booking.startTime)} - ${formatTime(booking.endTime)}` : ''}
                  </Typography>
                </Box>
              );
            }}
          />
        </CardContent>
      </Card>

      <Dialog open={Boolean(selected)} onClose={completing ? undefined : () => setSelectedId(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>Booking Details</DialogTitle>
        <DialogContent dividers>
          {selected && (() => {
            const fin = getBookingFinancials(selected, payments);
            const statusColor = statusColors[selected.status] || '#7A1F3D';
            return (
              <Box>
                <Box sx={{ p: 2, mb: 2.5, borderRadius: 2.5, bgcolor: alpha(statusColor, 0.08), border: `1px solid ${alpha(statusColor, 0.2)}` }}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1.5} alignItems={{ sm: 'center' }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: '0.08em' }}>BOOKING REFERENCE</Typography>
                      <Typography variant="h6" sx={{ fontWeight: 800, color: 'primary.main' }}>{selected.reference}</Typography>
                    </Box>
                    <StatusChip status={selected.status} />
                  </Stack>
                </Box>

                <Grid container spacing={1.5}>
                  {[
                    { icon: <User size={16} />, label: 'Customer', value: selected.customerName },
                    { icon: <Clock3 size={16} />, label: 'Time', value: `${formatTime(selected.startTime)} - ${formatTime(selected.endTime)}` },
                    { icon: <MapPin size={16} />, label: 'Hall', value: selected.hallName },
                    { icon: <CalendarDays size={16} />, label: 'Date', value: formatDate(selected.eventDate) },
                  ].map((item) => (
                    <Grid key={item.label} size={{ xs: 12, sm: 6 }}>
                      <Box sx={{ p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider', height: '100%' }}>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5, color: 'text.secondary' }}>
                          {item.icon}
                          <Typography variant="caption" sx={{ fontWeight: 700 }}>{item.label}</Typography>
                        </Stack>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{item.value || '-'}</Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>

                <Stack spacing={1.25} sx={{ mt: 2.5 }}>
                  {[
                    ['Phone', selected.phone],
                    ['Event Type', selected.eventType],
                    ['Guests', selected.guestCount],
                    ['Total', formatCurrency(fin.total)],
                    ['Paid', formatCurrency(fin.paid)],
                    ['Remaining', formatCurrency(fin.remaining)],
                  ].map(([k, v]) => (
                    <Stack key={k} direction="row" justifyContent="space-between" spacing={2}>
                      <Typography variant="body2" color="text.secondary">{k}</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right' }}>{v || '-'}</Typography>
                    </Stack>
                  ))}
                </Stack>
              </Box>
            );
          })()}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setSelectedId(null)} disabled={completing}>Close</Button>
          {selected?.status === 'confirmed' && (
            <Button onClick={completeEvent} variant="contained" disabled={completing}>
              {completing ? 'Saving…' : 'Mark Completed'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
