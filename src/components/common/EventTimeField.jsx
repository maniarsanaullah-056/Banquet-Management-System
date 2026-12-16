import { TextField } from '@mui/material';

export default function EventTimeField({ label, name, value, onChange, error }) {
  return (
    <TextField
      required
      fullWidth
      type="time"
      label={label}
      name={name}
      value={value}
      onChange={onChange}
      error={Boolean(error)}
      helperText={error}
      slotProps={{ inputLabel: { shrink: true }, htmlInput: { step: 60 } }}
      sx={{ '& input': { minWidth: 0, fontVariantNumeric: 'tabular-nums' } }}
    />
  );
}
