import { Box, Breadcrumbs, Stack, Typography, Link as MuiLink } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export default function PageHeader({ title, subtitle, breadcrumbs = [], action, align = 'left' }) {
  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      spacing={2}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', md: align === 'center' ? 'center' : 'flex-start' }}
      sx={{ mb: 3, p: { xs: 2, sm: 2.5 }, border: '1px solid', borderColor: 'divider', borderRadius: 3, backgroundColor: 'background.paper', boxShadow: 1 }}
    >
      <Box>
        {breadcrumbs.length > 0 && (
          <Breadcrumbs sx={{ mb: 1 }}>
            {breadcrumbs.map((bc, i) =>
              bc.to ? (
                <MuiLink key={i} component={RouterLink} to={bc.to} underline="hover" color="inherit" sx={{ fontSize: 13 }}>
                  {bc.label}
                </MuiLink>
              ) : (
                <Typography key={i} color="text.primary" sx={{ fontSize: 13, fontWeight: 600 }}>
                  {bc.label}
                </Typography>
              )
            )}
          </Breadcrumbs>
        )}
        <Typography component="h1" variant="h4" sx={{ fontWeight: 750, lineHeight: 1.15 }}>{title}</Typography>
        {subtitle && <Typography color="text.secondary" sx={{ mt: 0.75, maxWidth: 720 }}>{subtitle}</Typography>}
      </Box>
      {action ? <Box sx={{ flexShrink: 0, maxWidth: '100%', alignSelf: { xs: 'stretch', md: 'auto' }, '& > *': { maxWidth: '100%' } }}>{action}</Box> : null}
    </Stack>
  );
}
