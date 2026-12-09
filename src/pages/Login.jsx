import { useState } from 'react'; import { useNavigate } from 'react-router-dom'; import api from '../api'; import { useAuth } from '../context/AuthContext';
export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' }); const [message, setMessage] = useState(''); const [loading, setLoading] = useState(false); const navigate = useNavigate(); const { saveLogin } = useAuth();
  const submit = async e => { e.preventDefault(); setLoading(true); setMessage(''); try { const { data } = await api.post('/auth/login', form); saveLogin(data); navigate(data.user.role === 'admin' ? '/admin' : '/rooms'); } catch (error) { setMessage(error.response?.data?.message || 'Login failed'); } finally { setLoading(false); } };
  return <main className="form-page"><form onSubmit={submit}><h2>Login</h2>{message && <p className="error">{message}</p>}<label>Email<input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}/></label><label>Password<input type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}/></label><button disabled={loading}>{loading ? 'Checking...' : 'Login'}</button></form></main>;
}

