import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthProvider';
import { Search, ExternalLink, Settings, LogOut, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [links, setLinks] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetch('/api/links')
            .then(res => res.json())
            .then(data => setLinks(data))
            .catch(err => console.error('Failed to load links:', err));
    }, []);

    const filteredLinks = links.filter(link =>
        link.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        link.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ minHeight: '100vh', padding: 'var(--space-6)' }}>
            <header style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 'var(--space-8)',
                paddingBottom: 'var(--space-4)',
                borderBottom: '1px solid var(--border-color)'
            }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>IT Operations Center</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Welcome back, {user?.username}</p>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
                    {user?.role === 'admin' && (
                        <Link to="/admin" className="btn btn-outline">
                            <Settings size={18} /> Admin
                        </Link>
                    )}
                    <button onClick={logout} className="btn btn-outline" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                        <LogOut size={18} /> Logout
                    </button>
                </div>
            </header>

            <div style={{ marginBottom: 'var(--space-6)', position: 'relative' }}>
                <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} size={20} />
                <input
                    type="text"
                    className="input"
                    style={{ paddingLeft: '40px' }}
                    placeholder="Search services..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: 'var(--space-6)'
            }}>
                {filteredLinks.map(link => (
                    <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="card"
                        style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', height: '100%' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 'var(--space-4)' }}>
                            <span style={{
                                fontSize: '0.75rem',
                                padding: '2px 8px',
                                borderRadius: '12px',
                                backgroundColor: 'rgba(44, 182, 125, 0.1)',
                                color: 'var(--accent-primary)',
                                border: '1px solid rgba(44, 182, 125, 0.2)'
                            }}>
                                {link.category}
                            </span>
                            <ExternalLink size={16} style={{ color: 'var(--text-muted)' }} />
                        </div>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: 'var(--space-2)', color: 'var(--text-primary)' }}>{link.title}</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', flexGrow: 1 }}>{link.description}</p>
                    </a>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;
