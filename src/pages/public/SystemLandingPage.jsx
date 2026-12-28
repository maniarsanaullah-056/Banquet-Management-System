import { useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Container, IconButton, Stack, Typography } from '@mui/material';
import {
  ArrowRight, ArrowUpRight, BarChart3, Building2, CalendarDays, CheckCircle2, ClipboardCheck,
  CreditCard, LayoutDashboard, LockKeyhole, MessageSquare, Moon, Search, Sun, Users, Wallet,
} from 'lucide-react';
import { useThemeMode } from '../../context/ThemeModeContext';
import './systemLanding.css';

const entryPoints = [
  {
    label: 'For guests', title: 'Plan your celebration', description: 'A dedicated customer website for discovering the right venue, requesting a booking and keeping track of your event.',
    icon: Building2, link: '/customer', cta: 'Open customer website',
    items: ['Browse halls and facilities', 'Check dates and request an event', 'Track bookings with your reference', 'Contact the team and share feedback'],
  },
  {
    label: 'For banquet teams', title: 'Run your entire banquet', description: 'A private workspace for administrators to manage reservations, venue operations and the financial side of every event.',
    icon: LayoutDashboard, link: '/admin/login', cta: 'Admin sign in',
    items: ['Dashboard and booking calendar', 'Halls, customers and inbox', 'Payments, refunds and invoices', 'Expenses, analytics and settings'],
  },
];

const features = [
  { icon: CalendarDays, title: 'Booking & calendar', description: 'Manage requests, confirmations and completed events in one clear calendar.' },
  { icon: Building2, title: 'Hall management', description: 'Organize halls, capacities, event prices and available facilities.' },
  { icon: Users, title: 'Customer records', description: 'Keep booking history and customer information connected.' },
  { icon: CreditCard, title: 'Payments & receipts', description: 'Record advances, balances and refunds, and generate invoices and receipts.' },
  { icon: BarChart3, title: 'Expenses & reports', description: 'Track costs, bookings, revenue and net profit in the admin workspace.' },
  { icon: MessageSquare, title: 'Messages & feedback', description: 'Manage inquiries and approve customer reviews for the public website.' },
];

const journey = [
  { icon: Search, title: 'Discover', description: 'Guests explore halls, capacities and facilities.' },
  { icon: CalendarDays, title: 'Request', description: 'Choose an event date and submit a booking request.' },
  { icon: ClipboardCheck, title: 'Manage', description: 'The team checks availability, confirms bookings and records payments.' },
  { icon: CheckCircle2, title: 'Complete', description: 'Track the event status and manage the final invoice and report.' },
];

function Brand() {
  return <RouterLink to="/" className="bms-brand" aria-label="Banquet system home">
    <span className="bms-mark">M</span>
    <span><strong>Maniar'$</strong><small>BANQUET MANAGEMENT</small></span>
  </RouterLink>;
}

export default function SystemLandingPage() {
  const { mode, toggleMode } = useThemeMode();
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <Box className="bms-landing" data-theme={mode}>
      <header className="bms-nav">
        <Container maxWidth="xl" className="bms-nav-inner">
          <Brand />
          <nav aria-label="System overview" className="bms-nav-links">
            <a href="#about">About</a><a href="#features">Features</a><a href="#workflow">How it works</a>
          </nav>
          <Stack direction="row" alignItems="center" spacing={1}>
            <IconButton aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleMode} className="bms-theme">
              {mode === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </IconButton>
            <Button component={RouterLink} to="/admin/login" variant="outlined" className="bms-nav-login" startIcon={<LockKeyhole size={16} />}>Admin login</Button>
          </Stack>
        </Container>
      </header>

      <main>
        <section className="bms-hero">
          <Container maxWidth="xl" className="bms-hero-grid">
            <div className="bms-hero-copy">
              <div className="bms-eyebrow"><span /> BANQUET BOOKING &amp; MANAGEMENT</div>
              <Typography component="h1" className="bms-hero-title">Every celebration,<br /><em>seamlessly managed.</em></Typography>
              <p>One complete system for guests to book their special events and banquet administrators to manage every detail, from the first inquiry to the final receipt.</p>
              <div className="bms-hero-actions">
                <Button component={RouterLink} to="/customer" className="bms-gold-button" variant="contained" startIcon={<Building2 size={19} />} endIcon={<ArrowRight size={18} />}>Customer website</Button>
                <Button component={RouterLink} to="/admin/login" className="bms-outline-button" variant="outlined" startIcon={<LayoutDashboard size={19} />}>Admin dashboard</Button>
              </div>
              <div className="bms-hero-tags"><span><CheckCircle2 size={16} /> No customer account required</span><span><LockKeyhole size={16} /> Private admin access</span></div>
            </div>
            <div className="bms-hero-visual">
              <div className="bms-photo"><img src="/venue/hero.webp" alt="Elegant banquet seating and celebration venue" /></div>
              <div className="bms-photo-caption"><span>THE VENUE EXPERIENCE</span><strong>Beautiful events. Organized operations.</strong></div>
              <div className="bms-flow-card" aria-label="Illustrative booking workflow">
                <span className="bms-flow-label">BOOKING JOURNEY</span>
                {[['Event request', CalendarDays], ['Admin confirmation', CheckCircle2], ['Payment & receipt', Wallet]].map(([label, Icon], index) => <div className="bms-flow-row" key={label}><span className="bms-flow-icon"><Icon size={17} /></span><span>{label}</span><small>0{index + 1}</small></div>)}
              </div>
            </div>
          </Container>
        </section>

        <section id="about" className="bms-section">
          <Container maxWidth="xl">
            <div className="bms-section-heading"><div className="bms-eyebrow bms-accent"><span /> ABOUT THE SYSTEM</div><h2>One platform. Two clear experiences.</h2><p>Maniar's Banquet brings the guest-facing booking website and an organized business management workspace together, so each side has the tools it needs.</p></div>
            <div className="bms-entry-grid">
              {entryPoints.map(({ label, title, description, icon: Icon, items, link, cta }, i) => <article className={'bms-entry bms-entry-' + i} key={label}>
                <div className="bms-entry-top"><span className="bms-entry-icon"><Icon size={26} /></span><span className="bms-entry-tag">{label}</span></div>
                <h3>{title}</h3><p>{description}</p>
                <ul>{items.map(item => <li key={item}><CheckCircle2 size={17} />{item}</li>)}</ul>
                <Button component={RouterLink} to={link} variant={i ? 'outlined' : 'contained'} endIcon={<ArrowUpRight size={18} />}>{cta}</Button>
              </article>)}
            </div>
          </Container>
        </section>

        <section id="features" className="bms-section bms-features-section">
          <Container maxWidth="xl">
            <div className="bms-section-heading"><div className="bms-eyebrow bms-accent"><span /> WHY MANIAR'S BANQUET</div><h2>Everything you need, under one roof.</h2><p>From venue discovery to business reporting, every part of the event journey connects to the same platform.</p></div>
            <div className="bms-feature-grid">{features.map(({ icon: Icon, title, description }) => <article className="bms-feature" key={title}><span className="bms-feature-icon"><Icon size={23} /></span><h3>{title}</h3><p>{description}</p></article>)}</div>
          </Container>
        </section>

        <section id="workflow" className="bms-section">
          <Container maxWidth="xl">
            <div className="bms-section-heading"><div className="bms-eyebrow bms-accent"><span /> HOW IT WORKS</div><h2>From first inquiry to the big day.</h2><p>A straightforward booking experience backed by a powerful administration workflow.</p></div>
            <div className="bms-journey">{journey.map(({ icon: Icon, title, description }, i) => <article key={title}><div className="bms-step"><Icon size={24} /><small>0{i + 1}</small></div><h3>{title}</h3><p>{description}</p></article>)}</div>
            <div className="bms-cta">
              <div><div className="bms-eyebrow"><span /> READY TO GET STARTED?</div><h2>Your event. Your business. One place.</h2><p>Choose the experience that works for you.</p></div>
              <div className="bms-cta-actions"><Button component={RouterLink} to="/customer" variant="contained" className="bms-gold-button" endIcon={<ArrowRight size={18} />}>Explore customer site</Button><Button component={RouterLink} to="/admin/login" variant="outlined" className="bms-outline-button">Admin sign in</Button></div>
            </div>
          </Container>
        </section>
      </main>

      <footer className="bms-footer"><Container maxWidth="xl" className="bms-footer-inner"><Brand /><span>Banquet Booking &amp; Management System</span><div><RouterLink to="/halls">Browse halls</RouterLink><RouterLink to="/booking-status">Track booking</RouterLink><RouterLink to="/admin/login">Admin portal</RouterLink></div></Container></footer>
    </Box>
  );
}
