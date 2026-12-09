import { Box, Card, CardContent, Stack, Typography } from '@mui/material';

export default function StatCard({ title, value, subtitle, icon, color = 'primary.main', onClick }) {
  return (
    <Card
      onClick={onClick}
      sx={{
        height: '100%',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 0.18s ease, box-shadow 0.18s ease',
        '&:hover': onClick ? { transform: 'translateY(-2px)', boxShadow: 4 } : undefined,
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, mb: 0.75 }}>{title}</Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, lineHeight: 1.1, color: 'text.primary' }}>{value}</Typography>
            {subtitle && <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>{subtitle}</Typography>}
          </Box>
          {icon && (
            <Box
              sx={{
                width: 48, height: 48, borderRadius: 2.5, display: 'grid', placeItems: 'center',
                bgcolor: (t) => t.palette.mode === 'dark' ? 'rgba(200,169,106,0.12)' : 'rgba(122,31,61,0.08)',
                color,
                flexShrink: 0,
              }}
            >
              {icon}
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
