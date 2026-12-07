/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useWedding } from '../context/WeddingContext';
import { BudgetItem, BudgetCategory, PaymentStatus } from '../types/wedding';
import { exportBudgetCsv } from '../services/exportService';
import { formatRupiah } from '../services/emailService';
import {
  Wallet,
  Plus,
  Download,
  Mail,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Filter,
} from 'lucide-react';

interface BudgetViewProps {
  onOpenEmailModal: (trigger?: 'payment_due' | 'monthly_report') => void;
}

export const BudgetView: React.FC<BudgetViewProps> = ({ onOpenEmailModal }) => {
  const {
    couple,
    updateCouple,
    budgetItems,
    addBudgetItem,
    updateBudgetItem,
    deleteBudgetItem,
  } = useWedding();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BudgetItem | null>(null);

  const [formData, setFormData] = useState({
    category: 'Venue & Gedung' as BudgetCategory,
    name: '',
    estimatedCost: 10000000,
    actualCost: 10000000,
    paidAmount: 0,
    dueDate: couple.weddingDate,
    status: 'Belum Dibayar' as PaymentStatus,
    vendorName: '',
    paidBy: 'Bersama' as 'Rival' | 'Anisa' | 'Keluarga' | 'Bersama',
    notes: '',
  });

  // Scenario presets
  const scenarioPresets = {
    hemat: { name: 'Skenario Minimalis & Hemat', budget: 120000000 },
    ideal: { name: 'Skenario Standar & Ideal', budget: 185000000 },
    mewah: { name: 'Skenario Mewah & Eksklusif', budget: 350000000 },
  };

  const handleScenarioChange = (scenarioKey: 'hemat' | 'ideal' | 'mewah') => {
    updateCouple({
      budgetScenario: scenarioKey,
      targetBudget: scenarioPresets[scenarioKey].budget,
    });
  };

  // Calculations
  const totalTargetBudget = couple.targetBudget;
  const totalEstimated = useMemo(
    () => budgetItems.reduce((acc, b) => acc + (b.actualCost || b.estimatedCost), 0),
    [budgetItems]
  );
  const totalPaid = useMemo(
    () => budgetItems.reduce((acc, b) => acc + b.paidAmount, 0),
    [budgetItems]
  );
  const totalRemaining = totalEstimated - totalPaid;
  const absorptionRate =
    totalEstimated > 0 ? Math.round((totalPaid / totalEstimated) * 100) : 0;
  const targetVariance = totalTargetBudget - totalEstimated;

  // Category breakdown calculation
  const categories: BudgetCategory[] = [
    'Venue & Gedung',
    'Katering & Konsumsi',
    'Dekorasi & Bunga',
    'Busana & Rias (MUA)',
    'Dokumentasi (Foto & Video)',
    'Hiburan, Musik & MC',
    'Souvenir & Undangan',
    'Mahar & Seserahan',
    'Administrasi KUA',
    'Transportasi & Hotel',
    'Dana Darurat / Cadangan',
  ];

  const categoryBreakdown = useMemo(() => {
    return categories
      .map((cat) => {
        const items = budgetItems.filter((b) => b.category === cat);
        const total = items.reduce((acc, b) => acc + (b.actualCost || b.estimatedCost), 0);
        const paid = items.reduce((acc, b) => acc + b.paidAmount, 0);
        const percent = totalEstimated > 0 ? Math.round((total / totalEstimated) * 100) : 0;
        return { category: cat, total, paid, percent, count: items.length };
      })
      .filter((c) => c.total > 0);
  }, [budgetItems, totalEstimated]);

  // Filtered items
  const filteredItems = useMemo(() => {
    return budgetItems.filter((b) => {
      const matchCat = selectedCategory === 'all' || b.category === selectedCategory;
      const matchStatus = selectedStatus === 'all' || b.status === selectedStatus;
      return matchCat && matchStatus;
    });
  }, [budgetItems, selectedCategory, selectedStatus]);

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      category: 'Venue & Gedung',
      name: '',
      estimatedCost: 5000000,
      actualCost: 5000000,
      paidAmount: 0,
      dueDate: couple.weddingDate,
      status: 'Belum Dibayar',
      vendorName: '',
      paidBy: couple.activeRole === 'Anisa' ? 'Anisa' : couple.activeRole === 'Rival' ? 'Rival' : 'Bersama',
      notes: '',
    });
    setIsAddEditOpen(true);
  };

  const openEditModal = (item: BudgetItem) => {
    setEditingItem(item);
    setFormData({
      category: item.category,
      name: item.name,
      estimatedCost: item.estimatedCost,
      actualCost: item.actualCost,
      paidAmount: item.paidAmount,
      dueDate: item.dueDate,
      status: item.status,
      vendorName: item.vendorName || '',
      paidBy: item.paidBy || 'Bersama',
      notes: item.notes || '',
    });
    setIsAddEditOpen(true);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      updateBudgetItem(editingItem.id, formData);
    } else {
      addBudgetItem(formData);
    }
    setIsAddEditOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">
            Anggaran Biaya & Skenario Pernikahan
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Kelola alokasi pagu anggaran, catat pembayaran uang muka (DP), dan pantau pelunasan jatuh tempo
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportBudgetCsv(budgetItems)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-stone-500" />
            Ekspor CSV
          </button>
          <button
            onClick={() => onOpenEmailModal('payment_due')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-stone-500" />
            Alert Jatuh Tempo
          </button>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-stone-900 hover:bg-stone-800 rounded-lg transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Pos Anggaran
          </button>
        </div>
      </div>

      {/* Skenario Selector Strip */}
      <div className="bg-stone-100/90 p-3.5 rounded-2xl border border-stone-200/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="text-xs text-stone-700">
          <span className="font-semibold text-stone-900">Pilihan Skenario Biaya: </span>
          Sesuaikan skala acara dengan rencana keuangan bersama pasangan.
        </div>
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-stone-200 shadow-xs">
          {(['hemat', 'ideal', 'mewah'] as const).map((key) => {
            const isSelected = couple.budgetScenario === key;
            return (
              <button
                key={key}
                onClick={() => handleScenarioChange(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                {key === 'hemat' ? 'Hemat (120 Juta)' : key === 'ideal' ? 'Ideal (185 Juta)' : 'Mewah (350 Juta)'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Financial KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-2">
          <div className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
            Target Anggaran
          </div>
          <div className="font-mono text-2xl font-bold text-stone-900 tabular-nums">
            {formatRupiah(totalTargetBudget)}
          </div>
          <div className="text-[11px] text-stone-500">
            {targetVariance >= 0 ? (
              <span className="text-emerald-700 font-medium">
                Sisa kuota anggaran: {formatRupiah(targetVariance)}
              </span>
            ) : (
              <span className="text-rose-700 font-medium">
                Melebihi target pagu sebesar {formatRupiah(Math.abs(targetVariance))}
              </span>
            )}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-2">
          <div className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
            Total Estimasi Biaya
          </div>
          <div className="font-mono text-2xl font-bold text-stone-900 tabular-nums">
            {formatRupiah(totalEstimated)}
          </div>
          <div className="text-[11px] text-stone-500">
            Total dari {budgetItems.length} pos pengeluaran yang dialokasikan
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-2">
          <div className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
            Total Terbayar (DP & Pelunasan)
          </div>
          <div className="font-mono text-2xl font-bold text-emerald-900 tabular-nums">
            {formatRupiah(totalPaid)}
          </div>
          <div className="text-[11px] text-emerald-700 font-medium">
            {absorptionRate}% dana telah disalurkan ke vendor
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-2">
          <div className="text-xs font-semibold text-amber-800 uppercase tracking-wider">
            Sisa yang Perlu Dilunasi
          </div>
          <div className="font-mono text-2xl font-bold text-amber-900 tabular-nums">
            {formatRupiah(totalRemaining)}
          </div>
          <div className="text-[11px] text-amber-700">
            Kewajiban pembayaran sebelum Hari-H
          </div>
        </div>
      </div>

      {/* Category Distribution Visual Bars */}
      <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-4">
        <h3 className="font-serif text-base font-bold text-stone-900">
          Distribusi Alokasi Biaya Berdasarkan Kategori
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
          {categoryBreakdown.map((item) => (
            <div key={item.category} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-800">{item.category}</span>
                <span className="font-mono text-stone-600">
                  {formatRupiah(item.total)} ({item.percent}%)
                </span>
              </div>
              <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden flex">
                <div
                  className="bg-emerald-600 h-2"
                  style={{ width: `${item.total > 0 ? (item.paid / item.total) * 100 : 0}%` }}
                  title={`Terbayar: ${formatRupiah(item.paid)}`}
                />
                <div
                  className="bg-stone-300 h-2"
                  style={{ width: `${item.total > 0 ? ((item.total - item.paid) / item.total) * 100 : 0}%` }}
                  title={`Sisa: ${formatRupiah(item.total - item.paid)}`}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-4 text-[11px] text-stone-500 pt-2 border-t border-stone-100">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-emerald-600" /> Terbayar / DP
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-stone-300" /> Sisa Pelunasan
          </span>
        </div>
      </div>

      {/* Filter and Data Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        {/* Table Filter Bar */}
        <div className="p-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3 bg-stone-50/50">
          <div className="text-xs font-semibold text-stone-700">
            Daftar Pos Pembayaran Vendor ({filteredItems.length} Item)
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs px-3 py-1.5 border border-stone-300 rounded-lg bg-white text-stone-700 focus:outline-none"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="text-xs px-3 py-1.5 border border-stone-300 rounded-lg bg-white text-stone-700 focus:outline-none"
            >
              <option value="all">Semua Status Bayar</option>
              <option value="Lunas">Lunas</option>
              <option value="DP Terbayar">DP Terbayar</option>
              <option value="Belum Dibayar">Belum Dibayar</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-stone-600 font-semibold">
                <th className="py-3 px-4">Nama Pos & Kategori</th>
                <th className="py-3 px-3 text-right">Estimasi Biaya</th>
                <th className="py-3 px-3 text-right">Sudah Dibayar</th>
                <th className="py-3 px-3 text-right">Sisa Tagihan</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Jatuh Tempo</th>
                <th className="py-3 px-3">Vendor / Catatan</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-stone-500">
                    Belum ada pos anggaran yang cocok dengan filter ini — coba ubah pencarian atau tambah pos baru.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const sisa = (item.actualCost || item.estimatedCost) - item.paidAmount;
                  return (
                    <tr key={item.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-stone-900">{item.name}</div>
                        <div className="text-[11px] text-stone-500 mt-0.5">
                          {item.category} · Dibayar oleh: {item.paidBy || 'Bersama'}
                        </div>
                      </td>

                      <td className="py-3 px-3 text-right font-mono font-medium text-stone-900 tabular-nums">
                        {formatRupiah(item.actualCost || item.estimatedCost)}
                      </td>

                      <td className="py-3 px-3 text-right font-mono text-emerald-800 tabular-nums">
                        {formatRupiah(item.paidAmount)}
                      </td>

                      <td className="py-3 px-3 text-right font-mono font-medium text-amber-900 tabular-nums">
                        {formatRupiah(sisa)}
                      </td>

                      <td className="py-3 px-3">
                        <select
                          value={item.status}
                          onChange={(e) => updateBudgetItem(item.id, { status: e.target.value as PaymentStatus })}
                          className={`text-xs px-2 py-1 rounded font-medium border focus:outline-none ${
                            item.status === 'Lunas'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : item.status === 'DP Terbayar'
                              ? 'bg-blue-50 text-blue-800 border-blue-300'
                              : 'bg-amber-50 text-amber-800 border-amber-300'
                          }`}
                        >
                          <option value="Belum Dibayar">Belum Dibayar</option>
                          <option value="DP Terbayar">DP Terbayar</option>
                          <option value="Lunas">Lunas</option>
                        </select>
                      </td>

                      <td className="py-3 px-3 font-mono text-stone-700">
                        {item.dueDate}
                      </td>

                      <td className="py-3 px-3 text-stone-600">
                        <div className="font-medium text-stone-800">{item.vendorName || '-'}</div>
                        {item.notes && (
                          <div className="text-[11px] text-stone-400 truncate max-w-[200px]">
                            {item.notes}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEditModal(item)}
                            title="Edit Pos Anggaran"
                            className="p-1.5 text-stone-600 hover:bg-stone-100 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteBudgetItem(item.id)}
                            title="Hapus Pos Anggaran"
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Budget Item Modal */}
      {isAddEditOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-stone-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200">
            <h3 className="font-serif text-lg font-bold text-stone-900 mb-4">
              {editingItem ? 'Edit Pos Anggaran' : 'Tambah Pos Anggaran Baru'}
            </h3>
            <form onSubmit={handleSaveItem} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Nama Pos / Layanan</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Sewa Gedung, Katering Prasmanan..."
                  className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-stone-900 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Kategori Biaya</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as BudgetCategory })}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Nama Vendor / Penyedia</label>
                  <input
                    type="text"
                    value={formData.vendorName}
                    onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
                    placeholder="Nama Vendor / CV"
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Estimasi Biaya (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    step="100000"
                    value={formData.estimatedCost}
                    onChange={(e) => setFormData({ ...formData, estimatedCost: parseInt(e.target.value) || 0, actualCost: parseInt(e.target.value) || 0 })}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Total Sudah Dibayar (DP)</label>
                  <input
                    type="number"
                    min="0"
                    step="100000"
                    value={formData.paidAmount}
                    onChange={(e) => setFormData({ ...formData, paidAmount: parseInt(e.target.value) || 0 })}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Status Pembayaran</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as PaymentStatus })}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                  >
                    <option value="Belum Dibayar">Belum Dibayar</option>
                    <option value="DP Terbayar">DP Terbayar</option>
                    <option value="Lunas">Lunas</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Tanggal Jatuh Tempo</label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Ditanggung Oleh</label>
                  <select
                    value={formData.paidBy}
                    onChange={(e) => setFormData({ ...formData, paidBy: e.target.value as any })}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                  >
                    <option value="Rival">Rival (Pria)</option>
                    <option value="Anisa">Anisa (Wanita)</option>
                    <option value="Keluarga">Keluarga</option>
                    <option value="Bersama">Bersama</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Catatan Tagihan & Rekening</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Detail klausul kontrak vendor, no rekening pelunasan..."
                  className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddEditOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-stone-900 rounded-lg hover:bg-stone-800 transition-colors"
                >
                  Simpan Pos Anggaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
