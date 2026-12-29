import { formatFrenchDate } from '../lib/validation';
import {
  AVAILABILITY_LABELS,
  BRAND_LOGO,
  MARITAL_LABELS,
  STATUS_LABELS,
  type UnifiedRecord,
} from '../types';
import { VerificationMatrix } from './BrandSeal';

export function DigitalCard({ record }: { record: UnifiedRecord }) {
  const isWorker = record.category === 'ouvrier';
  const statusColor =
    record.status === 'actif'
      ? 'text-[#145A32]'
      : record.status === 'en_attente'
        ? 'text-[#8C6D2C]'
        : record.status === 'a_verifier'
          ? 'text-amber-800'
          : 'text-[#506157]';

  return (
    <article className="print-card-only relative overflow-hidden rounded-3xl bg-white border border-[#C6A45C]/55 shadow-[0_20px_46px_-26px_rgba(20,90,50,0.2)]">
      {/* Deep green architectural header band with official PDG logo */}
      <div className="bg-[#145A32] px-5 sm:px-7 py-4 flex items-center justify-between gap-4 border-b border-[#C6A45C]/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center p-1 shrink-0">
            <img
              src={BRAND_LOGO}
              alt="Logo PDG"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <p className="font-serif text-[21px] leading-none font-semibold text-white">
              PDG
            </p>
            <p className="mt-1 text-[10.5px] tracking-[0.12em] uppercase text-[#E7D8B5]">
              Carte d’identification · {isWorker ? 'Ouvrier' : 'Fidèle'}
            </p>
          </div>
        </div>

        <span className="font-mono text-[11px] sm:text-xs text-white/95 tabular-nums whitespace-nowrap shrink-0">
          {record.referenceCode}
        </span>
      </div>

      {/* Card Body */}
      <div className="p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-4 min-w-0 flex-1">
          <div>
            <p className={`text-xs font-semibold ${statusColor}`}>
              Statut : {STATUS_LABELS[record.status]}
            </p>
            <h3 className="mt-1 font-serif text-[clamp(1.7rem,3vw,2.15rem)] leading-tight font-semibold text-[#16241C] break-words">
              {record.firstName} {record.lastName}
            </h3>
            <p className="text-xs text-[#506157] tabular-nums mt-0.5">
              {record.phone}
              {record.city ? ` · ${record.city}` : ''}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm border-t border-[#145A32]/10 pt-4">
            {isWorker ? (
              <>
                <div>
                  <span className="block text-[11px] text-[#506157]">Département</span>
                  <span className="font-medium text-[#145A32]">{record.department}</span>
                </div>
                <div>
                  <span className="block text-[11px] text-[#506157]">Fonction</span>
                  <span className="font-medium text-[#16241C]">{record.roleTitle}</span>
                </div>
                <div>
                  <span className="block text-[11px] text-[#506157]">Disponibilité</span>
                  <span className="text-[#16241C]">
                    {AVAILABILITY_LABELS[record.availability]}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-[#506157]">En service depuis</span>
                  <span className="tabular-nums text-[#16241C]">{record.startYear}</span>
                </div>
              </>
            ) : (
              <>
                <div>
                  <span className="block text-[11px] text-[#506157]">Situation</span>
                  <span className="font-medium text-[#16241C]">
                    {MARITAL_LABELS[record.maritalStatus]}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-[#506157]">Foyer</span>
                  <span className="tabular-nums text-[#16241C]">
                    {record.familySize} {record.familySize > 1 ? 'personnes' : 'personne'}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-[#506157]">Cellule / groupe</span>
                  <span className="text-[#16241C]">
                    {record.homeGroup || 'À attribuer'}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-[#506157]">Membre depuis</span>
                  <span className="tabular-nums text-[#16241C]">{record.arrivalYear}</span>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex sm:flex-col items-center justify-between sm:justify-center gap-2 border-t sm:border-t-0 sm:border-l border-[#C6A45C]/30 pt-4 sm:pt-0 sm:pl-6">
          <VerificationMatrix code={record.referenceCode} size={82} />
          <div className="text-right sm:text-center text-[11px] text-[#506157]">
            <span className="block">Enregistré le</span>
            <span className="font-medium text-[#16241C] tabular-nums">
              {formatFrenchDate(record.createdAt)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
