import { useMemo, useState } from 'react';
import {
  Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, MenuItem, Stack,
  Switch, TextField, Typography, FormControlLabel, Tooltip,
} from '@mui/material';
import { Plus, Pencil, Trash2, Building2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import { validateHall } from '../../utils/validation';
import { formatCurrency } from '../../utils/formatters';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const emptyHall = {
  name: '', description: '', capacity: '', minGuests: '', pricePerEvent: '', pricePerHour: '', pricingType: 'event',
  image: '', galleryText: '', facilitiesText: '', cateringOptionsText: '', decorationOptionsText: '', seatingArrangementsText: '', isActive: true,
};

const toLines = (text = '') => text.split(',').map((s) => s.trim()).filter(Boolean);
const fromLines = (arr = []) => Array.isArray(arr) ? arr.join(', ') : '';

export default function HallsManagementPage() {
  const { halls, addHall, updateHall, deleteHall } = useData();
  const { notify } = useNotification();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyHall);
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState({ open: false, hall: null });

  const stats = useMemo(() => ({
    total: halls.length,
    active: halls.filter((h) => h.isActive).length,
  }), [halls]);

  const openCreate = () => { setEditing(null); setForm(emptyHall); setErrors({}); setOpen(true); };
  const openEdit = (hall) => {
    setEditing(hall);
    setForm({
      name: hall.name || '',
      description: hall.description || '',
      capacity: hall.capacity ?? '',
      minGuests: hall.minGuests ?? '',
      pricePerEvent: hall.pricePerEvent ?? '',
      pricePerHour: hall.pricePerHour ?? '',
      pricingType: hall.pricingType || 'event',
      image: hall.image || '',
      galleryText: fromLines(hall.gallery),
      facilitiesText: fromLines(hall.facilities),
      cateringOptionsText: fromLines(hall.cateringOptions),
      decorationOptionsText: fromLines(hall.decorationOptions),
      seatingArrangementsText: fromLines(hall.seatingArrangements),
      isActive: hall.isActive !== false,
    });
    setErrors({});
    setOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((p) => ({ ...p, [name]: undefined }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      notify('Image is too large. Please use an image under 1 MB.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, image: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    const payload = {
      ...form,
      capacity: Number(form.capacity),
      minGuests: Number(form.minGuests),
      pricePerEvent: Number(form.pricePerEvent),
      pricePerHour: Number(form.pricePerHour || 0),
      gallery: toLines(form.galleryText),
      facilities: toLines(form.facilitiesText),
      cateringOptions: toLines(form.cateringOptionsText),
      decorationOptions: toLines(form.decorationOptionsText),
      seatingArrangements: toLines(form.seatingArrangementsText),
    };
    if (!payload.image) payload.image = 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&q=80&auto=format&fit=crop';
    if (!payload.gallery.length && !payload.image.startsWith('data:')) payload.gallery = [payload.image];

    const { valid, errors: next } = validateHall(payload);
    setErrors(next);
    if (!valid) return;

    try {
      if (editing) {
        await updateHall(editing.id, payload);
        notify('Hall updated successfully.');
      } else {
        await addHall(payload);
        notify('Hall added successfully.');
      }
      setOpen(false);
    } catch (err) {
      notify(err.message || 'Failed to save hall.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!confirm.hall) return;
    try {
      await deleteHall(confirm.hall.id);
      notify('Hall deleted.');
    } catch (err) {
      notify(err.message || 'Failed to delete hall.', 'error');
    } finally {
      setConfirm({ open: false, hall: null });
    }
  };

  return (
    <Box>
      <PageHeader
        title="Hall Management"
        subtitle="Add, edit, and manage your banquet halls and their availability."
        action={<Button variant="contained" startIcon={<Plus size={18} />} onClick={openCreate}>Add New Hall</Button>}
      />

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card><CardContent sx={{ p: 2.5 }}><Typography variant="body2" color="text.secondary">Total Halls</Typography><Typography variant="h4" sx={{ fontWeight: 800 }}>{stats.total}</Typography></CardContent></Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card><CardContent sx={{ p: 2.5 }}><Typography variant="body2" color="text.secondary">Active Halls</Typography><Typography variant="h4" sx={{ fontWeight: 800, color: 'success.main' }}>{stats.active}</Typography></CardContent></Card>
        </Grid>
      </Grid>

      {halls.length === 0 ? (
        <EmptyState title="No halls yet" description="Add your first banquet hall to start receiving bookings." actionLabel="Add Hall" onAction={openCreate} icon={<Building2 size={28} />} />
      ) : (
        <Grid container spacing={3}>
          {halls.map((hall) => (
            <Grid key={hall.id} size={{ xs: 12, md: 6, xl: 4 }}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <Box sx={{ position: 'relative' }}>
                  <Box component="img" src={hall.image} alt={hall.name} sx={{ width: '100%', height: 220, objectFit: 'cover', display: 'block' }} />
                  <Chip label={hall.isActive ? 'Active' : 'Inactive'} color={hall.isActive ? 'success' : 'default'} size="small" sx={{ position: 'absolute', top: 14, left: 14, fontWeight: 700 }} />
                </Box>
                <CardContent sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <Stack direction="row" justifyContent="space-between" spacing={1} alignItems="flex-start">
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>{hall.name}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{hall.capacity} guests • Min {hall.minGuests}</Typography>
                    </Box>
                    <Typography sx={{ fontWeight: 800, color: 'primary.main', whiteSpace: 'nowrap' }}>{formatCurrency(hall.pricePerEvent)}</Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, lineHeight: 1.7, flex: 1 }}>{hall.description}</Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1.5 }}>
                    {(hall.facilities || []).slice(0, 3).map((f) => <Chip key={f} label={f} size="small" variant="outlined" />)}
                    {(hall.facilities || []).length > 3 && <Chip label={`+${hall.facilities.length - 3}`} size="small" variant="outlined" />}
                  </Stack>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                    <FormControlLabel control={<Switch checked={hall.isActive !== false} onChange={() => updateHall(hall.id, { isActive: !hall.isActive }).catch((error) => notify(error.message, 'error'))} />} label={<Typography variant="body2">{hall.isActive ? 'Active' : 'Inactive'}</Typography>} />
                    <Stack direction="row" spacing={0.5}>
                      <Tooltip title="Edit"><IconButton onClick={() => openEdit(hall)} color="primary"><Pencil size={18} /></IconButton></Tooltip>
                      <Tooltip title="Delete"><IconButton onClick={() => setConfirm({ open: true, hall })} color="error"><Trash2 size={18} /></IconButton></Tooltip>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{editing ? 'Edit Hall' : 'Add New Hall'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2.5} sx={{ mt: 0 }}>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Hall Name *" name="name" value={form.name} onChange={handleChange} error={!!errors.name} helperText={errors.name} /></Grid>
            <Grid size={{ xs: 12, sm: 3 }}><TextField fullWidth label="Capacity *" name="capacity" type="number" value={form.capacity} onChange={handleChange} error={!!errors.capacity} helperText={errors.capacity} /></Grid>
            <Grid size={{ xs: 12, sm: 3 }}><TextField fullWidth label="Min Guests *" name="minGuests" type="number" value={form.minGuests} onChange={handleChange} error={!!errors.minGuests} helperText={errors.minGuests} /></Grid>
            <Grid size={{ xs: 12 }}><TextField fullWidth label="Description *" name="description" value={form.description} onChange={handleChange} error={!!errors.description} helperText={errors.description} multiline minRows={3} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField fullWidth label="Price Per Event (PKR) *" name="pricePerEvent" type="number" value={form.pricePerEvent} onChange={handleChange} error={!!errors.pricePerEvent} helperText={errors.pricePerEvent} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}><TextField fullWidth label="Price Per Hour (PKR)" name="pricePerHour" type="number" value={form.pricePerHour} onChange={handleChange} /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField select fullWidth label="Pricing Type" name="pricingType" value={form.pricingType} onChange={handleChange}>
                <MenuItem value="event">Per Event</MenuItem>
                <MenuItem value="hour">Per Hour</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 8 }}><TextField fullWidth label="Image URL" name="image" value={form.image} onChange={handleChange} helperText="Paste an image URL or upload a file." /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Button variant="outlined" component="label" fullWidth sx={{ height: '56px' }}>
                Upload Image
                <input type="file" hidden accept="image/*" onChange={handleImageUpload} />
              </Button>
            </Grid>
            <Grid size={{ xs: 12 }}><TextField fullWidth label="Gallery Image URLs (comma separated)" name="galleryText" value={form.galleryText} onChange={handleChange} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Facilities (comma separated)" name="facilitiesText" value={form.facilitiesText} onChange={handleChange} helperText="e.g. AC, Stage, Parking" /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Seating Arrangements (comma separated)" name="seatingArrangementsText" value={form.seatingArrangementsText} onChange={handleChange} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Catering Options (comma separated)" name="cateringOptionsText" value={form.cateringOptionsText} onChange={handleChange} /></Grid>
            <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Decoration Options (comma separated)" name="decorationOptionsText" value={form.decorationOptionsText} onChange={handleChange} /></Grid>
            <Grid size={{ xs: 12 }}>
              <FormControlLabel control={<Switch checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />} label="Hall is active and available for booking" />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleSave} variant="contained">{editing ? 'Save Changes' : 'Add Hall'}</Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={confirm.open}
        title="Delete Hall"
        message={`Are you sure you want to delete "${confirm.hall?.name}"? This action cannot be undone. Halls with active or historical bookings cannot be deleted.`}
        confirmLabel="Delete"
        color="error"
        onClose={() => setConfirm({ open: false, hall: null })}
        onConfirm={handleDelete}
      />
    </Box>
  );
}
