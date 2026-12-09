import { Box, Typography, Button } from '@mui/material';
import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'Nothing here yet', description = 'There is no data to display.', actionLabel, onAction, icon }) {
  return (
    <Box sx={{ py: 6, px: 2, textAlign: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper' }}>
      <Box sx={{ width: 64, height: 64, borderRadius: '50%', mx: 'auto', mb: 2, display: 'grid', placeItems: 'center', bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.10)' : 'rgba(122,31,61,0.06)', color: 'primary.main' }}>
        {icon || <Inbox size={28} />}
      </Box>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.75 }}>{title}</Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 420, mx: 'auto', mb: actionLabel ? 2.5 : 0 }}>{description}</Typography>
      {actionLabel && onAction && <Button variant="contained" onClick={onAction}>{actionLabel}</Button>}
    </Box>
  );
}
