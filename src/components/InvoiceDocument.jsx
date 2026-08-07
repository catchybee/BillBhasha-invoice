import { languages } from "../lib/languages";
import { invoiceLabels } from "../lib/invoiceLabels";
import { formatINR } from "../lib/currency";

export default function InvoiceDocument({ invoice, profile, client }) {
  if (!invoice) return null;
  
  const lang = invoice.language || "en";
  const labels = invoiceLabels[lang] || invoiceLabels["en"];
  const fontClass = languages.find(l => l.code === lang)?.fontClass || "font-sans";

  return (
    <div id="invoice-document" className={`bg-white p-8 sm:p-12 text-gray-900 ${fontClass} relative w-full mx-auto`} style={{ minHeight: '1000px', maxWidth: '800px' }}>
      
      {/* Watermarks */}
      {invoice.status === 'paid' && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-[120px] font-bold text-green-500 opacity-10 pointer-events-none rotate-[-45deg] whitespace-nowrap">
          {labels.paid}
        </div>
      )}
      {invoice.status === 'overdue' && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-[120px] font-bold text-red-500 opacity-10 pointer-events-none rotate-[-45deg] whitespace-nowrap">
          {labels.overdue}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-start mb-12 border-b-2 border-gray-100 pb-8">
        <div>
          <h1 className="text-4xl font-bold text-[var(--color-primary)] uppercase tracking-wider mb-2">{labels.invoice}</h1>
          <p className="text-gray-500 font-medium"># {invoice.invoiceNumber}</p>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-bold text-gray-900">{profile?.businessName || "Your Business Name"}</h2>
          <p className="text-gray-600 mt-1">{profile?.ownerName}</p>
          {profile?.gstin && <p className="text-sm text-gray-500 mt-1">GSTIN: {profile.gstin}</p>}
          {profile?.stateCode && <p className="text-sm text-gray-500">State Code: {profile.stateCode}</p>}
        </div>
      </div>

      {/* Info row */}
      <div className="flex justify-between mb-10">
        <div>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">{labels.billTo}</h3>
          <p className="font-bold text-lg">{client?.name || invoice.clientName}</p>
          {client?.address && <p className="text-gray-600 whitespace-pre-wrap text-sm mt-1 max-w-[200px]">{client.address}</p>}
          {client?.gstin && <p className="text-sm text-gray-500 mt-1">GSTIN: {client.gstin}</p>}
          {client?.stateCode && <p className="text-sm text-gray-500">State Code: {client.stateCode}</p>}
        </div>
        <div className="text-right flex flex-col gap-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">{labels.date}</h3>
            <p className="font-medium">{new Date(invoice.issueDate).toLocaleDateString()}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">{labels.dueDate}</h3>
            <p className="font-medium">{new Date(invoice.dueDate).toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <table className="w-full mb-8">
        <thead>
          <tr className="border-b-2 border-gray-200">
            <th className="py-3 text-left font-semibold text-gray-600">{labels.description}</th>
            <th className="py-3 text-right font-semibold text-gray-600">{labels.qty}</th>
            <th className="py-3 text-right font-semibold text-gray-600">{labels.rate}</th>
            <th className="py-3 text-right font-semibold text-gray-600">{labels.amount}</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items?.map((item, i) => (
            <tr key={i} className="border-b border-gray-100 last:border-0">
              <td className="py-4 pr-4">
                {item.descriptionTranslated || item.descriptionOriginal}
              </td>
              <td className="py-4 text-right tabular-nums">{item.quantity} <span className="text-xs text-gray-500">{item.unit}</span></td>
              <td className="py-4 text-right tabular-nums">{formatINR(item.rate)}</td>
              <td className="py-4 text-right font-medium tabular-nums">{formatINR(item.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end pt-6 border-t-2 border-gray-200">
        <div className="w-64 space-y-3">
          <div className="flex justify-between text-gray-600">
            <span>{labels.subtotal}</span>
            <span className="tabular-nums">{formatINR(invoice.subtotal)}</span>
          </div>
          
          {invoice.gstRate > 0 && (
            invoice.isInterState ? (
              <div className="flex justify-between text-gray-600">
                <span>{labels.igst} ({invoice.gstRate}%)</span>
                <span className="tabular-nums">{formatINR(invoice.igst)}</span>
              </div>
            ) : (
              <>
                <div className="flex justify-between text-gray-600">
                  <span>{labels.cgst} ({invoice.gstRate/2}%)</span>
                  <span className="tabular-nums">{formatINR(invoice.cgst)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>{labels.sgst} ({invoice.gstRate/2}%)</span>
                  <span className="tabular-nums">{formatINR(invoice.sgst)}</span>
                </div>
              </>
            )
          )}
          
          <div className="flex justify-between items-center border-t border-gray-200 pt-3 mt-3">
            <span className="font-bold text-lg text-gray-900">{labels.total}</span>
            <span className="font-bold text-xl text-[var(--color-primary)] tabular-nums">{formatINR(invoice.total)}</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {invoice.notes && (
        <div className="mt-12 pt-8 border-t border-gray-100">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">{labels.notes}</h3>
          <p className="text-gray-600 whitespace-pre-wrap text-sm">{invoice.notes}</p>
        </div>
      )}
    </div>
  );
}
