import { useState, useRef } from "react";
import { useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Upload, Camera, FileCheck, CheckCircle2, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatINR } from "../lib/currency";

export default function Scan() {
  const navigate = useNavigate();
  const scanReceipt = useAction(api.ai.scanReceipt);
  const saveReceipt = useMutation(api.receipts.save);
  
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(selected);
      setResult(null);
      setError("");
    }
  };

  const handleScan = async () => {
    if (!file) return;
    setIsScanning(true);
    setError("");
    try {
      const base64Parts = preview.split(',');
      const mimeType = base64Parts[0].match(/:(.*?);/)[1];
      const base64Data = base64Parts[1];

      const res = await scanReceipt({ base64Image: base64Data, mimeType });
      setResult(res);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to parse receipt. Please try again with a clearer image.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    try {
      await saveReceipt({
        vendorName: result.vendorName,
        receiptDate: result.date ? new Date(result.date).getTime() : undefined,
        gstin: result.gstin,
        totalAmount: result.totalAmount,
        taxAmount: result.taxAmount,
        lineItems: result.lineItems || [],
        confidenceScore: result.confidenceScore
      });
      alert("Receipt saved to expenses/history successfully!");
      navigate('/');
    } catch (err) {
      alert("Failed to save: " + err.message);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Scan Receipt</h1>
        <p className="text-gray-500 mt-1">Upload a vendor bill or receipt to automatically extract details using AI.</p>
      </div>

      {!result && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-teal-200 rounded-xl bg-teal-50/50 p-8 text-center cursor-pointer hover:bg-teal-50 transition flex flex-col items-center justify-center min-h-[300px]"
          >
            {preview ? (
              <img src={preview} alt="Preview" className="max-h-[250px] object-contain rounded" />
            ) : (
              <>
                <Camera className="w-16 h-16 text-teal-300 mb-4" />
                <h3 className="text-lg font-semibold text-gray-700">Tap to upload or take photo</h3>
                <p className="text-gray-500 text-sm mt-1">Supports JPG, PNG (Max 5MB)</p>
              </>
            )}
            <input 
              type="file" 
              accept="image/*" 
              capture="environment" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleFileChange}
            />
          </div>

          {preview && (
            <div className="mt-6 flex gap-3">
              <button 
                onClick={() => { setFile(null); setPreview(null); }}
                className="flex-1 py-3 px-4 rounded-lg font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition"
              >
                Clear
              </button>
              <button 
                onClick={handleScan}
                disabled={isScanning}
                className="flex-[2] py-3 px-4 rounded-lg font-medium text-white bg-[var(--color-primary)] hover:bg-teal-800 transition shadow-md disabled:opacity-70 flex items-center justify-center gap-2"
              >
                {isScanning ? (
                  <>Scanning with AI...</>
                ) : (
                  <><FileCheck className="w-5 h-5" /> Extract Data</>
                )}
              </button>
            </div>
          )}
          
          {error && (
            <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-lg flex items-start gap-3 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p>{error}</p>
            </div>
          )}
        </div>
      )}

      {result && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-green-50 border-b border-green-100 p-4 flex justify-between items-center">
            <div className="flex items-center gap-2 text-green-700 font-semibold">
              <CheckCircle2 className="w-5 h-5" /> Data Extracted Successfully
            </div>
            <div className="text-sm font-medium text-green-600 bg-green-100 px-2 py-1 rounded">
              Confidence: {Math.round(result.confidenceScore * 100)}%
            </div>
          </div>
          
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase">Vendor Name</label>
                <div className="font-medium text-gray-900 border-b border-gray-200 py-2">{result.vendorName || 'Not found'}</div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase">Date</label>
                  <div className="font-medium text-gray-900 border-b border-gray-200 py-2">
                    {result.date ? new Date(result.date).toLocaleDateString() : 'Not found'}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase">GSTIN</label>
                  <div className="font-medium text-gray-900 border-b border-gray-200 py-2">{result.gstin || 'N/A'}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase">Tax Amount</label>
                  <div className="font-medium text-gray-900 border-b border-gray-200 py-2">{formatINR(result.taxAmount)}</div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase">Total Amount</label>
                  <div className="font-bold text-lg text-gray-900 border-b border-gray-200 py-2">{formatINR(result.totalAmount)}</div>
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Extracted Items</label>
              <div className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 text-gray-600">
                    <tr>
                      <th className="py-2 px-3 text-left font-medium">Item</th>
                      <th className="py-2 px-3 text-right font-medium">Qty</th>
                      <th className="py-2 px-3 text-right font-medium">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {result.lineItems?.length > 0 ? result.lineItems.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-2 px-3">{item.description}</td>
                        <td className="py-2 px-3 text-right">{item.quantity}</td>
                        <td className="py-2 px-3 text-right">{item.price}</td>
                      </tr>
                    )) : (
                      <tr><td colSpan="3" className="py-4 text-center text-gray-400">No line items found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          
          <div className="p-6 bg-gray-50 border-t border-gray-100 flex gap-3">
            <button onClick={() => setResult(null)} className="flex-1 py-3 px-4 rounded-lg font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 transition">
              Discard & Scan Again
            </button>
            <button onClick={handleSave} className="flex-1 py-3 px-4 rounded-lg font-medium text-white bg-[var(--color-primary)] hover:bg-teal-800 transition shadow-md">
              Save Receipt Record
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
