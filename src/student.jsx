import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import hero3dImg from './assets/hostel-hero-3d.png';
import { api, errorMessage, useApi } from './api.js';
import {
  addDays, ConfirmAction, dateLabel, diffNights, Feedback, priceLabel, RoomModel3D, TiltCard, today
} from './ui.jsx';

export function Home({ user }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  function handleMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setTilt({ rx: (px - 0.5) * 9, ry: (0.5 - py) * 9 });
  }

  return <>
    <section className="hero-3d" onMouseMove={handleMove} onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}>
      <div className="hero-copy">
        <p className="eyebrow">Campus Accommodation Portal</p>
        <h1>Book your hostel room with confidence.</h1>
        <p>
          Explore real-time room availability, preview room layouts, choose your stay dates, and track every booking
          status from one clean dashboard.
        </p>
        <div className="actions">
          <Link className="button cta" to="/rooms">Browse rooms <span aria-hidden="true">→</span></Link>
          {!user && <Link className="button secondary" to="/login">Sign in</Link>}
          {user?.role === 'student' && <Link className="button secondary" to="/dashboard">User dashboard</Link>}
          {user?.role === 'admin' && <Link className="button secondary" to="/admin">Admin dashboard</Link>}
        </div>
      </div>
      <div className="hero-visual">
        <div className="hero-stage" style={{ '--rot-y': `${tilt.rx.toFixed(2)}deg`, '--rot-x': `${tilt.ry.toFixed(2)}deg` }}>
          <img src={hero3dImg} alt="3D architectural illustration of modern campus hostel building" />
          <div className="float-badge top">
            <span className="badge-dot" aria-hidden="true" />
            Live Room Availability
          </div>
          <div className="float-badge bottom">
            <span className="badge-dot warm" aria-hidden="true" />
            Overlap-Protected Stays
          </div>
        </div>
      </div>
    </section>

    <section className="step-grid" aria-label="How hostel booking works">
      <article className="step-card">
        <span className="step-num">1</span>
        <h2>Browse &amp; Filter Rooms</h2>
        <p className="muted">Search by room number, room type, capacity, or nightly rate to find the right fit.</p>
      </article>
      <article className="step-card">
        <span className="step-num">2</span>
        <h2>Pick Dates &amp; Review Cost</h2>
        <p className="muted">Choose check-in and check-out dates and preview total nights and stay cost instantly.</p>
      </article>
      <article className="step-card">
        <span className="step-num">3</span>
        <h2>Track Status Anytime</h2>
        <p className="muted">Follow requests from Pending to Approved or Cancelled with full booking details.</p>
      </article>
    </section>
  </>;
}

export function AccountForm({ register = false, onSignIn }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { state } = useLocation();

  async function submit(event) {
    event.preventDefault();
    setError('');
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (register && values.password !== values.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const payload = register
        ? { name: values.name, email: values.email, password: values.password }
        : { email: values.email, password: values.password };
      const { data } = await api.post(register ? '/auth/register' : '/auth/login', payload);
      if (register) {
        navigate('/login', { state: { created: true, from: state?.from } });
      } else {
        onSignIn(data);
        const destination = state?.from?.startsWith('/rooms/') ? state.from : '/dashboard';
        navigate(data.user.role === 'admin' ? '/admin' : destination, { replace: true });
      }
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-shell">
      <aside className="auth-banner">
        <div>
          <p className="eyebrow" style={{ color: '#ffd38e' }}>Hostel Smart Access</p>
          <h1 style={{ fontSize: 'clamp(1.7rem, 3.2vw, 2.2rem)', marginBottom: '0.6rem' }}>
            {register ? 'Student Registration' : 'Welcome Back'}
          </h1>
          <p style={{ color: '#d5dfec', marginBottom: 0 }}>
            {register
              ? 'Create your campus account to request rooms, inspect stay totals, and manage reservations.'
              : 'Sign in with your student or admin credentials to manage rooms and bookings.'}
          </p>
        </div>
        <div className="keycard-3d" aria-hidden="true">
          <div style={{ fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.78 }}>
            Campus Key Pass
          </div>
          <div style={{ fontSize: '1.1rem', fontWeight: 750, marginTop: '0.35rem' }}>
            {register ? 'New Resident Card' : 'JWT Protected Access'}
          </div>
          <div style={{ fontSize: '0.82rem', opacity: 0.85, marginTop: '0.45rem' }}>
            Encrypted credentials · Role-verified session
          </div>
        </div>
      </aside>

      <div className="panel">
        <h2>{register ? 'Create a student account' : 'Sign in to your account'}</h2>
        {!register && state?.created && (
          <p className="message success" role="status">Account created. Sign in to continue.</p>
        )}
        <Feedback error={error} />
        <form onSubmit={submit}>
          {register && <label>Full Name<input name="name" autoComplete="name" maxLength={100} required /></label>}
          <label>Email<input type="email" name="email" autoComplete="email" required /></label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete={register ? 'new-password' : 'current-password'}
              minLength={register ? 8 : undefined}
              maxLength={72}
              required
            />
          </label>
          {register && (
            <label>
              Confirm Password
              <input type="password" name="confirmPassword" autoComplete="new-password" minLength={8} maxLength={72} required />
            </label>
          )}
          {register && <small>Use at least 8 characters (up to 72 bytes).</small>}
          <button className="cta" disabled={busy}>
            {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p className="form-footer">
          {register ? 'Already registered? ' : 'New student? '}
          <Link state={{ from: state?.from }} to={register ? '/login' : '/register'}>
            {register ? 'Sign in' : 'Register'}
          </Link>
        </p>
      </div>
    </section>
  );
}

export function Rooms({ user }) {
  const result = useApi('/rooms');
  const [search, setSearch] = useState('');
  const [roomType, setRoomType] = useState('all');
  const [minCapacity, setMinCapacity] = useState('all');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('number-asc');

  const availableRooms = useMemo(() => result.data?.filter(room => room.isAvailable) || [], [result.data]);
  const roomTypes = useMemo(
    () => Array.from(new Set(availableRooms.map(room => room.roomType))).sort(),
    [availableRooms]
  );

  const filteredRooms = useMemo(() => {
    const query = search.trim().toLowerCase();
    const minCap = minCapacity === 'all' ? 0 : Number(minCapacity);
    const maxP = maxPrice === '' ? Infinity : Number(maxPrice);

    return availableRooms
      .filter(room => {
        if (query && !`${room.roomNumber} ${room.roomType}`.toLowerCase().includes(query)) return false;
        if (roomType !== 'all' && room.roomType !== roomType) return false;
        if (room.capacity < minCap) return false;
        if (Number.isFinite(maxP) && room.price > maxP) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'capacity-desc') return b.capacity - a.capacity;
        return a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true });
      });
  }, [availableRooms, search, roomType, minCapacity, maxPrice, sortBy]);

  const hasFilters = Boolean(search || roomType !== 'all' || minCapacity !== 'all' || maxPrice !== '' || sortBy !== 'number-asc');

  function resetFilters() {
    setSearch('');
    setRoomType('all');
    setMinCapacity('all');
    setMaxPrice('');
    setSortBy('number-asc');
  }

  return <>
    <div className="page-head">
      <div>
        <p className="eyebrow">Hostel Inventory</p>
        <h1>Available rooms</h1>
        <p className="muted" style={{ marginBottom: 0 }}>
          Search, filter, and open any room to inspect its 3D layout and request stay dates.
        </p>
      </div>
      <div className="stats-strip">
        <span className="stat-pill">{availableRooms.length} open rooms</span>
        <span className="stat-pill">{roomTypes.length} room {roomTypes.length === 1 ? 'type' : 'types'}</span>
        {user?.role === 'student' && <Link className="button secondary" to="/my-bookings">My bookings</Link>}
        {user?.role === 'admin' && <Link className="button secondary" to="/admin/rooms">Manage rooms</Link>}
      </div>
    </div>

    <div className="filter-bar" role="search" aria-label="Filter available rooms">
      <label>
        Search room
        <input
          type="search"
          placeholder="Room number or type…"
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
      </label>
      <label>
        Room type
        <select value={roomType} onChange={event => setRoomType(event.target.value)}>
          <option value="all">All types</option>
          {roomTypes.map(type => <option key={type} value={type}>{type}</option>)}
        </select>
      </label>
      <label>
        Min capacity
        <select value={minCapacity} onChange={event => setMinCapacity(event.target.value)}>
          <option value="all">Any</option>
          <option value="1">1+ person</option>
          <option value="2">2+ people</option>
          <option value="3">3+ people</option>
          <option value="4">4+ people</option>
        </select>
      </label>
      <label>
        Max price (₹)
        <input
          type="number"
          min="0"
          placeholder="No limit"
          value={maxPrice}
          onChange={event => setMaxPrice(event.target.value)}
        />
      </label>
      <label>
        Sort by
        <select value={sortBy} onChange={event => setSortBy(event.target.value)}>
          <option value="number-asc">Room number</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="capacity-desc">Capacity: High to Low</option>
        </select>
      </label>
      {hasFilters && (
        <button type="button" className="secondary" onClick={resetFilters}>Reset</button>
      )}
    </div>

    <Feedback {...result} />
    {!result.loading && !result.error && availableRooms.length === 0 && (
      <p className="panel" style={{ marginTop: '1rem' }}>There are no available rooms right now.</p>
    )}
    {!result.loading && availableRooms.length > 0 && filteredRooms.length === 0 && (
      <div className="panel" style={{ marginTop: '1rem' }}>
        <p style={{ marginBottom: '0.75rem' }}>No rooms match your current search or filters.</p>
        <button type="button" className="secondary" onClick={resetFilters}>Clear filters</button>
      </div>
    )}

    <div className="grid">
      {filteredRooms.map(room => (
        <TiltCard as="article" className="panel room-card" key={room._id}>
          <div>
            <div className="room-card-top">
              <div>
                <p className="eyebrow" style={{ marginBottom: '0.25rem' }}>{room.roomType}</p>
                <h2 style={{ marginBottom: 0 }}>Room {room.roomNumber}</h2>
              </div>
              <span className="room-price-tag">{priceLabel(room.price)}<small>/night</small></span>
            </div>
            <div className="room-meta">
              <span className="meta-chip">Capacity: {room.capacity}</span>
              <span className="meta-chip" style={{ background: 'var(--green-soft)', color: 'var(--green)' }}>
                Available
              </span>
            </div>
          </div>
          <Link className="button secondary" to={'/rooms/' + room._id}>
            View details <span aria-hidden="true">→</span>
          </Link>
        </TiltCard>
      ))}
    </div>
  </>;
}

export function RoomDetails({ user }) {
  const { id } = useParams();
  const result = useApi('/rooms/' + id);
  const room = result.data;
  return <>
    <Link className="back" to="/rooms">← Back to rooms</Link>
    <Feedback {...result} />
    {room && (
      <section className="detail-layout">
        <RoomModel3D room={room} />
        <div className="panel detail">
          <p className="eyebrow">{room.roomType}</p>
          <h1>Room {room.roomNumber}</h1>
          <p className="muted">
            Interactive 3D room preview based on capacity. Bookings cover the entire room with exclusive check-out dates.
          </p>
          <dl className="facts">
            <div className="fact-box"><dt>Room type</dt><dd>{room.roomType}</dd></div>
            <div className="fact-box"><dt>Capacity</dt><dd>{room.capacity} {room.capacity === 1 ? 'person' : 'people'}</dd></div>
            <div className="fact-box"><dt>Price per night</dt><dd>{priceLabel(room.price)}</dd></div>
            <div className="fact-box">
              <dt>Availability</dt>
              <dd>{room.isAvailable ? 'Open for requests' : 'Unavailable'}</dd>
            </div>
          </dl>
          <div className="actions">
            {room.isAvailable && user?.role !== 'admin' && (
              <Link className="button cta" to={'/rooms/' + id + '/book'}>
                {user ? 'Choose stay dates →' : 'Sign in to book →'}
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link className="button secondary" to="/admin/rooms">Edit in Manage rooms</Link>
            )}
          </div>
        </div>
      </section>
    )}
  </>;
}

export function BookingPage() {
  const { id } = useParams();
  const result = useApi('/rooms/' + id);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const navigate = useNavigate();

  const minCheckIn = today();
  const minCheckOut = checkIn ? addDays(checkIn, 1) : addDays(minCheckIn, 1);
  const nights = diffNights(checkIn, checkOut);
  const room = result.data;

  function handleCheckInChange(value) {
    setCheckIn(value);
    if (checkOut && value && checkOut <= value) {
      setCheckOut('');
    }
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setError('Check-out date must be at least 1 night after check-in.');
      return;
    }
    setBusy(true);
    try {
      await api.post('/bookings', { roomId: id, checkIn, checkOut });
      navigate('/my-bookings', { state: { created: true } });
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return <>
    <Link className="back" to={'/rooms/' + id}>← Room details</Link>
    <Feedback {...result} />
    {room && (
      <section className="booking-grid">
        <div className="panel">
          <p className="eyebrow">{room.roomType}</p>
          <h1>Request Room {room.roomNumber}</h1>
          <p className="muted">
            {priceLabel(room.price)} per night · Your request will start as <strong>Pending</strong> until reviewed by the hostel admin.
          </p>
          <Feedback error={error} />
          <form onSubmit={submit}>
            <label>
              Check-in date
              <input
                type="date"
                name="checkIn"
                min={minCheckIn}
                value={checkIn}
                onChange={event => handleCheckInChange(event.target.value)}
                required
              />
            </label>
            <label>
              Check-out date
              <input
                type="date"
                name="checkOut"
                min={minCheckOut}
                value={checkOut}
                onChange={event => setCheckOut(event.target.value)}
                required
              />
            </label>
            <button className="cta" disabled={busy}>
              {busy ? 'Submitting request…' : 'Submit booking request'}
            </button>
          </form>
        </div>

        <aside className="summary-box" aria-live="polite">
          <h2 style={{ marginBottom: '0.85rem' }}>Stay Cost Preview</h2>
          <div className="summary-row"><span>Room</span><strong>Room {room.roomNumber} ({room.roomType})</strong></div>
          <div className="summary-row"><span>Capacity</span><span>{room.capacity} {room.capacity === 1 ? 'person' : 'people'}</span></div>
          <div className="summary-row"><span>Check-in</span><span>{checkIn ? dateLabel(checkIn) : 'Select date'}</span></div>
          <div className="summary-row"><span>Check-out</span><span>{checkOut ? dateLabel(checkOut) : 'Select date'}</span></div>
          <div className="summary-row"><span>Nights</span><strong>{nights > 0 ? `${nights} ${nights === 1 ? 'night' : 'nights'}` : '—'}</strong></div>
          <div className="summary-row"><span>Nightly rate</span><span>{priceLabel(room.price)}</span></div>
          <div className="summary-row total">
            <span>Estimated total</span>
            <span>{nights > 0 ? priceLabel(nights * room.price) : '—'}</span>
          </div>
        </aside>
      </section>
    )}
  </>;
}

const BOOKING_STATUSES = ['all', 'pending', 'approved', 'rejected', 'cancelled'];

function isoDateInput(value) {
  return typeof value === 'string' ? value.slice(0, 10) : '';
}

function BookingEditForm({ booking, rooms = [], busy = false, onSave, onCancel }) {
  const [roomId, setRoomId] = useState(booking.roomId?._id || '');
  const [checkIn, setCheckIn] = useState(isoDateInput(booking.checkIn));
  const [checkOut, setCheckOut] = useState(isoDateInput(booking.checkOut));
  const [localError, setLocalError] = useState('');

  const minCheckIn = today();
  const minCheckOut = checkIn ? addDays(checkIn, 1) : addDays(minCheckIn, 1);

  async function submit(event) {
    event.preventDefault();
    setLocalError('');
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setLocalError('Check-out date must be at least 1 night after check-in.');
      return;
    }
    const payload = { checkIn, checkOut };
    if (roomId) payload.roomId = roomId;
    await onSave(booking._id, payload);
  }

  return (
    <form className="inline-edit-box" onSubmit={submit}>
      <Feedback error={localError} />
      <div className="inline-edit-grid">
        {rooms.length > 0 && (
          <label>
            Room
            <select value={roomId} onChange={event => setRoomId(event.target.value)} required>
              {rooms.map(room => (
                <option key={room._id} value={room._id}>
                  Room {room.roomNumber} ({room.roomType} · {priceLabel(room.price)}/night)
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Check-in
          <input
            type="date"
            min={minCheckIn}
            value={checkIn}
            onChange={event => {
              const next = event.target.value;
              setCheckIn(next);
              if (checkOut && next && checkOut <= next) setCheckOut('');
            }}
            required
          />
        </label>
        <label>
          Check-out
          <input
            type="date"
            min={minCheckOut}
            value={checkOut}
            onChange={event => setCheckOut(event.target.value)}
            required
          />
        </label>
        <div className="actions">
          <button className="cta" disabled={busy}>{busy ? 'Saving…' : 'Save dates'}</button>
          <button type="button" className="secondary" disabled={busy} onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </form>
  );
}

export function UserDashboard({ user }) {
  const roomsResult = useApi('/rooms');
  const bookingsResult = useApi('/bookings');
  const [roomId, setRoomId] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [editingId, setEditingId] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const rooms = useMemo(() => (roomsResult.data || []).filter(room => room.isAvailable), [roomsResult.data]);
  const bookings = bookingsResult.data || [];
  const activeRoomId = roomId || rooms[0]?._id || '';
  const selectedRoom = rooms.find(room => room._id === activeRoomId);
  const minCheckIn = today();
  const minCheckOut = checkIn ? addDays(checkIn, 1) : addDays(minCheckIn, 1);
  const nights = diffNights(checkIn, checkOut);

  const stats = useMemo(() => {
    const counts = { pending: 0, approved: 0, rejected: 0, cancelled: 0 };
    for (const item of bookings) {
      if (counts[item.status] !== undefined) counts[item.status] += 1;
    }
    return counts;
  }, [bookings]);

  async function quickBook(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!activeRoomId) {
      setError('Select an available room.');
      return;
    }
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setError('Check-out date must be at least 1 night after check-in.');
      return;
    }
    setBusy('create');
    try {
      await api.post('/bookings', { roomId: activeRoomId, checkIn, checkOut });
      setCheckIn('');
      setCheckOut('');
      setMessage('Booking request submitted.');
      bookingsResult.reload();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy('');
    }
  }

  async function saveDates(bookingId, payload) {
    setError('');
    setMessage('');
    setBusy(bookingId);
    try {
      await api.put('/bookings/' + bookingId, payload);
      setEditingId('');
      setMessage('Booking updated.');
      bookingsResult.reload();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy('');
    }
  }

  async function cancelStay(bookingId) {
    setError('');
    setMessage('');
    setBusy(bookingId);
    try {
      await api.delete('/bookings/' + bookingId);
      if (editingId === bookingId) setEditingId('');
      setMessage('Booking cancelled.');
      bookingsResult.reload();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy('');
    }
  }

  return <>
    <div className="page-head">
      <div>
        <p className="eyebrow">Student Workspace</p>
        <h1>Welcome, {user?.name}</h1>
        <p className="muted" style={{ marginBottom: 0 }}>
          Create room requests, edit pending dates, cancel bookings, or manage your account.
        </p>
      </div>
      <div className="actions">
        <Link className="button cta" to="/rooms">Browse rooms</Link>
        <Link className="button secondary" to="/my-bookings">All my bookings</Link>
        <Link className="button secondary" to="/profile">Edit profile</Link>
      </div>
    </div>

    {message && <p className="message success" role="status">{message}</p>}
    <Feedback
      error={error || roomsResult.error || bookingsResult.error}
      loading={roomsResult.loading || bookingsResult.loading}
    />

    <div className="metric-grid">
      <TiltCard as="article" className="panel">
        <p className="eyebrow">Available Rooms</p>
        <p className="metric-value">{roomsResult.data ? rooms.length : '—'}</p>
        <p className="muted">Open hostel rooms ready for stay requests</p>
        <Link className="button secondary" to="/rooms">Explore catalog</Link>
      </TiltCard>
      <TiltCard as="article" className="panel">
        <p className="eyebrow">Pending Requests</p>
        <p className="metric-value">{bookingsResult.data ? stats.pending : '—'}</p>
        <p className="muted">Can be edited or cancelled before approval</p>
        <Link className="button secondary" to="/my-bookings">Manage requests</Link>
      </TiltCard>
      <TiltCard as="article" className="panel">
        <p className="eyebrow">Approved Stays</p>
        <p className="metric-value">{bookingsResult.data ? stats.approved : '—'}</p>
        <p className="muted">{stats.cancelled + stats.rejected} cancelled or rejected</p>
        <Link className="button secondary" to="/profile">Profile &amp; account</Link>
      </TiltCard>
    </div>

    <div className="manage-layout">
      <section className="panel">
        <h2>Quick booking request</h2>
        <form onSubmit={quickBook}>
          <label>
            Room
            <select value={activeRoomId} onChange={event => setRoomId(event.target.value)} required>
              {rooms.map(room => (
                <option key={room._id} value={room._id}>
                  Room {room.roomNumber} · {room.roomType} ({priceLabel(room.price)}/night)
                </option>
              ))}
            </select>
          </label>
          <label>
            Check-in date
            <input
              type="date"
              min={minCheckIn}
              value={checkIn}
              onChange={event => {
                const next = event.target.value;
                setCheckIn(next);
                if (checkOut && next && checkOut <= next) setCheckOut('');
              }}
              required
            />
          </label>
          <label>
            Check-out date
            <input
              type="date"
              min={minCheckOut}
              value={checkOut}
              onChange={event => setCheckOut(event.target.value)}
              required
            />
          </label>
          {selectedRoom && (
            <p className="muted">
              {nights > 0
                ? `${nights} ${nights === 1 ? 'night' : 'nights'} · Estimated ${priceLabel(nights * selectedRoom.price)}`
                : `Rate: ${priceLabel(selectedRoom.price)}/night`}
            </p>
          )}
          <button className="cta" disabled={busy === 'create' || rooms.length === 0}>
            {busy === 'create' ? 'Submitting…' : 'Submit booking request'}
          </button>
        </form>
      </section>

      <section>
        <div className="page-head" style={{ marginBottom: '0.5rem' }}>
          <h2 style={{ marginBottom: 0 }}>Recent bookings</h2>
          {bookings.length > 0 && <span className="stat-pill">{bookings.length} total</span>}
        </div>
        {!bookingsResult.loading && bookings.length === 0 && (
          <p className="panel">No bookings yet. Use the form on the left or browse rooms to book a stay.</p>
        )}
        <div className="stack">
          {bookings.slice(0, 5).map(booking => {
            const stayNights = diffNights(booking.checkIn, booking.checkOut);
            return (
              <article className="panel booking-row" key={booking._id}>
                <div>
                  <div className="actions" style={{ marginBottom: '0.25rem' }}>
                    <h3 style={{ marginBottom: 0 }}>Room {booking.roomId?.roomNumber || booking.roomNumber || 'Unknown'}</h3>
                    {booking.roomId?.roomType && <span className="meta-chip">{booking.roomId.roomType}</span>}
                  </div>
                  <p>
                    {dateLabel(booking.checkIn)} – {dateLabel(booking.checkOut)}
                    {stayNights > 0 && <> · <strong>{stayNights} {stayNights === 1 ? 'night' : 'nights'}</strong></>}
                  </p>
                </div>
                <div className="actions">
                  <span className={'status ' + booking.status}>{booking.status}</span>
                  <Link className="button secondary" to={'/bookings/' + booking._id}>Details</Link>
                  {booking.status === 'pending' && (
                    <button
                      type="button"
                      className="secondary"
                      disabled={Boolean(busy)}
                      onClick={() => setEditingId(editingId === booking._id ? '' : booking._id)}
                    >
                      {editingId === booking._id ? 'Close edit' : 'Edit dates'}
                    </button>
                  )}
                  {['pending', 'approved'].includes(booking.status) && (
                    <ConfirmAction
                      label="Cancel"
                      promptText="Cancel this stay?"
                      confirmText="Yes, cancel"
                      busy={busy === booking._id}
                      onConfirm={() => cancelStay(booking._id)}
                    />
                  )}
                </div>
                {editingId === booking._id && (
                  <BookingEditForm
                    booking={booking}
                    rooms={rooms}
                    busy={busy === booking._id}
                    onSave={saveDates}
                    onCancel={() => setEditingId('')}
                  />
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  </>;
}

export function Bookings({ admin = false }) {
  const result = useApi('/bookings');
  const roomsResult = useApi('/rooms');
  const { state } = useLocation();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const bookings = result.data || [];
  const availableRooms = useMemo(
    () => (roomsResult.data || []).filter(room => room.isAvailable),
    [roomsResult.data]
  );

  const counts = useMemo(() => {
    const map = { all: bookings.length, pending: 0, approved: 0, rejected: 0, cancelled: 0 };
    for (const item of bookings) {
      if (map[item.status] !== undefined) map[item.status] += 1;
    }
    return map;
  }, [bookings]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return bookings.filter(booking => {
      if (statusFilter !== 'all' && booking.status !== statusFilter) return false;
      if (!query) return true;
      const roomText = `${booking.roomId?.roomNumber || booking.roomNumber} ${booking.roomId?.roomType || ''}`;
      const userText = admin ? `${booking.userId?.name || ''} ${booking.userId?.email || ''}` : '';
      return `${roomText} ${userText}`.toLowerCase().includes(query);
    });
  }, [bookings, statusFilter, search, admin]);

  async function change(booking, status) {
    setError('');
    setMessage('');
    setBusy(booking._id);
    try {
      if (status === 'deleted') {
        await api.delete('/bookings/' + booking._id);
        setMessage('Booking deleted.');
      } else if (status === 'cancelled') {
        await api.delete('/bookings/' + booking._id);
        setMessage('Booking cancelled.');
      } else {
        await api.patch('/bookings/' + booking._id + '/status', { status });
        setMessage('Booking ' + status + '.');
      }
      result.reload();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy('');
    }
  }

  async function saveDates(bookingId, payload) {
    setError('');
    setMessage('');
    setBusy(bookingId);
    try {
      await api.put('/bookings/' + bookingId, payload);
      setEditingId('');
      setMessage('Booking updated.');
      result.reload();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy('');
    }
  }

  return <>
    <div className="page-head">
      <div>
        <p className="eyebrow">{admin ? 'Admin Review Queue' : 'Reservation History'}</p>
        <h1>{admin ? 'Manage bookings' : 'My bookings'}</h1>
      </div>
      <div className="stats-strip">
        <span className="stat-pill">{counts.pending} pending</span>
        <span className="stat-pill">{counts.approved} approved</span>
      </div>
    </div>

    {message && <p className="message success" role="status">{message}</p>}
    {!message && state?.created && <p className="message success" role="status">Booking submitted for review.</p>}
    <Feedback {...result} />
    <Feedback error={error} />

    {bookings.length > 0 && <>
      <div className="filter-tabs" role="tablist" aria-label="Filter bookings by status">
        {BOOKING_STATUSES.map(status => (
          <button
            key={status}
            type="button"
            role="tab"
            aria-selected={statusFilter === status}
            className={`tab-btn ${statusFilter === status ? 'active' : ''}`}
            onClick={() => setStatusFilter(status)}
          >
            {status[0].toUpperCase() + status.slice(1)} ({counts[status]})
          </button>
        ))}
      </div>
      <label style={{ maxWidth: '340px', marginBottom: '1rem' }}>
        Search {admin ? 'student or room' : 'room'}
        <input
          type="search"
          placeholder={admin ? 'Search name, email, or room…' : 'Search room number or type…'}
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
      </label>
    </>}

    {!result.loading && bookings.length === 0 && (
      <p className="panel">No bookings yet. {!admin && <Link to="/rooms">Browse rooms</Link>}</p>
    )}
    {!result.loading && bookings.length > 0 && filtered.length === 0 && (
      <p className="panel">No bookings match the selected filter.</p>
    )}

    <div className="stack">
      {filtered.map(booking => {
        const nights = diffNights(booking.checkIn, booking.checkOut);
        return (
          <article className="panel booking-row" key={booking._id}>
            <div>
              <div className="actions" style={{ marginBottom: '0.35rem' }}>
                <h2 style={{ marginBottom: 0 }}>Room {booking.roomId?.roomNumber || booking.roomNumber || 'Unknown'}</h2>
                {booking.roomId?.roomType && <span className="meta-chip">{booking.roomId.roomType}</span>}
                {!booking.roomId && <span className="meta-chip">Room removed from catalog</span>}
              </div>
              <p>
                {dateLabel(booking.checkIn)} – {dateLabel(booking.checkOut)}
                {nights > 0 && <> · <strong>{nights} {nights === 1 ? 'night' : 'nights'}</strong></>}
              </p>
              {booking.createdAt && <p className="muted" style={{ fontSize: '0.84rem' }}>Requested {dateLabel(booking.createdAt)}</p>}
              {admin && <p className="muted">{booking.userId?.name} · {booking.userId?.email}</p>}
            </div>

            <div className="actions">
              <span className={'status ' + booking.status}>{booking.status}</span>
              <Link className="button secondary" to={'/bookings/' + booking._id}>Details</Link>
              {admin && <>
                {booking.status === 'pending' && <>
                  <button className="success-btn" disabled={Boolean(busy)} onClick={() => change(booking, 'approved')}>
                    {busy === booking._id ? 'Saving…' : 'Approve'}
                  </button>
                  <ConfirmAction
                    label="Reject"
                    promptText="Reject request?"
                    confirmText="Yes, reject"
                    cancelText="Back"
                    busy={busy === booking._id}
                    onConfirm={() => change(booking, 'rejected')}
                  />
                </>}
                <ConfirmAction
                  label="Delete"
                  promptText="Delete record?"
                  confirmText="Yes, delete"
                  busy={busy === booking._id}
                  onConfirm={() => change(booking, 'deleted')}
                />
              </>}
              {!admin && booking.status === 'pending' && (
                <button
                  type="button"
                  className="secondary"
                  disabled={Boolean(busy)}
                  onClick={() => setEditingId(editingId === booking._id ? '' : booking._id)}
                >
                  {editingId === booking._id ? 'Close edit' : 'Edit dates'}
                </button>
              )}
              {!admin && ['pending', 'approved'].includes(booking.status) && (
                <ConfirmAction
                  label="Cancel booking"
                  promptText="Cancel this stay?"
                  confirmText="Yes, cancel"
                  busy={busy === booking._id}
                  onConfirm={() => change(booking, 'cancelled')}
                />
              )}
            </div>
            {!admin && editingId === booking._id && (
              <BookingEditForm
                booking={booking}
                rooms={availableRooms}
                busy={busy === booking._id}
                onSave={saveDates}
                onCancel={() => setEditingId('')}
              />
            )}
          </article>
        );
      })}
    </div>
  </>;
}

export function BookingDetails({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const result = useApi('/bookings/' + id);
  const roomsResult = useApi('/rooms');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  const booking = result.data;
  const isAdmin = user?.role === 'admin';
  const nights = booking ? diffNights(booking.checkIn, booking.checkOut) : 0;
  const availableRooms = useMemo(
    () => (roomsResult.data || []).filter(room => room.isAvailable),
    [roomsResult.data]
  );

  async function updateBooking(status) {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      if (status === 'deleted') {
        await api.delete('/bookings/' + id);
        navigate('/admin/bookings', { replace: true });
        return;
      }
      if (status === 'cancelled') await api.delete('/bookings/' + id);
      else await api.patch('/bookings/' + id + '/status', { status });
      setMessage(`Booking ${status}.`);
      result.reload();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function saveDates(bookingId, payload) {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      await api.put('/bookings/' + bookingId, payload);
      setEditing(false);
      setMessage('Booking updated.');
      result.reload();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return <>
    <Link className="back" to={isAdmin ? '/admin/bookings' : '/my-bookings'}>
      ← Back to {isAdmin ? 'manage bookings' : 'my bookings'}
    </Link>
    <Feedback {...result} />
    <Feedback error={error} />
    {message && <p className="message success" role="status">{message}</p>}

    {booking && (
      <section className="panel">
        <div className="page-head" style={{ marginBottom: '0.75rem' }}>
          <div>
            <p className="eyebrow">Booking Reference #{booking._id.slice(-8).toUpperCase()}</p>
            <h1 style={{ marginBottom: '0.2rem' }}>Room {booking.roomId?.roomNumber || booking.roomNumber}</h1>
            {booking.roomId?.roomType && <p className="muted" style={{ marginBottom: 0 }}>{booking.roomId.roomType}</p>}
          </div>
          <span className={'status ' + booking.status}>{booking.status}</span>
        </div>

        <div className="timeline" aria-label="Booking progress">
          <div className="timeline-step active">1. Request Submitted</div>
          <div className={`timeline-step ${booking.status === 'pending' ? 'active' : ''}`}>2. Pending Admin Review</div>
          <div className={`timeline-step ${booking.status !== 'pending' ? 'active' : ''}`}>
            3. Status: {booking.status[0].toUpperCase() + booking.status.slice(1)}
          </div>
        </div>

        <dl className="facts">
          <div className="fact-box"><dt>Check-in</dt><dd>{dateLabel(booking.checkIn)}</dd></div>
          <div className="fact-box"><dt>Check-out</dt><dd>{dateLabel(booking.checkOut)}</dd></div>
          <div className="fact-box"><dt>Duration</dt><dd>{nights} {nights === 1 ? 'night' : 'nights'}</dd></div>
          {booking.createdAt && <div className="fact-box"><dt>Requested on</dt><dd>{dateLabel(booking.createdAt)}</dd></div>}
          {booking.userId && (
            <div className="fact-box">
              <dt>Student</dt>
              <dd>{booking.userId.name}</dd>
              <small>{booking.userId.email}</small>
            </div>
          )}
        </dl>

        <div className="actions">
          {booking.roomId?._id && (
            <Link className="button secondary" to={'/rooms/' + booking.roomId._id}>View room details</Link>
          )}
          {isAdmin && <>
            {booking.status === 'pending' && <>
              <button className="success-btn" disabled={busy} onClick={() => updateBooking('approved')}>
                {busy ? 'Saving…' : 'Approve request'}
              </button>
              <ConfirmAction
                label="Reject request"
                promptText="Confirm rejection?"
                confirmText="Yes, reject"
                cancelText="Back"
                busy={busy}
                onConfirm={() => updateBooking('rejected')}
              />
            </>}
            <ConfirmAction
              label="Delete record"
              promptText="Permanently delete?"
              confirmText="Yes, delete"
              busy={busy}
              onConfirm={() => updateBooking('deleted')}
            />
          </>}
          {!isAdmin && booking.status === 'pending' && (
            <button
              type="button"
              className="secondary"
              disabled={busy}
              onClick={() => setEditing(value => !value)}
            >
              {editing ? 'Close edit' : 'Edit dates'}
            </button>
          )}
          {!isAdmin && ['pending', 'approved'].includes(booking.status) && (
            <ConfirmAction
              label="Cancel booking"
              promptText="Cancel this stay?"
              confirmText="Yes, cancel"
              busy={busy}
              onConfirm={() => updateBooking('cancelled')}
            />
          )}
        </div>
        {!isAdmin && editing && (
          <BookingEditForm
            booking={booking}
            rooms={availableRooms}
            busy={busy}
            onSave={saveDates}
            onCancel={() => setEditing(false)}
          />
        )}
      </section>
    )}
  </>;
}

function StudentProfileSummary() {
  const bookings = useApi('/bookings');
  const list = bookings.data || [];
  const pending = list.filter(item => item.status === 'pending').length;
  const approved = list.filter(item => item.status === 'approved').length;

  return (
    <div className="panel" style={{ marginTop: '1rem' }}>
      <h2>Your Booking Summary</h2>
      <Feedback {...bookings} />
      {bookings.data && (
        <dl className="facts">
          <div className="fact-box"><dt>Total bookings</dt><dd>{list.length}</dd></div>
          <div className="fact-box"><dt>Pending requests</dt><dd>{pending}</dd></div>
          <div className="fact-box"><dt>Approved stays</dt><dd>{approved}</dd></div>
        </dl>
      )}
      <div className="actions">
        <Link className="button cta" to="/rooms">Browse rooms</Link>
        <Link className="button secondary" to="/my-bookings">Open My bookings</Link>
      </div>
    </div>
  );
}

function AdminProfileSummary() {
  const rooms = useApi('/rooms');
  const bookings = useApi('/bookings');
  const pending = bookings.data?.filter(item => item.status === 'pending').length || 0;

  return (
    <div className="panel" style={{ marginTop: '1rem' }}>
      <h2>Administrator Overview</h2>
      <Feedback error={rooms.error || bookings.error} loading={rooms.loading || bookings.loading} />
      {rooms.data && bookings.data && (
        <dl className="facts">
          <div className="fact-box"><dt>Total rooms</dt><dd>{rooms.data.length}</dd></div>
          <div className="fact-box"><dt>Available rooms</dt><dd>{rooms.data.filter(r => r.isAvailable).length}</dd></div>
          <div className="fact-box"><dt>Pending reviews</dt><dd>{pending}</dd></div>
        </dl>
      )}
      <div className="actions">
        <Link className="button cta" to="/admin">Open Dashboard</Link>
        <Link className="button secondary" to="/admin/rooms">Manage rooms</Link>
        <Link className="button secondary" to="/admin/bookings">Manage bookings</Link>
      </div>
    </div>
  );
}

export function Profile({ user, onUpdateUser, onSignOut }) {
  const me = useApi('/users/me');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  if (!user) return null;
  const activeUser = me.data || user;
  const initials = (activeUser.name || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('');

  async function saveProfile(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const password = String(values.get('password') || '');
    const payload = {
      name: String(values.get('name') || '').trim(),
      email: String(values.get('email') || '').trim()
    };
    if (password) payload.password = password;

    setError('');
    setMessage('');
    setBusy(true);
    try {
      const { data } = await api.put('/users/me', payload);
      onUpdateUser?.(data.user);
      setMessage('Profile updated.');
      me.reload();
      form.password.value = '';
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function deleteAccount() {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      await api.delete('/users/me');
      onSignOut();
    } catch (requestError) {
      setError(errorMessage(requestError));
      setBusy(false);
    }
  }

  return <>
    <p className="eyebrow">Account Settings</p>
    <h1>Profile</h1>
    <section className="panel profile-card">
      <div className="profile-avatar-lg" aria-hidden="true">{initials}</div>
      <div style={{ flex: 1 }}>
        <div className="actions" style={{ marginBottom: '0.25rem' }}>
          <h2 style={{ marginBottom: 0 }}>{activeUser.name}</h2>
          <span className={`role-pill ${activeUser.role || 'student'}`}>{activeUser.role}</span>
        </div>
        <p className="muted" style={{ marginBottom: 0 }}>{activeUser.email}</p>
      </div>
      <div className="actions">
        <button type="button" className="secondary" disabled={busy} onClick={onSignOut}>Sign out</button>
        <ConfirmAction
          label="Delete account"
          promptText="Permanently delete account?"
          confirmText="Yes, delete"
          busy={busy}
          onConfirm={deleteAccount}
        />
      </div>
    </section>

    <div className="manage-layout">
      <section className="panel">
        <h2>Edit profile</h2>
        {message && <p className="message success" role="status">{message}</p>}
        <Feedback error={error || me.error} />
        <form key={`${activeUser.name}-${activeUser.email}`} onSubmit={saveProfile}>
          <label>
            Full name
            <input name="name" maxLength={100} defaultValue={activeUser.name} required />
          </label>
          <label>
            Email
            <input name="email" type="email" defaultValue={activeUser.email} required />
          </label>
          <label>
            New password (optional)
            <input name="password" type="password" minLength={8} maxLength={72} placeholder="Leave blank to keep current" />
          </label>
          <button className="cta" disabled={busy}>
            {busy ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </section>

      <div>
        {activeUser.role === 'admin' ? <AdminProfileSummary /> : <StudentProfileSummary />}
      </div>
    </div>
  </>;
}
