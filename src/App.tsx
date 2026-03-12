/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Home, 
  LayoutDashboard, 
  Settings, 
  Power, 
  Filter, 
  History, 
  User, 
  Globe, 
  LogOut, 
  Camera,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Clock,
  MapPin,
  IndianRupee,
  Bell,
  Zap,
  Search,
  X,
  Moon,
  Sun,
  Activity,
  TrendingUp,
  Wallet
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

type Section = 'home' | 'dashboard' | 'settings';

interface Ride {
  id: string;
  platform: 'Uber' | 'Ola' | 'Rapido' | 'Namma Yatri';
  fare: number;
  distance: number;
  timestamp: string;
  status: 'Accepted' | 'Completed' | 'Detected';
  from: string;
  to: string;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

// --- Constants ---

const PLATFORMS = ['Uber', 'Ola', 'Rapido', 'Namma Yatri'] as const;
const LOCATIONS = ['Indiranagar', 'Koramangala', 'HSR Layout', 'MG Road', 'Jayanagar', 'Whitefield', 'Electronic City', 'BTM Layout', 'Hebbal', 'Yelahanka'];

// --- Components ---

export default function App() {
  const [activeSection, setActiveSection] = useState<Section>('home');
  const [isAutoAcceptOn, setIsAutoAcceptOn] = useState(false);
  const [rides, setRides] = useState<Ride[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showAccessibilityModal, setShowAccessibilityModal] = useState(false);
  const [isAccessibilityEnabled, setIsAccessibilityEnabled] = useState(false);
  const [redirectingRide, setRedirectingRide] = useState<Ride | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    scanned: 0,
    ignored: 0,
    accepted: 0
  });
  const [enabledPlatforms, setEnabledPlatforms] = useState<Record<string, boolean>>({
    'Uber': true,
    'Ola': true,
    'Rapido': true,
    'Namma Yatri': true
  });
  const [filters, setFilters] = useState({
    minFare: '100',
    maxFare: '1000',
    minDistance: '2',
    maxDistance: '15'
  });

  // --- Simulation Logic ---

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isAutoAcceptOn && isAccessibilityEnabled) {
      // Filter active platforms
      const activePlatforms = PLATFORMS.filter(p => enabledPlatforms[p]);
      
      if (activePlatforms.length === 0) {
        addNotification({
          id: 'no-platforms',
          title: 'No Platforms Enabled',
          message: 'Please enable at least one platform to start scanning.',
          type: 'warning'
        });
        setIsAutoAcceptOn(false);
        return;
      }

      // Simulate ride detection every 8 seconds
      interval = setInterval(() => {
        const randomPlatform = activePlatforms[Math.floor(Math.random() * activePlatforms.length)];
        const randomFare = Math.floor(Math.random() * 800) + 50;
        const randomDist = parseFloat((Math.random() * 20 + 1).toFixed(1));
        const from = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
        const to = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];

        const newRide: Ride = {
          id: Math.random().toString(36).substr(2, 9),
          platform: randomPlatform as any,
          fare: randomFare,
          distance: randomDist,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'Detected',
          from,
          to: from === to ? 'Airport' : to
        };

        handleIncomingRide(newRide);
        setSessionStats(prev => ({ ...prev, scanned: prev.scanned + 1 }));
      }, 8000);
    }

    return () => clearInterval(interval);
  }, [isAutoAcceptOn, filters, enabledPlatforms, isAccessibilityEnabled]);

  const handleIncomingRide = (ride: Ride) => {
    const minF = parseInt(filters.minFare) || 0;
    const maxF = parseInt(filters.maxFare) || Infinity;
    const minD = parseFloat(filters.minDistance) || 0;
    const maxD = parseFloat(filters.maxDistance) || Infinity;

    const matches = ride.fare >= minF && ride.fare <= maxF && ride.distance >= minD && ride.distance <= maxD;

    if (matches) {
      // Auto Accept
      const acceptedRide: Ride = { ...ride, status: 'Accepted' };
      setRides(prev => [acceptedRide, ...prev]);
      setSessionStats(prev => ({ ...prev, accepted: prev.accepted + 1 }));
      
      // Turn off auto-accept after a ride is accepted
      setIsAutoAcceptOn(false);

      // Simulate Redirection
      setRedirectingRide(acceptedRide);
      setTimeout(() => {
        setRedirectingRide(null);
      }, 3000);

      addNotification({
        id: Date.now().toString(),
        title: 'Ride Accepted!',
        message: `${ride.platform} ride for ₹${ride.fare} (${ride.distance}km) accepted. Redirecting...`,
        type: 'success'
      });
    } else {
      // Just log detection but don't accept
      setSessionStats(prev => ({ ...prev, ignored: prev.ignored + 1 }));
      addNotification({
        id: Date.now().toString(),
        title: 'Ride Detected',
        message: `${ride.platform} ride (₹${ride.fare}) ignored (doesn't match filters).`,
        type: 'info'
      });
    }
  };

  const addNotification = (notif: Notification) => {
    setNotifications(prev => [notif, ...prev]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notif.id));
    }, 5000);
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'home':
        return <HomeSection 
          isAutoAcceptOn={isAutoAcceptOn} 
          setIsAutoAcceptOn={(val) => {
            if (val && !isAccessibilityEnabled) {
              setShowAccessibilityModal(true);
            } else {
              setIsAutoAcceptOn(val);
            }
          }}
          filters={filters}
          setFilters={setFilters}
          enabledPlatforms={enabledPlatforms}
          setEnabledPlatforms={setEnabledPlatforms}
          isAccessibilityEnabled={isAccessibilityEnabled}
          sessionStats={sessionStats}
        />;
      case 'dashboard':
        return <DashboardSection rides={rides} />;
      case 'settings':
        return <SettingsSection isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />;
      default:
        return <HomeSection 
          isAutoAcceptOn={isAutoAcceptOn} 
          setIsAutoAcceptOn={setIsAutoAcceptOn}
          filters={filters}
          setFilters={setFilters}
          enabledPlatforms={enabledPlatforms}
          setEnabledPlatforms={setEnabledPlatforms}
          isAccessibilityEnabled={isAccessibilityEnabled}
          sessionStats={sessionStats}
        />;
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-900'} font-sans pb-24`}>
      {/* Redirection Overlay */}
      <AnimatePresence>
        {redirectingRide && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-emerald-600 flex flex-col items-center justify-center text-white p-8 text-center"
          >
            <motion.div 
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="w-24 h-24 bg-white/20 rounded-3xl flex items-center justify-center mb-6"
            >
              <Zap size={48} />
            </motion.div>
            <h2 className="text-3xl font-bold mb-2">Ride Accepted!</h2>
            <p className="text-emerald-100 mb-8">Opening {redirectingRide.platform} app to start your trip...</p>
            <div className="w-48 h-1.5 bg-white/20 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 3 }}
                className="h-full bg-white"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Accessibility Modal */}
      <AnimatePresence>
        {showAccessibilityModal && (
          <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAccessibilityModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8 space-y-6">
                <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto">
                  <User size={32} />
                </div>
                <div className="text-center space-y-2">
                  <h2 className="text-2xl font-bold">Enable Accessibility</h2>
                  <p className="text-sm text-neutral-500 leading-relaxed">
                    RideFlow needs Accessibility permissions to detect incoming rides from other apps and automatically accept them for you.
                  </p>
                </div>
                <div className="space-y-3">
                  <button 
                    onClick={() => {
                      setIsAccessibilityEnabled(true);
                      setShowAccessibilityModal(false);
                      setIsAutoAcceptOn(true);
                    }}
                    className="w-full bg-emerald-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-600/20 active:scale-[0.98] transition-all"
                  >
                    Grant Permission
                  </button>
                  <button 
                    onClick={() => setShowAccessibilityModal(false)}
                    className="w-full bg-neutral-100 text-neutral-600 font-bold py-4 rounded-2xl active:scale-[0.98] transition-all"
                  >
                    Maybe Later
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Notifications Overlay */}
      <div className="fixed top-20 left-0 right-0 z-50 pointer-events-none px-6 space-y-2">
        <AnimatePresence>
          {notifications.map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`pointer-events-auto p-4 rounded-2xl shadow-xl flex items-start gap-3 border ${
                n.type === 'success' ? 'bg-emerald-600 text-white border-emerald-500' : 
                n.type === 'info' ? 'bg-white text-neutral-800 border-neutral-200' :
                'bg-amber-500 text-white border-amber-400'
              }`}
            >
              <div className="mt-1">
                {n.type === 'success' ? <Zap size={18} /> : <Bell size={18} />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold">{n.title}</p>
                <p className="text-xs opacity-90">{n.message}</p>
              </div>
              <button onClick={() => setNotifications(prev => prev.filter(notif => notif.id !== n.id))}>
                <X size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header */}
      <header className={`sticky top-0 z-10 backdrop-blur-md border-b px-6 py-4 flex justify-between items-center transition-colors ${
        isDarkMode ? 'bg-neutral-900/80 border-neutral-800' : 'bg-white/80 border-neutral-200'
      }`}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-600 rounded-xl flex items-center justify-center text-white">
            <Zap size={18} />
          </div>
          <h1 className={`text-xl font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-neutral-900'}`}>RideFlow</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isAutoAcceptOn ? 'bg-emerald-500 animate-pulse' : 'bg-neutral-300'}`} />
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
            {isAutoAcceptOn ? 'Scanning' : 'Offline'}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-6 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderSection()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className={`fixed bottom-0 left-0 right-0 border-t px-6 py-3 flex justify-around items-center max-w-md mx-auto shadow-lg rounded-t-3xl transition-colors ${
        isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200'
      }`}>
        <NavButton 
          icon={<Home size={24} />} 
          label="Home" 
          active={activeSection === 'home'} 
          onClick={() => setActiveSection('home')} 
          isDarkMode={isDarkMode}
        />
        <NavButton 
          icon={<LayoutDashboard size={24} />} 
          label="History" 
          active={activeSection === 'dashboard'} 
          onClick={() => setActiveSection('dashboard')} 
          isDarkMode={isDarkMode}
        />
        <NavButton 
          icon={<Settings size={24} />} 
          label="Settings" 
          active={activeSection === 'settings'} 
          onClick={() => setActiveSection('settings')} 
          isDarkMode={isDarkMode}
        />
      </nav>
    </div>
  );
}

function NavButton({ icon, label, active, onClick, isDarkMode }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void, isDarkMode: boolean }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-colors ${
        active ? 'text-emerald-500' : (isDarkMode ? 'text-neutral-600' : 'text-neutral-400')
      }`}
    >
      {icon}
      <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
    </button>
  );
}

// --- Section: Home ---

function HomeSection({ 
  isAutoAcceptOn, 
  setIsAutoAcceptOn,
  filters,
  setFilters,
  enabledPlatforms,
  setEnabledPlatforms,
  isAccessibilityEnabled,
  sessionStats
}: { 
  isAutoAcceptOn: boolean, 
  setIsAutoAcceptOn: (val: boolean) => void,
  filters: any,
  setFilters: any,
  enabledPlatforms: Record<string, boolean>,
  setEnabledPlatforms: (val: any) => void,
  isAccessibilityEnabled: boolean,
  sessionStats: any
}) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const togglePlatform = (platform: string) => {
    setEnabledPlatforms((prev: any) => ({
      ...prev,
      [platform]: !prev[platform]
    }));
  };

  return (
    <div className="space-y-8">
      {/* Session Stats */}
      <section className="grid grid-cols-3 gap-3">
        <StatCard label="Scanned" value={sessionStats.scanned} icon={<Search size={14} />} color="blue" />
        <StatCard label="Ignored" value={sessionStats.ignored} icon={<X size={14} />} color="neutral" />
        <StatCard label="Accepted" value={sessionStats.accepted} icon={<CheckCircle2 size={14} />} color="emerald" />
      </section>

      {/* Accessibility Status */}
      {!isAccessibilityEnabled && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-amber-50 border border-amber-100 p-4 rounded-3xl flex items-center gap-4 dark:bg-amber-950/20 dark:border-amber-900/30"
        >
          <div className="w-10 h-10 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600 shrink-0 dark:bg-amber-900/50">
            <User size={20} />
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold text-amber-800 uppercase tracking-wider dark:text-amber-400">Action Required</p>
            <p className="text-xs text-amber-700 dark:text-amber-500">Enable accessibility to start auto-accepting rides.</p>
          </div>
          <button 
            onClick={() => setIsAutoAcceptOn(true)}
            className="text-xs font-bold text-amber-600 bg-white px-3 py-2 rounded-xl shadow-sm border border-amber-100 active:scale-95 transition-all dark:bg-amber-900 dark:text-amber-100 dark:border-amber-800"
          >
            Enable
          </button>
        </motion.div>
      )}

      {/* Auto Accept Toggle */}
      <section className="bg-white p-6 rounded-3xl shadow-sm border border-neutral-100 dark:bg-neutral-900 dark:border-neutral-800">
        <div className="flex items-center justify-between mb-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold">Auto Accept</h2>
            <p className="text-sm text-neutral-500">Scanning for rides...</p>
          </div>
          <button 
            onClick={() => setIsAutoAcceptOn(!isAutoAcceptOn)}
            className={`relative w-14 h-8 rounded-full transition-colors duration-300 flex items-center px-1 ${isAutoAcceptOn ? 'bg-emerald-500' : 'bg-neutral-200 dark:bg-neutral-800'}`}
          >
            <motion.div 
              animate={{ x: isAutoAcceptOn ? 24 : 0 }}
              className="w-6 h-6 bg-white rounded-full shadow-md"
            />
          </button>
        </div>

        {isAutoAcceptOn && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="pt-4 border-t border-neutral-50 dark:border-neutral-800"
          >
            <div className="flex items-center gap-3 text-emerald-600 bg-emerald-50 p-3 rounded-xl dark:bg-emerald-950/20 dark:text-emerald-400">
              <Search size={16} className="animate-spin" />
              <span className="text-xs font-bold uppercase tracking-wider">Listening for incoming rides</span>
            </div>
          </motion.div>
        )}
      </section>

      {/* Platform Status / Toggles */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-2">
          <Zap size={18} className="text-emerald-600" />
          <h2 className="text-lg font-bold">Platforms</h2>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {PLATFORMS.map((platform) => (
            <button 
              key={platform} 
              onClick={() => togglePlatform(platform)}
              className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${
                enabledPlatforms[platform] 
                  ? 'bg-white border-emerald-100 shadow-sm dark:bg-neutral-900 dark:border-emerald-900/30' 
                  : 'bg-neutral-50 border-neutral-200 opacity-60 dark:bg-neutral-900 dark:border-neutral-800'
              }`}
            >
              <span className={`text-sm font-bold ${enabledPlatforms[platform] ? 'text-neutral-900 dark:text-white' : 'text-neutral-400'}`}>
                {platform}
              </span>
              <div className={`w-2 h-2 rounded-full ${enabledPlatforms[platform] ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-neutral-300 dark:bg-neutral-700'}`} />
            </button>
          ))}
        </div>
      </section>

      {/* Filters Form */}
      <section className="bg-white p-6 rounded-3xl shadow-sm border border-neutral-100 dark:bg-neutral-900 dark:border-neutral-800">
        <div className="flex items-center gap-2 mb-6">
          <Filter size={20} className="text-emerald-600" />
          <h2 className="text-lg font-bold">Ride Filters</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Min Fare (₹)</label>
              <input 
                type="number" 
                placeholder="0"
                value={filters.minFare}
                onChange={(e) => setFilters({...filters, minFare: e.target.value})}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all dark:bg-neutral-800 dark:border-neutral-700 dark:text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Max Fare (₹)</label>
              <input 
                type="number" 
                placeholder="5000"
                value={filters.maxFare}
                onChange={(e) => setFilters({...filters, maxFare: e.target.value})}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all dark:bg-neutral-800 dark:border-neutral-700 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Min Dist (km)</label>
              <input 
                type="number" 
                placeholder="0"
                value={filters.minDistance}
                onChange={(e) => setFilters({...filters, minDistance: e.target.value})}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all dark:bg-neutral-800 dark:border-neutral-700 dark:text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Max Dist (km)</label>
              <input 
                type="number" 
                placeholder="50"
                value={filters.maxDistance}
                onChange={(e) => setFilters({...filters, maxDistance: e.target.value})}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all dark:bg-neutral-800 dark:border-neutral-700 dark:text-white"
              />
            </div>
          </div>

          <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100 dark:bg-neutral-800 dark:border-neutral-700">
            <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-2">Current Rules</p>
            <p className="text-xs text-neutral-600 leading-relaxed dark:text-neutral-400">
              Accept rides between <span className="font-bold text-emerald-600">₹{filters.minFare || 0} - ₹{filters.maxFare || '∞'}</span> and <span className="font-bold text-emerald-600">{filters.minDistance || 0}km - {filters.maxDistance || '∞'}km</span>.
            </p>
          </div>
        </form>
      </section>
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string, value: number, icon: React.ReactNode, color: 'emerald' | 'blue' | 'neutral' }) {
  const colors = {
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400',
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400',
    neutral: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
  };

  return (
    <div className={`p-3 rounded-2xl border border-neutral-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex flex-col items-center gap-1`}>
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${colors[color]}`}>
        {icon}
      </div>
      <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">{label}</p>
      <p className="text-lg font-bold">{value}</p>
    </div>
  );
}

// --- Section: Dashboard ---

function DashboardSection({ rides }: { rides: Ride[] }) {
  const totalEarnings = rides.reduce((sum, ride) => sum + ride.fare, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Ride History</h2>
        <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest dark:bg-emerald-900/50 dark:text-emerald-400">
          {rides.length} Rides
        </div>
      </div>

      {/* Earnings Summary */}
      <section className="bg-emerald-600 p-6 rounded-3xl text-white shadow-lg shadow-emerald-600/20 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Today's Earnings</p>
          <div className="text-3xl font-bold flex items-center">
            <IndianRupee size={24} />
            {totalEarnings}
          </div>
        </div>
        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
          <TrendingUp size={24} />
        </div>
      </section>

      {rides.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-dashed border-neutral-200 flex flex-col items-center justify-center text-center space-y-4 dark:bg-neutral-900 dark:border-neutral-800">
          <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center text-neutral-300 dark:bg-neutral-800 dark:text-neutral-700">
            <History size={32} />
          </div>
          <div className="space-y-1">
            <p className="font-bold text-neutral-400">No rides yet</p>
            <p className="text-xs text-neutral-400">Enable Auto-Accept to start catching rides</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {rides.map((ride) => (
            <motion.div 
              key={ride.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white p-5 rounded-3xl shadow-sm border border-neutral-100 space-y-4 dark:bg-neutral-900 dark:border-neutral-800"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full ${
                    ride.platform === 'Uber' ? 'bg-black text-white' :
                    ride.platform === 'Ola' ? 'bg-yellow-400 text-black' :
                    ride.platform === 'Rapido' ? 'bg-yellow-500 text-black' :
                    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-400'
                  }`}>
                    {ride.platform}
                  </span>
                  <div className="flex items-center gap-1 text-neutral-400 text-[10px] font-bold uppercase tracking-widest">
                    <Clock size={10} />
                    {ride.timestamp}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-emerald-600 flex items-center justify-end dark:text-emerald-400">
                    <IndianRupee size={16} />
                    {ride.fare}
                  </div>
                  <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">{ride.distance} km</div>
                </div>
              </div>

              <div className="space-y-2 border-l-2 border-dashed border-neutral-200 ml-2 pl-4 relative dark:border-neutral-800">
                <div className="absolute -left-[5px] top-0 w-2 h-2 rounded-full bg-neutral-300 dark:bg-neutral-700" />
                <div className="absolute -left-[5px] bottom-0 w-2 h-2 rounded-full bg-emerald-500" />
                <div className="text-xs font-medium text-neutral-500 flex items-center gap-2">
                  <MapPin size={12} className="text-neutral-300 dark:text-neutral-700" />
                  {ride.from}
                </div>
                <div className="text-sm font-bold flex items-center gap-2 dark:text-white">
                  <MapPin size={14} className="text-emerald-500" />
                  {ride.to}
                </div>
              </div>

              <div className="pt-2 flex justify-between items-center border-t border-neutral-50 dark:border-neutral-800">
                <span className={`text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 ${
                  ride.status === 'Accepted' ? 'text-blue-500' : 'text-emerald-500'
                }`}>
                  <CheckCircle2 size={12} />
                  {ride.status}
                </span>
                <button className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest hover:text-neutral-600 transition-colors dark:hover:text-neutral-200">
                  View Route
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// --- Section: Settings ---

function SettingsSection({ isDarkMode, setIsDarkMode }: { isDarkMode: boolean, setIsDarkMode: (val: boolean) => void }) {
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const languages = ['English', 'Hindi', 'Kannada', 'Telugu', 'Tamil'];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold tracking-tight">Settings</h2>

      {/* Profile Section */}
      <section className="bg-white rounded-3xl shadow-sm border border-neutral-100 overflow-hidden dark:bg-neutral-900 dark:border-neutral-800">
        {/* Banner */}
        <div className="h-24 bg-gradient-to-r from-emerald-400 to-emerald-600 relative">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-2 right-4 bg-white/20 hover:bg-white/40 backdrop-blur-md p-2 rounded-full text-white transition-colors"
          >
            <Camera size={18} />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={handleImageUpload}
          />
        </div>

        {/* Profile Info */}
        <div className="px-6 pb-6 relative">
          <div className="absolute -top-10 left-6 w-20 h-20 rounded-2xl bg-white p-1 shadow-lg border border-neutral-100 overflow-hidden dark:bg-neutral-900 dark:border-neutral-800">
            {profileImage ? (
              <img src={profileImage} alt="Profile" className="w-full h-full object-cover rounded-xl" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-full h-full bg-neutral-100 flex items-center justify-center text-neutral-400 dark:bg-neutral-800">
                <User size={32} />
              </div>
            )}
          </div>

          <div className="pt-12 space-y-4">
            <div className="space-y-1">
              <h3 className="text-xl font-bold">Ahmed Gayazali</h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">Professional Driver</p>
            </div>

            <div className="space-y-3">
              <ProfileField label="Phone" value="+91 98765 43210" isDarkMode={isDarkMode} />
              <ProfileField label="Email" value="gayazaliahmed439@gmail.com" isDarkMode={isDarkMode} />
            </div>
          </div>
        </div>
      </section>

      {/* Settings Options */}
      <div className="space-y-3">
        {/* Dark Mode Toggle */}
        <div className="bg-white rounded-2xl border border-neutral-100 overflow-hidden dark:bg-neutral-900 dark:border-neutral-800">
          <div className="w-full px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400">
                {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
              </div>
              <div className="text-left">
                <p className="text-sm font-bold">Dark Mode</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">{isDarkMode ? 'Enabled' : 'Disabled'}</p>
              </div>
            </div>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`relative w-12 h-7 rounded-full transition-colors duration-300 flex items-center px-1 ${isDarkMode ? 'bg-indigo-500' : 'bg-neutral-200 dark:bg-neutral-800'}`}
            >
              <motion.div 
                animate={{ x: isDarkMode ? 20 : 0 }}
                className="w-5 h-5 bg-white rounded-full shadow-md"
              />
            </button>
          </div>
        </div>

        {/* Language Dropdown */}
        <div className="bg-white rounded-2xl border border-neutral-100 overflow-hidden dark:bg-neutral-900 dark:border-neutral-800">
          <button 
            onClick={() => setIsLanguageOpen(!isLanguageOpen)}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-neutral-50 transition-colors dark:hover:bg-neutral-800"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">
                <Globe size={20} />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold">Language</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">{selectedLanguage}</p>
              </div>
            </div>
            <motion.div animate={{ rotate: isLanguageOpen ? 180 : 0 }}>
              <ChevronDown size={20} className="text-neutral-400" />
            </motion.div>
          </button>
          
          <AnimatePresence>
            {isLanguageOpen && (
              <motion.div 
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                className="bg-neutral-50 border-t border-neutral-100 dark:bg-neutral-800 dark:border-neutral-700"
              >
                {languages.map((lang) => (
                  <button 
                    key={lang}
                    onClick={() => {
                      setSelectedLanguage(lang);
                      setIsLanguageOpen(false);
                    }}
                    className="w-full px-16 py-3 text-left text-sm font-medium hover:text-emerald-600 transition-colors flex items-center justify-between dark:hover:text-emerald-400"
                  >
                    {lang}
                    {selectedLanguage === lang && <CheckCircle2 size={16} className="text-emerald-600" />}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Logout */}
        <button className="w-full bg-white rounded-2xl border border-neutral-100 px-6 py-4 flex items-center justify-between hover:bg-red-50 transition-colors group dark:bg-neutral-900 dark:border-neutral-800 dark:hover:bg-red-950/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-500 dark:bg-red-950/30">
              <LogOut size={20} />
            </div>
            <div className="text-left">
              <p className="text-sm font-bold group-hover:text-red-600 dark:group-hover:text-red-400">Logout</p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Sign out of your account</p>
            </div>
          </div>
          <ChevronRight size={20} className="text-neutral-300 dark:text-neutral-700" />
        </button>

        {/* Android Compatibility Tip */}
        <div className="p-6 bg-emerald-50 rounded-3xl border border-emerald-100 space-y-3 dark:bg-emerald-950/10 dark:border-emerald-900/30">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
            <Zap size={18} />
            <p className="text-sm font-bold uppercase tracking-wider">Android Tip</p>
          </div>
          <p className="text-xs text-emerald-600 leading-relaxed dark:text-emerald-500">
            For the best experience on Android, tap the three dots in Chrome and select <strong>"Add to Home Screen"</strong>. This allows RideFlow to run as a full-screen app.
          </p>
        </div>
      </div>
    </div>
  );
}

function ProfileField({ label, value, isDarkMode }: { label: string, value: string, isDarkMode?: boolean }) {
  return (
    <div className={`flex justify-between items-center py-2 border-b ${isDarkMode ? 'border-neutral-800' : 'border-neutral-50'}`}>
      <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}
