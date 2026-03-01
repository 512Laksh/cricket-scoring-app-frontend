import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { getMatch, recordBall, undoLastBall, getQRCode, getLiveState, setBowler as apiBowler, setBatsman as apiBatsman, startInnings, declareInnings as apiDeclare, getScorecard as apiScorecard } from '../utils/api';
import useSocket from '../hooks/useSocket';
import Scoreboard from '../components/Scoreboard';
import PlayerStrip from '../components/PlayerStrip';
import ScoreButton from '../components/ScoreButton';
import QRCodeCard from '../components/QRCodeCard';
import RefreshButton from '../components/RefreshButton';
import OverHistory from '../components/OverHistory';
import ScorecardView from '../components/Scorecard';
import './ScoringDashboard.css';

const ScoringDashboard = () => {
    const { id } = useParams();
    const { matchState, setMatchState, isConnected } = useSocket(id);

    const [matchDetails, setMatchDetails] = useState(null);
    const [qrData, setQrData] = useState(null);
    const [showQR, setShowQR] = useState(false);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState('');

    // Bowler/batsman selection
    const [showBowlerSelect, setShowBowlerSelect] = useState(false);
    const [showBatsmanSelect, setShowBatsmanSelect] = useState(false);
    const [batsmanPosition, setBatsmanPosition] = useState('striker');

    // Extra popups
    const [showWideMenu, setShowWideMenu] = useState(false);
    const [showNoBallMenu, setShowNoBallMenu] = useState(false);
    const [showByeMenu, setShowByeMenu] = useState(false);
    const [showWicketMenu, setShowWicketMenu] = useState(false);
    const [wicketContext, setWicketContext] = useState(null); // { isWide, isNoBall }

    // Post-innings: 2nd innings setup
    const [showInningsSetup, setShowInningsSetup] = useState(false);
    const [strikerId, setStrikerId] = useState('');
    const [nonStrikerId, setNonStrikerId] = useState('');
    const [bowlerId, setBowlerId] = useState('');

    // Declare confirmation
    const [showDeclareConfirm, setShowDeclareConfirm] = useState(false);

    // Scorecard
    const [showScorecard, setShowScorecard] = useState(false);
    const [scorecardData, setScorecardData] = useState(null);
    const [scorecardLoading, setScorecardLoading] = useState(false);

    useEffect(() => {
        fetchMatchDetails();
    }, [id]);

    const fetchMatchDetails = async () => {
        try {
            setLoading(true);
            const res = await getMatch(id);
            setMatchDetails(res.data);
            try {
                const liveRes = await getLiveState(id);
                setMatchState(liveRes.data);
            } catch (e) { /* no live state yet */ }
        } catch (err) {
            setError('Failed to load match: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = useCallback(async () => {
        try {
            const res = await getLiveState(id);
            setMatchState(res.data);
            const detailRes = await getMatch(id);
            setMatchDetails(detailRes.data);
        } catch (err) {
            console.error('Refresh failed:', err);
        }
    }, [id, setMatchState]);

    const handleBall = async (ballData) => {
        setActionLoading(true);
        setError('');
        try {
            const res = await recordBall(id, ballData);
            setMatchState(res.data);
            const detailRes = await getMatch(id);
            setMatchDetails(detailRes.data);

            // If wicket, show new batsman select
            if (ballData.isWicket) {
                const outId = ballData.outBatsmanId || res.data?.currentInningsData?.strikerId;
                const inn = res.data?.currentInningsData;
                // Determine which position needs a new batsman
                if (inn && !inn.strikerId) {
                    setBatsmanPosition('striker');
                    setTimeout(() => setShowBatsmanSelect(true), 400);
                } else if (inn && !inn.nonStrikerId) {
                    setBatsmanPosition('nonStriker');
                    setTimeout(() => setShowBatsmanSelect(true), 400);
                }
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleUndo = async () => {
        setActionLoading(true);
        setError('');
        try {
            const res = await undoLastBall(id);
            setMatchState(res.data);
            const detailRes = await getMatch(id);
            setMatchDetails(detailRes.data);
        } catch (err) {
            setError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleShowQR = async () => {
        if (!qrData) {
            try {
                const res = await getQRCode(id);
                setQrData(res.data);
            } catch (err) {
                console.error('QR fetch failed:', err);
            }
        }
        setShowQR(!showQR);
    };

    const handleShowScorecard = async () => {
        if (showScorecard) {
            setShowScorecard(false);
            return;
        }
        setScorecardLoading(true);
        try {
            const res = await apiScorecard(id);
            setScorecardData(res.data);
            setShowScorecard(true);
        } catch (err) {
            console.error('Scorecard fetch failed:', err);
            setError('Failed to load scorecard');
        } finally {
            setScorecardLoading(false);
        }
    };

    const handleSetBowler = async (bowlerIdVal) => {
        try {
            const res = await apiBowler(id, bowlerIdVal);
            setMatchState(res.data);
            setShowBowlerSelect(false);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleSetBatsman = async (batsmanId) => {
        try {
            const res = await apiBatsman(id, batsmanId, batsmanPosition);
            setMatchState(res.data);
            setShowBatsmanSelect(false);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDeclare = async () => {
        setActionLoading(true);
        setError('');
        try {
            const res = await apiDeclare(id);
            setMatchState(res.data);
            const detailRes = await getMatch(id);
            setMatchDetails(detailRes.data);
            setShowDeclareConfirm(false);
        } catch (err) {
            setError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    // 2nd innings start
    const handleStartSecondInnings = async () => {
        if (!strikerId || !nonStrikerId || !bowlerId) {
            setError('Please select striker, non-striker, and bowler');
            return;
        }
        setError('');
        setActionLoading(true);
        try {
            // For 2nd innings, batting team = team that bowled first, bowling team = team that batted first
            const firstInnings = matchState.innings[0];
            const battingTeamId = firstInnings.bowlingTeamId;
            const bowlingTeamId = firstInnings.battingTeamId;

            const res = await startInnings(id, {
                battingTeamId,
                bowlingTeamId,
                strikerId,
                nonStrikerId,
                bowlerId,
            });
            setMatchState(res.data);
            const detailRes = await getMatch(id);
            setMatchDetails(detailRes.data);
            setShowInningsSetup(false);
        } catch (err) {
            setError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    // Helpers to find player data
    const findPlayer = (playerId) => {
        if (!matchDetails) return null;
        const allPlayers = [
            ...(matchDetails.teamA?.players || []),
            ...(matchDetails.teamB?.players || []),
        ];
        return allPlayers.find((p) => p._id === playerId) || null;
    };

    const getCurrentInnings = () => {
        return matchState?.currentInningsData || null;
    };

    const getBattingTeamName = () => {
        if (!matchState || !matchState.innings || matchState.currentInnings === 0) return '';
        const innings = matchState.innings[matchState.currentInnings - 1];
        if (!innings) return '';
        if (innings.battingTeamId?.toString() === matchState.teamA?.id?.toString()) return matchState.teamA.name;
        return matchState.teamB?.name || '';
    };

    const getBowlingTeamPlayers = () => {
        if (!matchDetails || !matchState || matchState.currentInnings === 0) return [];
        const innings = matchState.innings[matchState.currentInnings - 1];
        if (!innings) return [];
        const bowlingTeamId = innings.bowlingTeamId;
        if (bowlingTeamId?.toString() === matchDetails.teamA?._id?.toString()) {
            return matchDetails.teamA?.players || [];
        }
        return matchDetails.teamB?.players || [];
    };

    const getBattingTeamPlayers = () => {
        if (!matchDetails || !matchState || matchState.currentInnings === 0) return [];
        const innings = matchState.innings[matchState.currentInnings - 1];
        if (!innings) return [];
        const battingTeamId = innings.battingTeamId;
        if (battingTeamId?.toString() === matchDetails.teamA?._id?.toString()) {
            return matchDetails.teamA?.players || [];
        }
        return matchDetails.teamB?.players || [];
    };

    // For 2nd innings setup - get opposite teams
    const getSecondInningsBattingPlayers = () => {
        if (!matchDetails || !matchState) return [];
        const firstInnings = matchState.innings?.[0];
        if (!firstInnings) return [];
        const bowlingTeamId = firstInnings.bowlingTeamId;
        if (bowlingTeamId?.toString() === matchDetails.teamA?._id?.toString()) {
            return matchDetails.teamA?.players || [];
        }
        return matchDetails.teamB?.players || [];
    };

    const getSecondInningsBowlingPlayers = () => {
        if (!matchDetails || !matchState) return [];
        const firstInnings = matchState.innings?.[0];
        if (!firstInnings) return [];
        const battingTeamId = firstInnings.battingTeamId;
        if (battingTeamId?.toString() === matchDetails.teamA?._id?.toString()) {
            return matchDetails.teamA?.players || [];
        }
        return matchDetails.teamB?.players || [];
    };

    const getSecondInningsBattingTeamName = () => {
        if (!matchState?.innings?.[0]) return '';
        const bowlingTeamId = matchState.innings[0].bowlingTeamId;
        if (bowlingTeamId?.toString() === matchState.teamA?.id?.toString()) return matchState.teamA.name;
        return matchState.teamB?.name || '';
    };

    const getSecondInningsBowlingTeamName = () => {
        if (!matchState?.innings?.[0]) return '';
        const battingTeamId = matchState.innings[0].battingTeamId;
        if (battingTeamId?.toString() === matchState.teamA?.id?.toString()) return matchState.teamA.name;
        return matchState.teamB?.name || '';
    };

    // Close all popups
    const closeAllMenus = () => {
        setShowWideMenu(false);
        setShowNoBallMenu(false);
        setShowByeMenu(false);
        setShowWicketMenu(false);
        setWicketContext(null);
    };

    // Handle wicket type selection
    const handleWicketType = (wicketType, outBatsmanId = null, extraRuns = 0) => {
        const ballData = {
            isWicket: true,
            wicketType,
            runs: extraRuns,
            outBatsmanId: outBatsmanId || innings?.strikerId,
        };

        // If wicket is on a wide or no-ball
        if (wicketContext?.isWide) {
            ballData.isWide = true;
        }
        if (wicketContext?.isNoBall) {
            ballData.isNoBall = true;
        }

        closeAllMenus();
        handleBall(ballData);
    };

    if (loading) {
        return <div className="dashboard-page"><p className="loading-text">Loading match...</p></div>;
    }

    const innings = getCurrentInnings();
    const isLive = matchState?.status === 'live';
    const isCompleted = matchState?.status === 'completed';
    const isInningsBreak = matchState?.status === 'innings_break';
    const currentInningsIndex = matchState?.currentInnings ? matchState.currentInnings - 1 : -1;
    const currentBalls = currentInningsIndex >= 0 && matchState?.innings?.[currentInningsIndex]?.balls
        ? matchState.innings[currentInningsIndex].balls
        : [];

    return (
        <div className="dashboard-page">
            {/* Connection indicator */}
            <div className={`conn-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
                {isConnected ? '🟢 Live' : '🔴 Offline'}
            </div>

            {error && <div className="error-msg">{error}</div>}

            {/* Scoreboard */}
            <Scoreboard
                innings={innings}
                totalOvers={matchState?.totalOvers || matchDetails?.totalOvers}
                teamName={getBattingTeamName()}
                target={matchState?.target}
                runsNeeded={matchState?.runsNeeded}
                requiredRate={matchState?.requiredRate}
            />

            {/* 2nd Innings Chase Info */}
            {matchState?.currentInnings === 2 && isLive && matchState?.innings?.length === 2 && (() => {
                const target = (matchState.innings[0].totalRuns || 0) + 1;
                const scored = matchState.innings[1].totalRuns || 0;
                const runsNeeded = target - scored;
                const totalBallsLeft = ((matchState.totalOvers || 0) - (matchState.innings[1].totalOvers || 0)) * 6 - (matchState.innings[1].totalBalls || 0);
                return (
                    <div className="chase-info">
                        🎯 Need <strong>{runsNeeded}</strong> runs in <strong>{totalBallsLeft}</strong> balls
                    </div>
                );
            })()}

            {/* Over History */}
            <OverHistory
                balls={currentBalls}
                currentOver={innings?.totalOvers || 0}
                currentBalls={innings?.totalBalls || 0}
            />

            {/* Player Strip */}
            <PlayerStrip
                striker={findPlayer(innings?.strikerId)}
                nonStriker={findPlayer(innings?.nonStrikerId)}
                bowler={findPlayer(innings?.currentBowlerId)}
                strikerId={innings?.strikerId}
                strikerStats={innings?.strikerStats}
                nonStrikerStats={innings?.nonStrikerStats}
                bowlerStats={innings?.bowlerStats}
            />

            {/* Action bar */}
            <div className="action-bar">
                <RefreshButton onRefresh={handleRefresh} />
                <button className="btn-secondary" onClick={handleUndo} disabled={actionLoading || !isLive}>
                    ↩ Undo
                </button>
                <button className="btn-secondary" onClick={() => setShowBowlerSelect(!showBowlerSelect)}>
                    ⚾ Bowler
                </button>
                <button className="btn-secondary" onClick={() => { setBatsmanPosition('striker'); setShowBatsmanSelect(!showBatsmanSelect); }}>
                    🏏 Batsman
                </button>
                <button className="btn-secondary" onClick={handleShowQR}>
                    📱 Share
                </button>
                {isLive && (
                    <button className="btn-secondary btn-declare" onClick={() => setShowDeclareConfirm(true)}>
                        📣 Declare
                    </button>
                )}
                <button className="btn-secondary" onClick={handleShowScorecard} disabled={scorecardLoading}>
                    {scorecardLoading ? '...' : '📊 Scorecard'}
                </button>
            </div>

            {/* Declare confirmation */}
            {showDeclareConfirm && (
                <div className="confirm-panel">
                    <p>Are you sure you want to <strong>declare</strong> this innings?</p>
                    <div className="confirm-actions">
                        <button className="btn-secondary" onClick={() => setShowDeclareConfirm(false)}>Cancel</button>
                        <button className="btn-danger" onClick={handleDeclare} disabled={actionLoading}>
                            {actionLoading ? 'Declaring...' : 'Yes, Declare'}
                        </button>
                    </div>
                </div>
            )}

            {/* Bowler selection */}
            {showBowlerSelect && (
                <div className="select-panel">
                    <h4>Select Bowler</h4>
                    <div className="select-grid">
                        {getBowlingTeamPlayers().map((p) => (
                            <button key={p._id} className="btn-choice" onClick={() => handleSetBowler(p._id)}>
                                {p.name}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Batsman selection (after wicket) */}
            {showBatsmanSelect && (
                <div className="select-panel">
                    <h4>Select New Batsman ({batsmanPosition === 'striker' ? 'Striker' : 'Non-Striker'})</h4>
                    <div className="select-grid">
                        {getBattingTeamPlayers()
                            .filter((p) => !p.batting?.isOut && p._id !== innings?.strikerId && p._id !== innings?.nonStrikerId)
                            .map((p) => (
                                <button key={p._id} className="btn-choice" onClick={() => handleSetBatsman(p._id)}>
                                    {p.name}
                                </button>
                            ))}
                    </div>
                </div>
            )}

            {/* QR Code Card */}
            {showQR && qrData && (
                <QRCodeCard
                    qrCode={qrData.qrCode}
                    shareUrl={qrData.shareUrl}
                    shareCode={matchState?.shareCode}
                />
            )}

            {/* Scorecard */}
            {showScorecard && scorecardData && (
                <ScorecardView
                    scorecardData={scorecardData}
                    onClose={() => setShowScorecard(false)}
                />
            )}

            {/* Match result */}
            {isCompleted && matchState?.result && (
                <div className="result-banner">
                    🏆 {matchState.result}
                </div>
            )}

            {/* Innings Break UI */}
            {isInningsBreak && !showInningsSetup && (
                <div className="innings-break-card">
                    <h3 className="break-title">📋 Innings Break</h3>
                    <div className="break-summary">
                        <span className="break-label">1st Innings Score</span>
                        <span className="break-score">
                            {matchState.innings[0]?.totalRuns}/{matchState.innings[0]?.totalWickets}
                            ({matchState.innings[0]?.totalOvers}.{matchState.innings[0]?.totalBalls || 0} ov)
                        </span>
                    </div>
                    <div className="break-target">
                        Target: <strong>{(matchState.innings[0]?.totalRuns || 0) + 1}</strong> runs
                    </div>
                    <button className="btn-primary" onClick={() => setShowInningsSetup(true)}>
                        Start 2nd Innings 🏏
                    </button>
                </div>
            )}

            {/* 2nd Innings Setup */}
            {isInningsBreak && showInningsSetup && (
                <div className="innings-setup-panel">
                    <h3>🏏 Set 2nd Innings Players</h3>

                    <div className="form-group">
                        <label>Striker (from {getSecondInningsBattingTeamName()})</label>
                        <select className="input" value={strikerId} onChange={(e) => setStrikerId(e.target.value)}>
                            <option value="">Select striker</option>
                            {getSecondInningsBattingPlayers().map((p) => (
                                <option key={p._id} value={p._id}>{p.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Non-Striker (from {getSecondInningsBattingTeamName()})</label>
                        <select className="input" value={nonStrikerId} onChange={(e) => setNonStrikerId(e.target.value)}>
                            <option value="">Select non-striker</option>
                            {getSecondInningsBattingPlayers().filter((p) => p._id !== strikerId).map((p) => (
                                <option key={p._id} value={p._id}>{p.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Opening Bowler (from {getSecondInningsBowlingTeamName()})</label>
                        <select className="input" value={bowlerId} onChange={(e) => setBowlerId(e.target.value)}>
                            <option value="">Select bowler</option>
                            {getSecondInningsBowlingPlayers().map((p) => (
                                <option key={p._id} value={p._id}>{p.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="confirm-actions">
                        <button className="btn-secondary" onClick={() => setShowInningsSetup(false)}>← Back</button>
                        <button className="btn-primary" onClick={handleStartSecondInnings} disabled={actionLoading}>
                            {actionLoading ? 'Starting...' : 'Start Innings'}
                        </button>
                    </div>
                </div>
            )}

            {/* Wide menu */}
            {showWideMenu && (
                <div className="extras-popup">
                    <h4>Runs off Wide</h4>
                    <div className="extras-grid">
                        {[0, 1, 2, 3, 4].map((r) => (
                            <button key={r} className="btn-choice" onClick={() => { closeAllMenus(); handleBall({ isWide: true, runs: r }); }}>
                                Wd{r > 0 ? `+${r}` : ''}
                            </button>
                        ))}
                    </div>
                    <div className="extras-grid" style={{ marginTop: 8 }}>
                        <button className="btn-choice btn-wicket-extra" onClick={() => { setShowWideMenu(false); setWicketContext({ isWide: true }); setShowWicketMenu(true); }}>
                            ❌ Run Out (Wide)
                        </button>
                    </div>
                    <button className="extras-close" onClick={() => setShowWideMenu(false)}>Cancel</button>
                </div>
            )}

            {/* No-ball menu */}
            {showNoBallMenu && (
                <div className="extras-popup">
                    <h4>Runs off No-Ball</h4>
                    <div className="extras-grid">
                        {[0, 1, 2, 3, 4, 6].map((r) => (
                            <button key={r} className="btn-choice" onClick={() => { closeAllMenus(); handleBall({ isNoBall: true, runs: r }); }}>
                                Nb{r > 0 ? `+${r}` : ''}
                            </button>
                        ))}
                    </div>
                    <div className="extras-grid" style={{ marginTop: 8 }}>
                        <button className="btn-choice btn-wicket-extra" onClick={() => { setShowNoBallMenu(false); setWicketContext({ isNoBall: true }); setShowWicketMenu(true); }}>
                            ❌ Run Out (No-Ball)
                        </button>
                    </div>
                    <button className="extras-close" onClick={() => setShowNoBallMenu(false)}>Cancel</button>
                </div>
            )}

            {/* Bye menu */}
            {showByeMenu && (
                <div className="extras-popup">
                    <h4>Bye Runs</h4>
                    <div className="extras-grid">
                        {[1, 2, 3, 4].map((r) => (
                            <button key={r} className="btn-choice" onClick={() => { closeAllMenus(); handleBall({ isBye: true, runs: r }); }}>
                                B{r}
                            </button>
                        ))}
                    </div>
                    <button className="extras-close" onClick={() => setShowByeMenu(false)}>Cancel</button>
                </div>
            )}

            {/* Wicket type menu */}
            {showWicketMenu && (
                <div className="extras-popup wicket-popup">
                    <h4>Wicket Type {wicketContext?.isWide ? '(Wide)' : wicketContext?.isNoBall ? '(No-Ball)' : ''}</h4>
                    {wicketContext?.isNoBall ? (
                        /* On no-ball, only run-out is valid */
                        <div className="wicket-section">
                            <p className="wicket-note">⚠️ Only Run Out is allowed on a No-Ball</p>
                            <div className="wicket-who">
                                <label>Who is out?</label>
                                <div className="extras-grid">
                                    <button className="btn-choice" onClick={() => handleWicketType('runOut', innings?.strikerId, 0)}>
                                        {findPlayer(innings?.strikerId)?.name || 'Striker'} (Striker)
                                    </button>
                                    <button className="btn-choice" onClick={() => handleWicketType('runOut', innings?.nonStrikerId, 0)}>
                                        {findPlayer(innings?.nonStrikerId)?.name || 'Non-Striker'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : wicketContext?.isWide ? (
                        /* On wide, only run-out and stumped */
                        <div className="wicket-section">
                            <div className="extras-grid">
                                <button className="btn-choice" onClick={() => handleWicketType('stumped')}>Stumped</button>
                            </div>
                            <div className="wicket-who" style={{ marginTop: 8 }}>
                                <label>Run Out — Who is out?</label>
                                <div className="extras-grid">
                                    <button className="btn-choice" onClick={() => handleWicketType('runOut', innings?.strikerId, 0)}>
                                        {findPlayer(innings?.strikerId)?.name || 'Striker'}
                                    </button>
                                    <button className="btn-choice" onClick={() => handleWicketType('runOut', innings?.nonStrikerId, 0)}>
                                        {findPlayer(innings?.nonStrikerId)?.name || 'Non-Striker'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        /* Normal delivery wicket types */
                        <div className="wicket-section">
                            <div className="extras-grid">
                                {['bowled', 'caught', 'lbw', 'stumped', 'hitWicket'].map((type) => (
                                    <button key={type} className="btn-choice" onClick={() => handleWicketType(type)}>
                                        {type === 'lbw' ? 'LBW' : type === 'hitWicket' ? 'Hit Wicket' : type.charAt(0).toUpperCase() + type.slice(1)}
                                    </button>
                                ))}
                            </div>
                            <div className="wicket-who" style={{ marginTop: 12 }}>
                                <label>Run Out — Who is out?</label>
                                <div className="extras-grid">
                                    <button className="btn-choice" onClick={() => handleWicketType('runOut', innings?.strikerId, 0)}>
                                        {findPlayer(innings?.strikerId)?.name || 'Striker'}
                                    </button>
                                    <button className="btn-choice" onClick={() => handleWicketType('runOut', innings?.nonStrikerId, 0)}>
                                        {findPlayer(innings?.nonStrikerId)?.name || 'Non-Striker'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                    <button className="extras-close" onClick={closeAllMenus}>Cancel</button>
                </div>
            )}

            {/* Scoring Buttons */}
            {isLive && (
                <div className="scoring-grid">
                    <ScoreButton label="0" value={{ runs: 0 }} color="default" onClick={handleBall} disabled={actionLoading} />
                    <ScoreButton label="1" value={{ runs: 1 }} color="blue" onClick={handleBall} disabled={actionLoading} />
                    <ScoreButton label="2" value={{ runs: 2 }} color="blue" onClick={handleBall} disabled={actionLoading} />
                    <ScoreButton label="3" value={{ runs: 3 }} color="blue" onClick={handleBall} disabled={actionLoading} />
                    <ScoreButton label="4" value={{ runs: 4 }} color="green" onClick={handleBall} disabled={actionLoading} />
                    <ScoreButton label="6" value={{ runs: 6 }} color="purple" onClick={handleBall} disabled={actionLoading} />
                    <button className="score-btn score-btn-orange" onClick={() => { closeAllMenus(); setShowWideMenu(true); }} disabled={actionLoading}>Wd</button>
                    <button className="score-btn score-btn-orange" onClick={() => { closeAllMenus(); setShowNoBallMenu(true); }} disabled={actionLoading}>Nb</button>
                    <button className="score-btn score-btn-teal" onClick={() => { closeAllMenus(); setShowByeMenu(true); }} disabled={actionLoading}>Bye</button>
                    <button className="score-btn score-btn-red" onClick={() => { closeAllMenus(); setWicketContext(null); setShowWicketMenu(true); }} disabled={actionLoading}>W</button>
                </div>
            )}

            {/* Previous innings summary (if 2nd innings) */}
            {matchState?.innings?.length === 2 && matchState.currentInnings === 2 && (
                <div className="prev-innings">
                    <span className="prev-label">1st Innings</span>
                    <span className="prev-score">
                        {matchState.innings[0].totalRuns}/{matchState.innings[0].totalWickets}
                        ({matchState.innings[0].totalOvers}.{matchState.innings[0].totalBalls || 0} ov)
                    </span>
                </div>
            )}
        </div>
    );
};

export default ScoringDashboard;
