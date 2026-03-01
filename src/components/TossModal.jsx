import { useState } from 'react';
import './TossModal.css';

/**
 * Multi-step toss modal:
 * Step 1: Who calls the toss?
 * Step 2: Heads or Tails?
 * Step 3: Coin flip animation + result
 * Step 4: Winner chooses Bat or Bowl
 */
const TossModal = ({ teamA, teamB, onTossFlip, onTossDecision, onClose }) => {
    const [step, setStep] = useState(1);
    const [callingTeamId, setCallingTeamId] = useState('');
    const [callingTeamName, setCallingTeamName] = useState('');
    const [call, setCall] = useState('');
    const [flipResult, setFlipResult] = useState(null);
    const [decision, setDecision] = useState('');
    const [loading, setLoading] = useState(false);
    const [coinFlipping, setCoinFlipping] = useState(false);
    const [showResult, setShowResult] = useState(false);
    const [finalResult, setFinalResult] = useState(null);

    // Step 1 → Step 2
    const handleSelectTeam = (teamId, teamName) => {
        setCallingTeamId(teamId);
        setCallingTeamName(teamName);
        setStep(2);
    };

    // Step 2 → Step 3 (flip)
    const handleFlipCoin = async () => {
        setLoading(true);
        setCoinFlipping(true);
        setStep(3);

        try {
            // Start the API call in parallel with animation
            const resultPromise = onTossFlip({ callingTeamId, call });

            // Animate for at least 2.5 seconds
            await new Promise((resolve) => setTimeout(resolve, 2500));

            const result = await resultPromise;
            setFlipResult(result.data || result);
            setCoinFlipping(false);

            // Brief pause before showing result
            setTimeout(() => {
                setShowResult(true);
            }, 300);
        } catch (err) {
            alert('Toss failed: ' + err.message);
            setStep(2);
            setCoinFlipping(false);
        } finally {
            setLoading(false);
        }
    };

    // Step 3 → Step 4
    const handleProceedToDecision = () => {
        setStep(4);
    };

    // Step 4 → Done
    const handleMakeDecision = async (dec) => {
        setDecision(dec);
        setLoading(true);
        try {
            const result = await onTossDecision(dec);
            setFinalResult(result.data || result);
            setStep(5); // Final summary step
        } catch (err) {
            alert('Decision failed: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const getCoinFace = () => {
        if (!flipResult) return '';
        return flipResult.result === 'heads' ? 'H' : 'T';
    };

    return (
        <div className="toss-overlay">
            <div className="toss-modal">
                {/* Progress indicator */}
                <div className="toss-progress">
                    {[1, 2, 3, 4].map((s) => (
                        <div key={s} className={`progress-dot ${step >= s ? 'active' : ''} ${step === s ? 'current' : ''}`} />
                    ))}
                </div>

                {/* Step 1: Who calls the toss? */}
                {step === 1 && (
                    <div className="toss-step step-enter">
                        <div className="toss-icon">🪙</div>
                        <h2 className="toss-title">Who Calls the Toss?</h2>
                        <p className="toss-subtitle">Select the team captain calling the toss</p>
                        <div className="team-select-grid">
                            <button
                                className="team-select-btn"
                                onClick={() => handleSelectTeam(teamA?.id, teamA?.name)}
                            >
                                <span className="team-emoji">🏏</span>
                                <span className="team-btn-name">{teamA?.name || 'Team A'}</span>
                            </button>
                            <span className="vs-badge">VS</span>
                            <button
                                className="team-select-btn"
                                onClick={() => handleSelectTeam(teamB?.id, teamB?.name)}
                            >
                                <span className="team-emoji">🏏</span>
                                <span className="team-btn-name">{teamB?.name || 'Team B'}</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 2: Call Heads or Tails */}
                {step === 2 && (
                    <div className="toss-step step-enter">
                        <div className="toss-icon bounce">🪙</div>
                        <h2 className="toss-title">Make the Call!</h2>
                        <p className="toss-subtitle"><strong>{callingTeamName}</strong> calls...</p>
                        <div className="call-grid">
                            <button
                                className={`call-btn ${call === 'heads' ? 'selected' : ''}`}
                                onClick={() => setCall('heads')}
                            >
                                <span className="call-icon">👑</span>
                                <span className="call-label">Heads</span>
                            </button>
                            <button
                                className={`call-btn ${call === 'tails' ? 'selected' : ''}`}
                                onClick={() => setCall('tails')}
                            >
                                <span className="call-icon">🦅</span>
                                <span className="call-label">Tails</span>
                            </button>
                        </div>
                        {call && (
                            <button className="toss-action-btn" onClick={handleFlipCoin} disabled={loading}>
                                Flip the Coin! 🪙
                            </button>
                        )}
                        <button className="toss-back-btn" onClick={() => setStep(1)}>← Back</button>
                    </div>
                )}

                {/* Step 3: Coin Flip Animation + Result */}
                {step === 3 && (
                    <div className="toss-step step-enter">
                        <div className="flip-arena">
                            <div className={`coin-3d ${coinFlipping ? 'flipping' : 'landed'}`}>
                                <div className="coin-face coin-heads">
                                    <span>H</span>
                                </div>
                                <div className="coin-face coin-tails">
                                    <span>T</span>
                                </div>
                            </div>
                        </div>

                        {coinFlipping && (
                            <p className="flip-text">Flipping...</p>
                        )}

                        {!coinFlipping && showResult && flipResult && (
                            <div className="result-reveal">
                                <div className={`result-badge ${flipResult.tossWon ? 'win' : 'lose'}`}>
                                    {flipResult.result === 'heads' ? '👑 HEADS' : '🦅 TAILS'}
                                </div>
                                <h3 className="winner-announce">
                                    {flipResult.tossWon ? '🎉' : ''} {flipResult.winnerName} wins the toss! {flipResult.tossWon ? '🎉' : ''}
                                </h3>
                                <p className="result-detail">{flipResult.message}</p>
                                <button className="toss-action-btn" onClick={handleProceedToDecision}>
                                    Continue →
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Step 4: Winner's Decision */}
                {step === 4 && flipResult && (
                    <div className="toss-step step-enter">
                        <div className="toss-icon">🏆</div>
                        <h2 className="toss-title">{flipResult.winnerName}'s Choice</h2>
                        <p className="toss-subtitle">What would you like to do?</p>
                        <div className="decision-grid">
                            <button
                                className="decision-btn bat-btn"
                                onClick={() => handleMakeDecision('bat')}
                                disabled={loading}
                            >
                                <span className="decision-icon">🏏</span>
                                <span className="decision-label">Bat First</span>
                                <span className="decision-desc">Set the target</span>
                            </button>
                            <button
                                className="decision-btn bowl-btn"
                                onClick={() => handleMakeDecision('bowl')}
                                disabled={loading}
                            >
                                <span className="decision-icon">⚾</span>
                                <span className="decision-label">Bowl First</span>
                                <span className="decision-desc">Chase the score</span>
                            </button>
                        </div>
                        {loading && <p className="loading-hint">Saving decision...</p>}
                    </div>
                )}

                {/* Step 5: Final Summary */}
                {step === 5 && finalResult && (
                    <div className="toss-step step-enter">
                        <div className="toss-icon tada">🏏</div>
                        <h2 className="toss-title">All Set!</h2>
                        <div className="final-summary">
                            <p className="final-message">{finalResult.message}</p>
                        </div>
                        <button className="toss-action-btn" onClick={onClose}>
                            Set Opening Players →
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TossModal;
