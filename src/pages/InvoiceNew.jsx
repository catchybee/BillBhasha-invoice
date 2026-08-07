import { useState, useEffect } from "react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, ArrowLeft, Languages } from "lucide-react";
import InvoiceDocument from "../components/InvoiceDocument";
import { calculateTaxes } from "../lib/gst";
import { languages } from "../lib/languages";

export default function InvoiceNew() {
  const navigate = useNavigate();
  const profile = useQuery(api.users.current);
  const clients = useQuery(api.clients.list) || [];
  const createInvoice = useMutation(api.invoices.create);
  const translateItemsAction = useAction(api.ai.translateItems);

  const [client, setClient] = useState("");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0]);
  const [lang, setLang] = useState("en");
  const [gstRate, setGstRate] = useState(0);
  const [isInterState, setIsInterState] = useState(false);
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([
    { descriptionOriginal: "", descriptionTranslated: "", quantity: 1, unit: "pcs", rate: 0, amount: 0 }
  ]);
  const [isTranslating, setIsTranslating] = useState(false);

  useEffect(() => {
    if (profile) {
      if (!lang && profile.defaultLanguage) setLang(profile.defaultLanguage);
      if (profile.isInterStateDefault) setIsInterState(true);
    }
  }, [profile]);

  useEffect(() => {
    if (client) {
      const selectedClient = clients.find(c => c._id === client);
      if (selectedClient && selectedClient.language) {
        setLang(selectedClient.language);
      }
    }
  }, [client, clients]);

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    if (field === "quantity" || field === "rate") {
      newItems[index].amount = newItems[index].quantity * newItems[index].rate;
    }
    setItems(newItems);
  };

  const addItem = () => {
    setItems([...items, { descriptionOriginal: "", descriptionTranslated: "", quantity: 1, unit: "pcs", rate: 0, amount: 0 }]);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleTranslate = async () => {
    if (lang === "en") return;
    setIsTranslating(true);
    try {
      const textsToTranslate = items.map(i => i.descriptionOriginal).filter(t => t.trim() !== "");
      if (textsToTranslate.length === 0) return;
      
      const result = await translateItemsAction({ items: textsToTranslate, targetLanguage: lang });
      
      if (result.translations) {
        const newItems = [...items];
        let tIndex = 0;
        newItems.forEach((item, i) => {
          if (item.descriptionOriginal.trim() !== "") {
            item.descriptionTranslated = result.translations[tIndex] || item.descriptionOriginal;
            tIndex++;
          }
        });
        setItems(newItems);
      }
    } catch (e) {
      console.error(e);
      alert("Translation failed");
    } finally {
      setIsTranslating(false);
    }
  };

  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const taxes = calculateTaxes(subtotal, gstRate, isInterState);
  
  const selectedClient = clients.find(c => c._id === client);

  const previewInvoice = {
    invoiceNumber: `BB-${Math.floor(Math.random() * 10000)}`,
    clientName: selectedClient ? selectedClient.name : "Select Client",
    status: "draft",
    issueDate: new Date(issueDate).getTime(),
    dueDate: new Date(dueDate).getTime(),
    language: lang,
    gstRate,
    isInterState,
    subtotal,
    cgst: taxes.cgst,
    sgst: taxes.sgst,
    igst: taxes.igst,
    total: taxes.total,
    notes,
    items
  };

  const handleSave = async () => {
    if (!client) {
      alert("Please select a client");
      return;
    }
    if (items.length === 0 || items.some(i => i.descriptionOriginal === "")) {
      alert("Please add valid line items");
      return;
    }

    try {
      const invoiceId = await createInvoice({
        clientId: selectedClient._id,
        clientName: selectedClient.name,
        invoiceNumber: previewInvoice.invoiceNumber, // in prod, sequence generator
        status: "sent",
        issueDate: previewInvoice.issueDate,
        dueDate: previewInvoice.dueDate,
        language: lang,
        gstRate,
        isInterState,
        subtotal,
        cgst: taxes.cgst,
        sgst: taxes.sgst,
        igst: taxes.igst,
        total: taxes.total,
        notes,
        items
      });
      navigate(`/invoices/${invoiceId}`);
    } catch (e) {
      alert("Failed to save: " + e.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 bg-white rounded-full shadow-sm hover:bg-gray-50"><ArrowLeft className="w-5 h-5 text-gray-600" /></button>
        <h1 className="text-2xl font-bold text-gray-900">Create Invoice</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Editor Form */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold mb-4 text-gray-800">Details</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Client</label>
                <select value={client} onChange={e => setClient(e.target.value)} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-[var(--color-primary)] outline-none">
                  <option value="">Select a client...</option>
                  {clients.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Issue Date</label>
                  <input type="date" value={issueDate} onChange={e => setIssueDate(e.target.value)} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-[var(--color-primary)] outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                  <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-[var(--color-primary)] outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
                  <select value={lang} onChange={e => setLang(e.target.value)} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-[var(--color-primary)] outline-none">
                    {languages.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">GST Rate</label>
                  <select value={gstRate} onChange={e => setGstRate(Number(e.target.value))} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-[var(--color-primary)] outline-none">
                    <option value="0">0%</option>
                    <option value="5">5%</option>
                    <option value="12">12%</option>
                    <option value="18">18%</option>
                    <option value="28">28%</option>
                  </select>
                </div>
              </div>
              {gstRate > 0 && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={isInterState} onChange={e => setIsInterState(e.target.checked)} className="rounded text-[var(--color-primary)] focus:ring-[var(--color-primary)]" />
                  <span className="text-sm font-medium text-gray-700">Inter-State (IGST)</span>
                </label>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">Items</h2>
              {lang !== 'en' && (
                <button onClick={handleTranslate} disabled={isTranslating} className="flex items-center gap-1 text-sm bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-100 disabled:opacity-50">
                  <Languages className="w-4 h-4" />
                  {isTranslating ? "Translating..." : "AI Translate"}
                </button>
              )}
            </div>
            
            <div className="space-y-4">
              {items.map((item, idx) => (
                <div key={idx} className="flex flex-col gap-2 p-3 bg-gray-50 border border-gray-200 rounded-lg relative group">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1 space-y-2">
                      <input type="text" placeholder="Item description" value={item.descriptionOriginal} onChange={e => updateItem(idx, 'descriptionOriginal', e.target.value)} className="w-full border-b bg-transparent pb-1 outline-none focus:border-[var(--color-primary)] text-sm font-medium" />
                      {lang !== 'en' && (
                        <input type="text" placeholder="Translated text" value={item.descriptionTranslated || ''} onChange={e => updateItem(idx, 'descriptionTranslated', e.target.value)} className="w-full border-b bg-transparent pb-1 outline-none focus:border-[var(--color-primary)] text-sm text-gray-600" />
                      )}
                    </div>
                    <button onClick={() => removeItem(idx)} className="text-gray-400 hover:text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
                  </div>
                  <div className="flex gap-2">
                    <div className="w-20"><input type="number" min="1" value={item.quantity} onChange={e => updateItem(idx, 'quantity', Number(e.target.value))} className="w-full border rounded p-1.5 text-sm" placeholder="Qty" /></div>
                    <div className="w-20"><input type="text" value={item.unit} onChange={e => updateItem(idx, 'unit', e.target.value)} className="w-full border rounded p-1.5 text-sm" placeholder="Unit" /></div>
                    <div className="flex-1"><input type="number" min="0" value={item.rate} onChange={e => updateItem(idx, 'rate', Number(e.target.value))} className="w-full border rounded p-1.5 text-sm" placeholder="Rate" /></div>
                    <div className="flex-1 text-right pt-2 font-medium">₹{item.amount}</div>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={addItem} className="mt-4 w-full border-2 border-dashed border-gray-300 text-gray-500 rounded-lg py-2 flex items-center justify-center gap-2 hover:bg-gray-50 hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] transition">
              <Plus className="w-4 h-4" /> Add Line Item
            </button>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold mb-2 text-gray-800">Notes</h2>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-[var(--color-primary)] outline-none" rows="2" placeholder="Thank you for your business!"></textarea>
          </div>
          
          <button onClick={handleSave} className="w-full bg-[var(--color-primary)] text-white rounded-xl p-4 font-semibold text-lg hover:bg-teal-800 transition shadow-lg shadow-teal-900/20">
            Save & Generate Invoice
          </button>
        </div>

        {/* Live Preview */}
        <div className="hidden lg:block bg-gray-200 rounded-xl p-4 overflow-y-auto max-h-[85vh]">
          <div className="scale-[0.8] origin-top">
            <InvoiceDocument invoice={previewInvoice} profile={profile} client={selectedClient} />
          </div>
        </div>

      </div>
    </div>
  );
}
