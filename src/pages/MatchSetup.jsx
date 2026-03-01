import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createMatch, flipToss, tossDecision, startInnings } from '../utils/api';
import TossModal from '../components/TossModal';
import './MatchSetup.css';

const MatchSetup = () => {
    const navigate = useNavigate();

    // Form state
    const [teamAName, setTeamAName] = useState('');
    const [teamBName, setTeamBName] = useState('');
    const [teamAPlayers, setTeamAPlayers] = useState([{ name: '' }, { name: '' }]);
    const [teamBPlayers, setTeamBPlayers] = useState([{ name: '' }, { name: '' }]);
    const [totalOvers, setTotalOvers] = useState(20);

    // Flow state
    const [step, setStep] = useState('setup'); // 'setup' | 'toss' | 'innings'
    const [matchData, setMatchData] = useState(null);
    const [tossResult, setTossResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Innings setup state
    const [strikerId, setStrikerId] = useState('');
    const [nonStrikerId, setNonStrikerId] = useState('');
    const [bowlerId, setBowlerId] = useState('');

    const addPlayer = (team) => {
        if (team === 'A') setTeamAPlayers([...teamAPlayers, { name: '' }]);
        else setTeamBPlayers([...teamBPlayers, { name: '' }]);
    };

    const removePlayer = (team, index) => {
        if (team === 'A' && teamAPlayers.length > 2) {
            setTeamAPlayers(teamAPlayers.filter((_, i) => i !== index));
        }
        if (team === 'B' && teamBPlayers.length > 2) {
            setTeamBPlayers(teamBPlayers.filter((_, i) => i !== index));
        }
    };

    const updatePlayer = (team, index, value) => {
        if (team === 'A') {
            const updated = [...teamAPlayers];
            updated[index] = { name: value };
            setTeamAPlayers(updated);
        } else {
            const updated = [...teamBPlayers];
            updated[index] = { name: value };
            setTeamBPlayers(updated);
        }
    };

    const handleCreateMatch = async () => {
        setError('');
        setLoading(true);
        try {
            const res = await createMatch({
                teamAName: teamAName.trim(),
                teamBName: teamBName.trim(),
                teamAPlayers: teamAPlayers.filter((p) => p.name.trim()),
                teamBPlayers: teamBPlayers.filter((p) => p.name.trim()),
                totalOvers: Number(totalOvers),
            });
            setMatchData(res.data);
            setStep('toss');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Split toss: Step 1 - flip
    const handleTossFlip = async (flipData) => {
        const res = await flipToss(matchData.matchId, flipData);
        return res;
    };

    // Split toss: Step 2 - decision
    const handleTossDecision = async (decision) => {
        const res = await tossDecision(matchData.matchId, decision);
        setTossResult(res.data);
        return res;
    };

    const handleTossClose = () => {
        if (tossResult) {
            setStep('innings');
        }
    };

    // Determine batting/bowling teams based on toss
    const getBattingTeam = () => {
        if (!tossResult) return null;
        const winnerId = tossResult.winnerId;
        const decision = tossResult.decision;

        if (decision === 'bat') {
            return winnerId === matchData.teamA.id ? matchData.teamA : matchData.teamB;
        } else {
            return winnerId === matchData.teamA.id ? matchData.teamB : matchData.teamA;
        }
    };

    const getBowlingTeam = () => {
        if (!tossResult) return null;
        const batting = getBattingTeam();
        return batting.id === matchData.teamA.id ? matchData.teamB : matchData.teamA;
    };

    const handleStartInnings = async () => {
        if (!strikerId || !nonStrikerId || !bowlerId) {
            setError('Please select striker, non-striker, and bowler');
            return;
        }
        setError('');
        setLoading(true);
        try {
            const battingTeam = getBattingTeam();
            const bowlingTeam = getBowlingTeam();
            await startInnings(matchData.matchId, {
                battingTeamId: battingTeam.id,
                bowlingTeamId: bowlingTeam.id,
                strikerId,
                nonStrikerId,
                bowlerId,
            });
            navigate(`/match/${matchData.matchId}`);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="setup-page">
            {step === 'setup' && (
                <div className="setup-form">
                    <h2 className="page-title">⚡ New Match</h2>

                    {error && <div className="error-msg">{error}</div>}

                    <div className="form-group">
                        <label>Overs</label>
                        <input
                            type="number"
                            className="input"
                            value={totalOvers}
                            onChange={(e) => setTotalOvers(e.target.value)}
                            min="1"
                            max="50"
                        />
                    </div>

                    {/* Team A */}
                    <div className="team-section">
                        <h3>Team A</h3>
                        <input
                            type="text"
                            className="input"
                            placeholder="Team A Name"
                            value={teamAName}
                            onChange={(e) => setTeamAName(e.target.value)}
                        />
                        {teamAPlayers.map((p, i) => (
                            <div key={i} className="player-row">
                                <input
                                    type="text"
                                    className="input"
                                    placeholder={`Player ${i + 1}`}
                                    value={p.name}
                                    onChange={(e) => updatePlayer('A', i, e.target.value)}
                                />
                                {teamAPlayers.length > 2 && (
                                    <button className="btn-icon" onClick={() => removePlayer('A', i)}>✕</button>
                                )}
                            </div>
                        ))}
                        <button className="btn-secondary" onClick={() => addPlayer('A')}>+ Add Player</button>
                    </div>

                    {/* Team B */}
                    <div className="team-section">
                        <h3>Team B</h3>
                        <input
                            type="text"
                            className="input"
                            placeholder="Team B Name"
                            value={teamBName}
                            onChange={(e) => setTeamBName(e.target.value)}
                        />
                        {teamBPlayers.map((p, i) => (
                            <div key={i} className="player-row">
                                <input
                                    type="text"
                                    className="input"
                                    placeholder={`Player ${i + 1}`}
                                    value={p.name}
                                    onChange={(e) => updatePlayer('B', i, e.target.value)}
                                />
                                {teamBPlayers.length > 2 && (
                                    <button className="btn-icon" onClick={() => removePlayer('B', i)}>✕</button>
                                )}
                            </div>
                        ))}
                        <button className="btn-secondary" onClick={() => addPlayer('B')}>+ Add Player</button>
                    </div>

                    <button
                        className="btn-primary"
                        onClick={handleCreateMatch}
                        disabled={loading || !teamAName.trim() || !teamBName.trim()}
                    >
                        {loading ? 'Creating...' : 'Create Match →'}
                    </button>
                </div>
            )}

            {step === 'toss' && matchData && (
                <TossModal
                    teamA={matchData.teamA}
                    teamB={matchData.teamB}
                    onTossFlip={handleTossFlip}
                    onTossDecision={handleTossDecision}
                    onClose={handleTossClose}
                />
            )}

            {step === 'innings' && matchData && tossResult && (
                <div className="innings-setup">
                    <h2 className="page-title">🏏 Set Opening Players</h2>
                    <p className="toss-summary">{tossResult.message}</p>

                    {error && <div className="error-msg">{error}</div>}

                    <div className="form-group">
                        <label>Striker (from {getBattingTeam()?.name})</label>
                        <select className="input" value={strikerId} onChange={(e) => setStrikerId(e.target.value)}>
                            <option value="">Select striker</option>
                            {getBattingTeam()?.players?.map((p) => (
                                <option key={p._id} value={p._id}>{p.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Non-Striker (from {getBattingTeam()?.name})</label>
                        <select className="input" value={nonStrikerId} onChange={(e) => setNonStrikerId(e.target.value)}>
                            <option value="">Select non-striker</option>
                            {getBattingTeam()?.players?.filter((p) => p._id !== strikerId).map((p) => (
                                <option key={p._id} value={p._id}>{p.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Opening Bowler (from {getBowlingTeam()?.name})</label>
                        <select className="input" value={bowlerId} onChange={(e) => setBowlerId(e.target.value)}>
                            <option value="">Select bowler</option>
                            {getBowlingTeam()?.players?.map((p) => (
                                <option key={p._id} value={p._id}>{p.name}</option>
                            ))}
                        </select>
                    </div>

                    <button className="btn-primary" onClick={handleStartInnings} disabled={loading}>
                        {loading ? 'Starting...' : 'Start Match 🏏'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default MatchSetup;
