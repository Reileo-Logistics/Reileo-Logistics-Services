import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  Banknote,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  Truck,
} from 'lucide-react';
import { dashboard } from '../services/api.js';

function getLocalMonth() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function formatDate(date) {
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

function formatPeriod(period, value) {
  if (period === 'annual') return value;
  const [year, month] = value.split('-').map(Number);
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

function formatTrips(value) {
  return new Intl.NumberFormat().format(Number(value) || 0);
}

function formatRate(value) {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatBookingDate(date) {
  return date ? formatDate(String(date).slice(0, 10)) : 'No delivery date';
}

function DashboardBookingList({ bookings, emptyLabel, returnTo }) {
  if (bookings.length === 0) {
    return <p className="dashboard-empty">{emptyLabel}</p>;
  }

  return (
    <ul className="dashboard-booking-list">
      {bookings.map((booking) => (
        <li key={booking.booking_id}>
          <Link
            to={`/bookings/${booking.booking_id}/view`}
            state={{ from: returnTo }}
          >
            <span className="dashboard-booking-main">
              <strong>{booking.booking_no || `Booking ${booking.booking_id}`}</strong>
              <span>{booking.customer_name || 'No customer assigned'}</span>
            </span>
            <span className="dashboard-booking-meta">
              <span>{formatBookingDate(booking.delivery_date)}</span>
              {booking.status_name && <span className="dashboard-booking-status">{booking.status_name}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Dashboard() {
  const location = useLocation();
  const [period, setPeriod] = useState('monthly');
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const currentPeriod = period === 'monthly'
    ? getLocalMonth()
    : String(new Date().getFullYear());
  const periodValue = selectedPeriod || currentPeriod;
  const periodLabel = formatPeriod(period, periodValue);
  const currentYear = new Date().getFullYear();
  const availableYears = Array.from(
    { length: currentYear - 1999 },
    (_, index) => String(currentYear - index)
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    dashboard.summary({ period, value: periodValue })
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((requestError) => {
        if (active) {
          setSummary(null);
          setError(requestError.message || 'Unable to load dashboard data.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [period, periodValue]);

  const currentSummary =
    summary?.period === period && summary?.period_value === periodValue
      ? summary
      : null;
  const periodRange = currentSummary
    ? `${formatDate(currentSummary.period_start)} – ${formatDate(currentSummary.period_end)}`
    : periodLabel;
  const cards = [
    {
      label: `${period === 'monthly' ? 'Monthly' : 'Annual'} Trips`,
      period: periodRange,
      value: currentSummary ? formatTrips(currentSummary.period_trips) : '—',
      Icon: Truck,
      color: '#2563eb',
    },
    {
      label: `${period === 'monthly' ? 'Monthly' : 'Annual'} Total Rates`,
      period: periodRange,
      value: currentSummary ? formatRate(currentSummary.period_total_rates) : '—',
      Icon: Banknote,
      color: '#16a34a',
    },
    {
      label: 'Average Trips per Day',
      period: periodRange,
      value: currentSummary ? formatTrips(currentSummary.average_daily_trips) : '—',
      Icon: Truck,
      color: '#0891b2',
    },
    {
      label: 'Average Rates per Day',
      period: periodRange,
      value: currentSummary ? formatRate(currentSummary.average_daily_rates) : '—',
      Icon: Banknote,
      color: '#7c3aed',
    },
  ];
  const statusCounts = currentSummary?.status_counts || [];
  const maxStatusCount = Math.max(1, ...statusCounts.map((status) => status.booking_count));

  return (
    <section className="dashboard-page">
      <header className="page-header">
        <div>
          <div className="breadcrumb">Dashboard / Overview</div>
          <h2>Dashboard</h2>
          <div className="dashboard-subtitle">
            Trips and billed rates by delivery date
          </div>
        </div>
        <div className="dashboard-period-filter" aria-label="Dashboard reporting period">
          <div className="dashboard-period-toggle" role="group" aria-label="Choose reporting period">
            <button
              type="button"
              className={period === 'monthly' ? 'active' : ''}
              aria-pressed={period === 'monthly'}
              onClick={() => { setPeriod('monthly'); setSelectedPeriod(''); }}
            >
              Monthly
            </button>
            <button
              type="button"
              className={period === 'annual' ? 'active' : ''}
              aria-pressed={period === 'annual'}
              onClick={() => { setPeriod('annual'); setSelectedPeriod(''); }}
            >
              Annual
            </button>
          </div>
          <label className={`dashboard-period-select${selectedPeriod ? ' dashboard-period-selected' : ''}`}>
            <CalendarDays size={18} aria-hidden="true" />
            <span className="sr-only">Choose {period === 'monthly' ? 'month' : 'year'}</span>
            {period === 'monthly' ? (
              <input
                type="month"
                value={selectedPeriod}
                onChange={(event) => setSelectedPeriod(event.target.value)}
                aria-label="Choose month"
              />
            ) : (
              <select
                value={selectedPeriod}
                onChange={(event) => setSelectedPeriod(event.target.value)}
                aria-label="Choose year"
              >
                <option value="">Choose year</option>
                {availableYears.map((year) => (
                  <option value={year} key={year}>{year}</option>
                ))}
              </select>
            )}
          </label>
        </div>
      </header>

      {error && <div className="dashboard-error" role="alert">{error}</div>}

      <div className="dashboard-summary-heading">
        <h3>Trip summary</h3>
        {loading && <span className="dashboard-loading"><Loader2 size={16} /> Updating…</span>}
      </div>
      <div className="dashboard-cards" aria-live="polite" aria-busy={loading}>
        {cards.map(({ label, period, value, Icon, color }) => (
          <article className="dashboard-card" key={label}>
            <div className="dashboard-card-icon" style={{ backgroundColor: color }}>
              <Icon size={22} aria-hidden="true" />
            </div>
            <div className="dashboard-card-content">
              <div className="dashboard-card-label">{label}</div>
              <div className="dashboard-card-value">{value}</div>
              <div className="dashboard-card-period">{period}</div>
            </div>
          </article>
        ))}
      </div>

      <div className="dashboard-admin-grid">
        <section className="dashboard-panel" aria-labelledby="dashboard-status-heading">
          <div className="dashboard-panel-header">
            <div className="dashboard-panel-title">
              <CheckCircle2 size={18} />
              <div>
                <h3 id="dashboard-status-heading">Bookings by status</h3>
                <span>All bookings</span>
              </div>
            </div>
            <Link className="dashboard-panel-link" to="/bookings">View bookings</Link>
          </div>
          {loading && !currentSummary ? (
            <p className="dashboard-empty">Loading status counts…</p>
          ) : statusCounts.length ? (
            <ul className="dashboard-status-list">
              {statusCounts.map(({ status_name: statusName, booking_count: count }, index) => (
                <li key={statusName || `status-${index}`}>
                  <span className="dashboard-status-name">{statusName || 'Unknown'}</span>
                  <span className="dashboard-status-bar" aria-hidden="true">
                    <span style={{ width: `${(count / maxStatusCount) * 100}%` }} />
                  </span>
                  <strong>{formatTrips(count)}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <p className="dashboard-empty">No booking statuses to show.</p>
          )}
        </section>

        <section className="dashboard-panel" aria-labelledby="dashboard-attention-heading">
          <div className="dashboard-panel-header">
            <div className="dashboard-panel-title">
              <AlertTriangle size={18} />
              <div>
                <h3 id="dashboard-attention-heading">Delivery attention</h3>
                <span>Compared with {currentSummary ? formatDate(currentSummary.reference_date) : 'today'}</span>
              </div>
            </div>
          </div>
          {loading && !currentSummary ? (
            <p className="dashboard-empty">Loading delivery schedule…</p>
          ) : (
            <div className="dashboard-attention-columns">
              <div className="dashboard-attention-group">
                <div className="dashboard-attention-heading">
                  <AlertTriangle size={15} />
                  <h4>Overdue</h4>
                  <strong>{formatTrips(currentSummary?.overdue_count)}</strong>
                </div>
                <DashboardBookingList
                  bookings={currentSummary?.overdue_bookings || []}
                  emptyLabel="No overdue active deliveries."
                  returnTo={`${location.pathname}${location.search}`}
                />
              </div>
              <div className="dashboard-attention-group">
                <div className="dashboard-attention-heading">
                  <Clock3 size={15} />
                  <h4>Due in the next 7 days</h4>
                  <strong>{formatTrips(currentSummary?.upcoming_count)}</strong>
                </div>
                <DashboardBookingList
                  bookings={currentSummary?.upcoming_bookings || []}
                  emptyLabel="No upcoming active deliveries."
                  returnTo={`${location.pathname}${location.search}`}
                />
              </div>
            </div>
          )}
        </section>

        <section className="dashboard-panel" aria-labelledby="dashboard-approvals-heading">
          <div className="dashboard-panel-header">
            <div className="dashboard-panel-title">
              <Clock3 size={18} />
              <div>
                <h3 id="dashboard-approvals-heading">Pending approvals</h3>
                <span>All dates · Under Review</span>
              </div>
            </div>
            <strong className="dashboard-panel-count">{formatTrips(currentSummary?.pending_approval_count)}</strong>
          </div>
          {loading && !currentSummary ? (
            <p className="dashboard-empty">Loading pending approvals…</p>
          ) : (
            <>
              <DashboardBookingList
                bookings={currentSummary?.pending_approvals || []}
                emptyLabel="No bookings are awaiting review."
                returnTo={`${location.pathname}${location.search}`}
              />
              {(currentSummary?.pending_approval_count || 0) > 5 && (
                <Link className="dashboard-panel-link dashboard-panel-more" to="/bookings">
                  View all {formatTrips(currentSummary.pending_approval_count)} pending approvals
                </Link>
              )}
            </>
          )}
        </section>
      </div>
    </section>
  );
}
