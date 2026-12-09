import { Link } from 'react-router-dom';

export default function Home() {
  return <main className="landing">
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><span></span> CAMPUS LIVING, SIMPLIFIED</div>
        <h1>Your next room is closer than you think.</h1>
        <p>Explore verified hostel rooms, reserve your dates and follow every approval from one calm, clear space.</p>
        <div className="hero-actions">
          <Link className="button button-glow" to="/rooms">Explore rooms <b>↗</b></Link>
          <Link className="text-link" to="/register">Create student account <span>→</span></Link>
        </div>
        <div className="trust-row">
          <div className="avatars"><i>A</i><i>R</i><i>S</i></div>
          <p><strong>Built for students</strong><br/>Fast requests. Clear decisions. Zero confusion.</p>
        </div>
      </div>
      <div className="hero-visual">
        <div className="orbit orbit-one"></div><div className="orbit orbit-two"></div>
        <div className="availability-float"><span className="pulse"></span><div><strong>Rooms available</strong><small>Updated by hostel admin</small></div></div>
        <img src="/images/hostel-hero-3d.png" alt="3D view of a modern student hostel"/>
        <div className="price-float"><small>Starting from</small><strong>₹650</strong><span>/ night</span></div>
      </div>
    </section>
    <section className="experience-strip">
      <div><span>01</span><strong>Discover</strong><p>Compare room types, capacity and price.</p></div>
      <div><span>02</span><strong>Request</strong><p>Choose dates with instant conflict checks.</p></div>
      <div><span>03</span><strong>Move in</strong><p>Track approval and keep every detail handy.</p></div>
    </section>
  </main>;
}

