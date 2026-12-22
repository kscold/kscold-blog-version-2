import { useEffect, useRef, useState } from 'react';
import { FilePlus2, Search, Upload } from 'lucide-react';
import { fetchAdminDocuments, uploadAdminDocument } from '../../api/adminDocumentsApi';
import {
  DOCUMENT_ACCEPT,
  documentErrorMessage,
  formatDocumentDate,
  formatDocumentSize,
  validateDocumentFile,
} from '../../lib/adminDocuments';
import type { AdminDocument, AdminDocumentPage } from '../../model/adminDocumentTypes';
import { action, inputClass } from './JobField';

interface PickerProps {
  linked: string[];
  select: (file: AdminDocument) => void;
  uploading: (value: boolean) => void;
}

function Library({ linked, select }: Pick<PickerProps, 'linked' | 'select'>) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [result, setResult] = useState<AdminDocumentPage>();
  const [error, setError] = useState('');
  const [tick, refresh] = useState(0);
  useEffect(() => {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => {
      void fetchAdminDocuments({ query, category: '', page }, ctrl.signal)
        .then(data => {
          if (!ctrl.signal.aborted) setResult(data);
        })
        .catch(err => {
          if (!ctrl.signal.aborted) setError(documentErrorMessage(err));
        });
    }, 180);
    return () => {
      ctrl.abort();
      window.clearTimeout(timer);
    };
  }, [query, page, tick]);
  function change(index: number) {
    setPage(index);
    setError('');
    setResult(undefined);
    refresh(v => v + 1);
  }
  return (
    <div className="space-y-2">
      <input
        type="search"
        className={inputClass}
        maxLength={100}
        aria-label="문서함 검색"
        placeholder="파일명 또는 문서 제목"
        value={query}
        onChange={e => {
          setQuery(e.target.value);
          change(0);
        }}
        onKeyDown={e => {
          if (e.key === 'Enter') e.preventDefault();
        }}
      />
      {error ? (
        <div role="alert">
          {error}
          <button type="button" className={action} onClick={() => change(page)}>
            다시 시도
          </button>
        </div>
      ) : !result ? (
        <p role="status">문서 확인 중</p>
      ) : (
        <DocumentOptions result={result} select={select} linked={linked} move={change} />
      )}
    </div>
  );
}

function DocumentOptions({
  result,
  select,
  linked,
  move,
}: Pick<PickerProps, 'linked' | 'select'> & {
  result: AdminDocumentPage;
  move: (index: number) => void;
}) {
  return (
    <>
      {!result.content.length && <p role="status">일치하는 파일이 없습니다.</p>}
      <ul className="max-h-60 divide-y divide-surface-200 overflow-y-auto">
        {result.content.map(file => (
          <li key={file.id}>
            <button
              type="button"
              onClick={() => select(file)}
              className="flex w-full min-w-0 items-center justify-between gap-3 rounded-md px-1 py-2 text-left hover:bg-surface-100 disabled:opacity-50"
              disabled={linked.includes(file.id)}
            >
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <span className="block font-semibold">{file.title}</span>
                <span className="block text-xs leading-5 text-surface-600">
                  {file.title !== file.fileName ? file.fileName + ' · ' : ''}
                  {formatDocumentDate(file.createdAt)} · {formatDocumentSize(file.size)}
                </span>
              </span>
              <FilePlus2 aria-hidden className="shrink-0" size={17} />
            </button>
          </li>
        ))}
      </ul>
      {result.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button
            type="button"
            className={action}
            disabled={!result.number}
            onClick={() => move(result.number - 1)}
          >
            이전 문서
          </button>
          {result.number + 1} / {result.totalPages}
          <button
            type="button"
            className={action}
            disabled={result.number + 1 >= result.totalPages}
            onClick={() => move(result.number + 1)}
          >
            다음 문서
          </button>
        </div>
      )}
    </>
  );
}

export function JobDocumentPicker({ linked, select, uploading }: PickerProps) {
  const [library, show] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');
  const controller = useRef<AbortController | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => controller.current?.abort(), []);
  async function add(file: File) {
    const problem = validateDocumentFile(file);
    if (problem) {
      setError(problem);
      return;
    }
    const ctrl = new AbortController();
    controller.current = ctrl;
    setError('');
    setProgress(0);
    uploading(true);
    try {
      const doc = await uploadAdminDocument({
        file,
        category: 'RESUME',
        description: '채용 공고 자료',
        signal: ctrl.signal,
        onProgress: setProgress,
      });
      if (!ctrl.signal.aborted) select(doc);
    } catch (err) {
      if (!ctrl.signal.aborted) setError(documentErrorMessage(err));
    } finally {
      if (!ctrl.signal.aborted) {
        setProgress(null);
        uploading(false);
      }
    }
  }
  return (
    <div className="space-y-2 text-sm">
      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          className={action}
          aria-expanded={library}
          disabled={progress !== null}
          onClick={() => show(!library)}
        >
          <Search size={16} aria-hidden />
          문서함에서 선택
        </button>
        <input
          type="file"
          ref={input}
          className="hidden"
          aria-label="개인 문서함에 추가"
          accept={DOCUMENT_ACCEPT}
          onChange={e => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void add(file);
          }}
        />
        <button
          type="button"
          className={action}
          disabled={progress !== null}
          onClick={() => input.current?.click()}
        >
          <Upload size={16} aria-hidden />
          {progress === null ? '문서함에 업로드' : progress + '%'}
        </button>
      </div>
      {error && (
        <p className="text-rose-800" role="alert">
          {error}
        </p>
      )}
      {library && progress === null && (
        <Library
          linked={linked}
          select={file => {
            select(file);
            show(false);
          }}
        />
      )}
    </div>
  );
}
