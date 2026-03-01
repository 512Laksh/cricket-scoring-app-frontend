import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getTournamentByCode, registerTeam } from '../utils/api';
import './Tournament.css';

const TournamentRegister = () => {
    const { code } = useParams();
    const [tournament, setTournament] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const [form, setForm] = useState({
        teamName: '',
        captainName: '',
        phone: '',
        players: [{ name: '', role: 'batsman' }],
    });

    useEffect(() => { fetchTournament(); }, [code]);

    const fetchTournament = async () => {
        try {
            const res = await getTournamentByCode(code);
            setTournament(res.data);
        } catch (err) {
            setError('Invalid invite code or tournament not found');
        } finally { setLoading(false); }
    };

    const addPlayer = () => setForm(f => ({ ...f, players: [...f.players, { name: '', role: 'batsman' }] }));
    const removePlayer = (i) => setForm(f => ({ ...f, players: f.players.filter((_, idx) => idx !== i) }));
    const updatePlayer = (i, key, val) => {
        setForm(f => {
            const players = [...f.players];
            players[i] = { ...players[i], [key]: val };
            return { ...f, players };
        });
    };

    const handleSubmit = async () => {
        if (!form.teamName.trim() || !form.captainName.trim()) return setError('Team name and captain name required');
        const validPlayers = form.players.filter(p => p.name.trim());
        if (validPlayers.length < 2) return setError('Add at least 2 players');
        setError('');
        setSubmitting(true);
        try {
            await registerTeam(tournament._id, { ...form, players: validPlayers });
            setSubmitted(true);
        } catch (err) { setError(err.message); }
        finally { setSubmitting(false); }
    };

    if (loading) return <div className="t-page"><p className="loading-text">Loading...</p></div>;
    if (!tournament) return <div className="t-page"><div className="error-msg">{error}</div></div>;

    if (submitted) {
        return (
            <div className="t-page">
                <div className="t-success-card">
                    <span className="t-success-icon">✅</span>
                    <h2>Registration Submitted!</h2>
                    <p>Your team <strong>{form.teamName}</strong> has been registered for <strong>{tournament.name}</strong>.</p>
                    <p className="t-hint">Waiting for admin approval. You'll be added once approved.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="t-page">
            <h2 className="page-title">📝 Register for {tournament.name}</h2>
            <div className="t-meta-bar">
                <span>{tournament.ballType === 'leather' ? '🔴' : '🎾'} {tournament.format}</span>
                <span>{tournament.oversPerMatch} overs</span>
                <span>{tournament.scheduleType?.replace('_', ' ')}</span>
            </div>

            {error && <div className="error-msg">{error}</div>}

            <div className="form-group">
                <label>Team Name</label>
                <input className="input" value={form.teamName} onChange={(e) => setForm(f => ({ ...f, teamName: e.target.value }))} placeholder="e.g. Thunder XI" />
            </div>
            <div className="form-row">
                <div className="form-group half">
                    <label>Captain Name</label>
                    <input className="input" value={form.captainName} onChange={(e) => setForm(f => ({ ...f, captainName: e.target.value }))} />
                </div>
                <div className="form-group half">
                    <label>Phone (optional)</label>
                    <input className="input" value={form.phone} onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))} />
                </div>
            </div>

            <h3 className="t-sub-title">Players</h3>
            {form.players.map((p, i) => (
                <div key={i} className="t-player-row">
                    <input className="input" placeholder={`Player ${i + 1}`} value={p.name} onChange={(e) => updatePlayer(i, 'name', e.target.value)} />
                    <select className="input t-role-select" value={p.role} onChange={(e) => updatePlayer(i, 'role', e.target.value)}>
                        <option value="batsman">Bat</option>
                        <option value="bowler">Bowl</option>
                        <option value="all-rounder">All</option>
                        <option value="wicket-keeper">WK</option>
                    </select>
                    {form.players.length > 1 && <button className="btn-icon" onClick={() => removePlayer(i)}>✕</button>}
                </div>
            ))}
            <button className="btn-secondary" onClick={addPlayer}>+ Add Player</button>

            <button className="btn-primary" onClick={handleSubmit} disabled={submitting} style={{ marginTop: 20 }}>
                {submitting ? 'Submitting...' : 'Register Team 🏏'}
            </button>
        </div>
    );
};

export default TournamentRegister;
