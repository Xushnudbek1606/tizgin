// Generates and downloads a crisp 1200x820 official GovTech PNG Certificate
export function downloadCertificatePng({ title, subtitle, badgeColor, id }, citizenName, totalPoints) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 820;
  const ctx = canvas.getContext('2d');

  // Background
  const grad = ctx.createLinearGradient(0, 0, 1200, 820);
  grad.addColorStop(0, '#f8fafc');
  grad.addColorStop(1, '#eef2ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 820);

  // Outer Navy Frame
  ctx.strokeStyle = '#0B2545';
  ctx.lineWidth = 18;
  ctx.strokeRect(28, 28, 1144, 764);

  // Inner Accent Frame
  ctx.strokeStyle = badgeColor || '#2563EB';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, 1104, 724);

  // Top Header Ribbon
  ctx.fillStyle = '#0B2545';
  ctx.fillRect(380, 92, 440, 44);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('«TIZGIN» JAMOATCHILIK NAZORATI PLATFORMASI', 600, 120);

  // Subtitle Label
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('RASMIY RAQAMLI SERTIFIKAT', 600, 185);

  // Main Certificate Badge Title
  ctx.fillStyle = badgeColor || '#1E3A8A';
  ctx.font = '900 54px sans-serif';
  ctx.fillText(`«${title.toUpperCase()}»`, 600, 265);

  // Presented to
  ctx.fillStyle = '#64748b';
  ctx.font = 'italic 22px serif';
  ctx.fillText('Ushbu faxriy maqom quyidagi faol fuqaroga taqdim etildi:', 600, 335);

  // Citizen Name
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 48px serif';
  ctx.fillText(citizenName || 'Faol fuqaro', 600, 405);

  // Underline under name
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(280, 425);
  ctx.lineTo(920, 425);
  ctx.stroke();

  // Description wrapped in two clean lines
  ctx.fillStyle = '#334155';
  ctx.font = '22px sans-serif';
  const words = subtitle.split(' ');
  const mid = Math.ceil(words.length / 2);
  ctx.fillText(words.slice(0, mid).join(' '), 600, 480);
  ctx.fillText(words.slice(mid).join(' '), 600, 514);

  // Stats Pill
  ctx.fillStyle = '#ecfdf5';
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 2;
  ctx.fillRect(420, 550, 360, 48);
  ctx.strokeRect(420, 550, 360, 48);
  ctx.fillStyle = '#065f46';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`Yigʻilgan jami reyting: ${totalPoints} ball`, 600, 581);

  // Footer Metadata (Left, Center Seal, Right)
  const serial = `${id}-${new Date().getFullYear()}-UZ`;
  const dateStr = new Date().toLocaleDateString('uz-UZ');

  ctx.textAlign = 'left';
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`Sertifikat ID: ${serial}`, 105, 695);
  ctx.fillText(`Berilgan sana: ${dateStr}`, 105, 723);

  // Center Seal Circle
  ctx.beginPath();
  ctx.arc(600, 695, 44, 0, Math.PI * 2);
  ctx.fillStyle = '#0B2545';
  ctx.fill();
  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('TIZGIN', 600, 692);
  ctx.font = '11px sans-serif';
  ctx.fillText('TASDIQLANGAN', 600, 709);

  // Right Pseudo-QR Verification Box
  ctx.fillStyle = '#0f172a';
  const qx = 1005;
  const qy = 650;
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      if ((r + c) % 2 === 0 || (r === 0 && c < 3) || (c === 5 && r > 2)) {
        ctx.fillRect(qx + c * 12, qy + r * 12, 10, 10);
      }
    }
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748b';
  ctx.font = '13px sans-serif';
  ctx.fillText('Raqamli reyestr tasdigʻi', 1078, 742);

  const link = document.createElement('a');
  link.download = `Tizgin_Sertifikat_${title.replace(/\s+/g, '_')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
