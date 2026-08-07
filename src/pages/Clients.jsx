import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { Plus, Edit2, Phone, Mail } from "lucide-react";
import { languages } from "../lib/languages";
import { useTranslation } from "react-i18next";

export default function Clients() {
  const { t } = useTranslation();
  const clients = useQuery(api.clients.list) || [];
  const createClient = useMutation(api.clients.create);
  const updateClient = useMutation(api.clients.update);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    language: "en",
    stateCode: "",
    gstin: "",
    address: ""
  });

  const openModal = (client = null) => {
    if (client) {
      setEditingId(client._id);
      setFormData({ ...client });
    } else {
      setEditingId(null);
      setFormData({ name: "", phone: "", email: "", language: "en", stateCode: "", gstin: "", address: "" });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await updateClient({ id: editingId, ...formData });
    } else {
      await createClient(formData);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('clients')}</h1>
          <p className="text-gray-500 mt-1">{t('manageCustomers', 'Manage your customers')}</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="bg-[var(--color-primary)] text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-teal-800 transition shadow-sm"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden md:inline">{t('addClient', 'Add Client')}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {clients.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-white rounded-xl border border-gray-200">
            <UsersIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">{t('noClients', 'No clients yet. Add your first client.')}</p>
          </div>
        ) : (
          clients.map(client => (
            <div key={client._id} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm relative group">
              <button 
                onClick={() => openModal(client)}
                className="absolute top-4 right-4 text-gray-400 hover:text-[var(--color-primary)]"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <h3 className="font-bold text-lg mb-1 pr-6 truncate">{client.name}</h3>
              <p className="text-sm text-gray-500 mb-3 flex items-center gap-1">
                <span className="bg-gray-100 px-2 py-0.5 rounded text-xs">{languages.find(l=>l.code === client.language)?.name || "English"}</span>
                {client.gstin && <span className="bg-orange-50 text-[var(--color-saffron)] px-2 py-0.5 rounded text-xs border border-orange-100">{client.gstin}</span>}
              </p>
              
              <div className="space-y-2 mt-4 text-sm text-gray-600">
                {client.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span>{client.phone}</span>
                  </div>
                )}
                {client.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span className="truncate">{client.email}</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-xl font-bold">{editingId ? 'Edit Client' : 'Add Client'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Business Name *</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-[var(--color-primary)] outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-[var(--color-primary)] outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-[var(--color-primary)] outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Language</label>
                <select value={formData.language} onChange={e => setFormData({...formData, language: e.target.value})} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-[var(--color-primary)] outline-none">
                  {languages.map(l => (
                    <option key={l.code} value={l.code}>{l.name} ({l.nativeName})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">GSTIN</label>
                  <input type="text" value={formData.gstin} onChange={e => setFormData({...formData, gstin: e.target.value})} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-[var(--color-primary)] outline-none uppercase" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">State Code</label>
                  <input type="text" placeholder="e.g. 24" value={formData.stateCode} onChange={e => setFormData({...formData, stateCode: e.target.value})} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-[var(--color-primary)] outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <textarea value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-[var(--color-primary)] outline-none" rows="2"></textarea>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg font-medium hover:bg-gray-50">{t('common.cancel', 'Cancel')}</button>
                <button type="submit" className="flex-1 bg-[var(--color-primary)] text-white py-2.5 rounded-lg font-medium hover:bg-teal-800">{t('saveClient', 'Save Client')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Quick fallback for icon if not imported
const UsersIcon = ({className}) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>;
