/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useWedding } from '../context/WeddingContext';
import {
  buildMonthlyReportEmail,
  buildDeadlineAlertEmail,
  buildPaymentDueEmail,
  openMailtoClient,
  EmailPayload,
} from '../services/emailService';
import { Mail, Send, CheckCircle2, History, X, ExternalLink } from 'lucide-react';

interface EmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTrigger?: 'deadline_warning' | 'payment_due' | 'monthly_report';
}

export const EmailModal: React.FC<EmailModalProps> = ({
  isOpen,
  onClose,
  initialTrigger = 'monthly_report',
}) => {
  const {
    couple,
    budgetItems,
    timelineTasks,
    guests,
    urgentTasks,
    pendingPayments,
    sendEmailNotification,
    emailLogs,
  } = useWedding();

  const [triggerType, setTriggerType] = useState<'monthly_report' | 'deadline_warning' | 'payment_due'>(
    initialTrigger
  );
  const [recipient, setRecipient] = useState<string>(couple.groomEmail);
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);

  if (!isOpen) return null;

  // Generate payload preview based on selected trigger
  let payload: EmailPayload;
  if (triggerType === 'deadline_warning') {
    payload = buildDeadlineAlertEmail(couple, urgentTasks.length > 0 ? urgentTasks : timelineTasks.slice(0, 3));
  } else if (triggerType === 'payment_due') {
    // Sebelumnya pemicu ini jatuh ke laporan bulanan secara diam-diam.
    payload = buildPaymentDueEmail(
      couple,
      pendingPayments.length > 0 ? pendingPayments : budgetItems.filter((b) => b.status !== 'Lunas').slice(0, 5)
    );
  } else {
    payload = buildMonthlyReportEmail(couple, budgetItems, timelineTasks, guests);
  }

  // Override recipient if modified
  payload.recipient = recipient;

  const handleSendSimulated = async () => {
    setIsSending(true);
    await new Promise((r) => setTimeout(r, 600));
    // Simulasi saja — tidak ada email yang benar-benar terkirim. Dicatat di
    // log sebagai 'Preview' (lihat WeddingContext.sendEmailNotification).
    await sendEmailNotification(payload, true);
    setIsSending(false);
    setSendSuccess(true);
    setTimeout(() => {
      setSendSuccess(false);
    }, 5000);
  };

  const handleOpenMailto = () => {
    openMailtoClient(payload);
    sendEmailNotification(payload);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white text-stone-900 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-stone-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-stone-50">
          <div className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-stone-800" />
            <div>
              <h3 className="font-serif text-lg font-bold text-stone-900">
                Kirim Email ke Pasangan
              </h3>
              <p className="text-xs text-stone-500">
                Kirim laporan dan pengingat langsung ke email {couple.groomName} & {couple.brideName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-stone-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Email Type Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
              Jenis Notifikasi Email
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setTriggerType('monthly_report')}
                className={`p-3 text-left rounded-xl border transition-all ${
                  triggerType === 'monthly_report'
                    ? 'border-stone-900 bg-stone-50 shadow-xs'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div className="text-xs font-semibold text-stone-900">
                  Laporan Bulanan Persiapan
                </div>
                <div className="text-[11px] text-stone-500 mt-0.5">
                  Rekapitulasi anggaran, progress checklist & status RSVP tamu
                </div>
              </button>
              <button
                type="button"
                onClick={() => setTriggerType('deadline_warning')}
                className={`p-3 text-left rounded-xl border transition-all ${
                  triggerType === 'deadline_warning'
                    ? 'border-stone-900 bg-stone-50 shadow-xs'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div className="text-xs font-semibold text-stone-900">
                  Pengingat Tenggat Waktu
                </div>
                <div className="text-[11px] text-stone-500 mt-0.5">
                  Pemberitahuan tugas dan jadwal pembayaran mendesak
                </div>
              </button>
              <button
                type="button"
                onClick={() => setTriggerType('payment_due')}
                className={`p-3 text-left rounded-xl border transition-all ${
                  triggerType === 'payment_due'
                    ? 'border-stone-900 bg-stone-50 shadow-xs'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div className="text-xs font-semibold text-stone-900">
                  Tagihan Jatuh Tempo
                </div>
                <div className="text-[11px] text-stone-500 mt-0.5">
                  Rekap pembayaran vendor yang belum lunas beserta sisanya
                </div>
              </button>
            </div>
          </div>

          {/* Recipient Input */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Alamat Email Penerima
            </label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="contoh@gmail.com, pasangan@gmail.com"
              className="w-full text-xs font-mono px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-stone-900 focus:outline-none"
            />
            <div className="text-[11px] text-stone-400 mt-1">
              Diprioritaskan ke email utama pengguna: <span className="font-medium text-stone-600">{couple.groomEmail}</span>
            </div>
          </div>

          {/* Live Preview Box */}
          <div>
            <div className="text-xs font-semibold text-stone-700 mb-1 flex items-center justify-between">
              <span>Pratinjau Subjek & Konten Email</span>
              <span className="text-[11px] text-stone-400 font-mono">Format Responsif HTML</span>
            </div>
            <div className="border border-stone-200 rounded-xl overflow-hidden bg-stone-50">
              <div className="p-3 border-b border-stone-200 bg-white text-xs font-medium text-stone-900">
                <span className="text-stone-400">Subjek: </span>
                {payload.subject}
              </div>
              <div className="p-4 max-h-56 overflow-y-auto text-xs text-stone-700 font-sans whitespace-pre-wrap bg-white/70">
                {payload.textContent}
              </div>
            </div>
          </div>

          {/* Recent Delivery Audit Log */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
              <History className="w-3.5 h-3.5 text-stone-600" />
              Riwayat Pengiriman Email Terakhir
            </div>
            <div className="space-y-1.5 max-h-28 overflow-y-auto">
              {emailLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-2 text-[11px] bg-stone-50 border border-stone-200/80 rounded-lg flex items-center justify-between gap-2"
                >
                  <div className="truncate">
                    <span className="font-semibold text-stone-800">{log.recipient}:</span>{' '}
                    <span className="text-stone-600">{log.subject}</span>
                  </div>
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-mono shrink-0">
                    {log.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-stone-100 bg-stone-50 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-stone-500">
            {sendSuccess && (
              <span className="text-emerald-700 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Pratinjau tercatat di log — email belum terkirim otomatis. Gunakan
                &apos;Buka di Gmail / Mailbox&apos; untuk mengirim lewat aplikasi email Anda.
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenMailto}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-stone-500" />
              Buka di Gmail / Mailbox
            </button>
            <button
              type="button"
              disabled={isSending}
              onClick={handleSendSimulated}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-stone-900 hover:bg-stone-800 disabled:opacity-50 rounded-lg transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              {isSending ? 'Mencatat...' : 'Simulasikan Pengiriman (Pratinjau)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
