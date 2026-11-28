import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { eventPerformance } from '../lib/analyticsApi';
import { EVENT_STATUSES } from '../lib/eventForms';
import { messageFor } from '../lib/errors';
import Pagination from '../components/Pagination.jsx';
import { EventCardsSkeleton } from '../components/LoadingSkeleton.jsx';
import './OrganizerEvents.css';

const PAGE_SIZE = 20;
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function reportingWindow() {
  const today = new Date();
  const midnight = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const from = new Date(midnight);
  from.setUTCDate(from.getUTCDate() - 29);
  return { from: from.toISOString(), to: new Date(midnight.getTime() + 86400000).toISOString() };
}

function startsLabel(value) {
  if (!value) return 'Date not set';
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

export default function OrganizerEvents() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const period = reportingWindow();
  const events = useQuery({
    queryKey: ['organizer-events-page', page, search, status, period.from, period.to],
    queryFn: () => eventPerformance({ page, pageSize: PAGE_SIZE, search, status, ...period }),
  });
  const rows = events.data?.rows ?? [];

  return (
    <div className="page reveal organizer-events-page">
      <header className="page-hero workspace-page-hero">
        <span className="eyebrow">Organizer workspace</span>
        <h1>Events</h1>
        <p>Find and manage the events you own. Sales figures cover the last 30 days.</p>
      </header>

      <section className="section">
        <form className="row organizer-event-filters" role="search" onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setSearch(searchInput.trim());
        }}>
          <label>Search events<input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} /></label>
          <label>Status
            <select value={status} onChange={(event) => { setPage(1); setStatus(event.target.value); }}>
              <option value="">All statuses</option>
              {EVENT_STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <button type="submit">Search</button>
          {(search || status) && <button type="button" onClick={() => {
            setPage(1); setSearchInput(''); setSearch(''); setStatus('');
          }}>Clear filters</button>}
        </form>

        {events.isLoading && <EventCardsSkeleton count={3} />}
        {events.isError && <div>
          <p role="alert" className="alert danger">{messageFor(events.error)}</p>
          <button type="button" onClick={() => events.refetch()}>Retry loading events</button>
        </div>}
        {!events.isLoading && !events.isError && rows.length === 0 && <p className="muted" style={{ marginTop: 16 }}>
          {search || status ? 'No events match these filters.' : 'No events yet. Create an event from the Overview page.'}
        </p>}
        {rows.length > 0 && <div className="table-card organizer-performance-table" style={{ marginTop: 16 }}>
          <table>
            <caption className="sr-only">Events available to manage</caption>
            <thead><tr>
              <th scope="col">Event</th><th scope="col">Status / date</th>
              <th scope="col">Tickets sold</th><th scope="col">Capacity remaining</th>
              <th scope="col">Net sales (30 days)</th><th scope="col">Action</th>
            </tr></thead>
            <tbody>{rows.map((event) => <tr key={event.id}>
              <th scope="row"><strong>{event.title}</strong>
                <span className="mono muted" style={{ display: 'block', fontSize: '0.72rem' }}>{event.id}</span>
              </th>
              <td><span className={`badge${event.status === 'published' ? ' ok' : ''}`}>{event.status}</span>
                <span className="organizer-performance-date">{startsLabel(event.startsAt)}</span>
              </td>
              <td>{event.ticketsSold}</td><td>{event.capacityRemaining} / {event.capacity}</td>
              <td>{money.format(event.netRevenueCents / 100)}</td>
              <td><Link to={`/organizer/events/${event.id}`} className="btn ghost">Manage</Link></td>
            </tr>)}</tbody>
          </table>
        </div>}
        {events.data && <Pagination
          page={events.data.page}
          pageSize={events.data.pageSize}
          total={events.data.total}
          totalPages={events.data.totalPages}
          onPageChange={setPage}
        />}
      </section>
    </div>
  );
}
