import { jsPDF } from 'jspdf';
import type { ConfigState } from '../types';
import { CONFIG } from '../config';

const LABELS: Record<'frame' | 'seat' | 'rim', string> = {
  frame: 'Çerçeve Rengi',
  seat:  'Oturma & Sırtlık',
  rim:   'Jant Rengi',
};

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

interface Options {
  config: ConfigState;
  screenshotDataUrl: string | null;
}

export function generateConfigPdf({ config, screenshotDataUrl }: Options): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 40;

  // ── Header background
  doc.setFillColor(13, 20, 22);
  doc.rect(0, 0, pageW, 90, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('TAYAMED', margin, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(163, 176, 179);
  doc.text('3D YAPILANDIRICI — ÖZET', margin, 60);

  // Date — top right
  const dateStr = new Date().toLocaleDateString('tr-TR', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
  doc.setFontSize(9);
  doc.text(dateStr, pageW - margin, 60, { align: 'right' });

  // ── Screenshot
  let y = 120;
  if (screenshotDataUrl) {
    const imgW = pageW - margin * 2;
    const imgH = imgW * 0.55;
    doc.setFillColor(232, 241, 241);
    doc.roundedRect(margin, y, imgW, imgH, 6, 6, 'F');
    try {
      doc.addImage(screenshotDataUrl, 'PNG', margin, y, imgW, imgH, undefined, 'FAST');
    } catch {
      // ignore — fallback is the background block
    }
    y += imgH + 24;
  }

  // ── Section title
  doc.setTextColor(13, 20, 22);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Yapılandırma Detayları', margin, y);
  y += 14;
  doc.setDrawColor(61, 147, 163);
  doc.setLineWidth(1.5);
  doc.line(margin, y, margin + 60, y);
  y += 18;

  // ── Config rows
  const rowH = 32;
  const swatchSize = 18;

  const rows: { label: string; hex?: string; value: string }[] = [
    { label: LABELS.frame, hex: config.frame, value: CONFIG.names[config.frame] ?? config.frame },
    { label: LABELS.seat,  hex: config.seat,  value: CONFIG.names[config.seat]  ?? config.seat  },
    { label: LABELS.rim,   hex: config.rim,   value: CONFIG.names[config.rim]   ?? config.rim   },
    { label: 'Malzeme Tipi', value: CONFIG.materials[config.material].label },
  ];

  rows.forEach((row, i) => {
    if (i % 2 === 0) {
      doc.setFillColor(245, 247, 248);
      doc.roundedRect(margin, y - 8, pageW - margin * 2, rowH, 4, 4, 'F');
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(124, 139, 142);
    doc.text(row.label.toUpperCase(), margin + 14, y + 8);

    const valueX = pageW - margin - 14;
    if (row.hex) {
      const [r, g, b] = hexToRgb(row.hex);
      const swatchX = valueX - swatchSize;
      doc.setFillColor(r, g, b);
      doc.setDrawColor(200, 206, 208);
      doc.roundedRect(swatchX, y - 4, swatchSize, swatchSize, 3, 3, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(13, 20, 22);
      doc.text(row.value, swatchX - 8, y + 8, { align: 'right' });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(124, 139, 142);
      doc.text(row.hex.toUpperCase(), swatchX - 8, y + 20, { align: 'right' });
    } else {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(13, 20, 22);
      doc.text(row.value, valueX, y + 8, { align: 'right' });
    }

    y += rowH;
  });

  // ── Footer
  const footerY = pageH - 36;
  doc.setDrawColor(220, 226, 228);
  doc.setLineWidth(0.5);
  doc.line(margin, footerY, pageW - margin, footerY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(124, 139, 142);
  doc.text(
    'Bu belge bir demo yapılandırıcıdan oluşturulmuştur. Gerçek ürün için bizimle iletişime geçin.',
    margin,
    footerY + 16,
  );
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(61, 147, 163);
  doc.text('info@tayamed.com', pageW - margin, footerY + 16, { align: 'right' });

  // ── Save
  const stamp = new Date().toISOString().slice(0, 10);
  doc.save(`tayamed-yapilandirma-${stamp}.pdf`);
}
