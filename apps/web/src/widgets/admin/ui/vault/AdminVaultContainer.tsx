'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAllVaultNotes } from '@/entities/vault';
import { useDeleteVaultNote } from '@/features/vault';
import { VaultNote } from '@/shared/model/types/vault';
import { useAlert } from '@/shared/model/alertStore';
import { AdminActionLink, AdminPage, AdminPageHeader } from '@/shared/ui/AdminPage';
import { AdminTabs } from '@/shared/ui/AdminTabs';
import { VaultAgentGovernancePanel } from './VaultAgentGovernancePanel';
import { VaultNoteList } from './VaultNoteList';

type VaultTab = 'notes' | 'agent';

const TABS = [
  { key: 'notes', label: '노트' },
  { key: 'agent', label: 'Agent 실행 기록' },
] as const;

export function AdminVaultContainer() {
  const alert = useAlert();
  const params = useSearchParams();
  const selected = params.get('date') ?? '';
  const date =
    /^\d{4}-\d{2}-\d{2}$/.test(selected) &&
    Number.isFinite(Date.parse(selected)) &&
    new Date(selected).toISOString().startsWith(selected)
      ? selected
      : '';
  const tab = params.get('tab') === 'agent' ? 'agent' : 'notes';
  const setTab = (next: VaultTab) => {
    if (next === tab) return;
    const url = new URL(window.location.href);
    if (next === 'agent') url.searchParams.set('tab', next);
    else {
      url.searchParams.delete('tab');
      url.searchParams.delete('date');
    }
    window.history.pushState(null, '', url);
  };
  const [page, setPage] = useState(0);
  const {
    data: notesData,
    isLoading,
    isError,
    refetch,
  } = useAllVaultNotes(page, 50, tab === 'notes');
  const deleteNote = useDeleteVaultNote();

  const notes = notesData?.content || [];
  const totalPages = notesData?.totalPages || 0;
  const totalElements = notesData?.totalElements || 0;

  const handleDelete = async (note: VaultNote) => {
    if (!confirm(`"${note.title}" 노트를 삭제하시겠습니까?`)) return;

    try {
      await deleteNote.mutateAsync(note.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : '삭제에 실패했습니다.';
      alert.error(message);
    }
  };

  return (
    <AdminPage width="wide">
      <AdminPageHeader
        eyebrow="Vault"
        title="Vault 노트 관리"
        description={
          tab === 'notes' && notesData
            ? `노트 ${totalElements.toLocaleString('ko-KR')}개`
            : undefined
        }
        actions={<AdminActionLink href="/admin/vault/new">새 노트 작성</AdminActionLink>}
      />

      {/* 노트 정리가 주된 일이라 먼저 보여주고, Agent 기록은 필요할 때만 넘겨 본다. */}
      <AdminTabs label="Vault 관리 구역" tabs={TABS} active={tab} onChange={setTab} />

      {tab === 'agent' ? (
        <VaultAgentGovernancePanel key={date} date={date} />
      ) : isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 text-sm">
          노트를 불러오지 못했습니다.
          <button type="button" onClick={() => void refetch()} className="min-h-11 underline">
            다시 불러오기
          </button>
        </div>
      ) : isLoading ? (
        <div className="space-y-3">
          {[...Array(8)].map((_, index) => (
            <div key={index} className="h-16 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      ) : (
        <VaultNoteList
          notes={notes}
          totalPages={totalPages}
          totalElements={totalElements}
          page={page}
          onPageChange={setPage}
          onDelete={handleDelete}
        />
      )}
    </AdminPage>
  );
}
