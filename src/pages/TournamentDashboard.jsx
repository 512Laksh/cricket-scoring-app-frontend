import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTournament, approveTeam, generateFixtures as apiGenFixtures, getPointsTable, getTournamentStats } from '../utils/api';
import './Tournament.css';

const TournamentDashboard = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [tournament, setTournament] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [pointsTable, setPointsTable] = useState([]);
    const [stats, setStats] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => { fetchTournament(); }, [id]);

    const fetchTournament = async () => {
        try {
            setLoading(true);
            const res = await getTournament(id);
            setTournament(res.data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (idx, action) => {
        try {
            await approveTeam(id, idx, action);
            fetchTournament();
        } catch (err) { setError(err.message); }
    };

    const handleGenerateFixtures = async () => {
        try {
            await apiGenFixtures(id);
            fetchTournament();
        } catch (err) { setError(err.message); }
    };

    const loadPointsTable = async () => {
        try {
            const res = await getPointsTable(id);
            setPointsTable(res.data || []);
        } catch (err) { console.error(err); }
    };

    const loadStats = async () => {
        try {
            const res = await getTournamentStats(id);
            setStats(res.data);
        } catch (err) { console.error(err); }
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        if (tab === 'points') loadPointsTable();
        if (tab === 'stats') loadStats();
    };

    if (loading) return <div className="t-page"><p className="loading-text">Loading tournament...</p></div>;
    if (!tournament) return <div className="t-page"><p className="error-msg">{error || 'Tournament not found'}</p></div>;

    const pending = (tournament.pendingTeams || []).filter(t => t.status === 'pending');
    const approved = (tournament.pendingTeams || []).filter(t => t.status === 'approved');

    return (
        <div className="t-page">
            <h2 className="page-title">🏆 {tournament.name}</h2>
            <div className="t-status-bar">
                <span className={`t-badge t-badge-${tournament.status}`}>{tournament.status}</span>
                <span className="t-meta">{tournament.ballType === 'leather' ? '🔴' : '🎾'} {tournament.format} · {tournament.oversPerMatch} overs</span>
            </div>

            {error && <div className="error-msg">{error}</div>}

            {/* Tabs */}
            <div className="t-tabs">
                {['overview', 'teams', 'fixtures', 'points', 'stats'].map(tab => (
                    <button key={tab} className={`t-tab ${activeTab === tab ? 'active' : ''}`} onClick={() => handleTabChange(tab)}>
                        {tab === 'overview' ? '📋' : tab === 'teams' ? '👥' : tab === 'fixtures' ? '📅' : tab === 'points' ? '🏅' : '📊'} {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                ))}
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
                <div className="t-section">
                    <div className="t-info-card">
                        <div className="t-info-row"><span>Invite Code</span><strong className="t-invite-code">{tournament.inviteCode}</strong></div>
                        <div className="t-info-row"><span>Teams</span><span>{tournament.teams?.length || 0} / {tournament.maxTeams}</span></div>
                        <div className="t-info-row"><span>Schedule</span><span>{tournament.scheduleType?.replace('_', ' ')}</span></div>
                        <div className="t-info-row"><span>Bowling</span><span>{tournament.bowlingStyle}</span></div>
                        <div className="t-info-row"><span>LBW</span><span>{tournament.rules?.lbwAllowed ? '✅' : '❌'}</span></div>
                    </div>
                    <p className="t-hint">Share invite code <strong>{tournament.inviteCode}</strong> with team captains to register</p>
                </div>
            )}

            {/* Teams Tab */}
            {activeTab === 'teams' && (
                <div className="t-section">
                    {pending.length > 0 && (
                        <>
                            <h3 className="t-sub-title">⏳ Pending Requests ({pending.length})</h3>
                            {tournament.pendingTeams.map((team, i) => team.status === 'pending' && (
                                <div key={i} className="t-team-card pending">
                                    <div className="t-team-info">
                                        <strong>{team.teamName}</strong>
                                        <span className="t-team-meta">Captain: {team.captainName} · {team.players?.length || 0} players</span>
                                    </div>
                                    <div className="t-team-actions">
                                        <button className="btn-approve" onClick={() => handleApprove(i, 'approve')}>✓</button>
                                        <button className="btn-reject" onClick={() => handleApprove(i, 'reject')}>✕</button>
                                    </div>
                                </div>
                            ))}
                        </>
                    )}
                    <h3 className="t-sub-title">✅ Approved Teams ({tournament.teams?.length || 0})</h3>
                    {(tournament.teams || []).map((team, i) => (
                        <div key={i} className="t-team-card approved">
                            <strong>{team.name}</strong>
                            <span className="t-team-meta">{team.players?.length || 0} players</span>
                        </div>
                    ))}
                </div>
            )}

            {/* Fixtures Tab */}
            {activeTab === 'fixtures' && (
                <div className="t-section">
                    {(!tournament.fixtures || tournament.fixtures.length === 0) && tournament.teams?.length >= 2 && (
                        <button className="btn-primary" onClick={handleGenerateFixtures}>⚡ Generate Fixtures</button>
                    )}
                    {(tournament.fixtures || []).map((fix, i) => (
                        <div key={i} className={`t-fixture-card ${fix.status}`}>
                            <span className="t-fixture-round">{fix.round}</span>
                            <div className="t-fixture-teams">
                                <span className={fix.winnerId && fix.winnerId === fix.teamAId ? 'winner' : ''}>{fix.teamAName}</span>
                                <span className="t-vs">vs</span>
                                <span className={fix.winnerId && fix.winnerId === fix.teamBId ? 'winner' : ''}>{fix.teamBName}</span>
                            </div>
                            {fix.venue && <span className="t-fixture-meta">📍 {fix.venue}</span>}
                            {fix.scheduledDate && <span className="t-fixture-meta">📅 {new Date(fix.scheduledDate).toLocaleDateString()}</span>}
                            {fix.result && <span className="t-fixture-result">{fix.result}</span>}
                        </div>
                    ))}
                </div>
            )}

            {/* Points Table Tab */}
            {activeTab === 'points' && (
                <div className="t-section">
                    <h3 className="t-sub-title">🏅 Points Table</h3>
                    <div className="t-table-wrap">
                        <table className="t-table">
                            <thead>
                                <tr>
                                    <th>#</th><th>Team</th><th>P</th><th>W</th><th>L</th><th>T</th><th>Pts</th><th>NRR</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pointsTable.map((row, i) => (
                                    <tr key={i} className={i < 2 ? 'qualified' : ''}>
                                        <td>{i + 1}</td>
                                        <td className="t-team-name-cell">{row.teamName}</td>
                                        <td>{row.played}</td>
                                        <td>{row.won}</td>
                                        <td>{row.lost}</td>
                                        <td>{row.tied}</td>
                                        <td className="t-bold">{row.points}</td>
                                        <td>{row.nrr >= 0 ? '+' : ''}{row.nrr}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Stats Tab */}
            {activeTab === 'stats' && stats && (
                <div className="t-section">
                    {/* Orange & Purple Caps */}
                    <div className="t-cap-row">
                        {stats.orangeCap && (
                            <div className="t-cap-card orange">
                                <span className="t-cap-icon">🧡</span>
                                <div><strong>{stats.orangeCap.name}</strong><span>{stats.orangeCap.runs} runs</span></div>
                            </div>
                        )}
                        {stats.purpleCap && (
                            <div className="t-cap-card purple">
                                <span className="t-cap-icon">💜</span>
                                <div><strong>{stats.purpleCap.name}</strong><span>{stats.purpleCap.wickets} wickets</span></div>
                            </div>
                        )}
                    </div>

                    {/* Batting Leaders */}
                    <h3 className="t-sub-title">🏏 Top Run Scorers</h3>
                    <div className="t-table-wrap">
                        <table className="t-table">
                            <thead><tr><th>#</th><th>Name</th><th>M</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>SR</th><th>HS</th></tr></thead>
                            <tbody>
                                {stats.battingLeaders.slice(0, 10).map((p, i) => (
                                    <tr key={i}><td>{i + 1}</td><td className="t-team-name-cell">{p.name}</td><td>{p.matches}</td><td className="t-bold">{p.runs}</td><td>{p.balls}</td><td>{p.fours}</td><td>{p.sixes}</td><td>{p.strikeRate}</td><td>{p.highScore}{p.notOuts > 0 ? '*' : ''}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Bowling Leaders */}
                    <h3 className="t-sub-title">⚾ Top Wicket Takers</h3>
                    <div className="t-table-wrap">
                        <table className="t-table">
                            <thead><tr><th>#</th><th>Name</th><th>M</th><th>W</th><th>R</th><th>O</th><th>Econ</th><th>Best</th></tr></thead>
                            <tbody>
                                {stats.bowlingLeaders.slice(0, 10).map((p, i) => (
                                    <tr key={i}><td>{i + 1}</td><td className="t-team-name-cell">{p.name}</td><td>{p.matches}</td><td className="t-bold">{p.wickets}</td><td>{p.runs}</td><td>{p.overs}</td><td>{p.economy}</td><td>{p.bestFigures}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TournamentDashboard;
