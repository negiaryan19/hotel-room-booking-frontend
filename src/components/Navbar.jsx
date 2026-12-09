import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Navbar() {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  return <nav><Link className="brand" to="/">Hostel Booking</Link><div className="nav-links"><Link to="/rooms">Rooms</Link>{user?.role === 'student' && <Link to="/my-bookings">My Bookings</Link>}{user?.role === 'admin' && <><Link to="/admin">Dashboard</Link><Link to="/admin/rooms">Manage Rooms</Link><Link to="/admin/bookings">Manage Bookings</Link></>}{user ? <button className="link-button" onClick={() => { logout(); navigate('/'); }}>Logout</button> : <><Link to="/login">Login</Link><Link to="/register">Register</Link></>}</div></nav>;
}

