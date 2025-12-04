import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Save, Users, Link as LinkIcon } from 'lucide-react';
import { useAuth } from '../context/AuthProvider';

const Admin = () => {
    const navigate = useNavigate();
    const { getUsers, addUser, removeUser } = useAuth();

    const [activeTab, setActiveTab] = useState('links'); // 'links' or 'users'

    // Links State
    const [links, setLinks] = useState([]);
    const [newLink, setNewLink] = useState({ title: '', url: '', category: '', description: '' });

    // Users State
    const [users, setUsers] = useState([]);
    const [newUser, setNewUser] = useState({ username: '', password: '', role: 'admin' });

    useEffect(() => {
        // Load Links
        fetch('/api/links')
            .then(res => res.json())
            .then(data => setLinks(data))
            .catch(err => console.error('Failed to load links:', err));

        // Load Users
        getUsers().then(data => setUsers(data));
    }, [getUsers]);

    // --- Link Management ---
    // Note: Save is now handled per-action (add/delete), so "Save Changes" button is less relevant but we can keep it for bulk updates if we wanted, 
    // but for now we'll just rely on Add/Delete being immediate.

    const handleDeleteLink = async (id) => {
        if (window.confirm('Are you sure you want to delete this link?')) {
            try {
                const res = await fetch(`/api/links/${id}`, { method: 'DELETE' });
                if (res.ok) {
                    setLinks(links.filter(link => link.id !== id));
                }
            } catch (err) {
                console.error('Failed to delete link:', err);
            }
        }
    };

    const handleAddLink = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/links', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newLink)
            });

            if (res.ok) {
                const addedLink = await res.json();
                setLinks([...links, addedLink]);
                setNewLink({ title: '', url: '', category: '', description: '' });
            }
        } catch (err) {
            console.error('Failed to add link:', err);
        }
    };

    // --- User Management ---
    const handleAddUser = async (e) => {
        e.preventDefault();
        if (await addUser(newUser)) {
            setUsers(await getUsers());
            setNewUser({ username: '', password: '', role: 'admin' });
            alert('User added successfully!');
        } else {
            alert('User already exists or failed to add!');
        }
    };

    const handleDeleteUser = async (username) => {
        if (window.confirm(`Are you sure you want to delete user ${username}?`)) {
            if (await removeUser(username)) {
                setUsers(await getUsers());
            } else {
                alert('Cannot delete the last admin user or failed to delete.');
            }
        }
    };
    return (
        <div style={{ minHeight: '100vh', padding: 'var(--space-6)' }}>
            <header style={{
                display: 'flex',
                alignItems: 'center',
                marginBottom: 'var(--space-8)',
                paddingBottom: 'var(--space-4)',
                borderBottom: '1px solid var(--border-color)',
                gap: 'var(--space-4)'
            }}>
                <Link to="/" className="btn btn-outline">
                    <ArrowLeft size={18} /> Back
                </Link>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Admin Dashboard</h1>
            </header>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
                <button
                    onClick={() => setActiveTab('links')}
                    className={`btn ${activeTab === 'links' ? 'btn-primary' : 'btn-outline'}`}
                >
                    <LinkIcon size={18} /> Manage Services
                </button>
                <button
                    onClick={() => setActiveTab('users')}
                    className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-outline'}`}
                >
                    <Users size={18} /> Manage Users
                </button>
            </div>

            {activeTab === 'links' ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 'var(--space-8)' }}>
                    {/* Add New Link Form */}
                    <div className="card">
                        <h2 style={{ marginBottom: 'var(--space-4)', fontSize: '1.25rem' }}>Add New Service</h2>
                        <form onSubmit={handleAddLink}>
                            <div style={{ marginBottom: 'var(--space-4)' }}>
                                <label className="label">Title</label>
                                <input
                                    className="input"
                                    required
                                    value={newLink.title}
                                    onChange={e => setNewLink({ ...newLink, title: e.target.value })}
                                />
                            </div>
                            <div style={{ marginBottom: 'var(--space-4)' }}>
                                <label className="label">URL</label>
                                <input
                                    className="input"
                                    required
                                    type="url"
                                    value={newLink.url}
                                    onChange={e => setNewLink({ ...newLink, url: e.target.value })}
                                />
                            </div>
                            <div style={{ marginBottom: 'var(--space-4)' }}>
                                <label className="label">Category</label>
                                <input
                                    className="input"
                                    required
                                    value={newLink.category}
                                    onChange={e => setNewLink({ ...newLink, category: e.target.value })}
                                />
                            </div>
                            <div style={{ marginBottom: 'var(--space-6)' }}>
                                <label className="label">Description</label>
                                <input
                                    className="input"
                                    value={newLink.description}
                                    onChange={e => setNewLink({ ...newLink, description: e.target.value })}
                                />
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                                <Plus size={18} /> Add Service
                            </button>
                        </form>
                    </div>

                    {/* List of Links */}
                    <div className="card">
                        <h2 style={{ marginBottom: 'var(--space-4)', fontSize: '1.25rem' }}>Current Services</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                            {links.map(link => (
                                <div key={link.id} style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: 'var(--space-3)',
                                    backgroundColor: 'var(--bg-primary)',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--border-color)'
                                }}>
                                    <div>
                                        <div style={{ fontWeight: '600' }}>{link.title}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{link.url}</div>
                                    </div>
                                    <button
                                        onClick={() => handleDeleteLink(link.id)}
                                        className="btn"
                                        style={{ color: 'var(--danger)', padding: 'var(--space-2)' }}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ))}
                            {links.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No links found.</p>}
                        </div>
                    </div>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 'var(--space-8)' }}>
                    {/* Add New User Form */}
                    <div className="card">
                        <h2 style={{ marginBottom: 'var(--space-4)', fontSize: '1.25rem' }}>Add New User</h2>
                        <form onSubmit={handleAddUser}>
                            <div style={{ marginBottom: 'var(--space-4)' }}>
                                <label className="label">Username</label>
                                <input
                                    className="input"
                                    required
                                    value={newUser.username}
                                    onChange={e => setNewUser({ ...newUser, username: e.target.value })}
                                />
                            </div>
                            <div style={{ marginBottom: 'var(--space-6)' }}>
                                <label className="label">Password</label>
                                <input
                                    className="input"
                                    required
                                    type="password"
                                    value={newUser.password}
                                    onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                                />
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                                <Plus size={18} /> Add User
                            </button>
                        </form>
                    </div>

                    {/* List of Users */}
                    <div className="card">
                        <h2 style={{ marginBottom: 'var(--space-4)', fontSize: '1.25rem' }}>Current Users</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                            {users.map(u => (
                                <div key={u.username} style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: 'var(--space-3)',
                                    backgroundColor: 'var(--bg-primary)',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--border-color)'
                                }}>
                                    <div>
                                        <div style={{ fontWeight: '600' }}>{u.username}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Role: {u.role}</div>
                                    </div>
                                    {u.username !== 'admin' && (
                                        <button
                                            onClick={() => handleDeleteUser(u.username)}
                                            className="btn"
                                            style={{ color: 'var(--danger)', padding: 'var(--space-2)' }}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Admin;
