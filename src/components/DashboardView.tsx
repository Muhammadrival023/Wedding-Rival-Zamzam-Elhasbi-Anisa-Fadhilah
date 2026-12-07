/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useWedding } from '../context/WeddingContext';
import { formatRupiah } from '../services/emailService';
import { generateAllTasksIcs, downloadIcsFile } from '../services/calendarExport';
import {
  Calendar,
  Users,
  Wallet,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  Plus,
  Mail,
  CalendarCheck,
  ExternalLink,
} from 'lucide-react';

interface DashboardViewProps {
  onNavigateTab: (tab: string) => void;
  onOpenEmailModal: (trigger?: 'deadline_warning' | 'payment_due' | 'monthly_report') => void;
  onOpenAddGuest: () => void;
  onOpenAddBudget: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigateTab,
  onOpenEmailModal,
  onOpenAddGuest,
  onOpenAddBudget,
}) => {
  const {
    couple,
    guests,
    budgetItems,
    timelineTasks,
    urgentTasks,
    activities,
    toggleTaskStatus,
  } = useWedding();

  // Metrics
  const totalEstimatedCost = budgetItems.reduce(
    (acc, b) => acc + (b.actualCost || b.estimatedCost),
    0
  );
  const totalPaidCost = budgetItems.reduce((acc, b) => acc + b.paidAmount, 0);
  const totalRemainingCost = totalEstimatedCost - totalPaidCost;
  const budgetAbsorptionRate =
    totalEstimatedCost > 0 ? Math.round((totalPaidCost / totalEstimatedCost) * 100) : 0;

  const totalPax = guests.reduce((acc, g) => acc + g.pax, 0);
  const confirmedPax = guests
    .filter((g) => g.status === 'Hadir')
    .reduce((acc, g) => acc + g.pax, 0);

  const completedTasks = timelineTasks.filter((t) => t.status === 'Selesai').length;
  const totalTasks = timelineTasks.length;
  const progressPercent =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleExportAllCalendar = () => {
    const ics = generateAllTasksIcs(timelineTasks, couple);
    downloadIcsFile(ics, `Agenda_Nikah_${couple.groomName}_dan_${couple.brideName}`);
  };

  return (
    <div className="space-y-6">
      {/* Alert Banner if any task is approaching deadline */}
      {urgentTasks.length > 0 && (
        <div className="bg-amber-50 border border-amber-200/90 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-100 rounded-lg text-amber-800 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-950">
                Yuk, selesaikan bersama — {urgentTasks.length} tugas mendekati tenggat waktu.
              </h4>
              <p className="text-xs text-amber-800 mt-0.5">
                Tugas terdekat: <span className="font-semibold">"{urgentTasks[0]?.title}"</span>{' '}
                (tenggat: {urgentTasks[0]?.dueDate}, penanggung jawab: {urgentTasks[0]?.assignedTo}).
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onOpenEmailModal('deadline_warning')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-lg transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              Kirim Notifikasi Email
            </button>
            <button
              onClick={() => onNavigateTab('timeline')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-amber-800 hover:bg-amber-900 rounded-lg transition-colors"
            >
              Lihat di Timeline
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Primary KPI Grid (Single-Elevation, Tabular figures) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Anggaran Biaya */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Anggaran</span>
            <Wallet className="w-4 h-4 text-stone-400" />
          </div>
          <div>
            <div className="font-mono text-xl sm:text-2xl font-bold text-stone-900 tabular-nums">
              {formatRupiah(totalEstimatedCost)}
            </div>
            <div className="text-xs text-stone-500 mt-1 flex items-center justify-between">
              <span>Terbayar: <strong className="text-stone-800">{formatRupiah(totalPaidCost)}</strong></span>
              <span className="font-mono">{budgetAbsorptionRate}%</span>
            </div>
          </div>
          <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-stone-900 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(budgetAbsorptionRate, 100)}%` }}
            />
          </div>
          <button
            onClick={() => onNavigateTab('budget')}
            className="text-xs font-medium text-stone-600 hover:text-stone-900 flex items-center gap-1 pt-1"
          >
            Rincian Anggaran <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* KPI 2: Daftar Tamu & RSVP */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Daftar Tamu</span>
            <Users className="w-4 h-4 text-stone-400" />
          </div>
          <div>
            <div className="font-mono text-xl sm:text-2xl font-bold text-stone-900 tabular-nums">
              {confirmedPax} <span className="text-sm font-normal text-stone-500">/ {totalPax} Pax</span>
            </div>
            <div className="text-xs text-stone-500 mt-1">
              {guests.length} entri undangan · {guests.filter(g => g.status === 'Hadir').length} konfirmasi hadir
            </div>
          </div>
          <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-emerald-600 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${totalPax > 0 ? (confirmedPax / totalPax) * 100 : 0}%` }}
            />
          </div>
          <button
            onClick={() => onNavigateTab('guests')}
            className="text-xs font-medium text-stone-600 hover:text-stone-900 flex items-center gap-1 pt-1"
          >
            Kelola Daftar Tamu <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* KPI 3: Progres Checklist Persiapan */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Kesiapan Persiapan</span>
            <CheckCircle2 className="w-4 h-4 text-stone-400" />
          </div>
          <div>
            <div className="font-mono text-xl sm:text-2xl font-bold text-stone-900 tabular-nums">
              {progressPercent}%
            </div>
            <div className="text-xs text-stone-500 mt-1">
              {completedTasks} dari {totalTasks} tugas & milestone terselesaikan
            </div>
          </div>
          <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-blue-600 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <button
            onClick={() => onNavigateTab('timeline')}
            className="text-xs font-medium text-stone-600 hover:text-stone-900 flex items-center gap-1 pt-1"
          >
            Roadmap & Rundown <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* KPI 4: Sisa Pelunasan */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Sisa Tagihan Belum Lunas</span>
            <Clock className="w-4 h-4 text-stone-400" />
          </div>
          <div>
            <div className="font-mono text-xl sm:text-2xl font-bold text-amber-900 tabular-nums">
              {formatRupiah(totalRemainingCost)}
            </div>
            <div className="text-xs text-stone-500 mt-1">
              Cek tanggal pelunasannya di tiap vendor ya.
            </div>
          </div>
          <div className="pt-2">
            <button
              onClick={() => onOpenEmailModal('payment_due')}
              className="inline-flex items-center gap-1 text-xs font-medium text-stone-700 hover:text-stone-900"
            >
              <Mail className="w-3 h-3 text-stone-400" />
              Kirim Rekap Tagihan via Email
            </button>
          </div>
        </div>
      </div>

      {/* Quick Action Shortcuts Bar */}
      <div className="p-4 bg-stone-100/80 border border-stone-200 rounded-2xl flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-semibold text-stone-800">
          Aksi Cepat Persiapan:
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenAddGuest}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-900 bg-white hover:bg-stone-50 border border-stone-300 rounded-lg transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-stone-500" />
            Tambah Tamu
          </button>
          <button
            onClick={onOpenAddBudget}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-900 bg-white hover:bg-stone-50 border border-stone-300 rounded-lg transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-stone-500" />
            Catat Pengeluaran
          </button>
          <button
            onClick={handleExportAllCalendar}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-900 bg-white hover:bg-stone-50 border border-stone-300 rounded-lg transition-colors"
          >
            <CalendarCheck className="w-3.5 h-3.5 text-stone-500" />
            Simpan ke Kalender
          </button>
          <button
            onClick={() => onOpenEmailModal('monthly_report')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-stone-900 hover:bg-stone-800 rounded-lg transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-stone-300" />
            Kirim Laporan Email
          </button>
        </div>
      </div>

      {/* Main Split Grid: Upcoming Tasks Checklist + Collaborative Activity Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Agenda & Tugas Terdekat */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-base font-bold text-stone-900">
                Agenda Tugas & Milestone Terdekat
              </h3>
              <p className="text-xs text-stone-500">
                Tandai selesai langsung saat tugas telah tuntas dikerjakan
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('timeline')}
              className="text-xs font-medium text-stone-600 hover:text-stone-900 flex items-center gap-1"
            >
              Lihat Seluruh Timeline <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2.5">
            {timelineTasks.slice(0, 6).map((task) => {
              const isCompleted = task.status === 'Selesai';
              return (
                <div
                  key={task.id}
                  className={`p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                    isCompleted
                      ? 'bg-stone-50/60 border-stone-200/60 opacity-60'
                      : 'bg-white border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <button
                    onClick={() => toggleTaskStatus(task.id)}
                    className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors ${
                      isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'border border-stone-300 hover:border-stone-500 bg-white'
                    }`}
                  >
                    {isCompleted && <CheckCircle2 className="w-4 h-4" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          isCompleted ? 'line-through text-stone-500' : 'text-stone-900'
                        }`}
                      >
                        {task.title}
                      </span>
                      <span className="text-[10px] text-stone-500">·</span>
                      <span className="text-[10px] text-stone-500 font-mono">
                        {task.phase}
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5 line-clamp-1">
                      {task.description}
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 text-[11px] text-stone-500">
                      <span className="font-mono text-stone-700">Tenggat: {task.dueDate}</span>
                      <span>·</span>
                      <span>Penanggung jawab: <strong className="text-stone-800">{task.assignedTo}</strong></span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (1 Col): Live Partner Activity Stream & Spreadsheet Sync */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-base font-bold text-stone-900">
                Aktivitas Pasangan
              </h3>
              <span className="text-[10px] font-mono text-stone-400">Real-Time Sync</span>
            </div>

            <div className="space-y-3">
              {activities.slice(0, 5).map((act) => (
                <div key={act.id} className="text-xs border-b border-stone-100 pb-2.5 last:border-0">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-stone-800">
                      {act.actor} ({act.actorRole})
                    </span>
                    <span className="text-[10px] text-stone-400 font-mono">
                      {act.timestamp.split(' ')[1] || act.timestamp}
                    </span>
                  </div>
                  <div className="text-stone-700 font-medium mt-0.5">{act.action}</div>
                  <div className="text-[11px] text-stone-500 mt-0.5">{act.details}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Google Sheets Reference Card */}
          <div className="p-4 bg-emerald-50/80 border border-emerald-200/80 rounded-xl space-y-2">
            <div className="text-xs font-semibold text-emerald-950 flex items-center justify-between">
              <span>Google Spreadsheet</span>
              <ExternalLink className="w-3.5 h-3.5 text-emerald-700" />
            </div>
            <p className="text-[11px] text-emerald-800">
              Aplikasi ini terhubung dan kompatibel dengan spreadsheet "BISMILLAH NIKAH" Rival & Anisa.
            </p>
            <a
              href="https://docs.google.com/spreadsheets/d/1QWqNRuLb-PqILj40VL1azU180Z2zLkpAnVQhsKDQ7YU/edit?usp=drivesdk"
              target="_blank"
              rel="noreferrer"
              className="inline-block text-xs font-medium text-emerald-900 underline hover:text-emerald-700 pt-1"
            >
              Buka Google Sheets di Tab Baru →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
