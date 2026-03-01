import './QRCodeCard.css';

/**
 * Displays a QR code + share link for the match.
 */
const QRCodeCard = ({ qrCode, shareUrl, shareCode }) => {
    const handleCopy = () => {
        navigator.clipboard.writeText(shareUrl).then(() => {
            alert('Link copied!');
        });
    };

    return (
        <div className="qr-card">
            <h3 className="qr-title">📱 Share Match</h3>
            {qrCode && <img src={qrCode} alt="Match QR Code" className="qr-image" />}
            <div className="share-link-row">
                <span className="share-code">{shareCode}</span>
                <button className="btn-copy" onClick={handleCopy}>📋 Copy Link</button>
            </div>
        </div>
    );
};

export default QRCodeCard;
