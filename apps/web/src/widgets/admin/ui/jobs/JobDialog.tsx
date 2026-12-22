import { useEffect, useRef, useState } from 'react';
import { Archive, ArchiveRestore, Pencil, Save, X } from 'lucide-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import Button from '@/shared/ui/Button';
import { fetchJob, saveJob } from '../../api/jobsApi';
import { documentErrorMessage } from '../../lib/adminDocuments';
import type { JobDetail, JobDraft } from '../../model/jobTypes';
import { JobDetailView } from './JobDetail';
import { JobForm } from './JobForm';
import { action } from './JobField';

interface DialogProps {
  id: string;
  owner: string;
  close: () => void;
  saved: (job: JobDetail) => void;
}

function useJobDialog(props: DialogProps) {
  const [editing, edit] = useState(!props.id);
  const [dirty, markDirty] = useState(false);
  const [uploading, upload] = useState(false);
  const detail = useQuery({
    queryKey: ['admin-job', props.owner, props.id],
    queryFn: ({ signal }) => fetchJob(props.id, signal),
    enabled: !!props.id && !editing,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const mutation = useMutation({
    mutationFn: (draft: JobDraft) => saveJob(draft, detail.data),
    onSuccess: props.saved,
    retry: false,
    gcTime: 0,
  });
  const busy = mutation.isPending || uploading;
  function dismiss() {
    if (busy || (dirty && !window.confirm('저장하지 않은 공고 변경 사항을 버릴까요?'))) return;
    props.close();
  }
  function cancel() {
    if (!props.id) return dismiss();
    if (dirty && !window.confirm('수정 중인 내용을 버릴까요?')) return;
    mutation.reset();
    markDirty(false);
    edit(false);
  }
  function archive() {
    const job = detail.data;
    if (!job || busy) return;
    mutation.mutate({ ...job, progress: { ...job.progress, archived: !job.progress.archived } });
  }
  return { editing, edit, markDirty, upload, detail, mutation, busy, dismiss, cancel, archive };
}

function useModal(editing: boolean) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    node.showModal();
    return () => {
      node.close();
      document.body.style.overflow = overflow;
    };
  }, []);
  useEffect(() => {
    body.current?.scrollTo(0, 0);
    title.current?.focus();
  }, [editing]);
  return { dialog, body, title };
}

type State = ReturnType<typeof useJobDialog>;

function Actions({ state: s }: { state: State }) {
  if (s.editing)
    return (
      <>
        <button type="button" onClick={s.cancel} disabled={s.busy} className={action}>
          취소
        </button>
        <Button
          size="sm"
          className="min-h-11 gap-2"
          type="submit"
          form="job-form"
          disabled={s.busy}
        >
          <Save size={16} aria-hidden />
          {s.mutation.isPending ? '저장 중' : '기록 저장'}
        </Button>
      </>
    );
  if (!s.detail.data || s.detail.isError) return null;
  const archived = s.detail.data.progress.archived;
  const Icon = archived ? ArchiveRestore : Archive;
  return (
    <>
      <button type="button" className={action + ' mr-auto'} disabled={s.busy} onClick={s.archive}>
        <Icon size={16} aria-hidden />
        {archived ? '복원' : '보관'}
      </button>
      <Button
        type="button"
        size="sm"
        className="min-h-11 gap-2"
        disabled={s.busy}
        onClick={() => {
          s.mutation.reset();
          s.edit(true);
        }}
      >
        <Pencil size={16} aria-hidden />
        수정
      </Button>
    </>
  );
}

export function JobDialog(props: DialogProps) {
  const s = useJobDialog(props);
  const { dialog, body, title } = useModal(s.editing);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="job-dialog-title"
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-2xl bg-white text-surface-900 shadow-xl backdrop:bg-black/35"
      onCancel={e => {
        e.preventDefault();
        s.dismiss();
      }}
    >
      <div className="flex h-full min-w-0 flex-col">
        <header className="flex items-center justify-between gap-2 border-b border-surface-200 px-4 py-3 sm:px-6">
          <h2
            ref={title}
            tabIndex={-1}
            id="job-dialog-title"
            className="text-lg font-bold focus-visible:outline-none"
          >
            {!props.id ? '공고 등록' : s.editing ? '지원 기록 수정' : '공고 상세'}
          </h2>
          <button
            type="button"
            className={action}
            aria-label="닫기"
            title="닫기"
            disabled={s.busy}
            onClick={s.dismiss}
          >
            <X size={20} />
          </button>
        </header>
        <div
          ref={body}
          className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6"
        >
          {s.editing ? (
            <JobForm
              initial={s.detail.data}
              submit={s.mutation.mutate}
              busy={s.busy}
              uploading={s.upload}
              dirty={() => s.markDirty(true)}
            />
          ) : s.detail.isError ? (
            <div role="alert" className="text-sm">
              {documentErrorMessage(s.detail.error)}{' '}
              <button className={action} onClick={() => void s.detail.refetch()}>
                다시 시도
              </button>
            </div>
          ) : s.detail.data ? (
            <JobDetailView job={s.detail.data} />
          ) : (
            <p role="status">기록 확인 중</p>
          )}
        </div>
        {s.mutation.error && (
          <p role="alert" className="bg-rose-50 px-5 py-3 text-sm text-rose-800">
            {documentErrorMessage(s.mutation.error)}
          </p>
        )}
        <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-surface-200 p-4 sm:px-6">
          <Actions key={s.editing ? 'edit' : 'detail'} state={s} />
        </footer>
      </div>
    </dialog>
  );
}
