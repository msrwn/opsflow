import { useState } from 'react';
import Dashboard from './components/Dashboard';
import IntakeForm from './components/IntakeForm';
import './index.css';

type View = 'dashboard' | 'intake';

function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleNavigateToIntake = () => {
    setCurrentView('intake');
  };

  const handleNavigateToDashboard = () => {
    setCurrentView('dashboard');
    // Trigger refresh by incrementing the trigger value
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <>
      {currentView === 'dashboard' ? (
        <Dashboard 
          onNavigateToIntake={handleNavigateToIntake}
          refreshTrigger={refreshTrigger}
        />
      ) : (
        <IntakeForm 
          onSuccess={handleNavigateToDashboard}
          onCancel={handleNavigateToDashboard}
        />
      )}
    </>
  );
}

export default App;
