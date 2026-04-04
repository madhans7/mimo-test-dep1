import React, { useState, useEffect } from 'react';

interface CodeEntryScreenProps {
  onSuccess: () => void;
  isActive: boolean;
  code: string;
  setCode: React.Dispatch<React.SetStateAction<string>>;
  hasError?: boolean;
}

export const CodeEntryScreen: React.FC<CodeEntryScreenProps> = ({ onSuccess, isActive, code, setCode, hasError }) => {
  const [isShaking, setIsShaking] = useState(false);

  React.useEffect(() => {
    if (hasError) {
      setIsShaking(true);
      const timer = setTimeout(() => setIsShaking(false), 500);
      return () => clearTimeout(timer);
    }
  }, [hasError]);

  const handleNumClick = (val: string) => {
    if (val === 'del') {
      setCode((prev) => prev.slice(0, -1));
    } else if (code.length < 6) {
      setCode((prev) => prev + val);
    }
  };

  const handleSubmit = () => {
    if (code.length !== 6) return;

    // Simulate API Validation wait
    onSuccess();
  };

  useEffect(() => {
    if (!isActive) {
      setCode('');
      setIsShaking(false);
    }
  }, [isActive, setCode]);

  return (
    <div className={`screen code-entry-wrap ${isActive ? 'visible' : ''}`}>
      <div className="keypad-layout">
        <div className="input-display-area">
          <div className="entry-instruction">
            <h2>Enter Your Mimo Code</h2>
            <p>Enter the 6-digit code provided to you.</p>
          </div>
          <div className={`slots-container ${isShaking ? 'shake error' : ''}`}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className={`code-slot ${i === code.length && !isShaking ? 'active' : ''} ${i < code.length ? 'filled' : ''} ${isShaking ? 'error-box' : ''}`}
                style={isShaking ? { borderColor: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#fca5a5' } : {}}
              >
                {code[i] || ''}
              </div>
            ))}
          </div>
        </div>
        <div className="modern-keypad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
            <button key={num} className="num-btn" onClick={() => handleNumClick(num)}>{num}</button>
          ))}

          <button className="num-btn accent-red" onClick={() => handleNumClick('del')}>
            <span className="material-symbols-outlined">backspace</span>
          </button>
          <button className="num-btn" onClick={() => handleNumClick('0')}>0</button>
          <button
            className={`num-btn submit-btn ${code.length === 6 ? 'ready' : ''}`}
            onClick={handleSubmit}
          >
            <span className="material-symbols-outlined">check</span>
          </button>
        </div>
      </div>
    </div>
  );
};
