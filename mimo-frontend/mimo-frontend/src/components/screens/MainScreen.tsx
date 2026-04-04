import React from 'react';

interface MainScreenProps {
  onNext: () => void;
  isActive: boolean;
}

export const MainScreen: React.FC<MainScreenProps> = ({ onNext, isActive }) => {
  return (
    <div className={`screen main-interface-wrap ${isActive ? 'visible' : ''}`}>
        <main className="main-container">
            <section className="brand-panel">
                <p className="tag-line">— WELCOME TO</p>
                <h1 className="main-heading">MIMO</h1>
                <h2 className="sub-heading">Self-Service <br/><span className="cyan-text">Printing Kiosk</span></h2>
                <p className="brand-desc">Fast, secure document printing via Mimo code.</p>
            </section>
            <section className="action-panel">
                <div className="premium-card-dark">
                    <div className="card-code-display">
                        <div className="code-slot-mini"></div>
                        <div className="code-slot-mini"></div>
                        <div className="code-slot-mini"></div>
                        <div className="code-slot-mini"></div>
                        <div className="code-slot-mini"></div>
                        <div className="code-slot-mini"></div>
                    </div>
                    <h3 className="card-title-main">Unlock Your <br/> Print</h3>
                    <p className="card-desc-main">Enter your 6-digit release code to securely authenticate and <span className="highlight">print your documents</span>.</p>
                    <button className="cta-button-white" onClick={onNext}>
                        Enter Mimo Code
                        <div className="arrow-circle"><span className="material-symbols-outlined">arrow_forward</span></div>
                    </button>
                </div>
            </section>
        </main>
        <footer className="kiosk-footer">Software designed and developed by <strong>Sudobox</strong><br/>&copy; 2026 <strong>VisionPrint</strong>. All rights reserved.</footer>
    </div>
  );
};
