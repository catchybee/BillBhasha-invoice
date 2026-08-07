export const ttsLocales = {
  en: "en-IN",
  hi: "hi-IN",
  gu: "gu-IN",
  bn: "bn-IN",
  mr: "mr-IN",
  ta: "ta-IN",
  te: "te-IN",
  kn: "kn-IN"
};

const ttsTemplates = {
  en: (inv, client, total, date) => `Invoice ${inv}. Bill To: ${client}. Total: ${total}. Due date: ${date}.`,
  hi: (inv, client, total, date) => `इनवॉइस ${inv}. ग्राहक: ${client}. कुल राशि: ${total}. देय तिथि: ${date}.`,
  gu: (inv, client, total, date) => `ઇનવોઇસ ${inv}. ગ્રાહક: ${client}. કુલ રકમ: ${total}. નિયત તારીખ: ${date}.`,
  bn: (inv, client, total, date) => `ইনভয়েস ${inv}. গ্রাহক: ${client}. মোট পরিমাণ: ${total}. শেষ তারিখ: ${date}.`,
  mr: (inv, client, total, date) => `इनव्हॉइस ${inv}. ग्राहक: ${client}. एकूण रक्कम: ${total}. देय तारीख: ${date}.`,
  ta: (inv, client, total, date) => `விலைப்பட்டியல் ${inv}. வாடிக்கையாளர்: ${client}. மொத்த தொகை: ${total}. தேதி: ${date}.`,
  te: (inv, client, total, date) => `ఇన్‌వాయిస్ ${inv}. కస్టమర్: ${client}. మొత్తం: ${total}. గడువు తేదీ: ${date}.`,
  kn: (inv, client, total, date) => `ಇನ್‌ವಾಯ್ಸ್ ${inv}. ಗ್ರಾಹಕ: ${client}. ಒಟ್ಟು ಮೊತ್ತ: ${total}. ಅಂತಿಮ ದಿನಾಂಕ: ${date}.`
};

export function speakInvoiceSummary(invoiceNumber, clientName, totalAmount, dueDateStr, langCode = "en") {
  if (!('speechSynthesis' in window)) return;
  
  window.speechSynthesis.cancel();
  
  const locale = ttsLocales[langCode] || "en-IN";
  const getTemplate = ttsTemplates[langCode] || ttsTemplates["en"];
  const text = getTemplate(invoiceNumber, clientName, totalAmount, dueDateStr);
  
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = locale;
  utterance.rate = 0.95;
  
  const voices = window.speechSynthesis.getVoices();
  const localeVoices = voices.filter(v => v.lang === locale);
  if (localeVoices.length > 0) {
    utterance.voice = localeVoices[0];
  }
  
  window.speechSynthesis.speak(utterance);
}
