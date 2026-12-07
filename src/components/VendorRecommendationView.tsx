/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useWedding } from '../context/WeddingContext';
import { VendorRecommendation, BudgetCategory, PriceTier } from '../types/wedding';
import { formatRupiah } from '../services/emailService';
import {
  Sparkles,
  MapPin,
  Star,
  CheckCircle,
  Phone,
  Instagram,
  Plus,
  Check,
  Filter,
} from 'lucide-react';

export const VendorRecommendationView: React.FC = () => {
  const { couple, vendors, addVendorToBudget, budgetItems } = useWedding();

  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [selectedTier, setSelectedTier] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [addedVendorId, setAddedVendorId] = useState<string | null>(null);

  // Available cities from vendor dataset
  const cities = ['Bandung', 'Jakarta', 'Surabaya', 'Yogyakarta', 'Bali'];

  const tiers: { id: PriceTier; label: string; desc: string }[] = [
    { id: 'hemat', label: 'Ekonomis / Hemat', desc: 'Cocok untuk budget < Rp 120 Juta' },
    { id: 'standar', label: 'Standar / Menengah', desc: 'Cocok untuk budget Rp 120 - 200 Juta' },
    { id: 'premium', label: 'Premium / Mewah', desc: 'Cocok untuk budget Rp 200 - 350 Juta' },
    { id: 'luxury', label: 'Sultan / Luxury', desc: 'Cocok untuk budget > Rp 350 Juta' },
  ];

  const categories: BudgetCategory[] = [
    'Venue & Gedung',
    'Katering & Konsumsi',
    'Dekorasi & Bunga',
    'Busana & Rias (MUA)',
    'Dokumentasi (Foto & Video)',
  ];

  // Filtering
  const filteredVendors = useMemo(() => {
    return vendors.filter((v) => {
      const matchCity = selectedCity === 'all' || v.city === selectedCity;
      const matchTier = selectedTier === 'all' || v.priceTier === selectedTier;
      const matchCat = selectedCategory === 'all' || v.category === selectedCategory;
      return matchCity && matchTier && matchCat;
    });
  }, [vendors, selectedCity, selectedTier, selectedCategory]);

  const handleSelectVendor = (vendor: VendorRecommendation, pkgIdx = 0) => {
    addVendorToBudget(vendor, pkgIdx);
    setAddedVendorId(vendor.id);
    setTimeout(() => setAddedVendorId(null), 2500);
  };

  // Check if vendor already exists in budget items
  const isVendorInBudget = (vendorName: string) => {
    return budgetItems.some((b) => b.vendorName === vendorName || b.name.includes(vendorName));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">
            Sistem Rekomendasi Vendor Cerdas
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Rekomendasi terkurasi berdasarkan kota lokasi pernikahan ({couple.weddingCity}) dan skenario anggaran Anda
          </p>
        </div>

        {/* User Budget Status Pill */}
        <div className="bg-stone-100 p-2.5 rounded-xl border border-stone-200 text-xs flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-600" />
          <span>
            Anggaran Anda: <strong className="font-mono text-stone-900">{formatRupiah(couple.targetBudget)}</strong>
            {' · '}
            Skenario <strong className="capitalize text-stone-900">{couple.budgetScenario}</strong>
          </span>
        </div>
      </div>

      {/* Filter Bar: City, Tier, and Category */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* City selector */}
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white text-stone-800 focus:outline-none"
          >
            <option value="all">Semua Kota</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                Kota {city}
              </option>
            ))}
          </select>

          {/* Tier selector */}
          <select
            value={selectedTier}
            onChange={(e) => setSelectedTier(e.target.value)}
            className="text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white text-stone-800 focus:outline-none"
          >
            <option value="all">Semua Rentang Anggaran</option>
            {tiers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>

          {/* Category selector */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white text-stone-800 focus:outline-none"
          >
            <option value="all">Semua Kategori Vendor</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="text-xs text-stone-500 font-medium">
          Ditemukan {filteredVendors.length} vendor rekomendasi
        </div>
      </div>

      {/* Vendor Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredVendors.length === 0 ? (
          <div className="col-span-2 bg-white rounded-2xl border border-stone-200 p-12 text-center text-stone-500 space-y-2">
            <p className="text-sm">Tidak ditemukan vendor yang sesuai dengan kriteria filter.</p>
            <button
              onClick={() => {
                setSelectedCity('all');
                setSelectedTier('all');
                setSelectedCategory('all');
              }}
              className="text-xs font-semibold text-stone-900 underline"
            >
              Reset Semua Filter
            </button>
          </div>
        ) : (
          filteredVendors.map((vendor) => {
            const isAdded = addedVendorId === vendor.id;
            const alreadyInBudget = isVendorInBudget(vendor.name);

            return (
              <div
                key={vendor.id}
                className="bg-white rounded-2xl border border-stone-200 shadow-xs hover:border-stone-300 transition-all p-6 flex flex-col justify-between space-y-5"
              >
                {/* Vendor Header */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-serif text-lg font-bold text-stone-900">
                          {vendor.name}
                        </h3>
                        {vendor.verified && (
                          <span title="Vendor Terverifikasi">
                            <CheckCircle className="w-4 h-4 text-blue-600" />
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-stone-500 mt-1">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-stone-400" />
                          {vendor.city}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{vendor.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize font-medium text-stone-700">
                          Tier {vendor.priceTier}
                        </span>
                      </div>
                    </div>

                    {/* Rating badge */}
                    <div className="flex items-center gap-1 px-2 py-1 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-xs font-bold shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span>{vendor.rating.toFixed(1)}</span>
                      <span className="text-[10px] text-amber-700 font-normal">
                        ({vendor.reviewsCount})
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed">
                    {vendor.description}
                  </p>

                  {/* Price Banner */}
                  <div className="p-3 bg-stone-50 border border-stone-200/80 rounded-xl flex items-center justify-between">
                    <span className="text-xs text-stone-500">Estimasi Paket Mulai Dari:</span>
                    <span className="font-mono text-sm font-bold text-stone-900">
                      {vendor.priceRangeFormatted}
                    </span>
                  </div>

                  {/* Highlights/Features */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                      Fasilitas & Keunggulan Layanan:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {vendor.features.map((feat, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] px-2 py-1 bg-stone-100 text-stone-700 rounded-md"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Package List */}
                  {vendor.packages.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                        Pilihan Paket Populer:
                      </span>
                      <div className="space-y-1.5">
                        {vendor.packages.map((pkg, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 bg-stone-50/70 border border-stone-200 rounded-lg text-xs flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-stone-800">{pkg.name}</div>
                              <div className="text-[11px] text-stone-500 truncate">{pkg.description}</div>
                            </div>
                            <div className="font-mono font-bold text-stone-900 shrink-0">
                              {formatRupiah(pkg.price)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Vendor Footer & CTAs */}
                <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
                  {/* Social and Contact Links */}
                  <div className="flex items-center gap-3 text-xs text-stone-500">
                    <a
                      href={`https://wa.me/62${vendor.phone.replace(/^0/, '')}?text=Halo%20${encodeURIComponent(vendor.name)},%20saya%20tertarik%20dengan%20paket%20wedding`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 font-medium"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      {vendor.phone}
                    </a>
                    <span>·</span>
                    <a
                      href={`https://instagram.com/${vendor.instagram.replace(/^@/, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 font-mono text-stone-600 hover:text-pink-700"
                    >
                      <Instagram className="w-3.5 h-3.5 text-pink-600" />
                      {vendor.instagram}
                    </a>
                  </div>

                  {/* Add to Budget Button */}
                  <button
                    onClick={() => handleSelectVendor(vendor, 0)}
                    disabled={isAdded}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors ${
                      isAdded
                        ? 'bg-emerald-600 text-white'
                        : alreadyInBudget
                        ? 'bg-stone-100 text-stone-800 hover:bg-stone-200 border border-stone-300'
                        : 'bg-stone-900 text-white hover:bg-stone-800'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Dimasukkan ke Anggaran!
                      </>
                    ) : alreadyInBudget ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Sudah Masuk Anggaran (+Tambah)
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        Pilih & Masukkan ke Anggaran
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
