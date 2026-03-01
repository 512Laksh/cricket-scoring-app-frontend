import { useState, useEffect } from 'react';
import './Scorecard.css';

/**
 * Cricbuzz-style full scorecard with innings tabs.
 * Shows batting, bowling, extras, fall of wickets, yet to bat.
 */
const ScorecardView = ({ scorecardData, onClose }) => {
    const [activeInnings, setActiveInnings] = useState(0);

    if (!scorecardData || !scorecardData.innings || scorecardData.innings.length === 0) {
        return (
            <div className="scorecard-panel">
                <div className="sc-header">
                    <h3>📊 Scorecard</h3>
                    {onClose && <button className="sc-close" onClick={onClose}>✕</button>}
                </div>
                <p className="sc-empty">No innings data available yet</p>
            </div>
        );
    }

    const inn = scorecardData.innings[activeInnings];

    return (
        <div className="scorecard-panel">
            <div className="sc-header">
                <h3>📊 Scorecard</h3>
                {onClose && <button className="sc-close" onClick={onClose}>✕</button>}
            </div>

            {/* Result banner */}
            {scorecardData.result && (
                <div className="sc-result">{scorecardData.result}</div>
            )}

            {/* Innings tabs */}
            <div className="sc-tabs">
                {scorecardData.innings.map((i, idx) => (
                    <button
                        key={idx}
                        className={`sc-tab ${activeInnings === idx ? 'active' : ''}`}
                        onClick={() => setActiveInnings(idx)}
                    >
                        <span className="sc-tab-team">{i.battingTeamName}</span>
                        <span className="sc-tab-score">{i.totalRuns}/{i.totalWickets} ({i.totalOvers})</span>
                    </button>
                ))}
            </div>

            {/* Batting card */}
            <div className="sc-section">
                <div className="sc-section-title">
                    {inn.battingTeamName} — Batting
                </div>
                <div className="sc-table-wrap">
                    <table className="sc-table">
                        <thead>
                            <tr>
                                <th className="sc-th-name">Batter</th>
                                <th>R</th>
                                <th>B</th>
                                <th>4s</th>
                                <th>6s</th>
                                <th>SR</th>
                            </tr>
                        </thead>
                        <tbody>
                            {inn.batting.map((bat, i) => (
                                <tr key={i} className={bat.isOut ? '' : 'sc-not-out'}>
                                    <td className="sc-name-cell">
                                        <span className="sc-player-name">{bat.name}</span>
                                        <span className="sc-how-out">{bat.howOut}</span>
                                    </td>
                                    <td className="sc-bold">{bat.runs}</td>
                                    <td>{bat.balls}</td>
                                    <td>{bat.fours}</td>
                                    <td>{bat.sixes}</td>
                                    <td>{bat.strikeRate}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Extras row */}
                <div className="sc-extras-row">
                    <span className="sc-extras-label">Extras</span>
                    <span className="sc-extras-detail">
                        {inn.extras.total} (b {inn.extras.byes}, lb {inn.extras.legByes}, w {inn.extras.wides}, nb {inn.extras.noBalls})
                    </span>
                </div>

                {/* Total row */}
                <div className="sc-total-row">
                    <span>Total</span>
                    <span className="sc-total-score">
                        {inn.totalRuns}/{inn.totalWickets} ({inn.totalOvers} ov)
                    </span>
                </div>

                {/* Yet to bat */}
                {inn.yetToBat && inn.yetToBat.length > 0 && (
                    <div className="sc-yet-to-bat">
                        <span className="sc-ytb-label">Yet to bat: </span>
                        {inn.yetToBat.map((p, i) => (
                            <span key={i} className="sc-ytb-name">
                                {p.name}{i < inn.yetToBat.length - 1 ? ', ' : ''}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* Fall of wickets */}
            {inn.fallOfWickets && inn.fallOfWickets.length > 0 && (
                <div className="sc-section">
                    <div className="sc-section-title fow-title">Fall of Wickets</div>
                    <div className="sc-fow">
                        {inn.fallOfWickets.map((fw, i) => (
                            <span key={i} className="sc-fow-item">
                                {fw.score}/{fw.wicketNumber}
                                <span className="sc-fow-detail">
                                    ({fw.playerName}, {fw.overDisplay} ov)
                                </span>
                                {i < inn.fallOfWickets.length - 1 && ', '}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Bowling card */}
            <div className="sc-section">
                <div className="sc-section-title">
                    {inn.bowlingTeamName} — Bowling
                </div>
                <div className="sc-table-wrap">
                    <table className="sc-table">
                        <thead>
                            <tr>
                                <th className="sc-th-name">Bowler</th>
                                <th>O</th>
                                <th>M</th>
                                <th>R</th>
                                <th>W</th>
                                <th>Econ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {inn.bowling.map((bowl, i) => (
                                <tr key={i}>
                                    <td className="sc-name-cell">
                                        <span className="sc-player-name">{bowl.name}</span>
                                    </td>
                                    <td>{bowl.overs}</td>
                                    <td>{bowl.maidens}</td>
                                    <td>{bowl.runs}</td>
                                    <td className="sc-bold">{bowl.wickets}</td>
                                    <td>{bowl.economy}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ScorecardView;
