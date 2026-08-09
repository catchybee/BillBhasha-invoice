import { Link, useLocation } from 'react-router-dom';
import { Home, Users, FileText, Camera, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { languages } from '../lib/languages';

export default function AppLayout({ children }) {
  const { t } = useTranslation();
  const location = useLocation();

  const navItems = [
    { name: t('dashboard'), path: '/', icon: <Home className="w-6 h-6" /> },
    { name: t('clients'), path: '/clients', icon: <Users className="w-6 h-6" /> },
    { name: t('invoices'), path: '/invoices', icon: <FileText className="w-6 h-6" /> },
    { name: t('receipts'), path: '/scan', icon: <Camera className="w-6 h-6" /> },
    { name: t('settings'), path: '/settings', icon: <Settings className="w-6 h-6" /> },
  ];
  
  const { i18n } = useTranslation();
  const handleLanguageChange = (e) => {
    const lang = e.target.value;
    i18n.changeLanguage(lang);
    localStorage.setItem('billbhasha_lang', lang);
  };

  return (
    <div className="flex h-screen bg-[var(--color-paper)] overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-[var(--color-primary)] text-white">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-[var(--color-saffron)] text-black w-8 h-8 rounded flex items-center justify-center font-bold text-lg">
            ₹
          </div>
          <h1 className="text-2xl font-bold tracking-tight">BillBhasha</h1>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
                location.pathname === item.path ? 'bg-white/10' : 'hover:bg-white/5'
              }`}
            >
              {item.icon}
              <span className="ml-3 font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>
        
        {/* Language Switcher */}
        <div className="p-4 mt-auto border-t border-white/10">
          <select 
            className="w-full bg-white/10 border border-white/20 text-white text-sm rounded-lg p-2 focus:ring-2 focus:ring-white outline-none cursor-pointer"
            value={i18n.language || 'en'}
            onChange={handleLanguageChange}
          >
            {languages.map(l => (
              <option key={l.code} value={l.code} className="text-gray-900">
                {l.name} ({l.nativeName})
              </option>
            ))}
          </select>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header */}
        <header className="md:hidden bg-white shadow-sm px-4 py-3 flex justify-between items-center z-10 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="bg-[var(--color-saffron)] text-black w-6 h-6 rounded flex items-center justify-center font-bold text-sm">
              ₹
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">BillBhasha</h1>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto pb-20 md:pb-0 relative bg-[var(--color-paper)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="p-4 md:p-8 min-h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mobile Bottom Nav */}
        <nav className="md:hidden absolute bottom-0 w-full bg-white border-t border-gray-200 flex justify-around items-center pb-safe z-10">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center p-3 flex-1 ${
                location.pathname === item.path
                  ? 'text-[var(--color-primary)]'
                  : 'text-gray-500'
              }`}
            >
              {item.icon}
              <span className="text-[10px] mt-1 font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>
      </main>
    </div>
  );
}
