import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api'; import { useAuth } from '../context/AuthContext';
export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' }); const [message, setMessage] = useState(''); const [loading, setLoading] = useState(false); const navigate = useNavigate(); const { saveLogin } = useAuth();
  const submit = async e => { e.preventDefault(); setLoading(true); setMessage(''); try { const { data } = await api.post('/auth/register', form); saveLogin(data); navigate('/rooms'); } catch (error) { setMessage(error.response?.data?.message || 'Registration failed'); } finally { setLoading(false); } };
  return <main className="form-page"><form onSubmit={submit}><h2>Create student account</h2>{message && <p className="error">{message}</p>}<label>Name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}/></label><label>Email<input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}/></label><label>Password<input type="password" minLength="6" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}/></label><button disabled={loading}>{loading ? 'Creating...' : 'Register'}</button></form></main>;
}

