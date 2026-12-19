import { Link, useLocation } from 'react-router-dom';
import { Home, Users, FileText, Camera, Settings, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { languages } from '../lib/languages';

export default function AppLayout({ children }) {
  const { t, i18n } = useTranslation();
  const location = useLocation();

  const navItems = [
    { name: t('dashboard'), path: '/', icon: <Home className="w-5 h-5" strokeWidth={2.3} /> },
    { name: t('clients'), path: '/clients', icon: <Users className="w-5 h-5" strokeWidth={2.3} /> },
    { name: t('invoices'), path: '/invoices', icon: <FileText className="w-5 h-5" strokeWidth={2.3} /> },
    { name: t('receipts'), path: '/scan', icon: <Camera className="w-5 h-5" strokeWidth={2.3} /> },
    { name: t('settings'), path: '/settings', icon: <Settings className="w-5 h-5" strokeWidth={2.3} /> },
  ];

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const handleLanguageChange = (e) => {
    const lang = e.target.value;
    i18n.changeLanguage(lang);
    localStorage.setItem('billbhasha_lang', lang);
  };

  return (
    <div className="flex h-screen bg-[#E5E8CE] text-[#141D13] overflow-hidden antialiased">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 bg-[#789575] text-[#141D13] border-r-2 border-[#141D13]">
        <div className="p-6 flex items-center gap-3 border-b-2 border-[#141D13]">
          <div className="bg-[#E5E8CE] text-[#141D13] border-2 border-[#141D13] w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-xl shrink-0">
            ₹
          </div>
          <div className="leading-tight">
            <h1 className="text-xl font-extrabold tracking-tight text-[#141D13]">BillBhasha</h1>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#141D13]">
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
                className={`flex items-center px-4 py-3 rounded-xl transition-colors font-bold border-2 ${
                  active
                    ? 'bg-[#E5E8CE] text-[#141D13] border-[#141D13]'
                    : 'bg-[#789575] text-[#141D13] border-[#789575] hover:bg-[#E5E8CE] hover:border-[#141D13]'
                }`}
              >
                {item.icon}
                <span className="ml-3 tracking-tight">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Language Switcher */}
        <div className="p-4 mt-auto border-t-2 border-[#141D13]">
          <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#141D13] mb-2">
            <Globe className="w-3.5 h-3.5" strokeWidth={2.5} />
            Language
          </label>
          <select
            aria-label="Language"
            className="w-full bg-[#E5E8CE] border-2 border-[#141D13] text-[#141D13] text-sm font-bold rounded-xl px-3 py-2.5 outline-none cursor-pointer focus:ring-2 focus:ring-[#141D13]"
            value={i18n.language || 'en'}
            onChange={handleLanguageChange}
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code} className="bg-[#E5E8CE] text-[#141D13]">
                {l.name} ({l.nativeName})
              </option>
            ))}
          </select>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-[#E5E8CE]">
        {/* Mobile Header */}
        <header className="md:hidden bg-[#789575] text-[#141D13] px-4 py-3 flex justify-between items-center z-10 border-b-2 border-[#141D13]">
          <div className="flex items-center gap-2.5">
            <div className="bg-[#E5E8CE] text-[#141D13] border-2 border-[#141D13] w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-base">
              ₹
            </div>
            <h1 className="text-lg font-extrabold text-[#141D13] tracking-tight">BillBhasha</h1>
          </div>
          <select
            aria-label="Language"
            className="bg-[#E5E8CE] text-[#141D13] text-xs font-bold rounded-lg px-2.5 py-1.5 border-2 border-[#141D13] outline-none cursor-pointer"
            value={i18n.language || 'en'}
            onChange={handleLanguageChange}
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code} className="bg-[#E5E8CE] text-[#141D13]">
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
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="p-4 sm:p-6 md:p-8 min-h-full max-w-7xl mx-auto w-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mobile Bottom Nav */}
        <nav className="md:hidden absolute bottom-0 w-full bg-[#789575] border-t-2 border-[#141D13] px-2 py-2 flex justify-around items-center z-10">
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center justify-center py-2 px-1 flex-1 rounded-xl border-2 transition-colors ${
                  active
                    ? 'bg-[#E5E8CE] text-[#141D13] border-[#141D13] font-extrabold'
                    : 'text-[#141D13] border-[#789575] font-bold'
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
