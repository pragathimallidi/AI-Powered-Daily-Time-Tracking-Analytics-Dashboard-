import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LandingPage } from './components/LandingPage';
import { Header } from './components/Header';
import { ActivityTracker } from './components/ActivityTracker';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';

function AppContent() {
  const { user, loading } = useAuth();
  const [view, setView] = useState<'tracker' | 'analytics'>('tracker');
  const [analyticsDate, setAnalyticsDate] = useState<string | undefined>();

  const handleShowAnalytics = (date: string) => {
    setAnalyticsDate(date);
    setView('analytics');
  };

  const handleBackToTracker = () => {
    setView('tracker');
    setAnalyticsDate(undefined);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LandingPage />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {view === 'tracker' ? (
          <ActivityTracker onShowAnalytics={handleShowAnalytics} />
        ) : (
          <AnalyticsDashboard initialDate={analyticsDate} onBack={handleBackToTracker} />
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
