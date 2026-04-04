import React from 'react';

interface WelcomeScreenProps {
  onNext: () => void;
  isActive: boolean;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onNext, isActive }) => {
  return (
    <div 
        className={`screen welcome-screen-wrap ${isActive ? 'visible' : ''}`}
        onClick={onNext}
    >
        <div className="pulse-rings">
            <div className="ring"></div>
            <div className="ring"></div>
            <div className="ring"></div>
        </div>
        <div className="glass-pill"><span className="status-dot"></span> System Ready</div>
        <div className="welcome-content">
            <div className="printer-orb">
                <div className="scan-beam"></div>
                <span className="material-symbols-outlined">print</span>
            </div>
            <h1 className="w-title">VPrint&nbsp;<span className="teal-gradient-text">Kiosk</span></h1>
            <p className="w-sub">Premium self-service document printing</p>
            <div className="start-cta">
                <div className="icon-circle"><span className="material-symbols-outlined">touch_app</span></div>
                <span className="start-label">Touch to Start</span>
            </div>
        </div>
    </div>
  );
};
