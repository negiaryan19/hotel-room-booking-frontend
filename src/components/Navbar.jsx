import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Navbar() {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  return <nav><Link className="brand" to="/"><span className="brand-mark">H</span><span>Haven<span>Stay</span></span></Link><div className="nav-links"><Link to="/rooms">Rooms</Link>{user?.role === 'student' && <Link to="/my-bookings">My Bookings</Link>}{user?.role === 'admin' && <><Link to="/admin">Dashboard</Link><Link to="/admin/rooms">Manage Rooms</Link><Link to="/admin/bookings">Manage Bookings</Link></>}{user ? <button className="nav-cta" onClick={() => { logout(); navigate('/'); }}>Logout <span>↗</span></button> : <><Link to="/login">Sign in</Link><Link className="nav-cta" to="/register">Get started <span>↗</span></Link></>}</div></nav>;
}

