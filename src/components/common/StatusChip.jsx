import { Chip } from '@mui/material';
import { bookingStatusColor, paymentStatusColor, titleCase } from '../../utils/formatters';

export default function StatusChip({ status, type = 'booking', size = 'small', sx }) {
  const color = type === 'payment' ? paymentStatusColor(status) : bookingStatusColor(status);
  return <Chip label={titleCase(status || 'Unknown')} color={color} size={size} sx={{ fontWeight: 700, ...sx }} />;
}
