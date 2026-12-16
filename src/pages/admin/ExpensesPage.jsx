import { useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography, IconButton, Tooltip } from '@mui/material';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import dayjs from 'dayjs';
import { useData } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import { validateExpense } from '../../utils/validation';
import { formatCurrency, formatDate } from '../../utils/formatters';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const categories = ['Staff', 'Electricity', 'Maintenance', 'Decoration', 'Catering', 'Cleaning', 'Other'];
const empty = { title: '', category: '', amount: '', date: dayjs().format('YYYY-MM-DD'), description: '' };

export default function ExpensesPage() {
  const { expenses, addExpense, updateExpense, deleteExpense } = useData();
  const { notify } = useNotification();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState({ open: false, item: null });
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filtered = useMemo(() => {
    return expenses
      .filter((e) => categoryFilter === 'all' || e.category === categoryFilter)
      .sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf());
  }, [expenses, categoryFilter]);

  const total = useMemo(() => filtered.reduce((s, e) => s + Number(e.amount || 0), 0), [filtered]);

  const openCreate = () => { setEditing(null); setForm(empty); setErrors({}); setOpen(true); };
  const openEdit = (e) => { setEditing(e); setForm({ title: e.title, category: e.category, amount: e.amount, date: e.date, description: e.description || '' }); setErrors({}); setOpen(true); };

  const save = async () => {
    const { valid, errors: next } = validateExpense(form);
    setErrors(next);
    if (!valid) return;
    try {
      if (editing) { await updateExpense(editing.id, form); notify('Expense updated.'); }
      else { await addExpense(form); notify('Expense added.'); }
      setOpen(false);
    } catch (err) {
      notify(err.message || 'Failed to save expense.', 'error');
    }
  };

  return (
    <Box>
      <PageHeader title="Expenses" subtitle="Track operational expenses to understand real profitability." action={<Button variant="contained" startIcon={<Plus size={18} />} onClick={openCreate}>Add Expense</Button>} />

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}><Card><CardContent sx={{ p: 2.5 }}><Typography variant="body2" color="text.secondary">Total Expenses (filtered)</Typography><Typography variant="h5" sx={{ fontWeight: 800, color: 'error.main' }}>{formatCurrency(total)}</Typography></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}><Card><CardContent sx={{ p: 2.5 }}><Typography variant="body2" color="text.secondary">Expense Records</Typography><Typography variant="h5" sx={{ fontWeight: 800 }}>{filtered.length}</Typography></CardContent></Card></Grid>
      </Grid>

      <Card>
        <CardContent sx={{ p: 2.5, pb: 1.5 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between">
            <TextField select label="Category" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} sx={{ minWidth: 220 }}>
              <MenuItem value="all">All Categories</MenuItem>
              {categories.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField>
          </Stack>
        </CardContent>
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 760 }}>
            <TableHead><TableRow><TableCell>Date</TableCell><TableCell>Title</TableCell><TableCell>Category</TableCell><TableCell>Amount</TableCell><TableCell>Description</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
            <TableBody>
              {filtered.map((e) => (
                <TableRow key={e.id} hover>
                  <TableCell>{formatDate(e.date)}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{e.title}</TableCell>
                  <TableCell>{e.category}</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: 'error.main' }}>{formatCurrency(e.amount)}</TableCell>
                  <TableCell>{e.description || '-'}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(e)}><Pencil size={17} /></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => setConfirm({ open: true, item: e })}><Trash2 size={17} /></IconButton></Tooltip>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && <TableRow><TableCell colSpan={6} sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>No expenses found.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{editing ? 'Edit Expense' : 'Add Expense'}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField label="Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={!!errors.title} helperText={errors.title} fullWidth />
            <TextField select label="Category *" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} error={!!errors.category} helperText={errors.category} fullWidth>
              {categories.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField>
            <TextField label="Amount (PKR) *" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} error={!!errors.amount} helperText={errors.amount} fullWidth />
            <TextField label="Date *" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} InputLabelProps={{ shrink: true }} error={!!errors.date} helperText={errors.date} fullWidth />
            <TextField label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} fullWidth multiline minRows={2} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={save} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog open={confirm.open} title="Delete Expense" message={`Delete "${confirm.item?.title}"?`} confirmLabel="Delete" color="error" onClose={() => setConfirm({ open: false, item: null })} onConfirm={async () => {
        try {
          await deleteExpense(confirm.item.id);
          notify('Expense deleted.');
          setConfirm({ open: false, item: null });
        } catch (error) {
          notify(error.message, 'error');
        }
      }} />
    </Box>
  );
}
