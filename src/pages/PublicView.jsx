import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getPublicMatch, getScorecard as apiScorecard } from '../utils/api';
import useSocket from '../hooks/useSocket';
import Scoreboard from '../components/Scoreboard';
import PlayerStrip from '../components/PlayerStrip';
import RefreshButton from '../components/RefreshButton';
import OverHistory from '../components/OverHistory';
import ScorecardView from '../components/Scorecard';
import './PublicView.css';

const PublicView = () => {
    const { shareCode } = useParams();
    const [matchData, setMatchData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showScorecard, setShowScorecard] = useState(false);
    const [scorecardData, setScorecardData] = useState(null);
    const [scorecardLoading, setScorecardLoading] = useState(false);

    // Connect to socket using match ID once we have it
    const { matchState, isConnected } = useSocket(matchData?.matchId || null);

    useEffect(() => {
        fetchPublicMatch();
    }, [shareCode]);

    const fetchPublicMatch = async () => {
        try {
            setLoading(true);
            const res = await getPublicMatch(shareCode);
            setMatchData(res.data);
        } catch (err) {
            setError('Match not found or link expired');
        } finally {
            setLoading(false);
        }
    };

    // Use socket state if available, otherwise use initial data
    const liveData = matchState || matchData;

    const findPlayer = (playerId) => {
        if (!matchData) return null;
        const allPlayers = [
            ...(matchData.teamAPlayers || []),
            ...(matchData.teamBPlayers || []),
        ];
        return allPlayers.find((p) => p._id === playerId) || null;
    };

    const getBattingTeamName = () => {
        if (!liveData || !liveData.innings || liveData.currentInnings === 0) return '';
        const innings = liveData.innings[liveData.currentInnings - 1];
        if (!innings) return '';
        if (innings.battingTeamId?.toString() === liveData.teamA?.id?.toString()) return liveData.teamA.name;
        return liveData.teamB?.name || '';
    };

    const getCurrentInnings = () => {
        if (!liveData || !liveData.currentInningsData) {
            // Try to build from innings array
            if (liveData?.innings && liveData.currentInnings > 0) {
                return liveData.innings[liveData.currentInnings - 1];
            }
            return null;
        }
        return liveData.currentInningsData;
    };

    if (loading) {
        return (
            <div className="public-page">
                <p className="loading-text">Loading live match...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="public-page">
                <div className="error-card">
                    <span className="error-icon">😕</span>
                    <h2>Match Not Found</h2>
                    <p>{error}</p>
                    <a href="/" className="btn-primary">← Back to Home</a>
                </div>
            </div>
        );
    }

    const innings = getCurrentInnings();
    const isCompleted = liveData?.status === 'completed';
    const isInningsBreak = liveData?.status === 'innings_break';
    const currentInningsIndex = liveData?.currentInnings ? liveData.currentInnings - 1 : -1;
    const currentBalls = currentInningsIndex >= 0 && liveData?.innings?.[currentInningsIndex]?.balls
        ? liveData.innings[currentInningsIndex].balls
        : [];

    const handleShowScorecard = async () => {
        if (showScorecard) {
            setShowScorecard(false);
            return;
        }
        if (!matchData?.matchId) return;
        setScorecardLoading(true);
        try {
            const res = await apiScorecard(matchData.matchId);
            setScorecardData(res.data);
            setShowScorecard(true);
        } catch (err) {
            console.error('Scorecard fetch failed:', err);
        } finally {
            setScorecardLoading(false);
        }
    };

    return (
        <div className="public-page">
            <div className="public-header">
                <div className={`conn-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
                    {isConnected ? '🟢 Live' : '🔴 Connecting...'}
                </div>
                <RefreshButton onRefresh={fetchPublicMatch} />
                <button className="btn-secondary btn-sc-public" onClick={handleShowScorecard} disabled={scorecardLoading}>
                    {scorecardLoading ? '...' : '📊 Scorecard'}
                </button>
            </div>

            <div className="public-match-info">
                <span className="public-teams">
                    {liveData?.teamA?.name || 'Team A'} vs {liveData?.teamB?.name || 'Team B'}
                </span>
                <span className="public-overs">{liveData?.totalOvers} overs</span>
            </div>

            <Scoreboard
                innings={innings}
                totalOvers={liveData?.totalOvers}
                teamName={getBattingTeamName()}
                target={liveData?.target}
                runsNeeded={liveData?.runsNeeded}
                requiredRate={liveData?.requiredRate}
            />

            {/* Over History */}
            <OverHistory
                balls={currentBalls}
                currentOver={innings?.totalOvers || 0}
                currentBalls={innings?.totalBalls || 0}
            />

            {/* Player Strip – use live stats from socket if available */}
            <PlayerStrip
                striker={findPlayer(innings?.strikerId)}
                nonStriker={findPlayer(innings?.nonStrikerId)}
                bowler={findPlayer(innings?.currentBowlerId)}
                strikerId={innings?.strikerId}
                strikerStats={innings?.strikerStats}
                nonStrikerStats={innings?.nonStrikerStats}
                bowlerStats={innings?.bowlerStats}
            />

            {/* Scorecard */}
            {showScorecard && scorecardData && (
                <ScorecardView
                    scorecardData={scorecardData}
                    onClose={() => setShowScorecard(false)}
                />
            )}

            {/* Innings break banner */}
            {isInningsBreak && (
                <div className="innings-break-banner">
                    📋 Innings Break — Waiting for 2nd innings to start
                </div>
            )}

            {/* Toss info */}
            {liveData?.toss?.winnerId && liveData?.toss?.decision && (
                <div className="toss-info">
                    🪙 {liveData.toss.message || `${liveData.toss.winnerName || 'Winner'} won the toss and elected to ${liveData.toss.decision}`}
                </div>
            )}

            {/* 2nd Innings Chase Info */}
            {liveData?.currentInnings === 2 && !isCompleted && liveData?.innings?.length === 2 && (() => {
                const target = (liveData.innings[0].totalRuns || 0) + 1;
                const scored = liveData.innings[1].totalRuns || 0;
                const runsNeeded = target - scored;
                const totalBallsLeft = ((liveData.totalOvers || 0) - (liveData.innings[1].totalOvers || 0)) * 6 - (liveData.innings[1].totalBalls || 0);
                return (
                    <div className="chase-info">
                        🎯 Need <strong>{runsNeeded}</strong> runs in <strong>{totalBallsLeft}</strong> balls
                    </div>
                );
            })()}

            {/* Match result */}
            {isCompleted && liveData?.result && (
                <div className="result-banner">
                    🏆 {liveData.result}
                </div>
            )}

            {/* Both innings summary */}
            {liveData?.innings?.map((inn, i) => (
                <div key={i} className="innings-summary-card">
                    <span className="inn-label">{i === 0 ? '1st' : '2nd'} Innings</span>
                    <span className="inn-score">
                        {inn.totalRuns}/{inn.totalWickets} ({inn.totalOvers}.{inn.totalBalls || 0} ov)
                    </span>
                </div>
            ))}

            <div className="public-footer">
                <p>📡 Scores update in real-time</p>
                <p className="share-note">Share code: <strong>{shareCode}</strong></p>
            </div>
        </div>
    );
};

export default PublicView;
