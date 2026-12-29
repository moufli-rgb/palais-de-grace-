import { useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  Download,
  Plus,
  Printer,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  deleteStoredRecord,
  exportBackupJson,
  exportRecordsCsv,
  importBackupJson,
  updateMemberRecord,
  updateWorkerRecord,
} from '../lib/storageService';
import { formatFrenchDate } from '../lib/validation';
import {
  AVAILABILITY_LABELS,
  DEPARTMENT_NAMES,
  MARITAL_LABELS,
  STATUS_LABELS,
  type MaritalStatus,
  type MemberRecord,
  type PersonCategory,
  type RecordStatus,
  type UnifiedRecord,
  type WorkerAvailability,
  type WorkerRecord,
} from '../types';
import { DigitalCard } from './DigitalCard';

interface AdminDirectoryViewProps {
  workers: WorkerRecord[];
  members: MemberRecord[];
  onDataChanged: () => void;
  onStartRegistration: (cat: PersonCategory) => void;
}

type CategoryFilter = 'tous' | 'ouvrier' | 'fidele';
type StatusFilter = 'tous' | RecordStatus;

export function AdminDirectoryView({
  workers,
  members,
  onDataChanged,
  onStartRegistration,
}: AdminDirectoryViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('tous');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('tous');
  const [notice, setNotice] = useState<string | null>(null);

  const [selected, setSelected] = useState<UnifiedRecord | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editNeighborhood, setEditNeighborhood] = useState('');
  const [editStatus, setEditStatus] = useState<RecordStatus>('actif');
  const [editNotes, setEditNotes] = useState('');
  const [editDepartment, setEditDepartment] = useState(DEPARTMENT_NAMES[0]);
  const [editRoleTitle, setEditRoleTitle] = useState('');
  const [editAvailability, setEditAvailability] = useState<WorkerAvailability>('dimanche');
  const [editTraining, setEditTraining] = useState(false);
  const [editEmergency, setEditEmergency] = useState('');
  const [editHomeGroup, setEditHomeGroup] = useState('');
  const [editBaptized, setEditBaptized] = useState(false);
  const [editMarital, setEditMarital] = useState<MaritalStatus>('celibataire');
  const [editFamilySize, setEditFamilySize] = useState(1);

  const allRecords = useMemo<UnifiedRecord[]>(() => {
    return [
      ...workers.map((w) => ({ ...w, category: 'ouvrier' as const })),
      ...members.map((m) => ({ ...m, category: 'fidele' as const })),
    ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [workers, members]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allRecords.filter((rec) => {
      if (categoryFilter !== 'tous' && rec.category !== categoryFilter) return false;
      if (statusFilter !== 'tous' && rec.status !== statusFilter) return false;
      if (!q) return true;
      const hay = [
        rec.firstName,
        rec.lastName,
        rec.referenceCode,
        rec.phone,
        rec.city,
        rec.email ?? '',
        rec.category === 'ouvrier' ? rec.department : rec.homeGroup ?? '',
        rec.category === 'ouvrier' ? rec.roleTitle : '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [allRecords, categoryFilter, statusFilter, searchQuery]);

  const pendingOrReviewCount = useMemo(
    () =>
      allRecords.filter((r) => r.status === 'en_attente' || r.status === 'a_verifier')
        .length,
    [allRecords],
  );

  const openDetail = (rec: UnifiedRecord) => {
    setSelected(rec);
    setConfirmDelete(false);
    setEditPhone(rec.phone);
    setEditEmail(rec.email ?? '');
    setEditCity(rec.city);
    setEditNeighborhood(rec.neighborhood ?? '');
    setEditStatus(rec.status);
    setEditNotes(rec.notes ?? '');
    if (rec.category === 'ouvrier') {
      setEditDepartment(rec.department);
      setEditRoleTitle(rec.roleTitle);
      setEditAvailability(rec.availability);
      setEditTraining(rec.trainingCompleted);
      setEditEmergency(rec.emergencyContact ?? '');
    } else {
      setEditHomeGroup(rec.homeGroup ?? '');
      setEditBaptized(rec.baptized);
      setEditMarital(rec.maritalStatus);
      setEditFamilySize(rec.familySize);
    }
  };

  const handleSaveDetail = () => {
    if (!selected) return;
    if (selected.category === 'ouvrier') {
      updateWorkerRecord(selected.id, {
        phone: editPhone,
        email: editEmail,
        city: editCity,
        neighborhood: editNeighborhood,
        department: editDepartment,
        roleTitle: editRoleTitle,
        availability: editAvailability,
        trainingCompleted: editTraining,
        emergencyContact: editEmergency,
        notes: editNotes,
        status: editStatus,
      });
    } else {
      updateMemberRecord(selected.id, {
        phone: editPhone,
        email: editEmail,
        city: editCity,
        neighborhood: editNeighborhood,
        maritalStatus: editMarital,
        familySize: editFamilySize,
        baptized: editBaptized,
        homeGroup: editHomeGroup,
        notes: editNotes,
        status: editStatus,
      });
    }
    setNotice(`Fiche ${selected.referenceCode} mise à jour.`);
    setSelected(null);
    onDataChanged();
  };

  const handleDelete = () => {
    if (!selected) return;
    deleteStoredRecord(selected.category, selected.id);
    setNotice(`Fiche ${selected.referenceCode} supprimée.`);
    setSelected(null);
    setConfirmDelete(false);
    onDataChanged();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const { added } = importBackupJson(text);
      setNotice(`${added} ${added > 1 ? 'fiches importées' : 'fiche importée'}.`);
      onDataChanged();
    } catch {
      setNotice('Le fichier sélectionné n’est pas une sauvegarde PDG valide.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10 space-y-6">
      {/* Header */}
      <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#145A32]/10">
        <h1 className="font-serif text-[clamp(2rem,3.6vw,2.75rem)] font-semibold text-[#145A32] leading-tight">
          Registre PDG
        </h1>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onStartRegistration('ouvrier')}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#145A32] text-white text-sm font-medium hover:bg-[#0E4225] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#E7D8B5]" />
            <span>Nouvelle fiche</span>
          </button>
          <button
            type="button"
            onClick={() => exportRecordsCsv(workers, members)}
            disabled={allRecords.length === 0}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-[#C6A45C]/65 bg-white text-sm font-medium text-[#145A32] hover:bg-[#F7F9F7] disabled:opacity-45 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#8C6D2C]" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Clean KPI Strip */}
      <div className="no-print grid grid-cols-2 lg:grid-cols-4 border-b border-[#145A32]/10 pb-5 gap-y-4">
        <div className="pr-4">
          <p className="text-xs text-[#506157]">Total</p>
          <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#145A32] tabular-nums">
            {allRecords.length}
          </p>
        </div>
        <div className="pl-4 lg:pl-0">
          <p className="text-xs text-[#506157]">Ouvriers</p>
          <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#145A32] tabular-nums">
            {workers.length}
          </p>
        </div>
        <div className="pr-4">
          <p className="text-xs text-[#506157]">Fidèles</p>
          <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#145A32] tabular-nums">
            {members.length}
          </p>
        </div>
        <div className="pl-4 lg:pl-0">
          <p className="text-xs text-[#506157]">À vérifier</p>
          <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#8C6D2C] tabular-nums">
            {pendingOrReviewCount}
          </p>
        </div>
      </div>

      {notice && (
        <div className="no-print rounded-xl border border-[#145A32]/20 bg-[#F7F9F7] px-4 py-3 text-sm text-[#145A32] flex items-center justify-between gap-3">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Fermer"
            className="text-[#506157] hover:text-[#145A32] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#506157] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Nom, téléphone, ville ou référence PDG..."
            className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-[#145A32]/18 bg-white text-[15px] text-[#16241C] placeholder:text-[#506157]/60 focus:outline-none focus:ring-2 focus:ring-[#145A32]/15 focus:border-[#145A32]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex p-1 rounded-xl bg-[#F7F9F7] border border-[#145A32]/10">
            {([
              { id: 'tous', label: 'Tous' },
              { id: 'ouvrier', label: 'Ouvriers' },
              { id: 'fidele', label: 'Fidèles' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCategoryFilter(opt.id)}
                className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  categoryFilter === opt.id
                    ? 'bg-white text-[#145A32] shadow-sm border border-[#C6A45C]/30'
                    : 'text-[#506157] hover:text-[#145A32]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filtrer par statut"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="min-h-[46px] px-3.5 rounded-xl border border-[#145A32]/18 bg-white text-sm text-[#16241C]"
          >
            <option value="tous">Tous les statuts</option>
            {(Object.keys(STATUS_LABELS) as RecordStatus[]).map((st) => (
              <option key={st} value={st}>
                {STATUS_LABELS[st]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Records List */}
      {filteredRecords.length === 0 ? (
        <div className="no-print rounded-3xl border border-[#145A32]/10 bg-[#F7F9F7] p-8 sm:p-12 text-center space-y-4">
          <p className="font-serif text-2xl font-semibold text-[#145A32]">
            {allRecords.length === 0
              ? 'Aucune fiche enregistrée'
              : 'Aucun résultat pour cette recherche'}
          </p>
          {allRecords.length === 0 && (
            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onStartRegistration('ouvrier')}
                className="min-h-[48px] px-6 rounded-xl bg-[#145A32] text-white text-sm font-medium cursor-pointer"
              >
                Enregistrer un ouvrier
              </button>
              <button
                type="button"
                onClick={() => onStartRegistration('fidele')}
                className="min-h-[48px] px-6 rounded-xl border border-[#C6A45C]/65 bg-white text-[#145A32] text-sm font-medium cursor-pointer"
              >
                Enregistrer un fidèle
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Mobile Rows */}
          <div className="no-print lg:hidden divide-y divide-[#145A32]/10 border-t border-b border-[#145A32]/10">
            {filteredRecords.map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={() => openDetail(rec)}
                className="w-full py-4 flex items-center justify-between gap-3 text-left min-h-[68px] hover:bg-[#F7F9F7] transition-colors cursor-pointer"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="font-semibold text-[15px] text-[#16241C] truncate">
                    {rec.firstName} {rec.lastName}
                  </div>
                  <div className="text-xs text-[#506157] flex flex-wrap items-center gap-x-1.5">
                    <span className="text-[#145A32] font-medium">
                      {rec.category === 'ouvrier' ? 'Ouvrier' : 'Fidèle'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">
                      {rec.category === 'ouvrier' ? rec.department : rec.city}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px] tabular-nums">
                      {rec.referenceCode}
                    </span>
                  </div>
                  <div className="text-[11.5px] font-medium text-[#8C6D2C]">
                    {STATUS_LABELS[rec.status]}
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#506157]/70 shrink-0" />
              </button>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="no-print hidden lg:block overflow-x-auto border-t border-b border-[#145A32]/12">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#145A32]/10 text-[11.5px] font-medium text-[#506157]">
                  <th className="py-3.5 pr-4">Référence</th>
                  <th className="py-3.5 px-4">Nom complet</th>
                  <th className="py-3.5 px-4">Catégorie</th>
                  <th className="py-3.5 px-4">Département / Ville</th>
                  <th className="py-3.5 px-4">Téléphone</th>
                  <th className="py-3.5 px-4">Statut</th>
                  <th className="py-3.5 pl-4 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#145A32]/8 text-sm">
                {filteredRecords.map((rec) => (
                  <tr
                    key={rec.id}
                    onClick={() => openDetail(rec)}
                    className="hover:bg-[#F7F9F7] transition-colors cursor-pointer"
                  >
                    <td className="py-4 pr-4 font-mono text-xs text-[#8C6D2C] tabular-nums whitespace-nowrap">
                      {rec.referenceCode}
                    </td>
                    <td className="py-4 px-4 font-medium text-[#16241C] whitespace-nowrap">
                      {rec.firstName} {rec.lastName}
                    </td>
                    <td className="py-4 px-4 text-[#145A32] whitespace-nowrap">
                      {rec.category === 'ouvrier' ? 'Ouvrier' : 'Fidèle'}
                    </td>
                    <td className="py-4 px-4 text-[#506157]">
                      {rec.category === 'ouvrier'
                        ? `${rec.department} · ${rec.roleTitle}`
                        : `${rec.city}${rec.homeGroup ? ` · ${rec.homeGroup}` : ''}`}
                    </td>
                    <td className="py-4 px-4 text-[#506157] tabular-nums whitespace-nowrap">
                      {rec.phone}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap text-xs font-medium text-[#145A32]">
                      {STATUS_LABELS[rec.status]}
                    </td>
                    <td className="py-4 pl-4 text-right text-xs text-[#506157] tabular-nums whitespace-nowrap">
                      {formatFrenchDate(rec.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Quiet Local Backup / Transfer Footer */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[#506157]">
        <span>Enregistrement rapide sur cet appareil</span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            disabled={allRecords.length === 0}
            onClick={() => exportBackupJson(workers, members)}
            className="inline-flex items-center gap-1.5 hover:text-[#145A32] disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#C6A45C]" />
            <span>Sauvegarder (JSON)</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 hover:text-[#145A32] cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#C6A45C]" />
            <span>Importer</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
          />
        </div>
      </div>

      {/* Detail Bottom Sheet / Slide-Over Drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end lg:items-stretch justify-end"
          onClick={() => setSelected(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full lg:max-w-xl max-h-[92dvh] lg:max-h-dvh overflow-y-auto bg-white rounded-t-3xl lg:rounded-none p-5 sm:p-7 space-y-6 shadow-2xl"
          >
            <div className="no-print lg:hidden w-10 h-1 bg-[#145A32]/20 rounded-full mx-auto -mt-1" />

            <div className="no-print flex items-start justify-between gap-4 border-b border-[#145A32]/10 pb-4">
              <div>
                <p className="text-xs font-mono text-[#8C6D2C] tabular-nums">
                  {selected.referenceCode}
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#145A32]">
                  {selected.firstName} {selected.lastName}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setSelected(null)}
                className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-full hover:bg-[#F7F9F7] cursor-pointer"
              >
                <X className="w-5 h-5 text-[#506157]" />
              </button>
            </div>

            <DigitalCard record={selected} />

            <div className="no-print flex justify-end">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl border border-[#C6A45C]/60 bg-white text-xs font-medium text-[#145A32] hover:bg-[#F7F9F7] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[#8C6D2C]" />
                <span>Imprimer / PDF</span>
              </button>
            </div>

            <div className="no-print space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#16241C] mb-1.5">
                  Statut
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(Object.keys(STATUS_LABELS) as RecordStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setEditStatus(st)}
                      className={`min-h-[42px] px-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                        editStatus === st
                          ? 'bg-[#145A32] border-[#145A32] text-white'
                          : 'bg-white border-[#145A32]/15 text-[#506157] hover:bg-[#F7F9F7]'
                      }`}
                    >
                      {STATUS_LABELS[st]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#16241C] mb-1">
                    Téléphone
                  </label>
                  <input
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#145A32]/20 text-[15px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#16241C] mb-1">
                    E-mail
                  </label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#145A32]/20 text-[15px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#16241C] mb-1">
                    Ville
                  </label>
                  <input
                    type="text"
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#145A32]/20 text-[15px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#16241C] mb-1">
                    Quartier
                  </label>
                  <input
                    type="text"
                    value={editNeighborhood}
                    onChange={(e) => setEditNeighborhood(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#145A32]/20 text-[15px]"
                  />
                </div>
              </div>

              {selected.category === 'ouvrier' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#16241C] mb-1">
                      Département
                    </label>
                    <select
                      value={editDepartment}
                      onChange={(e) => setEditDepartment(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#145A32]/20 bg-white text-sm"
                    >
                      {DEPARTMENT_NAMES.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#16241C] mb-1">
                      Fonction
                    </label>
                    <input
                      type="text"
                      value={editRoleTitle}
                      onChange={(e) => setEditRoleTitle(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#145A32]/20 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#16241C] mb-1">
                      Disponibilité
                    </label>
                    <select
                      value={editAvailability}
                      onChange={(e) =>
                        setEditAvailability(e.target.value as WorkerAvailability)
                      }
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#145A32]/20 bg-white text-sm"
                    >
                      {(Object.keys(AVAILABILITY_LABELS) as WorkerAvailability[]).map((k) => (
                        <option key={k} value={k}>
                          {AVAILABILITY_LABELS[k]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <label className="flex items-center gap-2.5 pt-5 text-sm text-[#16241C] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editTraining}
                      onChange={(e) => setEditTraining(e.target.checked)}
                      className="w-4 h-4 accent-[#145A32]"
                    />
                    <span>Formation suivie</span>
                  </label>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#16241C] mb-1">
                      Cellule / groupe
                    </label>
                    <input
                      type="text"
                      value={editHomeGroup}
                      onChange={(e) => setEditHomeGroup(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#145A32]/20 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#16241C] mb-1">
                      Situation
                    </label>
                    <select
                      value={editMarital}
                      onChange={(e) => setEditMarital(e.target.value as MaritalStatus)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#145A32]/20 bg-white text-sm"
                    >
                      {(Object.keys(MARITAL_LABELS) as MaritalStatus[]).map((k) => (
                        <option key={k} value={k}>
                          {MARITAL_LABELS[k]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#16241C] mb-1">
                      Personnes au foyer
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={25}
                      value={editFamilySize}
                      onChange={(e) =>
                        setEditFamilySize(parseInt(e.target.value || '1', 10))
                      }
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#145A32]/20 text-sm tabular-nums"
                    />
                  </div>
                  <label className="flex items-center gap-2.5 pt-5 text-sm text-[#16241C] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editBaptized}
                      onChange={(e) => setEditBaptized(e.target.checked)}
                      className="w-4 h-4 accent-[#145A32]"
                    />
                    <span>Baptisé(e)</span>
                  </label>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#16241C] mb-1">
                  Remarque
                </label>
                <textarea
                  rows={2}
                  maxLength={400}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full p-3 rounded-xl border border-[#145A32]/20 text-sm resize-none"
                />
              </div>
            </div>

            <div className="no-print flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#145A32]/10">
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl text-xs font-medium text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Supprimer</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="min-h-[42px] px-3.5 rounded-xl bg-red-700 text-white text-xs font-medium cursor-pointer"
                  >
                    Confirmer
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[42px] px-3 rounded-xl border border-[#145A32]/15 text-xs text-[#506157] cursor-pointer"
                  >
                    Annuler
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleSaveDetail}
                className="min-h-[48px] px-6 rounded-xl bg-[#145A32] text-white text-sm font-medium hover:bg-[#0E4225] transition-colors cursor-pointer"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
