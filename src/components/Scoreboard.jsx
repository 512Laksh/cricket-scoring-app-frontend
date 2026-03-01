import './Scoreboard.css';

/**
 * Scoreboard strip showing current score, overs, run rate.
 */
const Scoreboard = ({ innings, totalOvers, teamName, target, runsNeeded, requiredRate }) => {
    if (!innings) {
        return (
            <div className="scoreboard">
                <div className="scoreboard-placeholder">Match not started</div>
            </div>
        );
    }

    const oversDisplay = `${innings.totalOvers}.${innings.totalBalls}`;
    const runRate = innings.runRate || (
        innings.totalOvers + innings.totalBalls / 6 > 0
            ? (innings.totalRuns / (innings.totalOvers + innings.totalBalls / 6)).toFixed(2)
            : '0.00'
    );

    return (
        <div className="scoreboard">
            <div className="scoreboard-main">
                <span className="team-name">{teamName || 'Batting'}</span>
                <div className="score-display">
                    <span className="score-runs">{innings.totalRuns}</span>
                    <span className="score-separator">/</span>
                    <span className="score-wickets">{innings.totalWickets}</span>
                </div>
                <span className="score-overs">({oversDisplay}/{totalOvers} ov)</span>
            </div>
            <div className="scoreboard-info">
                <div className="info-item">
                    <span className="info-label">CRR</span>
                    <span className="info-value">{runRate}</span>
                </div>
                {target && (
                    <>
                        <div className="info-item">
                            <span className="info-label">Target</span>
                            <span className="info-value">{target}</span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">Need</span>
                            <span className="info-value">{runsNeeded}</span>
                        </div>
                        {requiredRate && (
                            <div className="info-item">
                                <span className="info-label">RRR</span>
                                <span className="info-value">{requiredRate}</span>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default Scoreboard;
