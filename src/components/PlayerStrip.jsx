import { useState, useEffect, useRef } from 'react';
import './PlayerStrip.css';

/**
 * Displays striker and non-striker info.
 * Maintains a STABLE order of batsmen in their boxes.
 * Only the strike indicator (blue border + *) moves between boxes.
 */
const PlayerStrip = ({ striker, nonStriker, bowler, strikerId, strikerStats, nonStrikerStats, bowlerStats }) => {
    // Track the stable batting pair order [box1PlayerId, box2PlayerId]
    // This order does NOT change on strike rotation - only the highlight moves
    const [pairOrder, setPairOrder] = useState([null, null]);
    const prevPairRef = useRef([null, null]);

    useEffect(() => {
        const currentStrikerId = strikerId?.toString() || strikerStats?._id?.toString() || striker?._id?.toString() || null;
        const currentNonStrikerId = nonStrikerStats?._id?.toString() || nonStriker?._id?.toString() || null;

        if (!currentStrikerId && !currentNonStrikerId) return;

        setPairOrder((prev) => {
            const prevIds = prev.map(id => id?.toString() || null);
            const bothExist = currentStrikerId && currentNonStrikerId;

            // If both current players are already in the pair (just strike rotation), keep order
            if (bothExist && prevIds.includes(currentStrikerId) && prevIds.includes(currentNonStrikerId)) {
                return prev; // Don't change order!
            }

            // If one player is new (after wicket), keep the surviving player in their position
            if (bothExist) {
                const survivingId = prevIds.includes(currentStrikerId) ? currentStrikerId :
                    prevIds.includes(currentNonStrikerId) ? currentNonStrikerId : null;
                const newId = survivingId === currentStrikerId ? currentNonStrikerId : currentStrikerId;

                if (survivingId) {
                    const survivingPos = prevIds.indexOf(survivingId);
                    const result = [...prev];
                    result[survivingPos] = survivingId;
                    result[survivingPos === 0 ? 1 : 0] = newId;
                    return result;
                }
            }

            // First time or both new - set initial order
            return [currentStrikerId, currentNonStrikerId];
        });
    }, [strikerId, striker, nonStriker, strikerStats, nonStrikerStats]);

    // Get player data for a given ID
    const getPlayerData = (playerId) => {
        if (!playerId) return null;
        const id = playerId.toString();

        // Check strikerStats/nonStrikerStats first (live data from socket)
        if (strikerStats?._id?.toString() === id) return strikerStats;
        if (nonStrikerStats?._id?.toString() === id) return nonStrikerStats;

        // Fall back to full player objects
        if (striker?._id?.toString() === id) return striker;
        if (nonStriker?._id?.toString() === id) return nonStriker;

        return null;
    };

    const currentStrikerId = strikerId?.toString() || strikerStats?._id?.toString() || striker?._id?.toString() || null;

    const player1 = getPlayerData(pairOrder[0]);
    const player2 = getPlayerData(pairOrder[1]);
    const isPlayer1OnStrike = pairOrder[0]?.toString() === currentStrikerId;
    const isPlayer2OnStrike = pairOrder[1]?.toString() === currentStrikerId;

    const bowlerData = bowlerStats || bowler;

    return (
        <div className="player-strip">
            <div className="batsmen">
                <div className={`player-card ${isPlayer1OnStrike ? 'striker' : ''}`}>
                    <span className="player-badge" style={{ opacity: isPlayer1OnStrike ? 1 : 0.5 }}>🏏</span>
                    <div className="player-info">
                        <span className="player-name">
                            {player1?.name || 'Batsman 1'}
                            {isPlayer1OnStrike && ' *'}
                        </span>
                        <span className="player-stats">
                            {player1 ? `${player1.batting?.runs || 0} (${player1.batting?.balls || 0})` : '–'}
                        </span>
                    </div>
                </div>
                <div className={`player-card ${isPlayer2OnStrike ? 'striker' : ''}`}>
                    <span className="player-badge" style={{ opacity: isPlayer2OnStrike ? 1 : 0.5 }}>🏏</span>
                    <div className="player-info">
                        <span className="player-name">
                            {player2?.name || 'Batsman 2'}
                            {isPlayer2OnStrike && ' *'}
                        </span>
                        <span className="player-stats">
                            {player2 ? `${player2.batting?.runs || 0} (${player2.batting?.balls || 0})` : '–'}
                        </span>
                    </div>
                </div>
            </div>
            {bowlerData && (
                <div className="bowler-card">
                    <span className="player-badge">⚾</span>
                    <div className="player-info">
                        <span className="player-name">{bowlerData.name}</span>
                        <span className="player-stats">
                            {bowlerData.bowling?.overs || 0}.{bowlerData.bowling?.balls || 0}-{bowlerData.bowling?.runsConceded || 0}-{bowlerData.bowling?.wickets || 0}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PlayerStrip;
