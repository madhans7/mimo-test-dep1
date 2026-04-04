import React, { useEffect, useRef } from 'react';

interface SummaryScreenProps {
  isActive: boolean;
  onReset: () => void;
  jobData: {
    userName: string;
    fileName: string;
    pages: number;
    copies: number;
    mode: string;
  } | null;
}

export const SummaryScreen: React.FC<SummaryScreenProps> = ({ isActive, onReset, jobData }) => {
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (isActive) {
      timeoutRef.current = setTimeout(() => {
        onReset();
      }, 10000); // 10 seconds auto-reset
    } else {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [isActive, onReset]);

  return (
    <div className={`screen summary-wrapper ${isActive ? 'visible' : ''}`}>
        {/* Giant Check + Title */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', textAlign: 'center' }}>
            <div className="success-ring">
                <span className="material-symbols-outlined success-check">task_alt</span>
            </div>
            <div>
                <p className="summary-label">PRINT COMPLETED</p>
                <h1 className="summary-title">Your documents are<br/>ready to collect!</h1>
            </div>
        </div>

        {/* Ticket Card */}
        <div className="summary-ticket">
            {/* User + File row */}
            <div className="ticket-header">
                <div className="ticket-field">
                    <span className="material-symbols-outlined ticket-icon">account_circle</span>
                    <div>
                        <div className="ticket-label">User</div>
                        <div className="ticket-val" style={{ textTransform: 'capitalize' }}>{jobData?.userName || 'Loading...'}</div>
                    </div>
                </div>
                <div className="ticket-vr"></div>
                <div className="ticket-field">
                    <span className="material-symbols-outlined ticket-icon" style={{ color: '#f43f5e' }}>picture_as_pdf</span>
                    <div>
                        <div className="ticket-label">File</div>
                        <div className="ticket-val">{jobData?.fileName || 'Loading...'}</div>
                    </div>
                </div>
            </div>

            {/* Dashed divider */}
            <div className="ticket-dash"></div>

            {/* Stats row */}
            <div className="ticket-stats">
                <div className="ticket-stat">
                    <span className="ticket-stat-val">{jobData?.pages || 0}</span>
                    <span className="ticket-stat-label">Pages</span>
                </div>
                <div className="ticket-vr"></div>
                <div className="ticket-stat">
                    <span className="ticket-stat-val">{jobData?.copies || 0}</span>
                    <span className="ticket-stat-label">Copies</span>
                </div>
                <div className="ticket-vr"></div>
                <div className="ticket-stat">
                    <span className="ticket-stat-val" style={{ textTransform: 'capitalize' }}>{jobData?.mode || 'Default'}</span>
                    <span className="ticket-stat-label">Print Mode</span>
                </div>
            </div>

            {/* Dashed divider */}
            <div className="ticket-dash"></div>

            {/* Collect notice */}
            <div className="collect-notice">
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: 'var(--teal)' }}>inbox</span>
                <span>Collect your documents from the tray below</span>
            </div>
        </div>

        {/* Big Done Button */}
        <button className="done-button summary-done-btn" onClick={onReset}>Done</button>
    </div>
  );
};
