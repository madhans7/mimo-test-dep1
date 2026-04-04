import React, { useEffect, useState, useRef } from 'react';

interface PrintingScreenProps {
  isActive: boolean;
  statusTitle?: string;
  statusSub?: string;
  onComplete: () => void;
}

export const PrintingScreen: React.FC<PrintingScreenProps> = ({ isActive, statusTitle, statusSub, onComplete }) => {
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (isActive) {
      setProgress(0); // Reset progress

      intervalRef.current = setInterval(() => {
        setProgress((prev) => {
          const next = prev + Math.floor(Math.random() * 8) + 2;
          if (next >= 100) {
             clearInterval(intervalRef.current!);
             setTimeout(onComplete, 1000); // 1s buffer before changing screen
             return 100;
          }
          return next;
        });
      }, 180);
      
    } else {
      setProgress(0);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, onComplete]);

  const radius = 140;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className={`screen printing-wrap ${isActive ? 'visible' : ''}`} style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: '100px', padding: '0 100px' }}>
        
        {/* Left Column: Context & Greeting */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '24px', flex: 1, textAlign: 'left', maxWidth: '600px' }}>

            <div>
                <h2 style={{ fontSize: '72px', fontWeight: 800, marginBottom: '16px', letterSpacing: '-2px', lineHeight: '1.05' }}>
                    {statusTitle || "Printing in Progress"}
                </h2>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '26px', fontWeight: 500, lineHeight: '1.4' }}>
                    {statusSub || "Preparing your documents..."}
                </p>
            </div>
        </div>

        {/* Right Column: Giant Progress Indicator */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div className="circular-progress-container" style={{ position: 'relative', width: '320px', height: '320px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="320" height="320" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
                    {/* Background Track */}
                    <circle 
                      cx="160" cy="160" r={radius} 
                      fill="transparent" 
                      stroke="rgba(255,255,255,0.08)" 
                      strokeWidth="20" 
                    />
                    {/* Progress Fill */}
                    <circle 
                      cx="160" cy="160" r={radius} 
                      fill="transparent" 
                      stroke="var(--teal-bright)" 
                      strokeWidth="20" 
                      strokeDasharray={progress === 100 ? 'none' : circumference} 
                      strokeDashoffset={progress === 100 ? 0 : strokeDashoffset} 
                      strokeLinecap={progress === 100 ? "square" : "round"}
                      style={{ transition: 'stroke-dashoffset 0.2s linear' }}
                    />
                </svg>
                <div className="percentage-text" style={{ fontSize: '76px', fontWeight: 800, letterSpacing: '-2.5px' }}>
                    {progress}%
                </div>
            </div>
        </div>

    </div>
  );
};
