import React, { useState, useCallback, useEffect, useRef } from 'react';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';
import ProfilePage from './components/ProfilePage';
import type { AdminProfile, Post, ChatMessage, EventLogEntry, Notification, Database } from './types';
import { getInitialData, updateProfiles, updatePosts, updateChatHistory, updateEventLog, updateNotifications, resetDatabase } from './services/mockApi';

const LoadingScreen: React.FC = () => (
    <div className="loading-screen">
        <div>
            <h1 className="font-orbitron animate-pulse">Nexus</h1>
            <p>Sincronizando com o vazio...</p>
        </div>
    </div>
)

const App: React.FC = () => {
  const [loggedInAdmin, setLoggedInAdmin] = useState<AdminProfile | null>(null);
  const loggedInAdminRef = useRef(loggedInAdmin);
  const [loading, setLoading] = useState(true);
  
  const [profiles, setProfiles] = useState<AdminProfile[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [chatHistory, setChatHistory] = useState<{ [key: string]: ChatMessage[] }>({});
  const [eventLog, setEventLog] = useState<EventLogEntry[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  const [location, setLocation] = useState(window.location.pathname);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const data = await getInitialData() as Database;
        setProfiles(data.profiles);
        setPosts(data.posts);
        setChatHistory(data.chatHistory);
        setEventLog(data.eventLog);
        setNotifications(data.notifications);
      } catch (error) {
        console.error("Falha ao carregar os dados iniciais:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    loggedInAdminRef.current = loggedInAdmin;
  }, [loggedInAdmin]);
  
  const navigate = useCallback((path: string) => {
    window.history.pushState({}, '', path);
    setLocation(path);
  }, []);
  
  const handleSetEventLog = useCallback(async (newLog: EventLogEntry[]) => {
    setEventLog(newLog);
    await updateEventLog(newLog);
  }, []);
  
  useEffect(() => {
    const handleGlobalClick = (event: MouseEvent) => {
        const target = event.target as HTMLElement;
        const user = loggedInAdminRef.current?.userName || 'Sistema';

        let readableAction = `clicou em '${target.tagName.toLowerCase()}'`;
        const textContent = target.textContent?.trim().substring(0, 30);
        
        if (target.ariaLabel) {
            readableAction = `clicou em '${target.ariaLabel}'`;
        } else if (textContent) {
            readableAction = `clicou em '${target.tagName.toLowerCase()}: ${textContent}'`;
        } else if ('placeholder' in target && (target as HTMLInputElement).placeholder) {
             readableAction = `clicou no campo '${(target as HTMLInputElement).placeholder}'`;
        } else if (target.title) {
            readableAction = `clicou em '${target.title}'`;
        }
        
        const newLogEntry: EventLogEntry = {
            timestamp: new Date().toLocaleTimeString('pt-BR'),
            user: user,
            action: readableAction,
        };
        
        setEventLog(prevLog => {
            const updatedLog = [...prevLog, newLogEntry];
            updateEventLog(updatedLog);
            return updatedLog;
        });
    };
    
    const onPopState = () => setLocation(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    document.addEventListener('click', handleGlobalClick, true);

    return () => {
        document.removeEventListener('click', handleGlobalClick, true);
        window.removeEventListener('popstate', onPopState);
    };
  }, []);

  const handleLogin = useCallback((username: string, password: string): boolean => {
    const admin = profiles.find(
      (p) => p.userName === username && p.password === password
    );
    if (admin) {
      setLoggedInAdmin(admin);
      navigate('/');
      return true;
    }
    return false;
  }, [profiles, navigate]);

  const handleCreateAccount = useCallback(async (username: string, email: string, password: string, avatar: string): Promise<string | null> => {
    if (profiles.some(p => p.userName.toLowerCase() === username.toLowerCase())) {
      return 'Este nome de usuário já foi reivindicado por outra alma.';
    }
    const newAdmin: AdminProfile = {
      userName: username,
      contact: email,
      password: password,
      specialPower: 'Mero Mortal',
      avatar: avatar,
      isImmune: false,
    };

    const updatedProfiles = await updateProfiles([...profiles, newAdmin]) as AdminProfile[];
    setProfiles(updatedProfiles);

    const newNotification: Notification = {
        id: `notif-${Date.now()}`,
        text: `Novo usuário '${username}' juntou-se ao sistema.`,
        timestamp: new Date().toLocaleString('pt-BR'),
        read: false,
    };
    const updatedNotifications = await updateNotifications([newNotification, ...notifications]) as Notification[];
    setNotifications(updatedNotifications);
    
    // Auto-login after account creation
    setLoggedInAdmin(newAdmin);
    navigate('/');

    return null; // Indicates success
  }, [profiles, notifications, navigate]);
  
  const handleToggleImmunity = useCallback(async (username: string) => {
    const updatedProfiles = await updateProfiles(
      profiles.map(p =>
        p.userName.toLowerCase() === username.toLowerCase() ? { ...p, isImmune: !p.isImmune } : p
      )
    ) as AdminProfile[];
    setProfiles(updatedProfiles);
  }, [profiles]);

  const handleLogout = useCallback(() => {
    // Limpeza explícita para remover artefatos do HtmlEditor que podem persistir
    const styleElement = document.getElementById('x-tagram-live-styles');
    if (styleElement) styleElement.remove();
    const scriptElement = document.getElementById('x-tagram-live-script');
    if (scriptElement) scriptElement.remove();
    
    setLoggedInAdmin(null);
    navigate('/');
  }, [navigate]);
  
  const handleResetDatabase = useCallback(async () => {
    const db = await resetDatabase() as Database;
    setProfiles(db.profiles);
    setPosts(db.posts);
    setChatHistory(db.chatHistory);
    setNotifications(db.notifications);
    setEventLog(db.eventLog);
  }, []);

  const handleSetProfiles = useCallback(async (newProfiles: AdminProfile[]) => {
    const updated = await updateProfiles(newProfiles) as AdminProfile[];
    setProfiles(updated);
  }, []);
  
  const handleSetPosts = useCallback(async (newPosts: Post[]) => {
    const updated = await updatePosts(newPosts) as Post[];
    setPosts(updated);
  }, []);
  
  const handleSetChatHistory = useCallback(async (newChatHistory: { [key: string]: ChatMessage[] }) => {
    const updated = await updateChatHistory(newChatHistory) as { [key: string]: ChatMessage[] };
    setChatHistory(updated);
  }, []);
  
  const handleSetNotifications = useCallback(async (newNotifications: Notification[]) => {
    const updated = await updateNotifications(newNotifications) as Notification[];
    setNotifications(updated);
  }, []);

  const renderCurrentView = () => {
    if (loading) {
      return <LoadingScreen />;
    }

    if (!loggedInAdmin) {
      return <AuthPage onLogin={handleLogin} onCreateAccount={handleCreateAccount} />;
    }
    
    const profileMatch = location.match(/^\/profile\/([^/]+)$/);
    if (profileMatch) {
      const username = profileMatch[1];
      const profile = profiles.find(p => p.userName === username);
      if (profile) {
        return (
            <ProfilePage
              profile={profile}
              posts={posts}
              isOwnProfile={profile.userName === loggedInAdmin.userName}
              onNavigate={navigate}
            />
        );
      } else {
        return (
          <div className="not-found-page">
            <h1 className="font-orbitron">404 - Perfil não Encontrado</h1>
            <p>Este usuário não existe ou foi apagado da realidade.</p>
            <button onClick={() => navigate('/')}>
                Retornar à sanidade
            </button>
          </div>
        );
      }
    }

    return (
      <Dashboard
        admin={loggedInAdmin}
        onLogout={handleLogout}
        profiles={profiles}
        onToggleImmunity={handleToggleImmunity}
        setProfiles={handleSetProfiles}
        posts={posts}
        setPosts={handleSetPosts}
        chatHistory={chatHistory}
        setChatHistory={handleSetChatHistory}
        eventLog={eventLog}
        notifications={notifications}
        setNotifications={handleSetNotifications}
        onResetDatabase={handleResetDatabase}
        onNavigate={navigate}
      />
    );
  };

  const getPageKey = () => {
    if (loading) return 'loading';
    if (!loggedInAdmin) return 'auth';
    
    const profileMatch = location.match(/^\/profile\/([^/]+)$/);
    if (profileMatch) {
      return `profile-${profileMatch[1]}`;
    }
    
    return 'dashboard';
  };

  return (
    <main className="main-container">
        <div key={getPageKey()} className="page-transition w-full h-full">
            {renderCurrentView()}
        </div>
    </main>
  );
};

export default App;