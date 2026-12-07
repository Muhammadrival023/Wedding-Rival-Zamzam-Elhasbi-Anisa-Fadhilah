/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CoupleInfo, TimelineTask, BudgetItem, Guest } from '../types/wedding';

export interface EmailPayload {
  recipient: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  trigger: 'deadline_warning' | 'payment_due' | 'monthly_report' | 'guest_rsvp' | 'manual_update';
}

export function formatRupiah(num: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function buildMonthlyReportEmail(
  couple: CoupleInfo,
  budgetItems: BudgetItem[],
  tasks: TimelineTask[],
  guests: Guest[]
): EmailPayload {
  const totalEstimated = budgetItems.reduce((acc, b) => acc + (b.actualCost || b.estimatedCost), 0);
  const totalPaid = budgetItems.reduce((acc, b) => acc + b.paidAmount, 0);
  const totalRemaining = totalEstimated - totalPaid;
  const absorptionRate = totalEstimated > 0 ? Math.round((totalPaid / totalEstimated) * 100) : 0;

  const totalPaxInvited = guests.reduce((acc, g) => acc + g.pax, 0);
  const totalPaxConfirmed = guests.filter(g => g.status === 'Hadir').reduce((acc, g) => acc + g.pax, 0);

  const completedTasks = tasks.filter(t => t.status === 'Selesai').length;
  const totalTasks = tasks.length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const subject = `[Bismillah Nikah] Laporan Bulanan Persiapan Pernikahan ${couple.groomName} & ${couple.brideName}`;

  const textContent = `
Assalamu'alaikum, ${couple.groomName} & ${couple.brideName},

Berikut laporan bulanan persiapan pernikahan kalian — anggaran, tamu, dan progres tugas, semuanya dalam satu rangkuman.

LAPORAN BULANAN PERSIAPAN PERNIKAHAN
Mempelai: ${couple.groomName} & ${couple.brideName}
Tanggal Pernikahan: ${couple.weddingDate} (${couple.weddingCity})

RINGKASAN ANGGARAN:
- Total Estimasi Biaya: ${formatRupiah(totalEstimated)}
- Total Terbayar (DP & Pelunasan): ${formatRupiah(totalPaid)} (${absorptionRate}%)
- Sisa Tagihan: ${formatRupiah(totalRemaining)}

STATUS DAFTAR TAMU:
- Total Undangan: ${guests.length} Entri (${totalPaxInvited} Pax)
- Konfirmasi Hadir: ${totalPaxConfirmed} Pax

PROGRES TIMELINE & MILESTONES:
- Progres Keseluruhan: ${progressPercent}% (${completedTasks} dari ${totalTasks} tugas selesai)

Semangat terus mempersiapkan hari bahagia kalian! Semoga Allah mudahkan setiap langkahnya sampai hari-H.

Salam hangat,
Bismillah Nikah
  `.trim();

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #fafaf9; margin: 0; padding: 24px; color: #1c1917; }
    .card { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e7e5e4; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .header { background: #1c1917; color: #ffffff; padding: 32px 28px; text-align: center; }
    .header h1 { margin: 0 0 8px; font-size: 24px; font-weight: 600; letter-spacing: -0.5px; }
    .header p { margin: 0; font-size: 14px; color: #d6d3d1; }
    .content { padding: 28px; }
    .section-title { font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: #78716c; margin-bottom: 12px; font-weight: 600; }
    .stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 24px; }
    .stat-box { background: #f5f5f4; border-radius: 10px; padding: 14px; }
    .stat-box .val { font-size: 18px; font-weight: 700; color: #0c0a09; }
    .stat-box .lbl { font-size: 12px; color: #78716c; margin-top: 4px; }
    .progress-bar-bg { background: #e7e5e4; border-radius: 99px; height: 8px; overflow: hidden; margin-top: 8px; }
    .progress-bar-fill { background: #059669; height: 100%; border-radius: 99px; }
    .footer { text-align: center; font-size: 12px; color: #a8a29e; padding: 20px; border-top: 1px solid #f5f5f4; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>💍 Bismillah Nikah</h1>
      <p>Laporan Bulanan Persiapan Pernikahan • ${couple.groomName} & ${couple.brideName}</p>
    </div>
    <div class="content">
      <div class="section-title">Ringkasan Finansial & Anggaran</div>
      <div class="stat-grid">
        <div class="stat-box">
          <div class="val">${formatRupiah(totalEstimated)}</div>
          <div class="lbl">Total Pagu Anggaran</div>
        </div>
        <div class="stat-box">
          <div class="val">${formatRupiah(totalPaid)}</div>
          <div class="lbl">Total Terbayar (${absorptionRate}%)</div>
        </div>
      </div>

      <div class="section-title">Status Tamu & Kehadiran</div>
      <div class="stat-grid">
        <div class="stat-box">
          <div class="val">${totalPaxInvited} Pax</div>
          <div class="lbl">Total Diundang</div>
        </div>
        <div class="stat-box">
          <div class="val" style="color: #059669;">${totalPaxConfirmed} Pax</div>
          <div class="lbl">Konfirmasi Hadir</div>
        </div>
      </div>

      <div class="section-title">Timeline & Kesiapan (${progressPercent}% Selesai)</div>
      <div class="progress-bar-bg">
        <div class="progress-bar-fill" style="width: ${progressPercent}%;"></div>
      </div>
      <p style="font-size: 13px; color: #57534e; margin-top: 12px;">
        ${completedTasks} dari ${totalTasks} tugas persiapan telah dituntaskan dengan baik.
      </p>
    </div>
    <div class="footer">
      Laporan ini dikirim untuk ${couple.groomName} & ${couple.brideName} 💍<br>
      BISMILLAH NIKAH • Teman persiapan pernikahan kalian
    </div>
  </div>
</body>
</html>
  `.trim();

  return {
    recipient: `${couple.groomEmail}, ${couple.brideEmail}`,
    subject,
    htmlContent,
    textContent,
    trigger: 'monthly_report',
  };
}

export function buildDeadlineAlertEmail(
  couple: CoupleInfo,
  urgentTasks: TimelineTask[]
): EmailPayload {
  const subject = `Pengingat lembut: ${urgentTasks.length} tugas persiapan menanti diselesaikan 💍`;

  const taskListText = urgentTasks.map((t, idx) => `${idx + 1}. ${t.title} (Jatuh Tempo: ${t.dueDate}, PIC: ${t.assignedTo})`).join('\n');

  const textContent = `
Assalamu'alaikum, ${couple.groomName} & ${couple.brideName},

Ada ${urgentTasks.length} tugas yang tenggatnya sudah dekat — yuk selesaikan bareng, satu per satu:

${taskListText}

Tidak perlu terburu-buru, yang penting jalan terus. Buka aplikasi untuk menandai tugas yang sudah selesai ya.

Salam hangat,
Bismillah Nikah Wedding Planner
  `.trim();

  const taskListHtml = urgentTasks.map(t => `
    <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 12px; margin-bottom: 8px;">
      <div style="font-weight: 600; font-size: 14px; color: #92400e;">${t.title}</div>
      <div style="font-size: 12px; color: #78350f; margin-top: 4px;">
        Tenggat Waktu: <b>${t.dueDate}</b> • Penanggung Jawab: <b>${t.assignedTo}</b>
      </div>
    </div>
  `).join('');

  const htmlContent = `
<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; background-color: #fafaf9; padding: 20px;">
  <div style="max-width: 540px; margin: 0 auto; background: #fff; border-radius: 12px; border: 1px solid #e7e5e4; padding: 24px;">
    <h2 style="color: #b45309; margin-top: 0;">Pengingat Lembut 💍</h2>
    <p style="color: #44403c; font-size: 14px;">
      Assalamu'alaikum, ${couple.groomName} & ${couple.brideName}, berikut adalah tugas yang tenggatnya sudah dekat — yuk selesaikan bareng, satu per satu:
    </p>
    ${taskListHtml}
    <p style="font-size: 13px; color: #78716c; margin-top: 20px;">
      Tidak perlu terburu-buru, yang penting jalan terus. Buka aplikasi Wedding Planner untuk menandai tugas yang sudah selesai ya.
    </p>
  </div>
</body>
</html>
  `.trim();

  return {
    recipient: `${couple.groomEmail}, ${couple.brideEmail}`,
    subject,
    htmlContent,
    textContent,
    trigger: 'deadline_warning',
  };
}

export function buildPaymentDueEmail(
  couple: CoupleInfo,
  pendingPayments: BudgetItem[]
): EmailPayload {
  const totalSisa = pendingPayments.reduce(
    (acc, b) => acc + ((b.actualCost || b.estimatedCost) - b.paidAmount),
    0
  );

  const itemListText = pendingPayments
    .map(
      (b, idx) =>
        `${idx + 1}. ${b.name} (${b.category}) — Sisa ${formatRupiah((b.actualCost || b.estimatedCost) - b.paidAmount)} (Jatuh Tempo: ${b.dueDate}, Status: ${b.status})`
    )
    .join('\n');

  const subject = `Pengingat lembut: ${pendingPayments.length} pembayaran vendor menanti dilunasi 💍`;

  const textContent = `
Assalamu'alaikum, ${couple.groomName} & ${couple.brideName},

Ada ${pendingPayments.length} pembayaran vendor yang belum lunas, total sisa ${formatRupiah(totalSisa)}:

${itemListText}

Yuk dijadwalkan pelunasannya satu per satu, supaya tidak ada yang terlewat menjelang hari-H.

Salam hangat,
Bismillah Nikah Wedding Planner
  `.trim();

  const itemListHtml = pendingPayments
    .map(
      (b) => `
    <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 12px; margin-bottom: 8px;">
      <div style="font-weight: 600; font-size: 14px; color: #92400e;">${b.name}</div>
      <div style="font-size: 12px; color: #78350f; margin-top: 4px;">
        Sisa: <b>${formatRupiah((b.actualCost || b.estimatedCost) - b.paidAmount)}</b> • Jatuh Tempo: <b>${b.dueDate}</b> • Status: <b>${b.status}</b>
      </div>
    </div>
  `
    )
    .join('');

  const htmlContent = `
<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; background-color: #fafaf9; padding: 20px;">
  <div style="max-width: 540px; margin: 0 auto; background: #fff; border-radius: 12px; border: 1px solid #e7e5e4; padding: 24px;">
    <h2 style="color: #b45309; margin-top: 0;">Pengingat Pembayaran 💍</h2>
    <p style="color: #44403c; font-size: 14px;">
      Assalamu'alaikum, ${couple.groomName} & ${couple.brideName}, berikut ${pendingPayments.length} pembayaran vendor yang belum lunas (total sisa <b>${formatRupiah(totalSisa)}</b>):
    </p>
    ${itemListHtml}
    <p style="font-size: 13px; color: #78716c; margin-top: 20px;">
      Yuk dijadwalkan pelunasannya satu per satu. Buka aplikasi Wedding Planner untuk memperbarui status pembayaran setelah lunas.
    </p>
  </div>
</body>
</html>
  `.trim();

  return {
    recipient: `${couple.groomEmail}, ${couple.brideEmail}`,
    subject,
    htmlContent,
    textContent,
    trigger: 'payment_due',
  };
}

export function openMailtoClient(payload: EmailPayload): void {
  const mailtoUrl = `mailto:${encodeURIComponent(payload.recipient)}?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(payload.textContent)}`;
  window.location.href = mailtoUrl;
}
