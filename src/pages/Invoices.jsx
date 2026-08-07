import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Link } from "react-router-dom";
import { Plus, Search, FileText } from "lucide-react";
import { formatINR } from "../lib/currency";
import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function Invoices() {
  const { t } = useTranslation();
  const invoices = useQuery(api.invoices.list) || [];
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = invoices.filter(inv => 
    inv.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('invoices')}</h1>
          <p className="text-gray-500 mt-1">{t('manageBills', 'Manage your bills')}</p>
        </div>
        <Link 
          to="/invoices/new"
          className="bg-[var(--color-primary)] text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-teal-800 transition shadow-sm w-full sm:w-auto justify-center"
        >
          <Plus className="w-5 h-5" />
          <span>{t('newInvoice')}</span>
        </Link>
      </div>

      <div className="relative">
        <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
        <input 
          type="text" 
          placeholder={t('searchInvoices', 'Search by client or invoice number...')} 
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] shadow-sm"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">{t('noInvoicesFound', 'No invoices found.')}</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filtered.map(inv => (
              <Link key={inv._id} to={`/invoices/${inv._id}`} className="block p-4 sm:p-5 hover:bg-gray-50 transition">
                <div className="flex justify-between items-center mb-2">
                  <div className="font-semibold text-gray-900 text-lg">{inv.clientName}</div>
                  <div className="font-bold text-gray-900">{formatINR(inv.total)}</div>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <div className="text-gray-500 flex items-center gap-2">
                    <span>{inv.invoiceNumber}</span>
                    <span>•</span>
                    <span>{new Date(inv.issueDate).toLocaleDateString()}</span>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    inv.status === 'paid' ? 'bg-green-100 text-green-700' : 
                    (inv.dueDate < Date.now() ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-[var(--color-saffron)]')
                  }`}>
                    {inv.status === 'paid' ? t('paid', 'Paid') : (inv.dueDate < Date.now() ? t('overdue') : t('sent', 'Sent'))}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
