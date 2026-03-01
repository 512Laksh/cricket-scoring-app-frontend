import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTournament } from '../utils/api';
import './Tournament.css';

const TournamentSetup = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        name: '',
        format: 'Custom',
        ballType: 'tennis',
        bowlingStyle: 'overarm',
        oversPerMatch: 20,
        maxTeams: 8,
        scheduleType: 'round_robin',
        adminPin: '',
        createdBy: '',
    });

    const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

    const handleCreate = async () => {
        if (!form.name.trim()) return setError('Tournament name is required');
        setError('');
        setLoading(true);
        try {
            const res = await createTournament(form);
            navigate(`/tournament/${res.data._id}`);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="t-page">
            <h2 className="page-title">🏆 Create Tournament</h2>
            {error && <div className="error-msg">{error}</div>}

            <div className="form-group">
                <label>Tournament Name</label>
                <input className="input" value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="e.g. Street Premier League 2025" />
            </div>

            <div className="form-group">
                <label>Your Name (Admin)</label>
                <input className="input" value={form.createdBy} onChange={(e) => update('createdBy', e.target.value)} placeholder="Your name" />
            </div>

            <div className="form-group">
                <label>Admin PIN (to protect settings)</label>
                <input className="input" type="password" value={form.adminPin} onChange={(e) => update('adminPin', e.target.value)} placeholder="4-digit PIN" maxLength={6} />
            </div>

            <div className="form-row">
                <div className="form-group half">
                    <label>Format</label>
                    <select className="input" value={form.format} onChange={(e) => update('format', e.target.value)}>
                        <option value="T20">T20</option>
                        <option value="ODI">ODI</option>
                        <option value="Test">Test</option>
                        <option value="Custom">Custom</option>
                    </select>
                </div>
                <div className="form-group half">
                    <label>Overs per Match</label>
                    <input className="input" type="number" value={form.oversPerMatch} onChange={(e) => update('oversPerMatch', parseInt(e.target.value) || 20)} min={1} max={50} />
                </div>
            </div>

            <div className="t-card-label">Ball Type</div>
            <div className="t-option-row">
                <button className={`t-option ${form.ballType === 'tennis' ? 'active' : ''}`} onClick={() => update('ballType', 'tennis')}>
                    🎾 Tennis Ball
                </button>
                <button className={`t-option ${form.ballType === 'leather' ? 'active' : ''}`} onClick={() => update('ballType', 'leather')}>
                    🔴 Leather Ball
                </button>
            </div>

            <div className="t-card-label">Bowling Style</div>
            <div className="t-option-row">
                {['overarm', 'underarm', 'both'].map((s) => (
                    <button key={s} className={`t-option ${form.bowlingStyle === s ? 'active' : ''}`} onClick={() => update('bowlingStyle', s)}>
                        {s === 'overarm' ? '💪' : s === 'underarm' ? '🤲' : '✌️'} {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                ))}
            </div>

            <div className="t-card-label">Schedule Type</div>
            <div className="t-option-row">
                <button className={`t-option ${form.scheduleType === 'round_robin' ? 'active' : ''}`} onClick={() => update('scheduleType', 'round_robin')}>
                    🔄 Round Robin
                </button>
                <button className={`t-option ${form.scheduleType === 'knockout' ? 'active' : ''}`} onClick={() => update('scheduleType', 'knockout')}>
                    ⚔️ Knockout
                </button>
                <button className={`t-option ${form.scheduleType === 'group_knockout' ? 'active' : ''}`} onClick={() => update('scheduleType', 'group_knockout')}>
                    🏟️ Group + KO
                </button>
            </div>

            <div className="form-group">
                <label>Max Teams</label>
                <input className="input" type="number" value={form.maxTeams} onChange={(e) => update('maxTeams', parseInt(e.target.value) || 8)} min={2} max={32} />
            </div>

            {/* Auto-configured rules preview */}
            <div className="t-rules-preview">
                <div className="t-card-label">Auto-configured Rules</div>
                <div className="t-rule-row"><span>LBW</span><span>{form.ballType === 'leather' ? '✅ Allowed' : '❌ Not Allowed'}</span></div>
                <div className="t-rule-row"><span>Free Hit</span><span>{form.ballType === 'leather' ? '✅ Yes' : '❌ No'}</span></div>
                <div className="t-rule-row"><span>Wide Line</span><span>{form.ballType === 'leather' ? 'Strict' : 'Relaxed'}</span></div>
                <div className="t-rule-row"><span>Bouncer Limit</span><span>{form.bowlingStyle === 'underarm' ? 'N/A' : form.ballType === 'leather' ? '2 per over' : 'No limit'}</span></div>
                <div className="t-rule-row"><span>Max Overs/Bowler</span><span>{Math.ceil((form.oversPerMatch || 20) / 5)}</span></div>
            </div>

            <button className="btn-primary" onClick={handleCreate} disabled={loading}>
                {loading ? 'Creating...' : 'Create Tournament 🏆'}
            </button>
        </div>
    );
};

export default TournamentSetup;
