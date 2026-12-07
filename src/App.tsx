/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { WeddingProvider, useWedding } from './context/WeddingContext';
import { Header } from './components/Header';
import { CountdownBanner } from './components/CountdownBanner';
import { DashboardView } from './components/DashboardView';
import { GuestListView } from './components/GuestListView';
import { BudgetView } from './components/BudgetView';
import { TimelineView } from './components/TimelineView';
import { VendorRecommendationView } from './components/VendorRecommendationView';
import { MonthlyReportView } from './components/MonthlyReportView';
import { NotificationModal } from './components/NotificationModal';
import { PartnerModal } from './components/PartnerModal';
import { EmailModal } from './components/EmailModal';
import { ExternalLink, Heart, Sparkles, RefreshCw } from 'lucide-react';

function WeddingApp() {
  const { couple, resetToDefaultData } = useWedding();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Modals state
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailTrigger, setEmailTrigger] = useState<'monthly_report' | 'deadline_warning' | 'payment_due'>('monthly_report');

  const openEmailModal = (trigger: 'monthly_report' | 'deadline_warning' | 'payment_due' = 'monthly_report') => {
    setEmailTrigger(trigger);
    setIsEmailModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col text-stone-900 selection:bg-rose-100 selection:text-rose-900">
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenNotifications={() => setIsNotificationOpen(true)}
        onOpenPartnerModal={() => setIsPartnerModalOpen(true)}
      />

      {/* Countdown & Wedding Metadata Banner */}
      <CountdownBanner />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            onNavigateTab={setActiveTab}
            onOpenEmailModal={openEmailModal}
            onOpenAddGuest={() => setActiveTab('guests')}
            onOpenAddBudget={() => setActiveTab('budget')}
          />
        )}

        {activeTab === 'guests' && <GuestListView />}

        {activeTab === 'budget' && (
          <BudgetView onOpenEmailModal={openEmailModal} />
        )}

        {activeTab === 'timeline' && <TimelineView />}

        {activeTab === 'vendors' && <VendorRecommendationView />}

        {activeTab === 'report' && (
          <MonthlyReportView onOpenEmailModal={openEmailModal} />
        )}
      </main>

      {/* Modals */}
      <NotificationModal
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        onOpenEmailModal={(trigger) => {
          setIsNotificationOpen(false);
          openEmailModal(trigger);
        }}
      />

      <PartnerModal
        isOpen={isPartnerModalOpen}
        onClose={() => setIsPartnerModalOpen(false)}
      />

      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        initialTrigger={emailTrigger}
      />

      {/* Footer (Clean & Discreet per guidelines) */}
      <footer className="no-print mt-auto border-t border-stone-200 bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-stone-800">Bismillah Nikah</span>
            <span>·</span>
            <span>Wedding Planner {couple.groomName} & {couple.brideName}</span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="https://docs.google.com/spreadsheets/d/1QWqNRuLb-PqILj40VL1azU180Z2zLkpAnVQhsKDQ7YU/edit?usp=drivesdk"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-stone-900 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Google Spreadsheet Referensi
            </a>
            <span>·</span>
            <button
              onClick={() => {
                if (window.confirm('Hapus semua data dan kembali ke contoh awal? Tindakan ini tidak bisa dibatalkan.')) {
                  resetToDefaultData();
                }
              }}
              className="inline-flex items-center gap-1 hover:text-stone-900 transition-colors"
              title="Reset data template"
            >
              <RefreshCw className="w-3 h-3" />
              Reset Data
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <WeddingProvider>
      <WeddingApp />
    </WeddingProvider>
  );
}
