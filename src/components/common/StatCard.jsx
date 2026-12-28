import { alpha, lighten } from '@mui/material/styles';
import { Box, Card, CardContent, Stack, Typography } from '@mui/material';

export default function StatCard({ title, value, subtitle, icon, color = 'primary.main', onClick }) {
  return (
    <Card
      onClick={onClick}
      variant="outlined"
      sx={{
        height: '100%',
        position: 'relative',
        borderColor: (t) => alpha(color.startsWith('#') ? color : t.palette.primary.main, t.palette.mode === 'dark' ? .40 : .28),
        backgroundImage: (t) => 'linear-gradient(125deg, ' + alpha(color.startsWith('#') ? color : t.palette.primary.main, t.palette.mode === 'dark' ? .10 : .055) + ', transparent 65%)',
        '&::before': { content: '""', position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, background: (t) => color.startsWith('#') ? color : t.palette.primary.main },
        cursor: onClick ? 'pointer' : 'default',
        transition: 'border-color .16s ease, box-shadow .16s ease, transform .16s ease',
        'a:hover &, a:focus-visible &': { boxShadow: 2, borderColor: 'secondary.main', transform: 'translateY(-2px)' },
        '&:hover': { boxShadow: 3, borderColor: (t) => color.startsWith('#') ? color : t.palette.primary.main, transform: 'translateY(-2px)' },
      }}
    >
      <CardContent sx={{ p: { xs: 1.5, sm: 2.2 }, pl: { xs: 1.8, sm: 2.5 }, '&:last-child': { pb: { xs: 1.5, sm: 2.2 } } }}>
        <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 650, mb: 0.65, minHeight: '2.5em', fontSize: '.79rem', lineHeight: 1.3 }}>{title}</Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, lineHeight: 1.1, color: 'text.primary', fontFamily: 'inherit', fontSize: { xs: '1.12rem', sm: '1.45rem', xl: '1.6rem' }, fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere' }}>{value}</Typography>
            {subtitle && <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>{subtitle}</Typography>}
          </Box>
          {icon && (
            <Box
              sx={{
                width: { xs: 30, sm: 42 }, height: { xs: 30, sm: 42 }, border: '1px solid', borderColor: (t) => alpha(color.startsWith('#') ? color : t.palette.primary.main,.25), borderRadius: 2.2, display: 'grid', placeItems: 'center', '& svg': { width: { xs: 15, sm: 19 }, height: { xs: 15, sm: 19 } },
                bgcolor: (t) => alpha(color.startsWith('#') ? color : t.palette.primary.main, t.palette.mode === 'dark' ? .23 : .10),
                color: (t) => {
                  const accent = color.startsWith('#') ? color : t.palette.primary.main;
                  return t.palette.mode === 'dark' ? lighten(accent, .45) : accent;
                },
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
