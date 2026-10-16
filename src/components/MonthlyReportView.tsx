/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useWedding } from '../context/WeddingContext';
import { formatRupiah } from '../services/emailService';
import { exportBudgetCsv, exportGuestsCsv } from '../services/exportService';
import {
  Printer,
  Mail,
  Download,
  Calendar,
  CheckCircle2,
  Clock,
  Wallet,
  Users,
} from 'lucide-react';

interface MonthlyReportViewProps {
  onOpenEmailModal: (trigger?: 'monthly_report') => void;
}

export const MonthlyReportView: React.FC<MonthlyReportViewProps> = ({ onOpenEmailModal }) => {
  const { couple, budgetItems, timelineTasks, guests } = useWedding();

  const currentDate = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const weddingDateFormatted = new Date(couple.weddingDate).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Financial calculations
  const totalEstimated = budgetItems.reduce((acc, b) => acc + (b.actualCost || b.estimatedCost), 0);
  const totalPaid = budgetItems.reduce((acc, b) => acc + b.paidAmount, 0);
  const totalRemaining = totalEstimated - totalPaid;
  const absorptionRate = totalEstimated > 0 ? Math.round((totalPaid / totalEstimated) * 100) : 0;

  // Guest calculations
  const totalPax = guests.reduce((acc, g) => acc + g.pax, 0);
  const hadirPax = guests.filter((g) => g.status === 'Hadir').reduce((acc, g) => acc + g.pax, 0);
  const pendingPax = guests.filter((g) => g.status === 'Belum Konfirmasi').reduce((acc, g) => acc + g.pax, 0);

  // Timeline calculations
  const completedTasks = timelineTasks.filter((t) => t.status === 'Selesai');
  const pendingTasks = timelineTasks.filter((t) => t.status !== 'Selesai');
  const progressPercent =
    timelineTasks.length > 0 ? Math.round((completedTasks.length / timelineTasks.length) * 100) : 0;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Action Toolbar (Hidden in print) */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
        <div>
          <h2 className="font-serif text-lg font-bold text-stone-900">
            Laporan Eksekutif Bulanan Pernikahan
          </h2>
          <p className="text-xs text-stone-500">
            Dokumen rangkuman resmi keuangan, progres milestone, dan konfirmasi tamu
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onOpenEmailModal('monthly_report')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-stone-600" />
            Kirim ke Email Pasangan
          </button>
          <button
            onClick={() => exportBudgetCsv(budgetItems)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-stone-600" />
            Unduh Data CSV
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-stone-900 hover:bg-stone-800 rounded-lg transition-colors shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak / Simpan PDF
          </button>
        </div>
      </div>

      {/* Printable Report Canvas */}
      <div className="bg-white p-6 sm:p-10 rounded-2xl border border-stone-200 shadow-sm max-w-4xl mx-auto text-stone-900 space-y-8 print:border-none print:shadow-none print:p-0">
        {/* Report Document Header */}
        <div className="border-b-2 border-stone-900 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono tracking-widest uppercase text-stone-500">
              Dokumen Resmi Laporan Berkala
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-stone-900 mt-1">
              Bismillah Nikah — Laporan Bulanan
            </h1>
            <div className="text-sm font-medium text-stone-700 mt-1">
              Pernikahan {couple.groomName} & {couple.brideName}
            </div>
          </div>

          <div className="text-right text-xs text-stone-600 font-mono space-y-0.5">
            <div>Tanggal Rilis: {currentDate}</div>
            <div>Hari-H: {weddingDateFormatted}</div>
            <div>Lokasi: {couple.weddingVenue}, {couple.weddingCity}</div>
          </div>
        </div>

        {/* Section 1: Ringkasan Finansial & Anggaran */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-stone-200 pb-2">
            <h3 className="font-serif text-base font-bold text-stone-900 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-stone-600" />
              1. Ringkasan Keuangan & Serapan Anggaran
            </h3>
            <span className="text-xs font-mono text-stone-500">
              Skenario: <strong className="capitalize text-stone-900">{couple.budgetScenario}</strong>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl">
              <div className="text-[11px] text-stone-500">Total Pagu Anggaran</div>
              <div className="font-mono text-base font-bold text-stone-900 mt-1">
                {formatRupiah(couple.targetBudget)}
              </div>
            </div>
            <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl">
              <div className="text-[11px] text-stone-500">Total Estimasi Vendor</div>
              <div className="font-mono text-base font-bold text-stone-900 mt-1">
                {formatRupiah(totalEstimated)}
              </div>
            </div>
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
              <div className="text-[11px] text-emerald-800">Realisasi / DP Terbayar</div>
              <div className="font-mono text-base font-bold text-emerald-900 mt-1">
                {formatRupiah(totalPaid)} ({absorptionRate}%)
              </div>
            </div>
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <div className="text-[11px] text-amber-800">Sisa Pelunasan Wajib</div>
              <div className="font-mono text-base font-bold text-amber-900 mt-1">
                {formatRupiah(totalRemaining)}
              </div>
            </div>
          </div>

          {/* Pos Anggaran Table Preview */}
          <div className="border border-stone-200 rounded-xl overflow-hidden mt-3">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-100 text-stone-700 font-semibold border-b border-stone-200">
                <tr>
                  <th className="py-2.5 px-3">Kategori</th>
                  <th className="py-2.5 px-3">Nama Pos & Vendor</th>
                  <th className="py-2.5 px-3 text-right">Biaya (Rp)</th>
                  <th className="py-2.5 px-3 text-right">Terbayar (Rp)</th>
                  <th className="py-2.5 px-3 text-right">Sisa (Rp)</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {budgetItems.slice(0, 6).map((b) => {
                  const sisa = (b.actualCost || b.estimatedCost) - b.paidAmount;
                  return (
                    <tr key={b.id}>
                      <td className="py-2 px-3 text-stone-600">{b.category}</td>
                      <td className="py-2 px-3 font-medium text-stone-900">{b.name}</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">
                        {formatRupiah(b.actualCost || b.estimatedCost)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-emerald-800 tabular-nums">
                        {formatRupiah(b.paidAmount)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-amber-900 tabular-nums">
                        {formatRupiah(sisa)}
                      </td>
                      <td className="py-2 px-3">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-100 text-stone-700">
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 2: Status Tamu & Konsumsi Katering */}
        <div className="space-y-4 break-inside-avoid">
          <div className="flex items-center justify-between border-b border-stone-200 pb-2">
            <h3 className="font-serif text-base font-bold text-stone-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-stone-600" />
              2. Status Daftar Tamu & Estimasi Konsumsi
            </h3>
            <span className="text-xs font-mono text-stone-500">
              Total Entri: {guests.length} Undangan
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl text-center">
              <div className="text-[11px] text-stone-500">Total Diundang</div>
              <div className="font-mono text-xl font-bold text-stone-900 mt-1">{totalPax} Pax</div>
            </div>
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
              <div className="text-[11px] text-emerald-800">Terkonfirmasi Hadir</div>
              <div className="font-mono text-xl font-bold text-emerald-900 mt-1">{hadirPax} Pax</div>
            </div>
            <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl text-center">
              <div className="text-[11px] text-stone-500">Menunggu Respon</div>
              <div className="font-mono text-xl font-bold text-stone-700 mt-1">{pendingPax} Pax</div>
            </div>
          </div>
        </div>

        {/* Section 3: Progres Roadmap & Timeline */}
        <div className="space-y-4 break-inside-avoid">
          <div className="flex items-center justify-between border-b border-stone-200 pb-2">
            <h3 className="font-serif text-base font-bold text-stone-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-stone-600" />
              3. Capaian Milestone & Agenda Bulan Mendatang
            </h3>
            <span className="text-xs font-mono text-stone-500">
              {progressPercent}% Persiapan Tuntas
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Completed */}
            <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-2">
              <div className="text-xs font-semibold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Milestone Yang Telah Selesai ({completedTasks.length})
              </div>
              <ul className="text-xs text-stone-700 space-y-1 list-disc pl-4">
                {completedTasks.slice(0, 4).map((t) => (
                  <li key={t.id}>
                    <strong>{t.title}</strong> — PIC: {t.assignedTo}
                  </li>
                ))}
              </ul>
            </div>

            {/* Pending */}
            <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2">
              <div className="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                Agenda Prioritas Berikutnya ({pendingTasks.length})
              </div>
              <ul className="text-xs text-stone-700 space-y-1 list-disc pl-4">
                {pendingTasks.slice(0, 4).map((t) => (
                  <li key={t.id}>
                    <strong>{t.title}</strong> (Tenggat: {t.dueDate})
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Signature Box (For printing & archive) */}
        <div className="pt-10 border-t border-stone-200 grid grid-cols-2 gap-8 text-center text-xs break-inside-avoid">
          <div className="space-y-16">
            <div className="text-stone-500">Calon Pengantin Pria</div>
            <div className="font-serif font-bold text-stone-900 border-t border-stone-400 pt-2 inline-block min-w-[160px]">
              {couple.groomName}
            </div>
          </div>
          <div className="space-y-16">
            <div className="text-stone-500">Calon Pengantin Wanita</div>
            <div className="font-serif font-bold text-stone-900 border-t border-stone-400 pt-2 inline-block min-w-[160px]">
              {couple.brideName}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
