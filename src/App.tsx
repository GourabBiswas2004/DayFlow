import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { SplashScreen } from './components/onboarding/SplashScreen';
import { WelcomeScreen } from './components/onboarding/WelcomeScreen';
import { TaskModal } from './components/tasks/TaskModal';
import { QuickCaptureModal } from './components/tasks/QuickCaptureModal';
import { DailyReviewModal } from './components/review/DailyReviewModal';
import { ToastContainer } from './components/ui/ToastContainer';
import { AmbientBackground } from './components/ui/AmbientBackground';
import { DashboardPage } from './pages/DashboardPage';
import { TasksPage } from './pages/TasksPage';
import { MatrixPage } from './pages/MatrixPage';
import { RoutinePage } from './pages/RoutinePage';
import { HabitsPage } from './pages/HabitsPage';
import { GoalsPage } from './pages/GoalsPage';
import { JournalPage } from './pages/JournalPage';
import { CalendarPage } from './pages/CalendarPage';
import { FocusPage } from './pages/FocusPage';
import { StatsPage } from './pages/StatsPage';
import { ReviewPage } from './pages/ReviewPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { SettingsPage } from './pages/SettingsPage';

function DayFlowShell() {
  const { activePage, settings, isLoading } = useApp();
  const [splashDone, setSplashDone] = useState(false);

  if (isLoading) {
    return <div className="min-h-screen bg-[#0D0F14]" />;
  }

  // New user sees the Login / Profile Setup page FIRST when opening the app
  if (!settings.onboarded) {
    return (
      <div className="relative min-h-screen bg-[#0D0F14]">
        <AmbientBackground />
        <WelcomeScreen />
        <ToastContainer />
      </div>
    );
  }

  // Animated splash screen transitions smoothly into the Dashboard
  if (!splashDone) {
    return (
      <SplashScreen
        isAppReady={!isLoading}
        animationsEnabled={settings.animationsEnabled}
        onFinish={() => setSplashDone(true)}
      />
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'tasks':
        return <TasksPage />;
      case 'matrix':
        return <MatrixPage />;
      case 'routine':
        return <RoutinePage />;
      case 'habits':
        return <HabitsPage />;
      case 'goals':
        return <GoalsPage />;
      case 'journal':
        return <JournalPage />;
      case 'calendar':
        return <CalendarPage />;
      case 'focus':
        return <FocusPage />;
      case 'stats':
        return <StatsPage />;
      case 'review':
        return <ReviewPage />;
      case 'achievements':
        return <AchievementsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="relative min-h-screen bg-[#101114] text-[#F3F4F6] flex">
      <AmbientBackground />
      <div className="relative z-10 flex w-full min-w-0">
        <Sidebar />
        <main className="flex-1 min-w-0 pb-24 md:pb-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {renderPage()}
          </div>
        </main>
      </div>
      <MobileNav />
      <TaskModal />
      <QuickCaptureModal />
      <DailyReviewModal />
      <ToastContainer />
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <DayFlowShell />
    </AppProvider>
  );
}

export default App;
