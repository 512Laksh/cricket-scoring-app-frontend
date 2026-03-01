import { useRef, useEffect } from 'react';
import './OverHistory.css';

/**
 * Horizontal scrollable over history showing ball-by-ball details.
 * Groups balls by over and shows the latest over on the right.
 */
const OverHistory = ({ balls = [], currentOver = 0, currentBalls = 0 }) => {
    const scrollRef = useRef(null);

    // Auto-scroll to the latest over
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
        }
    }, [balls.length]);

    // Group balls by over
    const overs = {};
    balls.forEach((ball) => {
        const overNum = ball.overNumber;
        if (!overs[overNum]) overs[overNum] = [];
        overs[overNum].push(ball);
    });

    // Get display text for a ball
    const getBallDisplay = (ball) => {
        if (ball.isWicket) return 'W';
        if (ball.isWide) {
            const extra = ball.runs || (ball.extras - 1) || 0;
            return extra > 0 ? `Wd+${extra}` : 'Wd';
        }
        if (ball.isNoBall) {
            const runs = ball.runs || 0;
            return runs > 0 ? `Nb+${runs}` : 'Nb';
        }
        if (ball.isBye) {
            return `B${ball.extras || ball.runs || 0}`;
        }
        if (ball.isLegBye) {
            return `Lb${ball.extras || ball.runs || 0}`;
        }
        return String(ball.runs || 0);
    };

    // Get CSS class for ball badge
    const getBallClass = (ball) => {
        if (ball.isWicket) return 'ball-wicket';
        if (ball.isWide || ball.isNoBall) return 'ball-extra';
        if (ball.isBye || ball.isLegBye) return 'ball-bye';
        if (ball.runs === 4) return 'ball-four';
        if (ball.runs === 6) return 'ball-six';
        if (ball.runs === 0) return 'ball-dot';
        return 'ball-run';
    };

    const overNumbers = Object.keys(overs).map(Number).sort((a, b) => a - b);

    if (overNumbers.length === 0) {
        return (
            <div className="over-history">
                <div className="over-history-empty">No balls bowled yet</div>
            </div>
        );
    }

    return (
        <div className="over-history">
            <div className="over-history-label">Overs</div>
            <div className="over-history-scroll" ref={scrollRef}>
                {overNumbers.map((overNum) => (
                    <div className="over-group" key={overNum}>
                        <div className="over-number">Ov {overNum + 1}</div>
                        <div className="over-balls">
                            {overs[overNum].map((ball, i) => (
                                <span
                                    key={i}
                                    className={`ball-badge ${getBallClass(ball)}`}
                                    title={`Over ${overNum + 1}, Ball ${i + 1}`}
                                >
                                    {getBallDisplay(ball)}
                                </span>
                            ))}
                        </div>
                        <div className="over-runs">
                            {overs[overNum].reduce((sum, b) => sum + (b.totalRunsFromBall || 0), 0)} runs
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default OverHistory;
