/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PartnerRole = 'Rival' | 'Anisa' | 'Bersama' | 'Wedding Organizer' | 'Keluarga';

export interface CoupleInfo {
  groomName: string;
  brideName: string;
  groomEmail: string;
  brideEmail: string;
  weddingDate: string; // YYYY-MM-DD
  weddingCity: string;
  weddingVenue: string;
  targetBudget: number;
  budgetScenario: 'hemat' | 'ideal' | 'mewah';
  roomCode: string;
  activeRole: PartnerRole;
}

export type GuestCategory = 
  | 'Keluarga Inti'
  | 'Keluarga Besar'
  | 'Teman Kantor'
  | 'Sahabat'
  | 'Tetangga'
  | 'VIP'
  | 'Vendor';

export type RsvpStatus = 'Belum Konfirmasi' | 'Hadir' | 'Tidak Hadir' | 'Ragu-ragu';

export type GiftType = 'Belum' | 'Amplop Tunai' | 'Transfer / QRIS' | 'Kado Fisik';

export interface Guest {
  id: string;
  name: string;
  category: GuestCategory;
  pax: number;
  status: RsvpStatus;
  tableOrSeating: string;
  phone: string;
  dietary?: string;
  giftType: GiftType;
  giftAmount?: number;
  notes?: string;
  invitedBy: 'Rival' | 'Anisa' | 'Bersama';
  updatedAt: string;
  updatedBy: string;
}

export type BudgetCategory = 
  | 'Venue & Gedung'
  | 'Katering & Konsumsi'
  | 'Dekorasi & Bunga'
  | 'Busana & Rias (MUA)'
  | 'Dokumentasi (Foto & Video)'
  | 'Hiburan, Musik & MC'
  | 'Souvenir & Undangan'
  | 'Mahar & Seserahan'
  | 'Administrasi KUA'
  | 'Transportasi & Hotel'
  | 'Dana Darurat / Cadangan';

export type PaymentStatus = 'Belum Dibayar' | 'DP Terbayar' | 'Lunas';

export interface BudgetItem {
  id: string;
  category: BudgetCategory;
  name: string;
  estimatedCost: number;
  actualCost: number;
  paidAmount: number;
  dueDate: string; // YYYY-MM-DD
  status: PaymentStatus;
  vendorName?: string;
  paidBy?: 'Rival' | 'Anisa' | 'Keluarga' | 'Bersama';
  notes?: string;
  updatedAt: string;
  updatedBy: string;
}

export type TimelinePhase = 
  | 'H-12 Bulan'
  | 'H-9 Bulan'
  | 'H-6 Bulan'
  | 'H-3 Bulan'
  | 'H-1 Bulan'
  | 'H-1 Minggu'
  | 'H-1 Hari'
  | 'Hari-H';

export type TaskStatus = 'Belum Dimulai' | 'Sedang Berjalan' | 'Selesai';

export interface TimelineTask {
  id: string;
  phase: TimelinePhase;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  status: TaskStatus;
  assignedTo: PartnerRole;
  category: 'Administrasi' | 'Vendor' | 'Logistik' | 'Busana' | 'Acara' | 'Undangan' | 'Finansial';
  isPriority: boolean;
  reminderDaysBefore: number;
  location?: string;
  updatedAt: string;
  updatedBy: string;
}

export interface RundownItem {
  id: string;
  time: string;
  activity: string;
  pic: string;
  location: string;
  notes: string;
}

export type PriceTier = 'hemat' | 'standar' | 'premium' | 'luxury';

export interface VendorRecommendation {
  id: string;
  name: string;
  category: BudgetCategory;
  city: string;
  priceTier: PriceTier;
  priceStartingFrom: number;
  priceRangeFormatted: string;
  rating: number;
  reviewsCount: number;
  address: string;
  phone: string;
  instagram: string;
  packages: {
    name: string;
    price: number;
    description: string;
  }[];
  features: string[];
  description: string;
  verified: boolean;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: PartnerRole;
  action: string;
  details: string;
  type: 'guest' | 'budget' | 'timeline' | 'sync' | 'email';
}

export interface EmailNotificationLog {
  id: string;
  timestamp: string;
  recipient: string;
  subject: string;
  trigger: 'deadline_warning' | 'payment_due' | 'monthly_report' | 'guest_rsvp' | 'manual_update';
  status: 'Terkirim' | 'Dijadwalkan' | 'Preview';
  summary: string;
}
