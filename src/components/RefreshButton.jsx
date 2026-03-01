import { useState } from 'react';
import './RefreshButton.css';

/**
 * Soft-refresh button – calls onRefresh to re-fetch state from API.
 */
const RefreshButton = ({ onRefresh }) => {
    const [spinning, setSpinning] = useState(false);

    const handleClick = () => {
        setSpinning(true);
        onRefresh();
        setTimeout(() => setSpinning(false), 800);
    };

    return (
        <button className={`refresh-btn ${spinning ? 'spinning' : ''}`} onClick={handleClick} title="Refresh score">
            🔄
        </button>
    );
};

export default RefreshButton;
