import { Link } from 'react-router-dom';
export default function RoomCard({ room }) { return <article className="card"><h3>Room {room.roomNumber}</h3><p>{room.roomType} · Capacity {room.capacity}</p><p className="price">₹{room.price} / night</p><span className={room.isAvailable ? 'badge approved' : 'badge rejected'}>{room.isAvailable ? 'Available' : 'Unavailable'}</span><Link className="button" to={`/rooms/${room._id}`}>View details</Link></article>; }

