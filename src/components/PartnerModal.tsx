/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useWedding } from '../context/WeddingContext';
import { PartnerRole } from '../types/wedding';
import { Users, Copy, Check, ShieldCheck, Activity, Share2, X } from 'lucide-react';

interface PartnerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PartnerModal: React.FC<PartnerModalProps> = ({ isOpen, onClose }) => {
  const { couple, setActiveRole, activities, connectedClientsCount, partnerPresent } = useWedding();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const roles: { role: PartnerRole; label: string; desc: string }[] = [
    {
      role: 'Rival',
      label: 'Rival (Calon Pengantin Pria)',
      desc: 'Kelola anggaran, vendor venue, katering & administrasi',
    },
    {
      role: 'Anisa',
      label: 'Anisa (Calon Pengantin Wanita)',
      desc: 'Kelola dekorasi, busana/MUA, undangan & checklist',
    },
    {
      role: 'Bersama',
      label: 'Bersama (Rival & Anisa)',
      desc: 'Peran gabungan — perubahan dicatat atas nama berdua',
    },
    {
      role: 'Wedding Organizer',
      label: 'Wedding Organizer (WO)',
      desc: 'Koordinasi rundown acara hari-H & briefing vendor',
    },
    {
      role: 'Keluarga',
      label: 'Keluarga Besar',
      desc: 'Peninjauan daftar tamu keluarga & seragam',
    },
  ];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(couple.roomCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white text-stone-900 rounded-2xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl border border-stone-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-stone-50">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-stone-800" />
            <div>
              <h3 className="font-serif text-lg font-bold text-stone-900">
                Ruang Bareng Rival & Anisa
              </h3>
              <p className="text-xs text-stone-500">
                Sinkronisasi otomatis antar-tab di peramban yang sama — bukan antar
                perangkat (tidak ada server sinkronisasi)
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
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Room Sync & Partner Presence */}
          <div className="p-4 bg-stone-900 text-stone-100 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] text-stone-400 uppercase tracking-wider block">
                  Kode Ruang Nikah
                </span>
                <span className="font-mono text-base font-bold text-white tracking-widest">
                  {couple.roomCode}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-lg transition-colors"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedCode ? 'Disalin!' : 'Salin Kode'}
                </button>
                <button
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                  {copiedLink ? 'Tautan Siap!' : 'Bagikan Tautan'}
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-stone-800 flex items-center justify-between text-xs text-stone-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Sinkronisasi antar-tab (peramban yang sama): Aktif
              </span>
              <span className="text-stone-400">
                {partnerPresent ? 'Pasangan terhubung di tab lain' : 'Buka di dua tab untuk melihat perubahan langsung'}
              </span>
            </div>
            <p className="text-[11px] text-stone-500 pt-1">
              Kode ruang di atas hanya penanda bersama, bukan kunci server — data
              tersimpan di peramban masing-masing dan tidak berpindah perangkat.
            </p>
          </div>

          {/* Role Switcher */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3">
              Siapa yang sedang memakai aplikasi ini?
            </div>
            <div className="space-y-2">
              {roles.map((item) => {
                const isSelected = couple.activeRole === item.role;
                return (
                  <button
                    key={item.role}
                    onClick={() => setActiveRole(item.role)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-start justify-between ${
                      isSelected
                        ? 'bg-stone-50 border-stone-900 shadow-xs'
                        : 'border-stone-200 hover:border-stone-300 bg-white'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-stone-900 flex items-center gap-2">
                        {item.label}
                        {isSelected && (
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-stone-900 text-white rounded">
                            Aktif
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-stone-500 mt-0.5">{item.desc}</div>
                    </div>
                    {isSelected && <ShieldCheck className="w-4 h-4 text-stone-900 shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Activity Stream */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3">
              <Activity className="w-3.5 h-3.5 text-stone-600" />
              Yang Baru Dilakukan Pasangan
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {activities.slice(0, 8).map((act) => (
                <div
                  key={act.id}
                  className="text-xs p-2.5 bg-stone-50 border border-stone-200/80 rounded-lg flex items-start justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="font-medium text-stone-900">
                      <span className="font-semibold text-stone-700">{act.actor}:</span>{' '}
                      {act.action}
                    </div>
                    <div className="text-stone-500 text-[11px]">{act.details}</div>
                  </div>
                  <span className="text-[10px] text-stone-400 font-mono shrink-0">
                    {act.timestamp.split(' ')[1] || act.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone-100 bg-stone-50 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-white bg-stone-900 rounded-lg hover:bg-stone-800 transition-colors"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
