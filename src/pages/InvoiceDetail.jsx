import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { ArrowLeft, Download, Volume2, CheckCircle, Trash2, MessageSquare, Copy } from "lucide-react";
import InvoiceDocument from "../components/InvoiceDocument";
import { exportInvoiceToPDF } from "../lib/pdf";
import { speakInvoiceSummary } from "../lib/tts";
import { formatINR } from "../lib/currency";

export default function InvoiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const invoices = useQuery(api.invoices.list) || [];
  const profile = useQuery(api.users.current);
  const clients = useQuery(api.clients.list) || [];
  
  const markPaid = useMutation(api.invoices.markPaid);
  const removeInvoice = useMutation(api.invoices.remove);
  const generateReminder = useAction(api.ai.generateReminder);
  
  const [isExporting, setIsExporting] = useState(false);
  const [reminder, setReminder] = useState("");
  const [isGeneratingReminder, setIsGeneratingReminder] = useState(false);

  const invoice = invoices.find(i => i._id === id);
  if (!invoice) return <div className="p-8">Loading or not found...</div>;
  
  const client = clients.find(c => c._id === invoice.clientId);

  const handleExportPDF = async () => {
    setIsExporting(true);
    await exportInvoiceToPDF('invoice-document', invoice.invoiceNumber);
    setIsExporting(false);
  };

  const handleReadAloud = () => {
    speakInvoiceSummary(
      invoice.invoiceNumber, 
      invoice.clientName, 
      formatINR(invoice.total), 
      new Date(invoice.dueDate).toLocaleDateString(),
      invoice.language
    );
  };

  const handleMarkPaid = async () => {
    if (confirm("Mark this invoice as paid?")) {
      await markPaid({ id: invoice._id });
    }
  };

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this invoice?")) {
      await removeInvoice({ id: invoice._id });
      navigate("/invoices");
    }
  };

  const handleAIReminder = async () => {
    setIsGeneratingReminder(true);
    try {
      const res = await generateReminder({
        clientName: invoice.clientName,
        invoiceNumber: invoice.invoiceNumber,
        amount: invoice.total,
        dueDate: invoice.dueDate,
        language: invoice.language || "en"
      });
      setReminder(res.message);
    } catch (e) {
      alert("Failed to generate reminder: " + (e.data || e.message));
    } finally {
      setIsGeneratingReminder(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 bg-white rounded-full shadow-sm hover:bg-gray-50"><ArrowLeft className="w-5 h-5 text-gray-600" /></button>
          <h1 className="text-2xl font-bold text-gray-900">Invoice {invoice.invoiceNumber}</h1>
        </div>
        <div className="flex gap-2">
          {invoice.status !== 'paid' && (
            <button onClick={handleMarkPaid} className="bg-green-100 text-green-700 px-3 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-green-200 transition">
              <CheckCircle className="w-4 h-4" /> <span className="hidden sm:inline">Mark Paid</span>
            </button>
          )}
          <button onClick={handleDelete} className="bg-red-100 text-red-700 px-3 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-red-200 transition">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Actions Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <h2 className="font-semibold text-gray-800 mb-3">Actions</h2>
            <div className="space-y-3">
              <button onClick={handleExportPDF} disabled={isExporting} className="w-full bg-white border border-gray-200 text-gray-700 px-4 py-3 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-gray-50 transition">
                <Download className="w-5 h-5" />
                {isExporting ? "Generating PDF..." : "Download PDF"}
              </button>
              
              <button onClick={handleReadAloud} className="w-full bg-[var(--color-primary)] text-white px-4 py-3 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-teal-800 transition shadow-sm">
                <Volume2 className="w-5 h-5" />
                Read Aloud (TTS)
              </button>

              {invoice.status !== 'paid' && (
                <button onClick={handleAIReminder} disabled={isGeneratingReminder} className="w-full bg-[var(--color-saffron)] text-white px-4 py-3 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-orange-600 transition shadow-sm">
                  <MessageSquare className="w-5 h-5" />
                  {isGeneratingReminder ? "Drafting..." : "AI Payment Reminder"}
                </button>
              )}
            </div>
          </div>

          {reminder && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-blue-900">AI Reminder Draft</h3>
                <button onClick={() => navigator.clipboard.writeText(reminder)} className="text-blue-500 hover:text-blue-700">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-blue-800 whitespace-pre-wrap">{reminder}</p>
              <div className="mt-4 flex gap-2">
                <a href={`https://wa.me/${client?.phone || ''}?text=${encodeURIComponent(reminder)}`} target="_blank" rel="noreferrer" className="flex-1 bg-green-500 text-white text-center py-2 rounded-lg text-sm font-medium hover:bg-green-600">WhatsApp</a>
                <a href={`mailto:${client?.email || ''}?subject=Invoice ${invoice.invoiceNumber}&body=${encodeURIComponent(reminder)}`} className="flex-1 bg-blue-500 text-white text-center py-2 rounded-lg text-sm font-medium hover:bg-blue-600">Email</a>
              </div>
            </div>
          )}
        </div>

        {/* Invoice Document */}
        <div className="lg:col-span-2 overflow-x-auto bg-gray-200 rounded-xl p-4 flex justify-center">
          <div className="shadow-lg transform origin-top-left sm:origin-top w-[800px] shrink-0">
            <InvoiceDocument invoice={invoice} profile={profile} client={client} />
          </div>
        </div>

      </div>
    </div>
  );
}
