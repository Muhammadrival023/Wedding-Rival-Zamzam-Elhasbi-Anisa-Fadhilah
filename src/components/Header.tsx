/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useWedding } from '../context/WeddingContext';
import { Bell, Users, CalendarSync, Sparkles } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenNotifications: () => void;
  onOpenPartnerModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenNotifications,
  onOpenPartnerModal,
}) => {
  const { couple, unreadAlertCount, connectedClientsCount, partnerPresent } = useWedding();

  const navLinks = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'guests', label: 'Daftar Tamu' },
    { id: 'budget', label: 'Anggaran Biaya' },
    { id: 'timeline', label: 'Timeline & Rundown' },
    { id: 'vendors', label: 'Rekomendasi Vendor' },
    { id: 'report', label: 'Laporan Bulanan' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6 h-16">
          {/* Zone 1: Single text element wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setActiveTab('dashboard')}
              className="text-left group flex items-center gap-2.5 focus:outline-none"
            >
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-stone-900 group-hover:text-stone-700 transition-colors">
                Bismillah Nikah
              </span>
              <span className="hidden sm:inline-block text-xs text-stone-400 font-sans">
                / {couple.groomName} & {couple.brideName}
              </span>
            </button>
          </div>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(link.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-stone-900 text-white shadow-sm'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action & tools area */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Real-time Partner Collab Button */}
            <button
              onClick={onOpenPartnerModal}
              title="Kolaborasi Pasangan Real-Time"
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-stone-600" />
              <span className="hidden sm:inline">Peran:</span>
              <span className="font-semibold text-stone-900">{couple.activeRole}</span>
              {partnerPresent && (
                <span className="w-2 h-2 rounded-full bg-emerald-500" title="Pasangan terhubung aktif" />
              )}
            </button>

            {/* Notification Center Trigger */}
            <button
              onClick={onOpenNotifications}
              title="Pemberitahuan & Pengingat Tenggat Waktu"
              className="relative p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadAlertCount > 0 && (
                <span className="absolute top-1 right-1 flex items-center justify-center w-4 h-4 text-[10px] font-bold text-white bg-amber-600 rounded-full">
                  {unreadAlertCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="md:hidden flex items-center gap-1 py-2 overflow-x-auto border-t border-stone-100 scrollbar-none">
          {navLinks.map((link) => {
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => setActiveTab(link.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-600 hover:text-stone-900 bg-stone-50'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
