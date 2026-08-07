import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import { useState, useEffect } from "react";
import { languages } from "../lib/languages";
import { LogOut, Save } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function Settings() {
  const { t } = useTranslation();
  const { signOut } = useAuthActions();
  const profile = useQuery(api.users.current);
  const diag = useQuery(api.diagnostic?.dumpData || null);
  const updateProfile = useMutation(api.users.updateProfile);
  
  const [formData, setFormData] = useState({
    businessName: "",
    ownerName: "",
    gstin: "",
    stateCode: "",
    defaultLanguage: "en",
    isInterStateDefault: false,
  });
  
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        businessName: profile.businessName || "",
        ownerName: profile.ownerName || "",
        gstin: profile.gstin || "",
        stateCode: profile.stateCode || "",
        defaultLanguage: profile.defaultLanguage || "en",
        isInterStateDefault: profile.isInterStateDefault || false,
      });
    }
  }, [profile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    await updateProfile(formData);
    setIsSaving(false);
  };

  if (profile === undefined) return <div>Loading Profile...</div>;
  if (profile === null) {
    return (
      <div className="p-8">
        <h2 className="text-red-600 font-bold mb-4">Settings Error</h2>
        <p>Your user profile could not be found in the database. Please contact support.</p>
        <div className="mt-8 bg-gray-100 p-4 rounded text-xs font-mono overflow-auto">
          <strong>Diagnostic Info:</strong>
          <pre>{JSON.stringify(diag, null, 2)}</pre>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t('settings')}</h1>
        <p className="text-gray-500 mt-1">{t('manageProfile', 'Manage your business profile')}</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email (Read Only)</label>
            <input type="email" value={profile.email || ""} disabled className="w-full border border-gray-200 rounded-lg p-3 bg-gray-50 text-gray-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
            <input type="text" value={formData.businessName} onChange={e => setFormData({...formData, businessName: e.target.value})} className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[var(--color-primary)] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Owner Name</label>
            <input type="text" value={formData.ownerName} onChange={e => setFormData({...formData, ownerName: e.target.value})} className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[var(--color-primary)] outline-none" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">GSTIN</label>
              <input type="text" value={formData.gstin} onChange={e => setFormData({...formData, gstin: e.target.value})} className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[var(--color-primary)] outline-none uppercase" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State Code (e.g. 24)</label>
              <input type="text" value={formData.stateCode} onChange={e => setFormData({...formData, stateCode: e.target.value})} className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[var(--color-primary)] outline-none" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Default Invoice Language</label>
            <select value={formData.defaultLanguage} onChange={e => setFormData({...formData, defaultLanguage: e.target.value})} className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[var(--color-primary)] outline-none">
              {languages.map(l => (
                <option key={l.code} value={l.code}>{l.name} ({l.nativeName})</option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 cursor-pointer">
            <input type="checkbox" checked={formData.isInterStateDefault} onChange={e => setFormData({...formData, isInterStateDefault: e.target.checked})} className="w-5 h-5 text-[var(--color-primary)] rounded focus:ring-[var(--color-primary)] border-gray-300" />
            <div>
              <p className="font-medium text-gray-900">Default to Inter-State (IGST)</p>
              <p className="text-sm text-gray-500">Check this if most clients are outside your state.</p>
            </div>
          </label>

          <button type="submit" disabled={isSaving} className="w-full bg-[var(--color-primary)] text-white rounded-lg p-3 font-semibold flex items-center justify-center gap-2 hover:bg-teal-800 transition disabled:opacity-70">
            <Save className="w-5 h-5" />
            {isSaving ? t('loading', 'Loading...') : t('saveProfile', 'Save Profile')}
          </button>
        </form>
      </div>

      <button onClick={() => signOut()} className="w-full bg-white text-red-600 border border-red-200 rounded-xl p-4 font-semibold flex items-center justify-center gap-2 hover:bg-red-50 transition shadow-sm">
        <LogOut className="w-5 h-5" />
        {t('signOut')}
      </button>
    </div>
  );
}
