import { useState } from 'react';
import './Header.css';

const Header = () => {
    const [dark, setDark] = useState(() => {
        const saved = localStorage.getItem('darkMode');
        if (saved !== null) return saved === 'true';
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    });

    const toggleDark = () => {
        const next = !dark;
        setDark(next);
        localStorage.setItem('darkMode', String(next));
        document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
    };

    // Set initial theme attribute
    if (typeof window !== 'undefined') {
        document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    }

    return (
        <header className="header">
            <div className="header-inner">
                <a href="/" className="header-logo">
                    <span className="logo-icon">🏏</span>
                    <span className="logo-text">CrickScore</span>
                </a>
                <button className="theme-toggle" onClick={toggleDark} title="Toggle dark/light mode">
                    {dark ? '☀️' : '🌙'}
                </button>
            </div>
        </header>
    );
};

export default Header;
