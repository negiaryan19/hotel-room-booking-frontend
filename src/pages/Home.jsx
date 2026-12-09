import { Link } from 'react-router-dom';
export default function Home() { return <main className="hero"><div><p className="eyebrow">COLLEGE HOSTEL</p><h1>Find your room and send a booking request</h1><p>Browse available hostel rooms, choose your dates and track approval from the hostel administrator.</p><Link className="button" to="/rooms">Browse rooms</Link></div></main>; }

