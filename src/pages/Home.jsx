import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { listMatches, listTournaments } from '../utils/api';
import './Home.css';

const Home = () => {
    const navigate = useNavigate();
    const [matches, setMatches] = useState([]);
    const [tournaments, setTournaments] = useState([]);
    const [shareInput, setShareInput] = useState('');
    const [tournamentCode, setTournamentCode] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [matchRes, tourneyRes] = await Promise.all([
                listMatches().catch(() => ({ data: [] })),
                listTournaments().catch(() => ({ data: [] })),
            ]);
            setMatches(matchRes.data || []);
            setTournaments(tourneyRes.data || []);
        } finally {
            setLoading(false);
        }
    };

    const handleJoinPublic = () => {
        if (shareInput.trim()) navigate(`/live/${shareInput.trim()}`);
    };

    const handleJoinTournament = () => {
        if (tournamentCode.trim()) navigate(`/tournament/public/${tournamentCode.trim().toUpperCase()}`);
    };

    const getStatusBadge = (status) => {
        const badges = {
            upcoming: { label: 'Upcoming', cls: 'badge--gray' },
            toss: { label: 'Toss', cls: 'badge--yellow' },
            live: { label: 'LIVE', cls: 'badge--red' },
            innings_break: { label: 'Break', cls: 'badge--blue' },
            completed: { label: 'Completed', cls: 'badge--green' },
        };
        return badges[status] || badges.upcoming;
    };

    const getTourneyStatus = (status) => {
        const badges = {
            registration: { label: 'Registration', cls: 'badge--blue' },
            scheduled: { label: 'Scheduled', cls: 'badge--yellow' },
            ongoing: { label: 'Ongoing', cls: 'badge--red' },
            completed: { label: 'Completed', cls: 'badge--green' },
        };
        return badges[status] || badges.registration;
    };

    return (
        <div className="home-page">
            <div className="hero">
                <h1 className="hero-title">🏏 CrickScore</h1>
                <p className="hero-sub">Live Cricket Scoring App</p>
                <div className="hero-actions">
                    <button className="btn-primary hero-btn" onClick={() => navigate('/setup')}>
                        + New Match
                    </button>
                    <button className="btn-secondary hero-btn" onClick={() => navigate('/tournament/create')}>
                        🏆 Create Tournament
                    </button>
                </div>
            </div>

            {/* Join sections */}
            <div className="join-section">
                <h3>Watch a Live Match</h3>
                <div className="join-row">
                    <input
                        type="text"
                        placeholder="Enter share code (e.g. CRK-a3Bf9x)"
                        value={shareInput}
                        onChange={(e) => setShareInput(e.target.value)}
                        className="input"
                    />
                    <button className="btn-primary" onClick={handleJoinPublic}>Watch</button>
                </div>
            </div>

            <div className="join-section">
                <h3>Join a Tournament</h3>
                <div className="join-row">
                    <input
                        type="text"
                        placeholder="Enter tournament invite code"
                        value={tournamentCode}
                        onChange={(e) => setTournamentCode(e.target.value)}
                        className="input"
                        style={{ textTransform: 'uppercase' }}
                    />
                    <button className="btn-primary" onClick={handleJoinTournament}>View</button>
                </div>
            </div>

            {/* Tournaments */}
            {tournaments.length > 0 && (
                <div className="matches-section">
                    <h3>🏆 Tournaments</h3>
                    <div className="match-list">
                        {tournaments.map((t) => {
                            const badge = getTourneyStatus(t.status);
                            return (
                                <div key={t._id} className="match-card" onClick={() => navigate(`/tournament/${t._id}`)}>
                                    <div className="match-card-header">
                                        <span className={`badge ${badge.cls}`}>{badge.label}</span>
                                        <span className="match-code">{t.inviteCode}</span>
                                    </div>
                                    <div className="match-card-body">
                                        <span className="match-team">{t.name}</span>
                                    </div>
                                    <div className="match-overs">
                                        {t.ballType === 'leather' ? '🔴' : '🎾'} {t.format} · {t.oversPerMatch} ov · {t.teams?.length || 0} teams
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Recent Matches */}
            <div className="matches-section">
                <h3>Recent Matches</h3>
                {loading ? (
                    <p className="loading-text">Loading...</p>
                ) : matches.length === 0 ? (
                    <p className="empty-text">No matches yet. Create one!</p>
                ) : (
                    <div className="match-list">
                        {matches.map((m) => {
                            const badge = getStatusBadge(m.status);
                            return (
                                <div key={m._id} className="match-card" onClick={() => navigate(`/match/${m._id}`)}>
                                    <div className="match-card-header">
                                        <span className={`badge ${badge.cls}`}>{badge.label}</span>
                                        <span className="match-code">{m.shareCode}</span>
                                    </div>
                                    <div className="match-card-body">
                                        <span className="match-team">{m.teamA?.name || 'Team A'}</span>
                                        <span className="match-vs">vs</span>
                                        <span className="match-team">{m.teamB?.name || 'Team B'}</span>
                                    </div>
                                    <div className="match-overs">{m.totalOvers} overs</div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;
