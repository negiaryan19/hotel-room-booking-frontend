import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { readSession, sessionKey } from './api.js';
import { AccountForm, BookingDetails, BookingPage, Bookings, Home, Profile, RoomDetails, Rooms, UserDashboard } from './student.jsx';
import { Dashboard, ManageRooms, ManageUsers } from './admin.jsx';
import './styles.css';

function RequireAuth({ user, children }) {
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return children;
}

function RequireRole({ user, role, children }) {
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (user.role !== role) {
    return (
      <section className="panel">
        <h1>Access restricted</h1>
        <p className="muted">This page is only available for {role} accounts.</p>
        <Link className="button secondary" to="/">Back to home</Link>
      </section>
    );
  }
  return children;
}

function App() {
  const [session, setSession] = useState(readSession);
  const [notice, setNotice] = useState('');
  const user = session?.user;

  useEffect(() => {
    const expired = () => {
      setSession(null);
      setNotice('Your session expired. Sign in again to continue.');
    };
    const sync = event => {
      if (event.key === sessionKey || event.key === null) setSession(readSession());
    };
    window.addEventListener('session-expired', expired);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('session-expired', expired);
      window.removeEventListener('storage', sync);
    };
  }, []);

  function signIn(data) {
    localStorage.setItem(sessionKey, JSON.stringify(data));
    setSession(data);
    setNotice('');
  }

  function signOut() {
    localStorage.removeItem(sessionKey);
    setSession(null);
    setNotice('');
  }

  function updateUser(nextUser) {
    setSession(prev => {
      if (!prev) return prev;
      const updated = { ...prev, user: nextUser };
      localStorage.setItem(sessionKey, JSON.stringify(updated));
      return updated;
    });
  }

  const initials = (user?.name || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('');

  return <>
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="brand" to="/">
          <span className="brand-mark" aria-hidden="true">H</span>
          Hostel Booking
        </Link>
        <nav aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/rooms" end>Rooms</NavLink>
          {user?.role === 'student' && <>
            <NavLink to="/dashboard">User dashboard</NavLink>
            <NavLink to="/my-bookings">My bookings</NavLink>
          </>}
          {user?.role === 'admin' && <>
            <NavLink to="/admin" end>Dashboard</NavLink>
            <NavLink to="/admin/rooms">Manage rooms</NavLink>
            <NavLink to="/admin/bookings">Manage bookings</NavLink>
            <NavLink to="/admin/users">Manage users</NavLink>
          </>}
        </nav>
        <div className="account-nav">
          {user ? <>
            <NavLink className="profile-chip" to="/profile">
              <span className="avatar-dot" aria-hidden="true">{initials}</span>
              <span>{user.name}</span>
              <span className={`role-pill ${user.role}`}>{user.role}</span>
            </NavLink>
            <button type="button" className="secondary" onClick={signOut}>Sign out</button>
          </> : <>
            <NavLink to="/login">Sign in</NavLink>
            <Link className="button cta" to="/register">Register</Link>
          </>}
        </div>
      </div>
    </header>

    <main className="container">
      {notice && <p className="message" role="status">{notice}</p>}
      <Routes>
        <Route path="/" element={<Home user={user} />} />
        <Route path="/register" element={user ? <Navigate to="/" replace /> : <AccountForm key="register" register />} />
        <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace /> :
          <AccountForm key="login" onSignIn={signIn} />} />
        <Route path="/dashboard" element={<RequireRole user={user} role="student"><UserDashboard user={user} /></RequireRole>} />
        <Route path="/rooms" element={<Rooms key={user?.role || 'guest'} user={user} />} />
        <Route path="/rooms/:id" element={<RoomDetails user={user} />} />
        <Route path="/rooms/:id/book" element={<RequireRole user={user} role="student"><BookingPage /></RequireRole>} />
        <Route path="/my-bookings" element={<RequireRole user={user} role="student"><Bookings key={user?.id} /></RequireRole>} />
        <Route path="/bookings/:id" element={<RequireAuth user={user}><BookingDetails user={user} /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth user={user}><Profile user={user} onUpdateUser={updateUser} onSignOut={signOut} /></RequireAuth>} />
        <Route path="/admin" element={<RequireRole user={user} role="admin"><Dashboard /></RequireRole>} />
        <Route path="/admin/rooms" element={<RequireRole user={user} role="admin"><ManageRooms /></RequireRole>} />
        <Route path="/admin/bookings" element={<RequireRole user={user} role="admin"><Bookings admin /></RequireRole>} />
        <Route path="/admin/users" element={<RequireRole user={user} role="admin"><ManageUsers currentUser={user} /></RequireRole>} />
        <Route path="*" element={<section className="panel"><h1>Page not found</h1><Link className="button secondary" to="/">Back to home</Link></section>} />
      </Routes>
    </main>

    <footer className="site-footer">
      <div className="container">Hostel Room Booking <span>•</span> Campus accommodation</div>
    </footer>
  </>;
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>);
