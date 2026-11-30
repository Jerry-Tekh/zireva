import { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from './lib/auth.jsx';
import Browse from './pages/Browse.jsx';
import EventDetail from './pages/EventDetail.jsx';
import Confirmation from './pages/Confirmation.jsx';
import PaymentCallback from './pages/PaymentCallback.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Account from './pages/Account.jsx';
import MyTickets from './pages/MyTickets.jsx';
import OrganizerDashboard from './pages/OrganizerDashboard.jsx';
import OrganizerEvents from './pages/OrganizerEvents.jsx';
import OrganizerEvent from './pages/OrganizerEvent.jsx';
import Scanner from './pages/Scanner.jsx';
import AdminOverview from './pages/AdminOverview.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import SystemHealth from './components/SystemHealth.jsx';
import BrandMark from './components/BrandMark.jsx';
import { RequireAuth, RequireRole } from './components/RouteGuards.jsx';
import DashboardLayout from './components/DashboardLayout.jsx';

function FooterSectionLink({ landingRoute, id, className, children }) {
  return landingRoute
    ? <a className={className} href={`#${id}`}>{children}</a>
    : <a className={className} href={`/#${id}`}>{children}</a>;
}

function Nav({ isLanding, showDiscovery }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const link = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;
  const scrollTo = (id) => (event) => {
    if (!isLanding) return;
    event.preventDefault();
    close();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };
  return (
    <>
      <button className="nav-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen((o) => !o)}><svg viewBox="0 0 24 24" aria-hidden="true">{open ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg><span className="nav-toggle-label">{open ? 'Close' : 'Menu'}</span></button>
      <div className={`nav${user ? ' nav-authenticated' : ''}${open ? ' open' : ''}`}>
        <div className="nav-primary">
          {showDiscovery && <>
            <a href={isLanding ? '#all-events' : '/#all-events'} className="nav-link" onClick={isLanding ? scrollTo('all-events') : close}>Events</a>
            <a href={isLanding ? '#categories' : '/#categories'} className="nav-link" onClick={isLanding ? scrollTo('categories') : close}>Categories</a>
            <a href={isLanding ? '#venues' : '/#venues'} className="nav-link" onClick={isLanding ? scrollTo('venues') : close}>Places</a>
            <a href={isLanding ? '#how-it-works' : '/#how-it-works'} className="nav-link" onClick={isLanding ? scrollTo('how-it-works') : close}>How it works</a>
            <a href={isLanding ? '#organizers' : '/#organizers'} className="nav-link" onClick={isLanding ? scrollTo('organizers') : close}>For organizers</a>
          </>}
          {!user && !isLanding && <NavLink to="/login" className={link} onClick={close}>Log in</NavLink>}
        </div>
        <div className="nav-utilities">
          {user ? (
            <>
              <NavLink to="/dashboard" className="btn primary nav-join nav-dashboard" onClick={close}>Dashboard</NavLink>
              <span className="nav-email">{user.email}</span>
              <button className="ghost" onClick={async () => { close(); await logout(); navigate('/'); }}>Log out</button>
            </>
          ) : isLanding ? (
            <>
              <NavLink to="/login" className="nav-link nav-login" onClick={close}>Log in</NavLink>
              <Link to="/register" className="btn primary nav-join" onClick={close}>Create event</Link>
            </>
          ) : null}
        </div>
      </div>
    </>
  );
}

export default function App() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) return;
    window.scrollTo(0, 0);
  }, [pathname]);
  const landingRoute = pathname === '/';
  const authRoute = pathname === '/login' || pathname === '/register';
  const eventRoute = pathname.startsWith('/events/') || pathname.startsWith('/orders/') || pathname === '/payment/callback';
  const dashboardRoute = ['/dashboard', '/account', '/tickets', '/scan', '/admin/overview', '/admin/users'].includes(pathname)
    || pathname.startsWith('/organizer');
  return (
    <div className={`app-shell${dashboardRoute ? ' has-dashboard' : ''}${landingRoute ? ' landing-shell' : ''}${authRoute ? ' auth-shell' : ''}${eventRoute ? ' event-shell' : ''}`}>
      {!authRoute && (
        <header className="app-header">
          <div className="app-header-inner">
            <Link to="/" className="brand">
              <BrandMark />
              <span className="brand-name">Zireva</span>
            </Link>
            <Nav isLanding={landingRoute} showDiscovery={landingRoute || eventRoute} />
          </div>
        </header>
      )}
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Browse />} />
          <Route path="/events/:id" element={<EventDetail />} />
          <Route path="/orders/:id" element={<Confirmation />} />
          <Route path="/payment/callback" element={<PaymentCallback />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<RequireAuth><DashboardLayout /></RequireAuth>}>
            <Route path="/dashboard" element={null} />
            <Route path="/account" element={<Account />} />
            <Route path="/tickets" element={<MyTickets />} />
            <Route path="/organizer" element={<RequireRole roles={['organizer', 'super_admin']}><OrganizerDashboard /></RequireRole>} />
            <Route path="/organizer/events" element={<RequireRole roles={['organizer', 'super_admin']}><OrganizerEvents /></RequireRole>} />
            <Route path="/organizer/events/:id" element={<RequireRole roles={['organizer', 'super_admin']}><OrganizerEvent /></RequireRole>} />
            <Route path="/scan" element={<RequireRole roles={['event_staff', 'super_admin']}><Scanner /></RequireRole>} />
            <Route path="/admin/overview" element={<RequireRole roles={['super_admin']}><AdminOverview /></RequireRole>} />
            <Route path="/admin/users" element={<RequireRole roles={['super_admin']}><AdminUsers /></RequireRole>} />
          </Route>
        </Routes>
      </main>
      {authRoute ? null : landingRoute || eventRoute ? (
        <footer className="app-footer landing-footer">
          <div className="landing-footer-cta">
            <div><span className="eyebrow">OUT TONIGHT OR PLANNING AHEAD?</span><h2>Make a date of it.</h2><p>Browse upcoming events or sign in to manage your tickets.</p></div>
            <div className="landing-footer-actions"><FooterSectionLink landingRoute={landingRoute} id="all-events" className="footer-action-primary">Explore events <span aria-hidden="true">→</span></FooterSectionLink><Link to="/register" className="footer-action-secondary">Create an account</Link></div>
          </div>
          <div className="landing-footer-main">
            <div className="landing-footer-brand">
              <Link to="/" className="brand">
                <BrandMark />
                <span className="brand-name">Zireva</span>
              </Link>
              <p>Find your people. Find your next.<br />Make more room for live experiences.</p>
            </div>
            <nav className="landing-footer-column" aria-label="Discover">
              <h2>Discover</h2>
              <FooterSectionLink landingRoute={landingRoute} id="events">Upcoming events</FooterSectionLink>
              <FooterSectionLink landingRoute={landingRoute} id="all-events">All events</FooterSectionLink>
              <FooterSectionLink landingRoute={landingRoute} id="categories">Categories</FooterSectionLink>
              <FooterSectionLink landingRoute={landingRoute} id="venues">Places</FooterSectionLink>
              <FooterSectionLink landingRoute={landingRoute} id="for-everyone">Who it is for</FooterSectionLink>
            </nav>
            <nav className="landing-footer-column" aria-label="How Zireva works">
              <h2>The experience</h2>
              <FooterSectionLink landingRoute={landingRoute} id="how-it-works">How it works</FooterSectionLink>
              <Link to="/tickets">My tickets</Link>
              <Link to="/login">Sign in</Link>
            </nav>
            <nav className="landing-footer-column" aria-label="For organizers">
              <h2>For organizers</h2>
              <FooterSectionLink landingRoute={landingRoute} id="organizers">Why Zireva</FooterSectionLink>
              <Link to="/register">Start hosting</Link>
              <Link to="/login">Organizer sign in</Link>
            </nav>
          </div>
          <div className="landing-footer-bottom">
            <span>© {new Date().getFullYear()} Zireva. Events, tickets, and entry in one place.</span>
            <div className="landing-footer-status"><span>Platform status</span><SystemHealth /></div>
          </div>
        </footer>
      ) : (
        <footer className="app-footer">
          <div className="app-footer-inner">
            <span className="eyebrow">Zireva Live Events</span>
            <SystemHealth />
          </div>
        </footer>
      )}
    </div>
  );
}
