/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useWedding } from '../context/WeddingContext';
import { Bell, AlertTriangle, CreditCard, CheckCircle2, Mail, ExternalLink, X } from 'lucide-react';
import { formatRupiah } from '../services/emailService';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEmailModal: (trigger?: 'deadline_warning' | 'payment_due') => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  onClose,
  onOpenEmailModal,
}) => {
  const {
    urgentTasks,
    pendingPayments,
    notificationPermission,
    requestBrowserNotification,
    toggleTaskStatus,
  } = useWedding();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white text-stone-900 rounded-2xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl border border-stone-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-stone-50">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-600" />
            <h3 className="font-serif text-lg font-bold text-stone-900">
              Pusat Notifikasi & Pengingat
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-stone-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Browser Desktop Notification Trigger */}
          <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-xl flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-stone-800">
                Notifikasi Pengingat Desktop / Browser
              </div>
              <div className="text-[11px] text-stone-500">
                {notificationPermission === 'granted'
                  ? 'Aktif — Anda akan menerima pengingat otomatis saat tenggat tugas tiba.'
                  : 'Aktifkan agar peramban memberi tanda saat tugas mendekati deadline.'}
              </div>
            </div>
            {notificationPermission !== 'granted' && (
              <button
                onClick={requestBrowserNotification}
                className="px-3 py-1.5 text-xs font-medium text-white bg-stone-900 hover:bg-stone-800 rounded-lg whitespace-nowrap transition-colors"
              >
                Izinkan Notifikasi
              </button>
            )}
          </div>

          {/* Urgent Tasks Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                Tugas Mendekati Tenggat Waktu ({urgentTasks.length})
              </div>
              {urgentTasks.length > 0 && (
                <button
                  onClick={() => onOpenEmailModal('deadline_warning')}
                  className="text-xs text-amber-700 hover:text-amber-900 font-medium flex items-center gap-1"
                >
                  <Mail className="w-3 h-3" />
                  Kirim Pengingat Email
                </button>
              )}
            </div>

            {urgentTasks.length === 0 ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                <p className="text-xs text-emerald-800 font-medium">
                  Semua tugas aman! Tidak ada tugas yang mendekati batas waktu minggu ini.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {urgentTasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-stone-900">
                        {task.title}
                      </div>
                      <div className="text-[11px] text-stone-600 flex items-center gap-2">
                        <span className="font-mono font-medium text-amber-800">
                          Tenggat: {task.dueDate}
                        </span>
                        <span>·</span>
                        <span>Penanggung jawab: {task.assignedTo}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleTaskStatus(task.id)}
                      className="text-xs px-2.5 py-1 text-emerald-700 bg-white border border-emerald-200 hover:bg-emerald-50 rounded-lg whitespace-nowrap transition-colors"
                    >
                      Tandai Selesai
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending Vendor Payments Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <CreditCard className="w-3.5 h-3.5 text-stone-600" />
                Pembayaran Vendor Jatuh Tempo ({pendingPayments.length})
              </div>
              {pendingPayments.length > 0 && (
                <button
                  onClick={() => onOpenEmailModal('payment_due')}
                  className="text-xs text-stone-700 hover:text-stone-900 font-medium flex items-center gap-1"
                >
                  <Mail className="w-3 h-3" />
                  Kirim Pengingat Pembayaran
                </button>
              )}
            </div>

            {pendingPayments.length === 0 ? (
              <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl text-center">
                <p className="text-xs text-stone-600">
                  Tidak ada tagihan atau pembayaran vendor yang jatuh tempo dalam 60 hari ke depan.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {pendingPayments.map((item) => {
                  const sisa = (item.actualCost || item.estimatedCost) - item.paidAmount;
                  return (
                    <div
                      key={item.id}
                      className="p-3 bg-stone-50 border border-stone-200 rounded-xl flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-xs font-semibold text-stone-900">{item.name}</div>
                        <div className="text-[11px] text-stone-500 flex items-center gap-2">
                          <span className="font-mono text-stone-700">Tempo: {item.dueDate}</span>
                          <span>·</span>
                          <span className="font-medium text-stone-800">
                            Sisa: {formatRupiah(sisa)}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-stone-200 text-stone-700 rounded">
                        {item.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone-100 bg-stone-50 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-stone-700 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
