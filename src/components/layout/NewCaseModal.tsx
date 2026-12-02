import React, { useState } from 'react';
import type { CaseChannelType } from '../../types';
import { ModalDialog } from '../ui/Primitives';

interface NewCaseModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    candidateName: string;
    role: string;
    company: string;
    city: string;
    channelType: CaseChannelType;
  }) => void;
}

export function NewCaseModal({ open, onClose, onSubmit }: NewCaseModalProps) {
  const [candidateName, setCandidateName] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('Meccanica Brianza Srl');
  const [city, setCity] = useState('Casablanca');
  const [channelType, setChannelType] = useState<CaseChannelType>('quote');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName.trim() || !role.trim() || !company.trim()) {
      setError('Compila nome candidato, mansione e azienda prima di aprire la pratica.');
      return;
    }
    onSubmit({ candidateName, role, company, city, channelType });
    setCandidateName('');
    setRole('');
    setError('');
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Nuova pratica"
      subtitle="L’agente genererà automaticamente la checklist documenti in base al canale scelto."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-[#FEF2F2] dark:bg-[#2C1414] border border-[#FECACA] dark:border-[#5B2121] text-xs text-[#B42318] dark:text-[#FCA5A5]">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="nc-name" className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1">
            Nome e cognome candidato
          </label>
          <input
            id="nc-name"
            type="text"
            value={candidateName}
            onChange={(e) => {
              setCandidateName(e.target.value);
              setError('');
            }}
            placeholder="es. Adil Mansouri"
            className="w-full h-9 px-3 rounded-lg bg-white dark:bg-[#0F141B] border border-[#D5D8DD] dark:border-[#2A3443] text-sm text-[#0E1116] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0B6E66]/30 focus:border-[#0B6E66]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="nc-role" className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1">
              Mansione
            </label>
            <input
              id="nc-role"
              type="text"
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setError('');
              }}
              placeholder="es. Tornitore CNC"
              className="w-full h-9 px-3 rounded-lg bg-white dark:bg-[#0F141B] border border-[#D5D8DD] dark:border-[#2A3443] text-sm text-[#0E1116] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0B6E66]/30 focus:border-[#0B6E66]"
            />
          </div>
          <div>
            <label htmlFor="nc-city" className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1">
              Città in Marocco
            </label>
            <input
              id="nc-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-white dark:bg-[#0F141B] border border-[#D5D8DD] dark:border-[#2A3443] text-sm text-[#0E1116] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0B6E66]/30 focus:border-[#0B6E66]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="nc-company" className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1">
            Azienda italiana
          </label>
          <input
            id="nc-company"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="w-full h-9 px-3 rounded-lg bg-white dark:bg-[#0F141B] border border-[#D5D8DD] dark:border-[#2A3443] text-sm text-[#0E1116] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0B6E66]/30 focus:border-[#0B6E66]"
          />
        </div>

        <div>
          <span className="block text-xs font-medium text-[#374151] dark:text-[#CBD5E1] mb-1.5">
            Canale di ingresso
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'quote', label: 'Quote · B2020' },
                { id: 'art23', label: 'Art. 23' },
                { id: 'stagionale', label: 'Stagionale' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setChannelType(opt.id)}
                className={`h-9 rounded-lg border text-xs font-medium transition-colors ${
                  channelType === opt.id
                    ? 'bg-[#E6F3F1] border-[#0B6E66] text-[#0B6E66] dark:bg-[#0F2E2B] dark:border-[#14B8A6] dark:text-[#5EEAD4]'
                    : 'bg-white dark:bg-[#0F141B] border-[#D5D8DD] dark:border-[#2A3443] text-[#4B5361] dark:text-[#94A3B8]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#ECEDF0] dark:border-[#1E2530]">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-3.5 rounded-lg border border-[#D5D8DD] dark:border-[#2A3443] text-xs font-medium text-[#4B5361] dark:text-[#CBD5E1] hover:bg-[#F3F4F6] dark:hover:bg-[#1E2530]"
          >
            Annulla
          </button>
          <button
            type="submit"
            className="h-9 px-4 rounded-lg bg-[#0B6E66] hover:bg-[#08564F] text-white text-xs font-medium transition-colors"
          >
            Apri pratica
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
