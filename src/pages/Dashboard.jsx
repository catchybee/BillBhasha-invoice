import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Plus, Camera, FileText, CheckCircle, AlertCircle } from "lucide-react";
import { formatINRCompact } from "../lib/currency";

export default function Dashboard() {
  const { t } = useTranslation();
  const invoices = useQuery(api.invoices.list) || [];

  const collected = invoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.total, 0);
  const pending = invoices.filter(i => i.status === 'sent').reduce((sum, i) => sum + i.total, 0);
  const overdue = invoices.filter(i => i.status === 'sent' && i.dueDate < Date.now()).reduce((sum, i) => sum + i.total, 0);

  const StatCard = ({ title, amount, icon, colorClass }) => (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex items-center justify-between">
      <div>
        <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-2xl font-bold">
          {formatINRCompact(amount)}
        </h3>
      </div>
      <div className={`p-3 rounded-full ${colorClass}`}>
        {icon}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">{t('dashboard')}</h1>
        <p className="text-gray-500 mt-1">{t('businessOverview')}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard 
          title={t('collected')} 
          amount={collected} 
          icon={<CheckCircle className="text-green-600" />} 
          colorClass="bg-green-100" 
        />
        <StatCard 
          title={t('pending')} 
          amount={pending} 
          icon={<FileText className="text-[var(--color-saffron)]" />} 
          colorClass="bg-orange-100" 
        />
        <StatCard 
          title={t('overdue')} 
          amount={overdue} 
          icon={<AlertCircle className="text-red-600" />} 
          colorClass="bg-red-100" 
        />
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3 text-gray-800">{t('quickActions')}</h2>
        <div className="grid grid-cols-2 gap-4">
          <Link to="/invoices/new" className="bg-[var(--color-primary)] text-white rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:bg-teal-800 transition shadow-sm">
            <Plus className="w-8 h-8" />
            <span className="font-medium">{t('newInvoice')}</span>
          </Link>
          <Link to="/scan" className="bg-white border-2 border-[var(--color-primary)] text-[var(--color-primary)] rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:bg-gray-50 transition shadow-sm">
            <Camera className="w-8 h-8" />
            <span className="font-medium">{t('scanReceipt')}</span>
          </Link>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-semibold text-gray-800">{t('recentInvoices')}</h2>
          <Link to="/invoices" className="text-[var(--color-primary)] text-sm font-medium hover:underline">{t('viewAll')}</Link>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {invoices.length === 0 ? (
            <div className="p-6 text-center text-gray-500">{t('noInvoices')}</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {invoices.slice(0, 5).map(inv => (
                <Link key={inv._id} to={`/invoices/${inv._id}`} className="block p-4 hover:bg-gray-50 transition">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-gray-900">{inv.clientName}</p>
                      <p className="text-sm text-gray-500">{inv.invoiceNumber}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{formatINRCompact(inv.total)}</p>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        inv.status === 'paid' ? 'bg-green-100 text-green-700' : 
                        (inv.dueDate < Date.now() ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-[var(--color-saffron)]')
                      }`}>
                        {inv.status === 'paid' ? 'Paid' : (inv.dueDate < Date.now() ? 'Overdue' : 'Sent')}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
