/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useWedding } from '../context/WeddingContext';
import { TimelineTask, TimelinePhase, TaskStatus, RundownItem, PartnerRole } from '../types/wedding';
import {
  generateSingleTaskIcs,
  generateAllTasksIcs,
  generateRundownIcs,
  downloadIcsFile,
  getGoogleCalendarLink,
} from '../services/calendarExport';
import { exportTimelineCsv } from '../services/exportService';
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Download,
  ExternalLink,
  Edit2,
  Trash2,
  MapPin,
  CalendarCheck,
} from 'lucide-react';

export const TimelineView: React.FC = () => {
  const {
    couple,
    timelineTasks,
    rundownItems,
    addTimelineTask,
    updateTimelineTask,
    toggleTaskStatus,
    deleteTimelineTask,
    addRundownItem,
    updateRundownItem,
    deleteRundownItem,
  } = useWedding();

  const [activeSubTab, setActiveSubTab] = useState<'roadmap' | 'rundown'>('roadmap');
  const [selectedPhase, setSelectedPhase] = useState<string>('all');
  const [selectedAssignee, setSelectedAssignee] = useState<string>('all');

  // Modals
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TimelineTask | null>(null);

  const [isRundownModalOpen, setIsRundownModalOpen] = useState(false);
  const [editingRundown, setEditingRundown] = useState<RundownItem | null>(null);

  // Form task state
  const [taskForm, setTaskForm] = useState({
    phase: 'H-6 Bulan' as TimelinePhase,
    title: '',
    description: '',
    dueDate: couple.weddingDate,
    status: 'Belum Dimulai' as TaskStatus,
    assignedTo: 'Bersama' as PartnerRole,
    category: 'Acara' as any,
    isPriority: false,
    reminderDaysBefore: 7,
    location: '',
  });

  // Form rundown state
  const [rundownForm, setRundownForm] = useState({
    time: '08:00 - 09:00',
    activity: '',
    pic: 'MC & WO',
    location: couple.weddingVenue,
    notes: '',
  });

  const phases: TimelinePhase[] = [
    'H-12 Bulan',
    'H-9 Bulan',
    'H-6 Bulan',
    'H-3 Bulan',
    'H-1 Bulan',
    'H-1 Minggu',
    'H-1 Hari',
    'Hari-H',
  ];

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return timelineTasks.filter((t) => {
      const matchPhase = selectedPhase === 'all' || t.phase === selectedPhase;
      const matchAssignee = selectedAssignee === 'all' || t.assignedTo === selectedAssignee;
      return matchPhase && matchAssignee;
    });
  }, [timelineTasks, selectedPhase, selectedAssignee]);

  // Tasks grouped by phase
  const groupedTasks = useMemo(() => {
    const map = new Map<TimelinePhase, TimelineTask[]>();
    phases.forEach((p) => map.set(p, []));

    filteredTasks.forEach((t) => {
      const list = map.get(t.phase) || [];
      list.push(t);
      map.set(t.phase, list);
    });

    return map;
  }, [filteredTasks]);

  // Task status check helper
  const getTaskUrgency = (task: TimelineTask) => {
    if (task.status === 'Selesai') return 'completed';
    const now = new Date();
    const due = new Date(task.dueDate);
    const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return 'overdue';
    if (diffDays <= 45) return 'urgent';
    return 'normal';
  };

  const handleOpenAddTask = () => {
    setEditingTask(null);
    setTaskForm({
      phase: 'H-3 Bulan',
      title: '',
      description: '',
      dueDate: couple.weddingDate,
      status: 'Belum Dimulai',
      assignedTo: couple.activeRole === 'Anisa' ? 'Anisa' : couple.activeRole === 'Rival' ? 'Rival' : 'Bersama',
      category: 'Acara',
      isPriority: false,
      reminderDaysBefore: 7,
      location: '',
    });
    setIsTaskModalOpen(true);
  };

  const handleOpenEditTask = (task: TimelineTask) => {
    setEditingTask(task);
    setTaskForm({
      phase: task.phase,
      title: task.title,
      description: task.description,
      dueDate: task.dueDate,
      status: task.status,
      assignedTo: task.assignedTo,
      category: task.category,
      isPriority: task.isPriority,
      reminderDaysBefore: task.reminderDaysBefore,
      location: task.location || '',
    });
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTask) {
      updateTimelineTask(editingTask.id, taskForm);
    } else {
      addTimelineTask(taskForm);
    }
    setIsTaskModalOpen(false);
  };

  // Calendar sync exports
  const handleExportAllIcs = () => {
    const ics = generateAllTasksIcs(timelineTasks, couple);
    downloadIcsFile(ics, `Timeline_Nikah_${couple.groomName}_dan_${couple.brideName}`);
  };

  const handleExportRundownIcs = () => {
    const ics = generateRundownIcs(rundownItems, couple);
    downloadIcsFile(ics, `Rundown_Hari_H_${couple.groomName}_dan_${couple.brideName}`);
  };

  const handleDownloadSingleIcs = (task: TimelineTask) => {
    const ics = generateSingleTaskIcs(task, couple);
    downloadIcsFile(ics, `Tugas_${task.title.replace(/\s+/g, '_')}`);
  };

  // Rundown modal handlers
  const handleOpenAddRundown = () => {
    setEditingRundown(null);
    setRundownForm({
      time: '08:00 - 09:00',
      activity: '',
      pic: 'MC Ryan & Tim WO',
      location: couple.weddingVenue,
      notes: '',
    });
    setIsRundownModalOpen(true);
  };

  const handleOpenEditRundown = (item: RundownItem) => {
    setEditingRundown(item);
    setRundownForm({
      time: item.time,
      activity: item.activity,
      pic: item.pic,
      location: item.location,
      notes: item.notes,
    });
    setIsRundownModalOpen(true);
  };

  const handleSaveRundown = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRundown) {
      updateRundownItem(editingRundown.id, rundownForm);
    } else {
      addRundownItem(rundownForm);
    }
    setIsRundownModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header and SubTab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">
            Timeline Persiapan & Rundown Hari-H
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Pantau roadmap milestone H-12 bulan hingga detail rundown menit demi menit acara pernikahan
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportTimelineCsv(timelineTasks, rundownItems)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-stone-500" />
            Ekspor CSV
          </button>
          <button
            onClick={activeSubTab === 'roadmap' ? handleExportAllIcs : handleExportRundownIcs}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg transition-colors"
          >
            <CalendarCheck className="w-3.5 h-3.5 text-stone-500" />
            Sinkronkan Kalender (.ics)
          </button>
          <button
            onClick={activeSubTab === 'roadmap' ? handleOpenAddTask : handleOpenAddRundown}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-stone-900 hover:bg-stone-800 rounded-lg transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            {activeSubTab === 'roadmap' ? 'Tambah Tugas' : 'Tambah Prosesi'}
          </button>
        </div>
      </div>

      {/* SubTab Toggle Bar */}
      <div className="flex items-center justify-between border-b border-stone-200">
        <div className="flex items-center gap-6 text-sm font-medium">
          <button
            onClick={() => setActiveSubTab('roadmap')}
            className={`pb-3 transition-colors relative ${
              activeSubTab === 'roadmap'
                ? 'text-stone-900 font-semibold border-b-2 border-stone-900'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Roadmap Persiapan ({timelineTasks.length} Tugas)
          </button>
          <button
            onClick={() => setActiveSubTab('rundown')}
            className={`pb-3 transition-colors relative ${
              activeSubTab === 'rundown'
                ? 'text-stone-900 font-semibold border-b-2 border-stone-900'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Rundown Hari-H ({rundownItems.length} Prosesi)
          </button>
        </div>

        {/* Filters if in Roadmap */}
        {activeSubTab === 'roadmap' && (
          <div className="hidden sm:flex items-center gap-2 pb-2">
            <select
              value={selectedPhase}
              onChange={(e) => setSelectedPhase(e.target.value)}
              className="text-xs px-2.5 py-1 border border-stone-300 rounded-lg bg-white text-stone-700 focus:outline-none"
            >
              <option value="all">Semua Fase</option>
              {phases.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <select
              value={selectedAssignee}
              onChange={(e) => setSelectedAssignee(e.target.value)}
              className="text-xs px-2.5 py-1 border border-stone-300 rounded-lg bg-white text-stone-700 focus:outline-none"
            >
              <option value="all">Semua Penanggung Jawab</option>
              <option value="Rival">Rival (Pria)</option>
              <option value="Anisa">Anisa (Wanita)</option>
              <option value="Bersama">Bersama</option>
              <option value="Wedding Organizer">Wedding Organizer</option>
            </select>
          </div>
        )}
      </div>

      {/* ROADMAP VIEW */}
      {activeSubTab === 'roadmap' && (
        <div className="space-y-6">
          {phases.map((phase) => {
            const tasksInPhase = groupedTasks.get(phase) || [];
            if (tasksInPhase.length === 0 && selectedPhase !== 'all') return null;

            const completedCount = tasksInPhase.filter((t) => t.status === 'Selesai').length;

            return (
              <div
                key={phase}
                className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden"
              >
                {/* Phase Header */}
                <div className="px-5 py-3.5 bg-stone-50/70 border-b border-stone-200/80 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-serif font-bold text-stone-900 text-sm">
                      {phase}
                    </span>
                    <span className="text-xs text-stone-400">·</span>
                    <span className="text-xs text-stone-500">
                      {completedCount} / {tasksInPhase.length} Selesai
                    </span>
                  </div>
                  <span className="text-[11px] text-stone-500 font-mono">
                    {phase === 'Hari-H' ? couple.weddingDate : 'Sebelum Hari-H'}
                  </span>
                </div>

                {/* Tasks List */}
                <div className="divide-y divide-stone-100">
                  {tasksInPhase.length === 0 ? (
                    <div className="p-4 text-xs text-stone-400 italic text-center">
                      Belum ada tugas pada fase ini.
                    </div>
                  ) : (
                    tasksInPhase.map((task) => {
                      const isCompleted = task.status === 'Selesai';
                      const urgency = getTaskUrgency(task);
                      const gCalLink = getGoogleCalendarLink(
                        `💍 Nikah: ${task.title}`,
                        `${task.description}\nPenanggung jawab: ${task.assignedTo}`,
                        task.dueDate,
                        task.location || couple.weddingVenue
                      );

                      return (
                        <div
                          key={task.id}
                          className={`p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            isCompleted ? 'bg-stone-50/40 opacity-70' : 'hover:bg-stone-50/50'
                          }`}
                        >
                          {/* Task Checkbox & Main Info */}
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <button
                              onClick={() => toggleTaskStatus(task.id)}
                              className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors ${
                                isCompleted
                                  ? 'bg-emerald-600 text-white'
                                  : 'border border-stone-300 hover:border-stone-500 bg-white'
                              }`}
                            >
                              {isCompleted && <CheckCircle2 className="w-4 h-4" />}
                            </button>

                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`text-xs font-semibold ${
                                    isCompleted ? 'line-through text-stone-500' : 'text-stone-900'
                                  }`}
                                >
                                  {task.title}
                                </span>
                                {urgency === 'urgent' && (
                                  <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
                                    Mendekati Batas Waktu
                                  </span>
                                )}
                                {urgency === 'overdue' && (
                                  <span className="text-[10px] font-bold text-rose-800 bg-rose-100 px-1.5 py-0.5 rounded">
                                    Terlambat
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-stone-600 line-clamp-2">
                                {task.description}
                              </p>
                              <div className="flex flex-wrap items-center gap-3 text-[11px] text-stone-500">
                                <span className="font-mono text-stone-700">
                                  Tenggat: {task.dueDate}
                                </span>
                                <span>·</span>
                                <span>Penanggung jawab: <strong className="text-stone-800">{task.assignedTo}</strong></span>
                                {task.location && (
                                  <>
                                    <span>·</span>
                                    <span className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3 text-stone-400" />
                                      {task.location}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Task Actions (Calendar Sync & Editing) */}
                          <div className="flex items-center gap-1.5 shrink-0 pl-8 sm:pl-0">
                            <a
                              href={gCalLink}
                              target="_blank"
                              rel="noreferrer"
                              title="Tambahkan ke Google Calendar"
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors whitespace-nowrap"
                            >
                              <ExternalLink className="w-3 h-3 text-stone-500" />
                              Google Calendar
                            </a>
                            <button
                              onClick={() => handleDownloadSingleIcs(task)}
                              title="Unduh file .ics"
                              className="p-1.5 text-stone-500 hover:text-stone-800 hover:bg-stone-100 rounded-lg transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleOpenEditTask(task)}
                              title="Edit Tugas"
                              className="p-1.5 text-stone-500 hover:text-stone-800 hover:bg-stone-100 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteTimelineTask(task.id)}
                              title="Hapus Tugas"
                              className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* RUNDOWN VIEW (Minute-by-minute rundown) */}
      {activeSubTab === 'rundown' && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden space-y-4">
          <div className="p-4 bg-stone-50/70 border-b border-stone-200 flex items-center justify-between">
            <div>
              <div className="font-serif text-sm font-bold text-stone-900">
                Susunan Acara Hari-H (Rundown Akad & Resepsi)
              </div>
              <div className="text-[11px] text-stone-500 mt-0.5">
                Tanggal: {couple.weddingDate} · Lokasi: {couple.weddingVenue}
              </div>
            </div>
            <button
              onClick={handleExportRundownIcs}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg transition-colors"
            >
              <CalendarCheck className="w-3.5 h-3.5 text-stone-500" />
              Sinkronkan Rundown ke Google Calendar
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-stone-600 font-semibold">
                  <th className="py-3 px-4 w-36">Waktu</th>
                  <th className="py-3 px-4">Kegiatan / Prosesi</th>
                  <th className="py-3 px-4">Penanggung Jawab</th>
                  <th className="py-3 px-4">Lokasi Ruangan</th>
                  <th className="py-3 px-4">Catatan Khusus</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rundownItems.map((item) => (
                  <tr key={item.id} className="hover:bg-stone-50/60 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-stone-900 tabular-nums">
                      {item.time}
                    </td>
                    <td className="py-3 px-4 font-semibold text-stone-900">
                      {item.activity}
                    </td>
                    <td className="py-3 px-4 font-medium text-stone-700">
                      {item.pic}
                    </td>
                    <td className="py-3 px-4 text-stone-600">
                      {item.location}
                    </td>
                    <td className="py-3 px-4 text-stone-500 text-[11px]">
                      {item.notes || '-'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEditRundown(item)}
                          className="p-1.5 text-stone-600 hover:bg-stone-100 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteRundownItem(item.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Task Modal */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-stone-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200">
            <h3 className="font-serif text-lg font-bold text-stone-900 mb-4">
              {editingTask ? 'Edit Tugas Timeline' : 'Tambah Tugas Persiapan Baru'}
            </h3>
            <form onSubmit={handleSaveTask} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Judul Tugas / Milestone</label>
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  placeholder="Contoh: Booking MUA Pengantin..."
                  className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Fase Persiapan</label>
                  <select
                    value={taskForm.phase}
                    onChange={(e) => setTaskForm({ ...taskForm, phase: e.target.value as TimelinePhase })}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                  >
                    {phases.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Tenggat Waktu (Due Date)</label>
                  <input
                    type="date"
                    value={taskForm.dueDate}
                    onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Penanggung Jawab</label>
                  <select
                    value={taskForm.assignedTo}
                    onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value as any })}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                  >
                    <option value="Rival">Rival (Pria)</option>
                    <option value="Anisa">Anisa (Wanita)</option>
                    <option value="Bersama">Bersama</option>
                    <option value="Wedding Organizer">Wedding Organizer</option>
                    <option value="Keluarga">Keluarga</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Status Pengerjaan</label>
                  <select
                    value={taskForm.status}
                    onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value as TaskStatus })}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                  >
                    <option value="Belum Dimulai">Belum Dimulai</option>
                    <option value="Sedang Berjalan">Sedang Berjalan</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Lokasi Koordinasi</label>
                <input
                  type="text"
                  value={taskForm.location}
                  onChange={(e) => setTaskForm({ ...taskForm, location: e.target.value })}
                  placeholder="Contoh: Gedung / Rumah / KUA"
                  className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Deskripsi & Instruksi</label>
                <textarea
                  rows={2}
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  placeholder="Detail yang perlu disiapkan..."
                  className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-stone-900 rounded-lg hover:bg-stone-800 transition-colors"
                >
                  Simpan Tugas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rundown Modal */}
      {isRundownModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-stone-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200">
            <h3 className="font-serif text-lg font-bold text-stone-900 mb-4">
              {editingRundown ? 'Edit Prosesi Rundown' : 'Tambah Prosesi Rundown Hari-H'}
            </h3>
            <form onSubmit={handleSaveRundown} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Rentang Waktu</label>
                <input
                  type="text"
                  value={rundownForm.time}
                  onChange={(e) => setRundownForm({ ...rundownForm, time: e.target.value })}
                  placeholder="08:00 - 09:15"
                  className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Nama Prosesi / Kegiatan</label>
                <input
                  type="text"
                  value={rundownForm.activity}
                  onChange={(e) => setRundownForm({ ...rundownForm, activity: e.target.value })}
                  placeholder="Akad Nikah / Sungkeman / Resepsi..."
                  className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Koordinator</label>
                  <input
                    type="text"
                    value={rundownForm.pic}
                    onChange={(e) => setRundownForm({ ...rundownForm, pic: e.target.value })}
                    placeholder="MC / WO / Tim Rias"
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Area / Lokasi</label>
                  <input
                    type="text"
                    value={rundownForm.location}
                    onChange={(e) => setRundownForm({ ...rundownForm, location: e.target.value })}
                    placeholder="Pelaminan / Ruang Akad"
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Catatan Teknis / Lagu Pengiring</label>
                <textarea
                  rows={2}
                  value={rundownForm.notes}
                  onChange={(e) => setRundownForm({ ...rundownForm, notes: e.target.value })}
                  placeholder="Perlengkapan yang harus ready..."
                  className="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRundownModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-stone-900 rounded-lg hover:bg-stone-800 transition-colors"
                >
                  Simpan Rundown
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
