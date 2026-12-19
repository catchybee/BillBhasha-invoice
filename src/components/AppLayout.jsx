import { Link, useLocation } from 'react-router-dom';
import { Home, Users, FileText, Camera, Settings, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { languages } from '../lib/languages';

export default function AppLayout({ children }) {
  const { t, i18n } = useTranslation();
  const location = useLocation();

  const navItems = [
    { name: t('dashboard'), path: '/', icon: <Home className="w-5 h-5" strokeWidth={2.2} /> },
    { name: t('clients'), path: '/clients', icon: <Users className="w-5 h-5" strokeWidth={2.2} /> },
    { name: t('invoices'), path: '/invoices', icon: <FileText className="w-5 h-5" strokeWidth={2.2} /> },
    { name: t('receipts'), path: '/scan', icon: <Camera className="w-5 h-5" strokeWidth={2.2} /> },
    { name: t('settings'), path: '/settings', icon: <Settings className="w-5 h-5" strokeWidth={2.2} /> },
  ];

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const handleLanguageChange = (e) => {
    const lang = e.target.value;
    i18n.changeLanguage(lang);
    localStorage.setItem('billbhasha_lang', lang);
  };

  return (
    <div className="flex h-screen bg-[#E5E8CE] text-[#789575] overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 bg-[#789575] text-[#E5E8CE] border-r-2 border-[#789575]">
        <div className="p-6 flex items-center gap-3 border-b border-[#E5E8CE]">
          <div className="bg-[#E5E8CE] text-[#789575] w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xl shrink-0">
            ₹
          </div>
          <div className="leading-tight">
            <h1 className="text-xl font-bold tracking-tight text-[#E5E8CE]">BillBhasha</h1>
            <p className="text-[11px] font-medium uppercase tracking-widest text-[#E5E8CE]">
              Invoicing
            </p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-4 py-3 rounded-xl transition-colors font-semibold border-2 ${
                  active
                    ? 'bg-[#E5E8CE] text-[#789575] border-[#E5E8CE]'
                    : 'bg-[#789575] text-[#E5E8CE] border-[#789575] hover:border-[#E5E8CE]'
                }`}
              >
                {item.icon}
                <span className="ml-3 tracking-tight">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Language Switcher */}
        <div className="p-4 mt-auto border-t border-[#E5E8CE]">
          <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E5E8CE] mb-2">
            <Globe className="w-3.5 h-3.5" />
            Language
          </label>
          <select
            aria-label="Language"
            className="w-full bg-[#E5E8CE] border-2 border-[#E5E8CE] text-[#789575] text-sm font-semibold rounded-xl px-3 py-2.5 outline-none cursor-pointer focus:ring-2 focus:ring-[#E5E8CE]"
            value={i18n.language || 'en'}
            onChange={handleLanguageChange}
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code} className="bg-[#E5E8CE] text-[#789575]">
                {l.name} ({l.nativeName})
              </option>
            ))}
          </select>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-[#E5E8CE]">
        {/* Mobile Header */}
        <header className="md:hidden bg-[#789575] text-[#E5E8CE] px-4 py-3 flex justify-between items-center z-10 border-b-2 border-[#789575]">
          <div className="flex items-center gap-2.5">
            <div className="bg-[#E5E8CE] text-[#789575] w-8 h-8 rounded-lg flex items-center justify-center font-bold text-base">
              ₹
            </div>
            <h1 className="text-lg font-bold text-[#E5E8CE] tracking-tight">BillBhasha</h1>
          </div>
          <select
            aria-label="Language"
            className="bg-[#E5E8CE] text-[#789575] text-xs font-semibold rounded-lg px-2.5 py-1.5 border border-[#E5E8CE] outline-none cursor-pointer"
            value={i18n.language || 'en'}
            onChange={handleLanguageChange}
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code} className="bg-[#E5E8CE] text-[#789575]">
                {l.nativeName}
              </option>
            ))}
          </select>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto pb-24 md:pb-0 relative bg-[#E5E8CE]">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="p-4 sm:p-6 md:p-8 min-h-full max-w-7xl mx-auto w-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mobile Bottom Nav */}
        <nav className="md:hidden absolute bottom-0 w-full bg-[#789575] border-t-2 border-[#E5E8CE] px-2 py-2 flex justify-around items-center z-10">
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center justify-center py-2 px-1 flex-1 rounded-xl transition-colors ${
                  active
                    ? 'bg-[#E5E8CE] text-[#789575] font-bold'
                    : 'text-[#E5E8CE] font-medium'
                }`}
              >
                {item.icon}
                <span className="text-[10px] mt-1 tracking-tight">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </main>
    </div>
  );
}
