import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';

export default function ConfirmDialog({ open, title = 'Confirm Action', message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', color = 'primary', onConfirm, onClose, loading }) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>{title}</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary">{message}</Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={loading} color="inherit">{cancelLabel}</Button>
        <Button onClick={onConfirm} variant="contained" color={color} disabled={loading}>{confirmLabel}</Button>
      </DialogActions>
    </Dialog>
  );
}
