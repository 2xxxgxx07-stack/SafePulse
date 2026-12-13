import React from 'react';
import { CmsProvider, useCms } from './context/CmsContext';
import AuthPage from './components/AuthPage';
import LayoutShell from './components/LayoutShell';
import DashboardPage from './pages/DashboardPage';
import IncidentsPage from './pages/IncidentsPage';
import IncidentDetailPage from './pages/IncidentDetailPage';
import AlertsPage from './pages/AlertsPage';
import ReportsPage from './pages/ReportsPage';
import UsersPage from './pages/UsersPage';
import ProfilePage from './pages/ProfilePage';
import BackupSyncPage from './pages/BackupSyncPage';
import MasterDataPage from './pages/MasterDataPage';

function CmsRouter() {
  const { isAuthenticated, activePage } = useCms();

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  return (
    <LayoutShell>
      {activePage === 'dashboard' && <DashboardPage />}
      {activePage === 'incidents' && <IncidentsPage />}
      {activePage === 'incident-detail' && <IncidentDetailPage />}
      {activePage === 'alerts' && <AlertsPage />}
      {activePage === 'reports' && <ReportsPage />}
      {activePage === 'users' && <UsersPage />}
      {activePage === 'backup' && <BackupSyncPage />}
      {activePage === 'master' && <MasterDataPage />}
      {activePage === 'profile' && <ProfilePage />}
    </LayoutShell>
  );
}

export default function App() {
  return (
    <CmsProvider>
      <CmsRouter />
    </CmsProvider>
  );
}

