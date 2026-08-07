import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export async function exportInvoiceToPDF(elementId, invoiceNumber) {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    // Wait for fonts to be ready so Indic scripts render correctly
    await document.fonts.ready;
    
    // Scale 2 for better resolution
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false
    });
    
    const imgData = canvas.toDataURL('image/jpeg', 1.0);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    
    const pdfWidth = pdf.internal.pageSize.getWidth();
    // A4 aspect ratio height based on canvas
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${invoiceNumber}.pdf`);
  } catch (error) {
    console.error("Failed to generate PDF:", error);
  }
}
