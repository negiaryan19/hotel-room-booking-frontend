import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage, useApi } from './api.js';
import { ConfirmAction, dateLabel, diffNights, Feedback, priceLabel, TiltCard } from './ui.jsx';

export function Dashboard() {
  const rooms = useApi('/rooms');
  const bookings = useApi('/bookings');
  const users = useApi('/users');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const roomList = rooms.data || [];
  const bookingList = bookings.data || [];
  const userList = users.data || [];
  const availableRooms = roomList.filter(room => room.isAvailable).length;
  const unavailableRooms = roomList.length - availableRooms;
  const studentCount = userList.filter(item => item.role === 'student').length;
  const adminCount = userList.length - studentCount;

  const stats = useMemo(() => {
    const counts = { pending: 0, approved: 0, rejected: 0, cancelled: 0 };
    for (const item of bookingList) {
      if (counts[item.status] !== undefined) counts[item.status] += 1;
    }
    return counts;
  }, [bookingList]);

  const pendingList = useMemo(
    () => bookingList.filter(item => item.status === 'pending'),
    [bookingList]
  );

  async function decide(booking, status) {
    setError('');
    setMessage('');
    setBusy(booking._id);
    try {
      await api.patch('/bookings/' + booking._id + '/status', { status });
      setMessage(`Booking for Room ${booking.roomId?.roomNumber || booking.roomNumber} ${status}.`);
      bookings.reload();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy('');
    }
  }

  return <>
    <div className="page-head">
      <div>
        <p className="eyebrow">Hostel Operations</p>
        <h1>Admin dashboard</h1>
      </div>
      <div className="actions">
        <Link className="button cta" to="/admin/rooms">Manage rooms</Link>
        <Link className="button secondary" to="/admin/bookings">All bookings</Link>
        <Link className="button secondary" to="/admin/users">Manage users</Link>
      </div>
    </div>

    {message && <p className="message success" role="status">{message}</p>}
    <Feedback
      error={error || rooms.error || bookings.error || users.error}
      loading={rooms.loading || bookings.loading || users.loading}
    />

    <div className="metric-grid">
      <TiltCard as="article" className="panel">
        <p className="eyebrow">Room Inventory</p>
        <p className="metric-value">{rooms.data ? roomList.length : '—'}</p>
        {rooms.data && (
          <div className="room-meta" style={{ marginBottom: '0.9rem' }}>
            <span className="meta-chip" style={{ background: 'var(--green-soft)', color: 'var(--green)' }}>
              {availableRooms} available
            </span>
            <span className="meta-chip">{unavailableRooms} unavailable</span>
          </div>
        )}
        <Link className="button secondary" to="/admin/rooms">Manage rooms</Link>
      </TiltCard>

      <TiltCard as="article" className="panel">
        <p className="eyebrow">Awaiting Review</p>
        <p className="metric-value">{bookings.data ? stats.pending : '—'}</p>
        {bookings.data && (
          <div className="room-meta" style={{ marginBottom: '0.9rem' }}>
            <span className="meta-chip">{bookingList.length} total bookings</span>
          </div>
        )}
        <Link className="button secondary" to="/admin/bookings">Review queue</Link>
      </TiltCard>

      <TiltCard as="article" className="panel">
        <p className="eyebrow">Booking Outcomes</p>
        <p className="metric-value">{bookings.data ? stats.approved : '—'}</p>
        {bookings.data && (
          <div className="room-meta" style={{ marginBottom: '0.9rem' }}>
            <span className="status approved">{stats.approved} approved</span>
            <span className="status rejected">{stats.rejected} rejected</span>
            <span className="status cancelled">{stats.cancelled} cancelled</span>
          </div>
        )}
        <Link className="button secondary" to="/admin/bookings">View history</Link>
      </TiltCard>

      <TiltCard as="article" className="panel">
        <p className="eyebrow">User Accounts</p>
        <p className="metric-value">{users.data ? userList.length : '—'}</p>
        {users.data && (
          <div className="room-meta" style={{ marginBottom: '0.9rem' }}>
            <span className="meta-chip">{studentCount} students</span>
            <span className="meta-chip">{adminCount} admins</span>
          </div>
        )}
        <Link className="button secondary" to="/admin/users">Manage users</Link>
      </TiltCard>
    </div>

    <section aria-label="Pending booking requests">
      <div className="page-head" style={{ marginBottom: '0.5rem' }}>
        <h2 style={{ marginBottom: 0 }}>Pending booking requests</h2>
        {pendingList.length > 0 && <span className="stat-pill">{pendingList.length} awaiting action</span>}
      </div>

      {bookings.data && pendingList.length === 0 && (
        <p className="panel">No pending booking requests right now.</p>
      )}

      <div className="stack">
        {pendingList.map(booking => {
          const nights = diffNights(booking.checkIn, booking.checkOut);
          return (
            <article className="panel booking-row" key={booking._id}>
              <div>
                <div className="actions" style={{ marginBottom: '0.25rem' }}>
                  <h3 style={{ marginBottom: 0 }}>Room {booking.roomId?.roomNumber || booking.roomNumber}</h3>
                  {booking.roomId?.roomType && <span className="meta-chip">{booking.roomId.roomType}</span>}
                </div>
                <p>
                  {dateLabel(booking.checkIn)} – {dateLabel(booking.checkOut)}
                  {nights > 0 && <> · <strong>{nights} {nights === 1 ? 'night' : 'nights'}</strong></>}
                </p>
                <p className="muted">{booking.userId?.name} · {booking.userId?.email}</p>
              </div>
              <div className="actions">
                <Link className="button secondary" to={'/bookings/' + booking._id}>Details</Link>
                <button className="success-btn" disabled={Boolean(busy)} onClick={() => decide(booking, 'approved')}>
                  {busy === booking._id ? 'Saving…' : 'Approve'}
                </button>
                <ConfirmAction
                  label="Reject"
                  promptText="Reject request?"
                  confirmText="Yes, reject"
                  cancelText="Back"
                  busy={busy === booking._id}
                  onConfirm={() => decide(booking, 'rejected')}
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  </>;
}

export function ManageRooms() {
  const result = useApi('/rooms');
  const [editing, setEditing] = useState(null);
  const [formVersion, setFormVersion] = useState(0);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');

  const rooms = result.data || [];
  const availableCount = rooms.filter(room => room.isAvailable).length;
  const unavailableCount = rooms.length - availableCount;

  const filteredRooms = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rooms.filter(room => {
      if (availabilityFilter === 'available' && !room.isAvailable) return false;
      if (availabilityFilter === 'unavailable' && room.isAvailable) return false;
      if (query && !`${room.roomNumber} ${room.roomType}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [rooms, search, availabilityFilter]);

  function choose(room) {
    setEditing(room);
    setError('');
    setMessage('');
    setFormVersion(value => value + 1);
  }

  async function save(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const roomNumber = values.get('roomNumber').trim();
    const roomType = values.get('roomType').trim();
    setMessage('');
    setError('');
    setBusy('save');
    const data = {
      roomNumber,
      roomType,
      capacity: Number(values.get('capacity')),
      price: Number(values.get('price')),
      isAvailable: values.has('isAvailable')
    };
    try {
      if (editing) await api.put('/rooms/' + editing._id, data);
      else await api.post('/rooms', data);
      choose(null);
      setMessage(editing ? 'Room updated.' : 'Room added.');
      result.reload();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy('');
    }
  }

  async function toggleAvailability(room) {
    setMessage('');
    setError('');
    setBusy('toggle-' + room._id);
    try {
      await api.put('/rooms/' + room._id, {
        roomNumber: room.roomNumber,
        roomType: room.roomType,
        capacity: room.capacity,
        price: room.price,
        isAvailable: !room.isAvailable
      });
      setMessage(`Room ${room.roomNumber} marked ${room.isAvailable ? 'unavailable' : 'available'}.`);
      result.reload();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy('');
    }
  }

  async function remove(room) {
    setMessage('');
    setError('');
    setBusy(room._id);
    try {
      await api.delete('/rooms/' + room._id);
      if (editing?._id === room._id) choose(null);
      setMessage('Room deleted.');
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
        <p className="eyebrow">Room CRUD</p>
        <h1>Manage rooms</h1>
      </div>
      <div className="stats-strip">
        <span className="stat-pill">{rooms.length} total</span>
        <span className="stat-pill">{availableCount} available</span>
      </div>
    </div>

    {message && <p className="message success" role="status">{message}</p>}
    <Feedback error={error} />

    <div className="manage-layout">
      <section className="panel">
        <h2>{editing ? 'Edit room ' + editing.roomNumber : 'Add a room'}</h2>
        <form key={formVersion} onSubmit={save}>
          <label>
            Room number
            <input name="roomNumber" maxLength={60} defaultValue={editing?.roomNumber} placeholder="e.g. A101" required />
          </label>
          <label>
            Room type
            <input name="roomType" placeholder="e.g. Single, Double, Triple" maxLength={60} defaultValue={editing?.roomType} required />
          </label>
          <label>
            Capacity
            <input name="capacity" type="number" min="1" step="1" defaultValue={editing?.capacity} required />
          </label>
          <label>
            Price per night (₹)
            <input name="price" type="number" min="0" step="0.01" defaultValue={editing?.price} required />
          </label>
          <label className="checkbox">
            <input type="checkbox" name="isAvailable" defaultChecked={editing?.isAvailable ?? true} /> Available for bookings
          </label>
          <div className="actions">
            <button className="cta" disabled={Boolean(busy)}>
              {busy === 'save' ? 'Saving…' : editing ? 'Save changes' : 'Add room'}
            </button>
            {editing && (
              <button type="button" className="secondary" disabled={Boolean(busy)} onClick={() => choose(null)}>
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section>
        <div className="page-head" style={{ marginBottom: '0.5rem' }}>
          <h2 style={{ marginBottom: 0 }}>Room list</h2>
        </div>

        {rooms.length > 0 && <>
          <div className="filter-tabs" role="tablist" aria-label="Filter rooms by availability">
            <button
              type="button"
              role="tab"
              aria-selected={availabilityFilter === 'all'}
              className={`tab-btn ${availabilityFilter === 'all' ? 'active' : ''}`}
              onClick={() => setAvailabilityFilter('all')}
            >
              All ({rooms.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={availabilityFilter === 'available'}
              className={`tab-btn ${availabilityFilter === 'available' ? 'active' : ''}`}
              onClick={() => setAvailabilityFilter('available')}
            >
              Available ({availableCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={availabilityFilter === 'unavailable'}
              className={`tab-btn ${availabilityFilter === 'unavailable' ? 'active' : ''}`}
              onClick={() => setAvailabilityFilter('unavailable')}
            >
              Unavailable ({unavailableCount})
            </button>
          </div>
          <label style={{ maxWidth: '320px', marginBottom: '1rem' }}>
            Search rooms
            <input
              type="search"
              placeholder="Room number or type…"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </label>
        </>}

        <Feedback {...result} />
        {!result.loading && rooms.length === 0 && <p className="panel">No rooms have been added yet.</p>}
        {!result.loading && rooms.length > 0 && filteredRooms.length === 0 && (
          <p className="panel">No rooms match your filter.</p>
        )}

        <div className="stack">
          {filteredRooms.map(room => (
            <article className="panel booking-row" key={room._id}>
              <div>
                <div className="actions" style={{ marginBottom: '0.3rem' }}>
                  <h3 style={{ marginBottom: 0 }}>Room {room.roomNumber}</h3>
                  <span className={`status ${room.isAvailable ? 'approved' : 'cancelled'}`}>
                    {room.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <p>{room.roomType} · Capacity {room.capacity} · <strong>{priceLabel(room.price)}</strong>/night</p>
              </div>
              <div className="actions">
                <button
                  type="button"
                  className="secondary"
                  disabled={Boolean(busy)}
                  onClick={() => toggleAvailability(room)}
                >
                  {busy === 'toggle-' + room._id ? 'Updating…' : room.isAvailable ? 'Mark unavailable' : 'Mark available'}
                </button>
                <button type="button" className="secondary" disabled={Boolean(busy)} onClick={() => choose(room)}>
                  Edit
                </button>
                <ConfirmAction
                  label="Delete"
                  promptText={`Delete ${room.roomNumber}?`}
                  confirmText="Yes, delete"
                  cancelText="Keep"
                  busy={busy === room._id}
                  onConfirm={() => remove(room)}
                />
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  </>;
}

export function ManageUsers({ currentUser }) {
  const result = useApi('/users');
  const [editing, setEditing] = useState(null);
  const [formVersion, setFormVersion] = useState(0);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const users = result.data || [];
  const studentCount = users.filter(item => item.role === 'student').length;
  const adminCount = users.length - studentCount;

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter(item => {
      if (roleFilter !== 'all' && item.role !== roleFilter) return false;
      if (query && !`${item.name} ${item.email} ${item.role}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [users, search, roleFilter]);

  function choose(user) {
    setEditing(user);
    setError('');
    setMessage('');
    setFormVersion(value => value + 1);
  }

  async function save(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const password = String(values.get('password') || '');
    const payload = {
      name: String(values.get('name') || '').trim(),
      email: String(values.get('email') || '').trim(),
      role: String(values.get('role') || 'student')
    };
    if (password) payload.password = password;

    setMessage('');
    setError('');
    setBusy('save');
    try {
      if (editing) await api.put('/users/' + editing._id, payload);
      else await api.post('/users', payload);
      choose(null);
      setMessage(editing ? 'User updated.' : 'User created.');
      result.reload();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy('');
    }
  }

  async function remove(user) {
    setMessage('');
    setError('');
    setBusy(user._id);
    try {
      await api.delete('/users/' + user._id);
      if (editing?._id === user._id) choose(null);
      setMessage('User deleted.');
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
        <p className="eyebrow">User CRUD</p>
        <h1>Manage users</h1>
      </div>
      <div className="stats-strip">
        <span className="stat-pill">{users.length} total</span>
        <span className="stat-pill">{studentCount} students</span>
        <span className="stat-pill">{adminCount} admins</span>
      </div>
    </div>

    {message && <p className="message success" role="status">{message}</p>}
    <Feedback error={error} />

    <div className="manage-layout">
      <section className="panel">
        <h2>{editing ? 'Edit user ' + editing.name : 'Add a user'}</h2>
        <form key={formVersion} onSubmit={save}>
          <label>
            Full name
            <input name="name" maxLength={100} defaultValue={editing?.name} placeholder="Student or admin name" required />
          </label>
          <label>
            Email
            <input name="email" type="email" defaultValue={editing?.email} placeholder="user@example.com" required />
          </label>
          <label>
            Role
            <select name="role" defaultValue={editing?.role || 'student'}>
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <label>
            {editing ? 'New password (leave blank to keep current)' : 'Password'}
            <input
              name="password"
              type="password"
              minLength={editing ? undefined : 8}
              maxLength={72}
              required={!editing}
              placeholder={editing ? 'Optional (8+ characters)' : 'At least 8 characters'}
            />
          </label>
          <div className="actions">
            <button className="cta" disabled={Boolean(busy)}>
              {busy === 'save' ? 'Saving…' : editing ? 'Save changes' : 'Create user'}
            </button>
            {editing && (
              <button type="button" className="secondary" disabled={Boolean(busy)} onClick={() => choose(null)}>
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section>
        <div className="page-head" style={{ marginBottom: '0.5rem' }}>
          <h2 style={{ marginBottom: 0 }}>User list</h2>
        </div>

        {users.length > 0 && <>
          <div className="filter-tabs" role="tablist" aria-label="Filter users by role">
            <button
              type="button"
              role="tab"
              aria-selected={roleFilter === 'all'}
              className={`tab-btn ${roleFilter === 'all' ? 'active' : ''}`}
              onClick={() => setRoleFilter('all')}
            >
              All ({users.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={roleFilter === 'student'}
              className={`tab-btn ${roleFilter === 'student' ? 'active' : ''}`}
              onClick={() => setRoleFilter('student')}
            >
              Students ({studentCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={roleFilter === 'admin'}
              className={`tab-btn ${roleFilter === 'admin' ? 'active' : ''}`}
              onClick={() => setRoleFilter('admin')}
            >
              Admins ({adminCount})
            </button>
          </div>
          <label style={{ maxWidth: '320px', marginBottom: '1rem' }}>
            Search users
            <input
              type="search"
              placeholder="Search name or email…"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </label>
        </>}

        <Feedback {...result} />
        {!result.loading && users.length === 0 && <p className="panel">No user accounts found.</p>}
        {!result.loading && users.length > 0 && filteredUsers.length === 0 && (
          <p className="panel">No users match your filter.</p>
        )}

        <div className="stack">
          {filteredUsers.map(item => (
            <article className="panel booking-row" key={item._id}>
              <div>
                <div className="actions" style={{ marginBottom: '0.3rem' }}>
                  <h3 style={{ marginBottom: 0 }}>{item.name}</h3>
                  <span className={`role-pill ${item.role}`}>{item.role}</span>
                  {currentUser?.id === item.id && <span className="meta-chip">You</span>}
                </div>
                <p className="muted" style={{ marginBottom: 0 }}>{item.email}</p>
              </div>
              <div className="actions">
                <button type="button" className="secondary" disabled={Boolean(busy)} onClick={() => choose(item)}>
                  Edit
                </button>
                {currentUser?.id !== item.id && (
                  <ConfirmAction
                    label="Delete"
                    promptText={`Delete ${item.name}?`}
                    confirmText="Yes, delete"
                    cancelText="Keep"
                    busy={busy === item._id}
                    onConfirm={() => remove(item)}
                  />
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  </>;
}
