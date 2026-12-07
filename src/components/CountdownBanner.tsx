/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useWedding } from '../context/WeddingContext';
import { formatTanggalID } from '../utils/date';
import { Calendar, Edit3, ExternalLink, MapPin, Check } from 'lucide-react';

export const CountdownBanner: React.FC = () => {
  const { couple, updateCouple } = useWedding();
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const [isEditing, setIsEditing] = useState(false);
  const [editDate, setEditDate] = useState(couple.weddingDate);
  const [editGroom, setEditGroom] = useState(couple.groomName);
  const [editBride, setEditBride] = useState(couple.brideName);
  const [editVenue, setEditVenue] = useState(couple.weddingVenue);
  const [editCity, setEditCity] = useState(couple.weddingCity);

  useEffect(() => {
    const calculateTime = () => {
      const target = new Date(`${couple.weddingDate}T08:00:00`).getTime();
      const now = new Date().getTime();
      const difference = target - now;

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);
        setTimeLeft({ days, hours, minutes, seconds });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [couple.weddingDate]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCouple({
      weddingDate: editDate,
      groomName: editGroom,
      brideName: editBride,
      weddingVenue: editVenue,
      weddingCity: editCity,
    });
    setIsEditing(false);
  };

  const formattedWeddingDate = formatTanggalID(couple.weddingDate);

  return (
    <div className="bg-stone-900 text-stone-100 border-b border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Couple & Date Info */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-white">
                {couple.groomName} & {couple.brideName}
              </span>
              <button
                onClick={() => setIsEditing(true)}
                title="Ubah Tanggal atau Nama"
                className="p-1 text-stone-400 hover:text-white transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-stone-300">
              Bismillah — insya Allah {timeLeft.days} hari lagi menuju hari bahagia kami. Semoga Allah mudahkan setiap langkah persiapannya.
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-300">
              <span className="flex items-center gap-1 font-mono">
                <Calendar className="w-3.5 h-3.5 text-stone-400" />
                {formattedWeddingDate}
              </span>
              <span aria-hidden="true" className="text-stone-600">·</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-stone-400" />
                {couple.weddingVenue}, {couple.weddingCity}
              </span>
              <span aria-hidden="true" className="text-stone-600">·</span>
              <a
                href="https://docs.google.com/spreadsheets/d/1QWqNRuLb-PqILj40VL1azU180Z2zLkpAnVQhsKDQ7YU/edit?usp=drivesdk"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                Google Sheets
              </a>
            </div>
          </div>

          {/* Countdown Counters */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="bg-stone-800/80 border border-stone-700/60 rounded-lg px-3 py-2 text-center min-w-[62px]">
              <div className="font-mono text-xl sm:text-2xl font-bold text-white tabular-nums">
                {timeLeft.days}
              </div>
              <div className="text-[10px] text-stone-400 uppercase tracking-wider">Hari</div>
            </div>
            <div className="bg-stone-800/80 border border-stone-700/60 rounded-lg px-3 py-2 text-center min-w-[54px]">
              <div className="font-mono text-xl sm:text-2xl font-bold text-white tabular-nums">
                {String(timeLeft.hours).padStart(2, '0')}
              </div>
              <div className="text-[10px] text-stone-400 uppercase tracking-wider">Jam</div>
            </div>
            <div className="bg-stone-800/80 border border-stone-700/60 rounded-lg px-3 py-2 text-center min-w-[54px]">
              <div className="font-mono text-xl sm:text-2xl font-bold text-white tabular-nums">
                {String(timeLeft.minutes).padStart(2, '0')}
              </div>
              <div className="text-[10px] text-stone-400 uppercase tracking-wider">Menit</div>
            </div>
            <div className="bg-stone-800/80 border border-stone-700/60 rounded-lg px-3 py-2 text-center min-w-[54px]">
              <div className="font-mono text-xl sm:text-2xl font-bold text-amber-400 tabular-nums">
                {String(timeLeft.seconds).padStart(2, '0')}
              </div>
              <div className="text-[10px] text-stone-400 uppercase tracking-wider">Detik</div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-stone-900 rounded-xl max-w-md w-full p-6 shadow-xl border border-stone-200">
            <h3 className="font-serif text-lg font-bold text-stone-900 mb-4">
              Ubah Data Pernikahan
            </h3>
            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">Nama Pria</label>
                  <input
                    type="text"
                    value={editGroom}
                    onChange={(e) => setEditGroom(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-stone-900 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">Nama Wanita</label>
                  <input
                    type="text"
                    value={editBride}
                    onChange={(e) => setEditBride(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-stone-900 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Tanggal Pernikahan</label>
                <input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-stone-900 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Nama Lokasi / Venue</label>
                <input
                  type="text"
                  value={editVenue}
                  onChange={(e) => setEditVenue(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-stone-900 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Kota Pernikahan</label>
                <input
                  type="text"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-stone-300 rounded-lg focus:ring-1 focus:ring-stone-900 focus:outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-stone-900 rounded-lg hover:bg-stone-800 transition-colors"
                >
                  <Check className="w-3.5 h-3.5" />
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
