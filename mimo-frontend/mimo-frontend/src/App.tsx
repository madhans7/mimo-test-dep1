import { useState } from 'react';
import { WelcomeScreen } from './components/screens/WelcomeScreen';
import { MainScreen } from './components/screens/MainScreen';
import { CodeEntryScreen } from './components/screens/CodeEntryScreen';
import { PrintingScreen } from './components/screens/PrintingScreen';
import { SummaryScreen } from './components/screens/SummaryScreen';

export type ScreenState = 
  | 'welcome-screen'
  | 'main-interface'
  | 'code-entry-screen'
  | 'printing-screen'
  | 'summary-screen';

function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenState>('main-interface');
  const [code, setCode] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [toastError, setToastError] = useState(false);
  const [jobData, setJobData] = useState<{
    userName: string;
    fileName: string;
    pages: number;
    copies: number;
    mode: string;
  } | null>(null);

  const showToast = (msg: string, isError: boolean = false) => {
    setToastMsg(msg);
    setToastError(isError);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleValidationSuccess = () => {
    // Simulate minor API validation wait before showing printing
    setTimeout(() => {
      if (code === '123456') { 
         // Mock API Response
         setJobData({
            userName: 'John Doe',
            fileName: 'Quarterly_Report_Q3.pdf',
            pages: 14,
            copies: 1,
            mode: 'Front & Back'
         });
         setCurrentScreen('printing-screen');
      } else {
         setCurrentScreen('code-entry-screen');
         showToast('Invalid Code - Access Denied', true);
         setTimeout(() => setCode(''), 600);
      }
    }, 600);
  };

  const handleReset = () => {
    setCode('');
    setJobData(null);
    setCurrentScreen('main-interface');
  };

  return (
    <>
      {toastMsg && (
        <div className={`toast-container visible ${toastError ? 'error' : ''}`}>
          <span className="material-symbols-outlined icon-main">
            {toastError ? 'error' : 'info'}
          </span>
          <span>{toastMsg}</span>
          <div className="toast-close" onClick={() => setToastMsg('')}>
             <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>close</span>
          </div>
        </div>
      )}

      <WelcomeScreen 
        isActive={currentScreen === 'welcome-screen'} 
        onNext={() => setCurrentScreen('main-interface')} 
      />
      <MainScreen 
        isActive={currentScreen === 'main-interface'} 
        onNext={() => setCurrentScreen('code-entry-screen')} 
      />
      <CodeEntryScreen 
        isActive={currentScreen === 'code-entry-screen'} 
        code={code}
        setCode={setCode}
        onSuccess={handleValidationSuccess}
        hasError={toastError && currentScreen === 'code-entry-screen'}
      />
      <PrintingScreen 
        isActive={currentScreen === 'printing-screen'} 
        statusTitle={jobData ? `Hello ${jobData.userName.split(' ')[0]}` : "Printing in Progress"}
        statusSub="Your paper is getting ready to print..."
        onComplete={() => setCurrentScreen('summary-screen')} 
      />
      <SummaryScreen 
        isActive={currentScreen === 'summary-screen'} 
        onReset={handleReset} 
        jobData={jobData}
      />
    </>
  );
}

export default App;
