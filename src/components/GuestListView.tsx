/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useWedding } from '../context/WeddingContext';
import { Guest, GuestCategory, RsvpStatus, GiftType } from '../types/wedding';
import { exportGuestsCsv, parseGuestCsv } from '../services/exportService';
import { formatRupiah } from '../services/emailService';
import { formatTanggalID } from '../utils/date';
import {
  Users,
  Search,
  Plus,
  Download,
  Upload,
  MessageCircle,
  Edit2,
  Trash2,
  Check,
  X,
  ExternalLink,
  Filter,
} from 'lucide-react';

export const GuestListView: React.FC = () => {
  const { couple, guests, addGuest, updateGuest, deleteGuest, importGuests } = useWedding();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Modals state
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);

  const [isWaModalOpen, setIsWaModalOpen] = useState(false);
  const [waGuest, setWaGuest] = useState<Guest | null>(null);
  const [waTemplateType, setWaTemplateType] = useState<'undangan' | 'pengingat' | 'terimakasih'>('undangan');

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importCsvText, setImportCsvText] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    category: 'Sahabat' as GuestCategory,
    pax: 2,
    status: 'Belum Konfirmasi' as RsvpStatus,
    tableOrSeating: '-',
    phone: '',
    dietary: '',
    giftType: 'Belum' as GiftType,
    giftAmount: 0,
    notes: '',
    invitedBy: 'Bersama' as 'Rival' | 'Anisa' | 'Bersama',
  });

  // KPI calculations
  const totalPax = useMemo(() => guests.reduce((acc, g) => acc + g.pax, 0), [guests]);
  const hadirPax = useMemo(
    () => guests.filter((g) => g.status === 'Hadir').reduce((acc, g) => acc + g.pax, 0),
    [guests]
  );
  const raguPax = useMemo(
    () => guests.filter((g) => g.status === 'Ragu-ragu').reduce((acc, g) => acc + g.pax, 0),
    [guests]
  );
  const tidakHadirPax = useMemo(
    () => guests.filter((g) => g.status === 'Tidak Hadir').reduce((acc, g) => acc + g.pax, 0),
    [guests]
  );
  const pendingPax = useMemo(
    () => guests.filter((g) => g.status === 'Belum Konfirmasi').reduce((acc, g) => acc + g.pax, 0),
    [guests]
  );

  // Filtered guests
  const filteredGuests = useMemo(() => {
    return guests.filter((g) => {
      const matchSearch =
        g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.tableOrSeating.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (g.notes && g.notes.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchCategory = selectedCategory === 'all' || g.category === selectedCategory;
      const matchStatus = selectedStatus === 'all' || g.status === selectedStatus;
      return matchSearch && matchCategory && matchStatus;
    });
  }, [guests, searchQuery, selectedCategory, selectedStatus]);

  const openAddModal = () => {
    setEditingGuest(null);
    setFormData({
      name: '',
      category: 'Sahabat',
      pax: 2,
      status: 'Belum Konfirmasi',
      tableOrSeating: '-',
      phone: '',
      dietary: '',
      giftType: 'Belum',
      giftAmount: 0,
      notes: '',
      invitedBy: couple.activeRole === 'Anisa' ? 'Anisa' : couple.activeRole === 'Rival' ? 'Rival' : 'Bersama',
    });
    setIsAddEditOpen(true);
  };

  const openEditModal = (guest: Guest) => {
    setEditingGuest(guest);
    setFormData({
      name: guest.name,
      category: guest.category,
      pax: guest.pax,
      status: guest.status,
      tableOrSeating: guest.tableOrSeating,
      phone: guest.phone,
      dietary: guest.dietary || '',
      giftType: guest.giftType,
      giftAmount: guest.giftAmount || 0,
      notes: guest.notes || '',
      invitedBy: guest.invitedBy,
    });
    setIsAddEditOpen(true);
  };

  const handleSaveGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingGuest) {
      updateGuest(editingGuest.id, formData);
    } else {
      addGuest(formData);
    }
    setIsAddEditOpen(false);
  };

  // WhatsApp generator
  const openWaModal = (guest: Guest) => {
    setWaGuest(guest);
    setIsWaModalOpen(true);
  };

  const generateWaMessage = () => {
    if (!waGuest) return '';
    const dateFormatted = formatTanggalID(couple.weddingDate);

    if (waTemplateType === 'undangan') {
      return `Assalamu'alaikum warahmatullahi wabarakatuh, Yth. ${waGuest.name},\n\nBismillahirrahmanirrahim.\nDengan segala kerendahan hati, kami mengundang Anda untuk hadir di hari bahagia pernikahan kami:\n\n💍 ${couple.groomName} & ${couple.brideName}\n📅 ${dateFormatted}\n📍 ${couple.weddingVenue}, ${couple.weddingCity}\n\nKehadiran dan doa restu Anda merupakan kehormatan serta kebahagiaan terbesar bagi kami sekeluarga.\n\nKami mohon doa restunya. Jazakumullahu khairan.`;
    } else if (waTemplateType === 'pengingat') {
      return `Assalamu'alaikum, ${waGuest.name},\n\nMengingatkan kembali bahwa acara pernikahan ${couple.groomName} & ${couple.brideName} akan dilaksanakan pada ${dateFormatted} di ${couple.weddingVenue}.\n\nKami sangat menantikan kehadiran Anda. Semoga selalu diberikan kesehatan dan kelancaran. Sampai jumpa!`;
    } else {
      return `Yth. ${waGuest.name},\n\nTerima kasih yang sebesar-besarnya atas kehadiran dan doa restu yang telah Anda berikan pada pernikahan kami, ${couple.groomName} & ${couple.brideName}.\n\nSemoga tali silaturahmi kita senantiasa terjaga. Salam hangat untuk seluruh keluarga.`;
    }
  };

  const handleSendWa = () => {
    if (!waGuest) return;
    const cleanPhone = waGuest.phone.replace(/[^0-9]/g, '');
    const phoneWithCountry = cleanPhone.startsWith('0') ? `62${cleanPhone.slice(1)}` : cleanPhone;
    const msg = encodeURIComponent(generateWaMessage());
    window.open(`https://wa.me/${phoneWithCountry}?text=${msg}`, '_blank');
  };

  // CSV Import handler
  const handleImportSubmit = () => {
    if (!importCsvText.trim()) return;
    const parsed = parseGuestCsv(importCsvText);
    if (parsed.length > 0) {
      importGuests(parsed);
      setIsImportModalOpen(false);
      setImportCsvText('');
    }
  };

  const categories: GuestCategory[] = [
    'Keluarga Inti',
    'Keluarga Besar',
    'Teman Kantor',
    'Sahabat',
    'Tetangga',
    'VIP',
    'Vendor',
  ];

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">
            Daftar Tamu & Manajemen RSVP
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Kelola tamu undangan, konfirmasi kehadiran, meja tamu, dan kirim pesan WhatsApp otomatis
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportGuestsCsv(guests)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-stone-500" />
            Ekspor CSV
          </button>
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-stone-500" />
            Impor dari Sheets
          </button>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-stone-900 hover:bg-stone-800 rounded-lg transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Tamu
          </button>
        </div>
      </div>

      {/* KPI Cards: RSVP Distribution */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
          <div className="text-[11px] text-stone-500 uppercase font-semibold">Total Diundang</div>
          <div className="font-mono text-xl font-bold text-stone-900 tabular-nums mt-1">
            {totalPax} <span className="text-xs font-normal text-stone-500">Pax</span>
          </div>
          <div className="text-[10px] text-stone-400 mt-0.5">{guests.length} Undangan</div>
        </div>
        <div className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-200 shadow-xs">
          <div className="text-[11px] text-emerald-800 uppercase font-semibold">Konfirmasi Hadir</div>
          <div className="font-mono text-xl font-bold text-emerald-900 tabular-nums mt-1">
            {hadirPax} <span className="text-xs font-normal text-emerald-700">Pax</span>
          </div>
          <div className="text-[10px] text-emerald-700 mt-0.5">
            {totalPax > 0 ? Math.round((hadirPax / totalPax) * 100) : 0}% Tingkat Kehadiran
          </div>
        </div>
        <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200 shadow-xs">
          <div className="text-[11px] text-amber-800 uppercase font-semibold">Ragu-ragu</div>
          <div className="font-mono text-xl font-bold text-amber-900 tabular-nums mt-1">
            {raguPax} <span className="text-xs font-normal text-amber-700">Pax</span>
          </div>
          <div className="text-[10px] text-amber-700 mt-0.5">Perlu konfirmasi ulang</div>
        </div>
        <div className="bg-rose-50/70 p-4 rounded-xl border border-rose-200 shadow-xs">
          <div className="text-[11px] text-rose-800 uppercase font-semibold">Tidak Hadir</div>
          <div className="font-mono text-xl font-bold text-rose-900 tabular-nums mt-1">
            {tidakHadirPax} <span className="text-xs font-normal text-rose-700">Pax</span>
          </div>
          <div className="text-[10px] text-rose-700 mt-0.5">Berhalangan</div>
        </div>
        <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 shadow-xs">
          <div className="text-[11px] text-stone-600 uppercase font-semibold">Belum Konfirmasi</div>
          <div className="font-mono text-xl font-bold text-stone-800 tabular-nums mt-1">
            {pendingPax} <span className="text-xs font-normal text-stone-500">Pax</span>
          </div>
          <div className="text-[10px] text-stone-500 mt-0.5">Menunggu respon</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama tamu, meja, atau catatan..."
            className="w-full text-xs pl-9 pr-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-stone-900 focus:outline-none"
          />
        </div>

        {/* Filter Segmented Controls */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white focus:outline-none text-stone-700"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Status Dropdown */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white focus:outline-none text-stone-700"
          >
            <option value="all">Semua Status RSVP</option>
            <option value="Hadir">Hadir</option>
            <option value="Ragu-ragu">Ragu-ragu</option>
            <option value="Belum Konfirmasi">Belum Konfirmasi</option>
            <option value="Tidak Hadir">Tidak Hadir</option>
          </select>
        </div>
      </div>

      {/* Guest Data Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-stone-600 font-semibold">
                <th className="py-3 px-4">Nama Tamu & Kategori</th>
                <th className="py-3 px-3 text-center">Pax</th>
                <th className="py-3 px-3">Status RSVP</th>
                <th className="py-3 px-3">Meja / Kursi</th>
                <th className="py-3 px-3">Kontak & Catatan</th>
                <th className="py-3 px-3">Hadiah</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredGuests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-500">
                    Belum ada tamu yang cocok dengan filter ini — coba ubah pencarian atau tambah tamu baru.
                  </td>
                </tr>
              ) : (
                filteredGuests.map((guest) => {
                  return (
                    <tr key={guest.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-stone-900">{guest.name}</div>
                        <div className="text-[11px] text-stone-500 flex items-center gap-1.5 mt-0.5">
                          <span>{guest.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>Oleh: {guest.invitedBy}</span>
                        </div>
                      </td>

                      <td className="py-3 px-3 text-center font-mono font-medium text-stone-800 tabular-nums">
                        {guest.pax}
                      </td>

                      <td className="py-3 px-3">
                        <select
                          value={guest.status}
                          onChange={(e) => updateGuest(guest.id, { status: e.target.value as RsvpStatus })}
                          className={`text-xs px-2 py-1 rounded font-medium border focus:outline-none ${
                            guest.status === 'Hadir'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : guest.status === 'Ragu-ragu'
                              ? 'bg-amber-50 text-amber-800 border-amber-300'
                              : guest.status === 'Tidak Hadir'
                              ? 'bg-rose-50 text-rose-800 border-rose-300'
                              : 'bg-stone-50 text-stone-700 border-stone-300'
                          }`}
                        >
                          <option value="Belum Konfirmasi">Belum Konfirmasi</option>
                          <option value="Hadir">Hadir</option>
                          <option value="Ragu-ragu">Ragu-ragu</option>
                          <option value="Tidak Hadir">Tidak Hadir</option>
                        </select>
                      </td>

                      <td className="py-3 px-3 font-medium text-stone-700">
                        {guest.tableOrSeating || '-'}
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-mono text-stone-600">{guest.phone || '-'}</div>
                        {guest.notes && (
                          <div className="text-[11px] text-stone-400 truncate max-w-[180px]">
                            {guest.notes}
                          </div>
                        )}
                        {guest.dietary && (
                          <div className="text-[10px] text-amber-700">Diet: {guest.dietary}</div>
                        )}
                      </td>

                      <td className="py-3 px-3 text-stone-700">
                        <div>{guest.giftType}</div>
                        {guest.giftAmount ? (
                          <div className="text-[11px] font-mono text-emerald-700">
                            {formatRupiah(guest.giftAmount)}
                          </div>
                        ) : null}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openWaModal(guest)}
                            title="Kirim Pesan WhatsApp"
                            className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEditModal(guest)}
                            title="Edit Data Tamu"
                            className="p-1.5 text-stone-600 hover:bg-stone-100 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteGuest(guest.id)}
                            title="Hapus Tamu"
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

      {/* Add / Edit Guest Modal */}
      {isAddEditOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-stone-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200">
            <h3 className="font-serif text-lg font-bold text-stone-900 mb-4">
              {editingGuest ? 'Edit Informasi Tamu' : 'Tambah Tamu Undangan Baru'}
            </h3>
            <form onSubmit={handleSaveGuest} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Nama Lengkap Tamu</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Bpk. / Ibu / Rekan..."
                  className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-stone-900 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Kategori</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as GuestCategory })}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Jumlah Pax (Orang)</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={formData.pax}
                    onChange={(e) => setFormData({ ...formData, pax: parseInt(e.target.value) || 1 })}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Status RSVP</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as RsvpStatus })}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                  >
                    <option value="Belum Konfirmasi">Belum Konfirmasi</option>
                    <option value="Hadir">Hadir</option>
                    <option value="Ragu-ragu">Ragu-ragu</option>
                    <option value="Tidak Hadir">Tidak Hadir</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Meja / Kursi Tamu</label>
                  <input
                    type="text"
                    value={formData.tableOrSeating}
                    onChange={(e) => setFormData({ ...formData, tableOrSeating: e.target.value })}
                    placeholder="Contoh: Meja VIP 1 / Meja 4"
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">No. WhatsApp</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="08123456789"
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Diundang Oleh</label>
                  <select
                    value={formData.invitedBy}
                    onChange={(e) => setFormData({ ...formData, invitedBy: e.target.value as any })}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                  >
                    <option value="Rival">Rival (Pria)</option>
                    <option value="Anisa">Anisa (Wanita)</option>
                    <option value="Bersama">Bersama</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Pantangan Makanan / Alergi</label>
                <input
                  type="text"
                  value={formData.dietary}
                  onChange={(e) => setFormData({ ...formData, dietary: e.target.value })}
                  placeholder="Contoh: Vegetarian, Alergi Kacang"
                  className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Catatan Tambahan</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Keterangan keluarga atau akomodasi..."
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
                  Simpan Tamu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WhatsApp Message Generator Modal */}
      {isWaModalOpen && waGuest && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-stone-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-emerald-600" />
                <h3 className="font-serif text-base font-bold text-stone-900">
                  Kirim Pesan WhatsApp ke {waGuest.name}
                </h3>
              </div>
              <button
                onClick={() => setIsWaModalOpen(false)}
                className="p-1 text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Template options */}
            <div>
              <label className="block text-xs font-semibold uppercase text-stone-500 mb-1.5">
                Pilih Format Pesan
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setWaTemplateType('undangan')}
                  className={`p-2 text-center rounded-lg border text-xs font-medium ${
                    waTemplateType === 'undangan'
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-400'
                      : 'border-stone-200 text-stone-600'
                  }`}
                >
                  Undangan Resmi
                </button>
                <button
                  type="button"
                  onClick={() => setWaTemplateType('pengingat')}
                  className={`p-2 text-center rounded-lg border text-xs font-medium ${
                    waTemplateType === 'pengingat'
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-400'
                      : 'border-stone-200 text-stone-600'
                  }`}
                >
                  Pengingat H-3
                </button>
                <button
                  type="button"
                  onClick={() => setWaTemplateType('terimakasih')}
                  className={`p-2 text-center rounded-lg border text-xs font-medium ${
                    waTemplateType === 'terimakasih'
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-400'
                      : 'border-stone-200 text-stone-600'
                  }`}
                >
                  Terima Kasih
                </button>
              </div>
            </div>

            {/* Preview */}
            <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs whitespace-pre-wrap font-sans text-stone-800 max-h-48 overflow-y-auto">
              {generateWaMessage()}
            </div>

            <div className="text-[11px] text-stone-500">
              Nomor tujuan: <span className="font-mono font-medium text-stone-800">{waGuest.phone || 'Belum diisi'}</span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setIsWaModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={handleSendWa}
                disabled={!waGuest.phone}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Buka & Kirim di WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CSV Import Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-stone-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-serif text-base font-bold text-stone-900">
                Impor Data Tamu dari Google Sheets / CSV
              </h3>
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="p-1 text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-stone-600">
              Salin baris dari Google Sheets tab "LIST TAMU" atau tempel format CSV (Nama, Kategori, Pax, Status, Meja, Telepon, dsb).
            </p>

            <textarea
              rows={8}
              value={importCsvText}
              onChange={(e) => setImportCsvText(e.target.value)}
              placeholder="Nama Tamu,Kategori,Pax,Status RSVP,Meja,No. WhatsApp&#10;Bpk. Suryo & Ibu,Keluarga Besar,2,Hadir,Meja 3,0812998877&#10;Anindya Putri,Sahabat,1,Belum Konfirmasi,Meja 5,0857112233"
              className="w-full text-xs font-mono p-3 border border-stone-300 rounded-xl focus:ring-1 focus:ring-stone-900 focus:outline-none"
            />

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setIsImportModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleImportSubmit}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-stone-900 hover:bg-stone-800 rounded-lg transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                Impor Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
