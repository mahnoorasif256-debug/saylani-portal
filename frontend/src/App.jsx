import { useState } from 'react';
import { useAuth } from './hooks/useAuth.js';
import { usePortalData } from './hooks/usePortalData.js';
import { PortalLayout } from './layouts/PortalLayout.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { LostFoundPage } from './pages/LostFoundPage.jsx';
import { ComplaintsPage } from './pages/ComplaintsPage.jsx';
import { VolunteersPage } from './pages/VolunteersPage.jsx';
import { ChatPage } from './pages/ChatPage.jsx';
import { NotificationsPanel } from './components/notifications/NotificationsPanel.jsx';

export default function App() {
  const {
    user,
    authLoading,
    authError,
    setAuthError,
    login,
    register,
    logout,
  } = useAuth();

  const [activeModule, setActiveModule] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const {
    lostFoundItems,
    complaints,
    volunteers,
    notifications,
    chatMessages,
    typingUser,
    isLoading,
    dataError,
    addLostFoundItem,
    toggleLostFoundStatus,
    deleteLostFoundItem,
    addComplaint,
    updateComplaintStatus,
    deleteComplaint,
    registerVolunteer,
    toggleVolunteerStatus,
    deleteVolunteer,
    sendChatMessage,
    deleteChatMessage,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePortalData(user);

  const unreadCount = notifications.filter((n) => !n.read).length;

  if (!user) {
    return (
      <AuthPage
        onLogin={async (creds) => {
          const result = await login(creds);
          if (result.ok) setActiveModule('dashboard');
        }}
        onRegister={async (payload) => {
          const result = await register(payload);
          if (result.ok) setActiveModule('dashboard');
        }}
        authLoading={authLoading}
        authError={authError}
        onClearError={() => setAuthError('')}
        customLogoSrc={null}
      />
    );
  }

  return (
    <PortalLayout
      user={user}
      activeModule={activeModule}
      unreadCount={unreadCount}
      mobileMenuOpen={mobileMenuOpen}
      onSelectModule={setActiveModule}
      onOpenMobileMenu={() => setMobileMenuOpen(true)}
      onCloseMobileMenu={() => setMobileMenuOpen(false)}
      onLogout={() => {
        logout();
        setMobileMenuOpen(false);
      }}
    >
      {dataError && (
        <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {dataError}
        </div>
      )}

      {activeModule === 'dashboard' && (
        <DashboardPage
          user={user}
          lostFoundItems={lostFoundItems}
          complaints={complaints}
          volunteers={volunteers}
          notifications={notifications}
          isLoading={isLoading}
          onNavigate={setActiveModule}
          onMarkNotificationRead={markNotificationRead}
          onMarkAllNotificationsRead={markAllNotificationsRead}
        />
      )}

      {activeModule === 'lost-found' && (
        <LostFoundPage
          items={lostFoundItems}
          currentUser={user}
          isLoading={isLoading}
          onAddItem={addLostFoundItem}
          onToggleStatus={toggleLostFoundStatus}
          onDeleteItem={deleteLostFoundItem}
        />
      )}

      {activeModule === 'complaints' && (
        <ComplaintsPage
          complaints={complaints}
          currentUser={user}
          isLoading={isLoading}
          onAddComplaint={addComplaint}
          onUpdateStatus={updateComplaintStatus}
          onDeleteComplaint={deleteComplaint}
        />
      )}

      {activeModule === 'volunteers' && (
        <VolunteersPage
          volunteers={volunteers}
          currentUser={user}
          isLoading={isLoading}
          onRegisterVolunteer={registerVolunteer}
          onToggleVolunteerStatus={toggleVolunteerStatus}
          onDeleteVolunteer={deleteVolunteer}
        />
      )}

      {activeModule === 'chat' && (
        <ChatPage
          messages={chatMessages}
          currentUser={user}
          typingUser={typingUser}
          isLoading={isLoading}
          onSendMessage={sendChatMessage}
          onDeleteMessage={deleteChatMessage}
        />
      )}

      {activeModule === 'notifications' && (
        <div className="max-w-4xl">
          <NotificationsPanel
            notifications={notifications}
            onMarkRead={markNotificationRead}
            onMarkAllRead={markAllNotificationsRead}
            onNavigate={setActiveModule}
          />
        </div>
      )}
    </PortalLayout>
  );
}
