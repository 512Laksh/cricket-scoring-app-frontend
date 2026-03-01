import './ScoreButton.css';

/**
 * Large, thumb-friendly scoring button.
 * @param {{ label, value, color, onClick, disabled }} props
 */
const ScoreButton = ({ label, value, color = 'default', onClick, disabled = false }) => {
    return (
        <button
            className={`score-btn score-btn--${color}`}
            onClick={() => onClick(value)}
            disabled={disabled}
        >
            {label}
        </button>
    );
};

export default ScoreButton;
