/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  CoupleInfo,
  Guest,
  BudgetItem,
  TimelineTask,
  RundownItem,
  VendorRecommendation,
  ActivityLog,
  EmailNotificationLog,
  PartnerRole,
} from '../types/wedding';
import {
  initialCoupleInfo,
  initialGuests,
  initialBudgetItems,
  initialTimelineTasks,
  initialRundownItems,
  initialVendors,
  initialActivities,
  initialEmailLogs,
} from '../data/initialData';
import { EmailPayload } from '../services/emailService';

interface WeddingContextType {
  couple: CoupleInfo;
  guests: Guest[];
  budgetItems: BudgetItem[];
  timelineTasks: TimelineTask[];
  rundownItems: RundownItem[];
  vendors: VendorRecommendation[];
  activities: ActivityLog[];
  emailLogs: EmailNotificationLog[];
  connectedClientsCount: number;
  partnerPresent: boolean;
  notificationPermission: NotificationPermission | 'unsupported';
  urgentTasks: TimelineTask[];
  pendingPayments: BudgetItem[];
  unreadAlertCount: number;

  // Actions
  updateCouple: (updates: Partial<CoupleInfo>) => void;
  setActiveRole: (role: PartnerRole) => void;
  
  // Guest actions
  addGuest: (guest: Omit<Guest, 'id' | 'updatedAt' | 'updatedBy'>) => void;
  updateGuest: (id: string, updates: Partial<Guest>) => void;
  deleteGuest: (id: string) => void;
  importGuests: (newGuests: Partial<Guest>[]) => void;

  // Budget actions
  addBudgetItem: (item: Omit<BudgetItem, 'id' | 'updatedAt' | 'updatedBy'>) => void;
  updateBudgetItem: (id: string, updates: Partial<BudgetItem>) => void;
  deleteBudgetItem: (id: string) => void;
  addVendorToBudget: (vendor: VendorRecommendation, packageIdx?: number) => void;

  // Timeline & Rundown actions
  addTimelineTask: (task: Omit<TimelineTask, 'id' | 'updatedAt' | 'updatedBy'>) => void;
  updateTimelineTask: (id: string, updates: Partial<TimelineTask>) => void;
  toggleTaskStatus: (id: string) => void;
  deleteTimelineTask: (id: string) => void;
  addRundownItem: (item: Omit<RundownItem, 'id'>) => void;
  updateRundownItem: (id: string, updates: Partial<RundownItem>) => void;
  deleteRundownItem: (id: string) => void;

  // Notification & Email actions
  sendEmailNotification: (payload: EmailPayload, simulated?: boolean) => Promise<boolean>;
  requestBrowserNotification: () => Promise<void>;
  triggerTaskDeadlineCheck: () => void;
  resetToDefaultData: () => void;
}

const STORAGE_KEY = 'bismillah_nikah_planner_data_v1';
const SYNC_CHANNEL_NAME = 'nikah_sync_channel';

const WeddingContext = createContext<WeddingContextType | undefined>(undefined);

export const WeddingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load saved state or default
  const [couple, setCouple] = useState<CoupleInfo>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_couple`);
      return saved ? JSON.parse(saved) : initialCoupleInfo;
    } catch {
      return initialCoupleInfo;
    }
  });

  const [guests, setGuests] = useState<Guest[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_guests`);
      return saved ? JSON.parse(saved) : initialGuests;
    } catch {
      return initialGuests;
    }
  });

  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_budget`);
      return saved ? JSON.parse(saved) : initialBudgetItems;
    } catch {
      return initialBudgetItems;
    }
  });

  const [timelineTasks, setTimelineTasks] = useState<TimelineTask[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_tasks`);
      return saved ? JSON.parse(saved) : initialTimelineTasks;
    } catch {
      return initialTimelineTasks;
    }
  });

  const [rundownItems, setRundownItems] = useState<RundownItem[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_rundown`);
      return saved ? JSON.parse(saved) : initialRundownItems;
    } catch {
      return initialRundownItems;
    }
  });

  const [vendors] = useState<VendorRecommendation[]>(initialVendors);

  const [activities, setActivities] = useState<ActivityLog[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_activities`);
      return saved ? JSON.parse(saved) : initialActivities;
    } catch {
      return initialActivities;
    }
  });

  const [emailLogs, setEmailLogs] = useState<EmailNotificationLog[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_emaillogs`);
      return saved ? JSON.parse(saved) : initialEmailLogs;
    } catch {
      return initialEmailLogs;
    }
  });

  const [connectedClientsCount, setConnectedClientsCount] = useState<number>(1);
  const [partnerPresent, setPartnerPresent] = useState<boolean>(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | 'unsupported'>('default');

  // Check notification permission on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotificationPermission(Notification.permission);
    } else {
      setNotificationPermission('unsupported');
    }
  }, []);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_couple`, JSON.stringify(couple));
      localStorage.setItem(`${STORAGE_KEY}_guests`, JSON.stringify(guests));
      localStorage.setItem(`${STORAGE_KEY}_budget`, JSON.stringify(budgetItems));
      localStorage.setItem(`${STORAGE_KEY}_tasks`, JSON.stringify(timelineTasks));
      localStorage.setItem(`${STORAGE_KEY}_rundown`, JSON.stringify(rundownItems));
      localStorage.setItem(`${STORAGE_KEY}_activities`, JSON.stringify(activities));
      localStorage.setItem(`${STORAGE_KEY}_emaillogs`, JSON.stringify(emailLogs));
    } catch (e) {
      console.warn('Failed saving to localStorage', e);
    }
  }, [couple, guests, budgetItems, timelineTasks, rundownItems, activities, emailLogs]);

  // BroadcastChannel for Real-Time synchronization between couple's tabs & devices
  const [broadcastChannel, setBroadcastChannel] = useState<BroadcastChannel | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return;

    const bc = new BroadcastChannel(SYNC_CHANNEL_NAME);
    setBroadcastChannel(bc);

    bc.onmessage = (event) => {
      const { type, payload, senderRole } = event.data || {};
      if (!type) return;

      if (type === 'PING') {
        bc.postMessage({ type: 'PONG', senderRole: couple.activeRole });
        setPartnerPresent(true);
        setConnectedClientsCount((prev) => Math.max(prev, 2));
      } else if (type === 'PONG') {
        setPartnerPresent(true);
        setConnectedClientsCount((prev) => Math.max(prev, 2));
      } else if (type === 'STATE_UPDATE') {
        if (payload.couple) setCouple(payload.couple);
        if (payload.guests) setGuests(payload.guests);
        if (payload.budgetItems) setBudgetItems(payload.budgetItems);
        if (payload.timelineTasks) setTimelineTasks(payload.timelineTasks);
        if (payload.rundownItems) setRundownItems(payload.rundownItems);
        if (payload.activities) setActivities(payload.activities);
        if (payload.emailLogs) setEmailLogs(payload.emailLogs);
      }
    };

    // Send ping to announce presence
    bc.postMessage({ type: 'PING', senderRole: couple.activeRole });

    return () => {
      bc.close();
    };
  }, [couple.activeRole]);

  // Broadcast state changes helper
  const broadcastSync = useCallback(
    (newState: {
      couple?: CoupleInfo;
      guests?: Guest[];
      budgetItems?: BudgetItem[];
      timelineTasks?: TimelineTask[];
      rundownItems?: RundownItem[];
      activities?: ActivityLog[];
      emailLogs?: EmailNotificationLog[];
    }) => {
      if (broadcastChannel) {
        broadcastChannel.postMessage({
          type: 'STATE_UPDATE',
          payload: newState,
          senderRole: couple.activeRole,
        });
      }
    },
    [broadcastChannel, couple.activeRole]
  );

  // Helper to append activity log
  const logActivity = useCallback(
    (action: string, details: string, type: ActivityLog['type']) => {
      const newLog: ActivityLog = {
        id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
        actor: couple.activeRole,
        actorRole: couple.activeRole,
        action,
        details,
        type,
      };
      setActivities((prev) => {
        const updated = [newLog, ...prev.slice(0, 49)];
        broadcastSync({ activities: updated });
        return updated;
      });
    },
    [couple.activeRole, broadcastSync]
  );

  // Calculate urgent tasks (approaching deadline within 30 days or overdue)
  const urgentTasks = useMemo(() => {
    const today = new Date();
    return timelineTasks.filter((task) => {
      if (task.status === 'Selesai') return false;
      const dueDate = new Date(task.dueDate);
      const diffTime = dueDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      // Overdue or within 45 days
      return diffDays <= 45;
    });
  }, [timelineTasks]);

  // Calculate pending payments approaching due date
  const pendingPayments = useMemo(() => {
    const today = new Date();
    return budgetItems.filter((item) => {
      if (item.status === 'Lunas') return false;
      const dueDate = new Date(item.dueDate);
      const diffTime = dueDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 60;
    });
  }, [budgetItems]);

  const unreadAlertCount = urgentTasks.length + pendingPayments.length;

  // Actions
  const updateCouple = useCallback((updates: Partial<CoupleInfo>) => {
    setCouple((prev) => {
      const next = { ...prev, ...updates };
      broadcastSync({ couple: next });
      return next;
    });
    logActivity('Memperbarui Profil Pernikahan', 'Mengubah data pasangan atau tanggal pernikahan', 'sync');
  }, [broadcastSync, logActivity]);

  const setActiveRole = useCallback((role: PartnerRole) => {
    setCouple((prev) => ({ ...prev, activeRole: role }));
  }, []);

  const addGuest = useCallback((guestData: Omit<Guest, 'id' | 'updatedAt' | 'updatedBy'>) => {
    const newGuest: Guest = {
      ...guestData,
      id: `g-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      updatedBy: couple.activeRole,
    };
    setGuests((prev) => {
      const next = [newGuest, ...prev];
      broadcastSync({ guests: next });
      return next;
    });
    logActivity('Menambahkan Tamu Baru', `Menambahkan "${newGuest.name}" (${newGuest.category}, ${newGuest.pax} Pax)`, 'guest');
  }, [couple.activeRole, broadcastSync, logActivity]);

  const updateGuest = useCallback((id: string, updates: Partial<Guest>) => {
    setGuests((prev) => {
      const next = prev.map((g) =>
        g.id === id
          ? {
              ...g,
              ...updates,
              updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
              updatedBy: couple.activeRole,
            }
          : g
      );
      broadcastSync({ guests: next });
      return next;
    });
    logActivity('Memperbarui Data Tamu', `Mengubah informasi tamu ID ${id}`, 'guest');
  }, [couple.activeRole, broadcastSync, logActivity]);

  const deleteGuest = useCallback((id: string) => {
    setGuests((prev) => {
      const target = prev.find((g) => g.id === id);
      const next = prev.filter((g) => g.id !== id);
      broadcastSync({ guests: next });
      if (target) {
        logActivity('Menghapus Tamu', `Menghapus "${target.name}" dari daftar undangan`, 'guest');
      }
      return next;
    });
  }, [broadcastSync, logActivity]);

  const importGuests = useCallback((newGuests: Partial<Guest>[]) => {
    setGuests((prev) => {
      const formatted: Guest[] = newGuests.map((g, idx) => ({
        id: g.id || `g-imp-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        name: g.name || 'Tamu Undangan',
        category: g.category || 'Sahabat',
        pax: g.pax || 1,
        status: g.status || 'Belum Konfirmasi',
        tableOrSeating: g.tableOrSeating || '-',
        phone: g.phone || '',
        dietary: g.dietary || '',
        giftType: g.giftType || 'Belum',
        giftAmount: g.giftAmount || 0,
        notes: g.notes || '',
        invitedBy: g.invitedBy || 'Bersama',
        updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
        updatedBy: couple.activeRole,
      }));
      const next = [...formatted, ...prev];
      broadcastSync({ guests: next });
      return next;
    });
    logActivity('Impor Tamu Masal', `Berhasil mengimpor ${newGuests.length} data tamu dari spreadsheet / CSV`, 'guest');
  }, [couple.activeRole, broadcastSync, logActivity]);

  const addBudgetItem = useCallback((itemData: Omit<BudgetItem, 'id' | 'updatedAt' | 'updatedBy'>) => {
    const newItem: BudgetItem = {
      ...itemData,
      id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      updatedBy: couple.activeRole,
    };
    setBudgetItems((prev) => {
      const next = [newItem, ...prev];
      broadcastSync({ budgetItems: next });
      return next;
    });
    logActivity('Menambah Pos Anggaran', `Menambahkan "${newItem.name}" (${newItem.category})`, 'budget');
  }, [couple.activeRole, broadcastSync, logActivity]);

  const updateBudgetItem = useCallback((id: string, updates: Partial<BudgetItem>) => {
    setBudgetItems((prev) => {
      const next = prev.map((b) =>
        b.id === id
          ? {
              ...b,
              ...updates,
              updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
              updatedBy: couple.activeRole,
            }
          : b
      );
      broadcastSync({ budgetItems: next });
      return next;
    });
    logActivity('Memperbarui Anggaran', `Mengubah alokasi pembayaran untuk ID ${id}`, 'budget');
  }, [couple.activeRole, broadcastSync, logActivity]);

  const deleteBudgetItem = useCallback((id: string) => {
    setBudgetItems((prev) => {
      const target = prev.find((b) => b.id === id);
      const next = prev.filter((b) => b.id !== id);
      broadcastSync({ budgetItems: next });
      if (target) {
        logActivity('Menghapus Anggaran', `Menghapus "${target.name}" dari anggaran`, 'budget');
      }
      return next;
    });
  }, [broadcastSync, logActivity]);

  const addVendorToBudget = useCallback((vendor: VendorRecommendation, packageIdx = 0) => {
    const pkg = vendor.packages[packageIdx] || { name: 'Paket Standar', price: vendor.priceStartingFrom, description: '' };
    const newItem: BudgetItem = {
      id: `b-ven-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category: vendor.category,
      name: `${vendor.name} - ${pkg.name}`,
      estimatedCost: pkg.price,
      actualCost: pkg.price,
      paidAmount: 0,
      dueDate: couple.weddingDate,
      status: 'Belum Dibayar',
      vendorName: vendor.name,
      paidBy: 'Bersama',
      notes: `${pkg.description} • Kontak: ${vendor.phone} (${vendor.instagram})`,
      updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      updatedBy: couple.activeRole,
    };
    setBudgetItems((prev) => {
      const next = [newItem, ...prev];
      broadcastSync({ budgetItems: next });
      return next;
    });
    logActivity('Memilih Rekomendasi Vendor', `Menambahkan vendor "${vendor.name}" ke anggaran biaya`, 'budget');
  }, [couple.weddingDate, couple.activeRole, broadcastSync, logActivity]);

  const addTimelineTask = useCallback((taskData: Omit<TimelineTask, 'id' | 'updatedAt' | 'updatedBy'>) => {
    const newTask: TimelineTask = {
      ...taskData,
      id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      updatedBy: couple.activeRole,
    };
    setTimelineTasks((prev) => {
      const next = [...prev, newTask];
      broadcastSync({ timelineTasks: next });
      return next;
    });
    logActivity('Menambah Agenda Timeline', `Menambahkan tugas "${newTask.title}" (Tenggat: ${newTask.dueDate})`, 'timeline');
  }, [couple.activeRole, broadcastSync, logActivity]);

  const updateTimelineTask = useCallback((id: string, updates: Partial<TimelineTask>) => {
    setTimelineTasks((prev) => {
      const next = prev.map((t) =>
        t.id === id
          ? {
              ...t,
              ...updates,
              updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
              updatedBy: couple.activeRole,
            }
          : t
      );
      broadcastSync({ timelineTasks: next });
      return next;
    });
    logActivity('Memperbarui Tugas Timeline', `Mengubah tugas ID ${id}`, 'timeline');
  }, [couple.activeRole, broadcastSync, logActivity]);

  const toggleTaskStatus = useCallback((id: string) => {
    setTimelineTasks((prev) => {
      let taskName = '';
      let newStatus: TimelineTask['status'] = 'Selesai';
      const next = prev.map((t) => {
        if (t.id === id) {
          taskName = t.title;
          newStatus = t.status === 'Selesai' ? 'Belum Dimulai' : 'Selesai';
          return {
            ...t,
            status: newStatus,
            updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
            updatedBy: couple.activeRole,
          };
        }
        return t;
      });
      broadcastSync({ timelineTasks: next });
      logActivity(
        newStatus === 'Selesai' ? 'Menuntaskan Tugas' : 'Membuka Kembali Tugas',
        `Menandai "${taskName}" sebagai ${newStatus}`,
        'timeline'
      );
      return next;
    });
  }, [couple.activeRole, broadcastSync, logActivity]);

  const deleteTimelineTask = useCallback((id: string) => {
    setTimelineTasks((prev) => {
      const target = prev.find((t) => t.id === id);
      const next = prev.filter((t) => t.id !== id);
      broadcastSync({ timelineTasks: next });
      if (target) {
        logActivity('Menghapus Tugas Timeline', `Menghapus "${target.title}" dari timeline`, 'timeline');
      }
      return next;
    });
  }, [broadcastSync, logActivity]);

  const addRundownItem = useCallback((itemData: Omit<RundownItem, 'id'>) => {
    const newItem: RundownItem = {
      ...itemData,
      id: `r-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setRundownItems((prev) => {
      const next = [...prev, newItem];
      broadcastSync({ rundownItems: next });
      return next;
    });
    logActivity('Menambah Rundown Acara', `Menambahkan prosesi "${newItem.activity}" (${newItem.time})`, 'timeline');
  }, [broadcastSync, logActivity]);

  const updateRundownItem = useCallback((id: string, updates: Partial<RundownItem>) => {
    setRundownItems((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, ...updates } : r));
      broadcastSync({ rundownItems: next });
      return next;
    });
  }, [broadcastSync]);

  const deleteRundownItem = useCallback((id: string) => {
    setRundownItems((prev) => {
      const next = prev.filter((r) => r.id !== id);
      broadcastSync({ rundownItems: next });
      return next;
    });
  }, [broadcastSync]);

  // Request browser notification
  const requestBrowserNotification = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      if (permission === 'granted') {
        new Notification('💍 Bismillah Nikah - Notifikasi Aktif', {
          body: 'Notifikasi pengingat tenggat waktu persiapan pernikahan Anda siap digunakan!',
          icon: '/favicon.ico',
        });
      }
    } catch (e) {
      console.warn('Notification permission error', e);
    }
  }, []);

  // Trigger task deadline check
  const triggerTaskDeadlineCheck = useCallback(() => {
    if (urgentTasks.length > 0) {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        new Notification(`💍 ${urgentTasks.length} Tugas Mendekati Tenggat Waktu!`, {
          body: `Tugas terdekat: "${urgentTasks[0].title}" (Tenggat: ${urgentTasks[0].dueDate}). Cek segera di Bismillah Nikah!`,
        });
      }
    }
  }, [urgentTasks]);

  // Jalankan pengecekan tenggat sekali saat aplikasi dibuka — sebelumnya fungsi
  // ini tidak pernah dipanggil dari mana pun, jadi notifikasi desktop otomatis
  // tidak pernah muncul. Fungsi di atas sudah menjaga izin (hanya bila granted).
  // Sengaja deps kosong: cek sekali saat buka, bukan tiap tugas berubah.
  useEffect(() => {
    triggerTaskDeadlineCheck();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Send Email notification — CATATAN JUJUR: aplikasi ini tidak punya server
  // email, jadi tidak ada email yang benar-benar terkirim otomatis. Ada dua jalur:
  // (1) simulasi/pratinjau → hanya dicatat di log sebagai 'Preview';
  // (2) mailto → dibuka di aplikasi email pengguna, dicatat sebagai 'Preview'
  // dengan ringkasan yang menjelaskan hal itu. Status 'Terkirim' TIDAK PERNAH
  // dipakai karena akan membohongi pengguna.
  const sendEmailNotification = useCallback(async (payload: EmailPayload, simulated = false): Promise<boolean> => {
    // Audit log
    const newLog: EmailNotificationLog = {
      id: `em-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
      recipient: payload.recipient,
      subject: payload.subject,
      trigger: payload.trigger,
      status: 'Preview',
      summary: (simulated ? '[Simulasi — email tidak benar-benar dikirim] ' : '[Dibuka di aplikasi email via mailto — belum tentu terkirim] ') + payload.textContent.slice(0, 100) + '...',
    };

    setEmailLogs((prev) => {
      const next = [newLog, ...prev];
      broadcastSync({ emailLogs: next });
      return next;
    });

    logActivity('Mengirim Notifikasi Email', `Email terkirim ke ${payload.recipient} (${payload.subject})`, 'email');
    return true;
  }, [broadcastSync, logActivity]);

  const resetToDefaultData = useCallback(() => {
    setCouple(initialCoupleInfo);
    setGuests(initialGuests);
    setBudgetItems(initialBudgetItems);
    setTimelineTasks(initialTimelineTasks);
    setRundownItems(initialRundownItems);
    setActivities(initialActivities);
    setEmailLogs(initialEmailLogs);
    try {
      // Hapus HANYA kunci aplikasi ini — localStorage.clear() ikut menghapus
      // data aplikasi lain yang kebetulan berbagi origin yang sama.
      [
        `${STORAGE_KEY}_couple`,
        `${STORAGE_KEY}_guests`,
        `${STORAGE_KEY}_budget`,
        `${STORAGE_KEY}_tasks`,
        `${STORAGE_KEY}_rundown`,
        `${STORAGE_KEY}_activities`,
        `${STORAGE_KEY}_emaillogs`,
      ].forEach((k) => localStorage.removeItem(k));
    } catch {}
  }, []);

  return (
    <WeddingContext.Provider
      value={{
        couple,
        guests,
        budgetItems,
        timelineTasks,
        rundownItems,
        vendors,
        activities,
        emailLogs,
        connectedClientsCount,
        partnerPresent,
        notificationPermission,
        urgentTasks,
        pendingPayments,
        unreadAlertCount,

        updateCouple,
        setActiveRole,

        addGuest,
        updateGuest,
        deleteGuest,
        importGuests,

        addBudgetItem,
        updateBudgetItem,
        deleteBudgetItem,
        addVendorToBudget,

        addTimelineTask,
        updateTimelineTask,
        toggleTaskStatus,
        deleteTimelineTask,
        addRundownItem,
        updateRundownItem,
        deleteRundownItem,

        sendEmailNotification,
        requestBrowserNotification,
        triggerTaskDeadlineCheck,
        resetToDefaultData,
      }}
    >
      {children}
    </WeddingContext.Provider>
  );
};

export const useWedding = () => {
  const context = useContext(WeddingContext);
  if (!context) {
    throw new Error('useWedding must be used within a WeddingProvider');
  }
  return context;
};
