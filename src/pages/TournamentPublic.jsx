import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getTournamentByCode, getPointsTable, getTournamentStats } from '../utils/api';
import './Tournament.css';

const TournamentPublic = () => {
    const { code } = useParams();
    const [tournament, setTournament] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('standings');
    const [pointsTable, setPointsTable] = useState([]);
    const [stats, setStats] = useState(null);

    useEffect(() => { fetchData(); }, [code]);

    const fetchData = async () => {
        try {
            const res = await getTournamentByCode(code);
            setTournament(res.data);
            // Auto-load points table
            try {
                const pts = await getPointsTable(res.data._id);
                setPointsTable(pts.data || []);
            } catch (e) { /* no matches yet */ }
        } catch (err) { /* invalid code */ }
        finally { setLoading(false); }
    };

    const loadStats = async () => {
        if (!tournament) return;
        try {
            const res = await getTournamentStats(tournament._id);
            setStats(res.data);
        } catch (err) { console.error(err); }
    };

    const handleTab = (tab) => {
        setActiveTab(tab);
        if (tab === 'stats' && !stats) loadStats();
    };

    if (loading) return <div className="t-page"><p className="loading-text">Loading tournament...</p></div>;
    if (!tournament) return <div className="t-page"><p className="error-msg">Tournament not found</p></div>;

    return (
        <div className="t-page">
            <div className="t-public-header">
                <h2>🏆 {tournament.name}</h2>
                <div className="t-meta-bar">
                    <span>{tournament.ballType === 'leather' ? '🔴 Leather' : '🎾 Tennis'}</span>
                    <span>{tournament.format} · {tournament.oversPerMatch} ov</span>
                    <span className={`t-badge t-badge-${tournament.status}`}>{tournament.status}</span>
                </div>
            </div>

            <div className="t-tabs">
                {['standings', 'fixtures', 'stats'].map(tab => (
                    <button key={tab} className={`t-tab ${activeTab === tab ? 'active' : ''}`} onClick={() => handleTab(tab)}>
                        {tab === 'standings' ? '🏅' : tab === 'fixtures' ? '📅' : '📊'} {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                ))}
            </div>

            {/* Standings */}
            {activeTab === 'standings' && (
                <div className="t-section">
                    <div className="t-table-wrap">
                        <table className="t-table">
                            <thead><tr><th>#</th><th>Team</th><th>P</th><th>W</th><th>L</th><th>Pts</th><th>NRR</th></tr></thead>
                            <tbody>
                                {pointsTable.map((row, i) => (
                                    <tr key={i} className={i < 2 ? 'qualified' : ''}><td>{i + 1}</td><td className="t-team-name-cell">{row.teamName}</td><td>{row.played}</td><td>{row.won}</td><td>{row.lost}</td><td className="t-bold">{row.points}</td><td>{row.nrr >= 0 ? '+' : ''}{row.nrr}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {pointsTable.length === 0 && <p className="t-hint" style={{ textAlign: 'center' }}>No matches played yet</p>}
                </div>
            )}

            {/* Fixtures */}
            {activeTab === 'fixtures' && (
                <div className="t-section">
                    {(tournament.fixtures || []).map((fix, i) => (
                        <div key={i} className={`t-fixture-card ${fix.status}`}>
                            <span className="t-fixture-round">{fix.round}</span>
                            <div className="t-fixture-teams">
                                <span className={fix.winnerId && fix.winnerId === fix.teamAId ? 'winner' : ''}>{fix.teamAName}</span>
                                <span className="t-vs">vs</span>
                                <span className={fix.winnerId && fix.winnerId === fix.teamBId ? 'winner' : ''}>{fix.teamBName}</span>
                            </div>
                            {fix.result && <span className="t-fixture-result">{fix.result}</span>}
                        </div>
                    ))}
                    {(!tournament.fixtures || tournament.fixtures.length === 0) && <p className="t-hint" style={{ textAlign: 'center' }}>Schedule not published yet</p>}
                </div>
            )}

            {/* Stats */}
            {activeTab === 'stats' && stats && (
                <div className="t-section">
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
                                <div><strong>{stats.purpleCap.name}</strong><span>{stats.purpleCap.wickets} wkts</span></div>
                            </div>
                        )}
                    </div>

                    <h3 className="t-sub-title">🏏 Top Batters</h3>
                    <div className="t-table-wrap">
                        <table className="t-table">
                            <thead><tr><th>#</th><th>Name</th><th>R</th><th>B</th><th>SR</th><th>HS</th></tr></thead>
                            <tbody>
                                {stats.battingLeaders.slice(0, 10).map((p, i) => (
                                    <tr key={i}><td>{i + 1}</td><td className="t-team-name-cell">{p.name}</td><td className="t-bold">{p.runs}</td><td>{p.balls}</td><td>{p.strikeRate}</td><td>{p.highScore}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <h3 className="t-sub-title">⚾ Top Bowlers</h3>
                    <div className="t-table-wrap">
                        <table className="t-table">
                            <thead><tr><th>#</th><th>Name</th><th>W</th><th>O</th><th>Econ</th><th>Best</th></tr></thead>
                            <tbody>
                                {stats.bowlingLeaders.slice(0, 10).map((p, i) => (
                                    <tr key={i}><td>{i + 1}</td><td className="t-team-name-cell">{p.name}</td><td className="t-bold">{p.wickets}</td><td>{p.overs}</td><td>{p.economy}</td><td>{p.bestFigures}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            {activeTab === 'stats' && !stats && <p className="loading-text">Loading stats...</p>}
        </div>
    );
};

export default TournamentPublic;
