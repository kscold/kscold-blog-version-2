import { Plus, Unlink } from 'lucide-react';
import { PURPOSES, type JobMaterial, type Purpose } from '../../model/jobTypes';
import { JobDocumentPicker } from './JobDocumentPicker';
import { action, inputClass } from './JobField';

interface Props {
  items: JobMaterial[];
  applied: boolean;
  update: (items: JobMaterial[]) => void;
  uploading: (busy: boolean) => void;
}

function MaterialLine({
  item,
  applied,
  update,
  remove,
}: {
  item: JobMaterial;
  applied: boolean;
  update: (patch: Partial<JobMaterial>) => void;
  remove: () => void;
}) {
  return (
    <div className="min-w-0 space-y-2 border-t border-surface-200 py-3">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_2.75rem] items-center gap-2 sm:grid-cols-[8rem_minmax(0,1fr)_2.75rem]">
        <select
          aria-label="자료 구분"
          className={inputClass}
          value={item.purpose}
          onChange={e => update({ purpose: e.target.value as Purpose })}
        >
          {Object.entries(PURPOSES).map(([id, label]) => (
            <option key={id} value={id} disabled={id === 'SENT' && !applied}>
              {label}
            </option>
          ))}
        </select>
        <input
          className={inputClass + ' col-span-2 row-start-2 sm:col-span-1 sm:row-auto'}
          aria-label="자료 이름"
          value={item.label}
          required
          maxLength={160}
          placeholder="자료 이름·버전"
          onChange={e => update({ label: e.target.value })}
        />
        <button
          type="button"
          onClick={remove}
          aria-label={(item.label || '자료') + ' 연결 해제'}
          title="연결만 해제"
          className="grid size-11 place-items-center rounded-lg text-surface-600 hover:bg-surface-100"
        >
          <Unlink size={17} />
        </button>
      </div>
      {item.documentId ? (
        <p className="text-xs text-surface-600 [overflow-wrap:anywhere]">{item.fileName}</p>
      ) : (
        <input
          type="url"
          aria-label="자료 링크"
          className={inputClass}
          value={item.url}
          placeholder="https:// (선택)"
          maxLength={2048}
          onChange={e => update({ url: e.target.value })}
        />
      )}
    </div>
  );
}

export function JobMaterials({ items, applied, update, uploading }: Props) {
  const purpose = applied ? ('SENT' as const) : ('PREPARATION' as const);
  const empty = { purpose, label: '', documentId: '', fileName: '', url: '' };
  return (
    <section className="min-w-0 space-y-3">
      <h3 className="text-base font-bold">
        파일과 링크 <span className="text-sm text-surface-500">{items.length} / 24</span>
      </h3>
      <div>
        {items.map((item, index) => (
          <MaterialLine
            key={item.documentId || index}
            item={item}
            applied={applied}
            update={patch => update(items.map((m, i) => (index === i ? { ...m, ...patch } : m)))}
            remove={() => update(items.filter((_, i) => index !== i))}
          />
        ))}
      </div>
      {items.length < 24 && (
        <div className="rounded-lg border border-surface-200 p-2">
          <JobDocumentPicker
            linked={items.map(m => m.documentId)}
            uploading={uploading}
            select={file =>
              update([
                ...items,
                { ...empty, documentId: file.id, fileName: file.fileName, label: file.title },
              ])
            }
          />
          <button type="button" className={action} onClick={() => update([...items, empty])}>
            <Plus size={16} aria-hidden />
            이름 또는 링크 추가
          </button>
        </div>
      )}
    </section>
  );
}
