import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

export default function PublicLayout() {
  const { isConfigured } = useAuth();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      {!isConfigured && (
        <div style={{ backgroundColor: 'var(--color-warning-bg)', borderBottom: '1px solid #FDE68A', padding: '0.625rem 1rem', fontSize: '0.8125rem', color: '#92400E', textAlign: 'center' }}>
          <strong>Setup Notice:</strong> Supabase credentials are not configured in <code>.env</code>. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to connect authentication, PostgreSQL, and storage.
        </div>
      )}
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
