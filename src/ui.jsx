import React, { useState } from 'react';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

export const priceLabel = price => currency.format(price);

export const dateLabel = value =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value));

export const today = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date());

export function addDays(isoDate, days) {
  const date = new Date(isoDate + 'T00:00:00.000Z');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function diffNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  const start = new Date(typeof checkIn === 'string' && checkIn.length === 10 ? checkIn + 'T00:00:00.000Z' : checkIn);
  const end = new Date(typeof checkOut === 'string' && checkOut.length === 10 ? checkOut + 'T00:00:00.000Z' : checkOut);
  const nights = Math.round((end - start) / 86400000);
  return nights > 0 ? nights : 0;
}

export function Feedback({ error, loading }) {
  return <>
    {error && <p className="message error" role="alert">{error}</p>}
    {loading && <p role="status" className="muted">Loading…</p>}
  </>;
}

export function TiltCard({ children, className = '', maxTilt = 7, as: Tag = 'div', ...props }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  function handleMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setTilt({
      rx: (px - 0.5) * maxTilt * 2,
      ry: (0.5 - py) * maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
      active: true
    });
  }

  function reset() {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  }

  return (
    <div className="tilt-wrap" onMouseMove={handleMove} onMouseLeave={reset}>
      <Tag
        className={`tilt-card ${className}`.trim()}
        style={{
          '--rot-y': `${tilt.rx.toFixed(2)}deg`,
          '--rot-x': `${tilt.ry.toFixed(2)}deg`,
          '--gx': `${tilt.gx.toFixed(1)}%`,
          '--gy': `${tilt.gy.toFixed(1)}%`,
          '--glare': tilt.active ? 1 : 0
        }}
        {...props}
      >
        {children}
      </Tag>
    </div>
  );
}

export function RoomModel3D({ room }) {
  const bedCount = Math.min(Math.max(Number(room?.capacity) || 1, 1), 4);
  return (
    <div className="room-3d-stage" aria-label={`3D room preview for ${room?.roomType || 'hostel'} room`}>
      <span className="room-3d-caption">3D Room Layout · {room?.roomType} ({room?.capacity} {room?.capacity === 1 ? 'bed' : 'beds'})</span>
      <div className="iso-room">
        <div className="iso-floor" />
        <div className="iso-wall-back">
          <div className="iso-window" />
        </div>
        <div className="iso-wall-left" />
        <div className="iso-beds">
          {Array.from({ length: bedCount }).map((_, idx) => <div className="iso-bed" key={idx} />)}
        </div>
        <div className="iso-desk" />
      </div>
    </div>
  );
}

export function ConfirmAction({ label, promptText, confirmText, cancelText = 'Keep', busy = false, className = 'danger', onConfirm }) {
  const [armed, setArmed] = useState(false);
  if (!armed) {
    return (
      <button type="button" className={className} disabled={busy} onClick={() => setArmed(true)}>
        {label}
      </button>
    );
  }
  return (
    <span className="confirm-bar" role="group" aria-label={promptText}>
      <span>{promptText}</span>
      <button
        type="button"
        className="danger"
        disabled={busy}
        onClick={async () => {
          try {
            await onConfirm();
          } finally {
            setArmed(false);
          }
        }}
      >
        {busy ? 'Working…' : confirmText}
      </button>
      <button type="button" className="secondary" disabled={busy} onClick={() => setArmed(false)}>
        {cancelText}
      </button>
    </span>
  );
}
