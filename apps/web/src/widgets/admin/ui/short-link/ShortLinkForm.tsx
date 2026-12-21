'use client';

import { useState, type FormEvent } from 'react';
import { useSaveShortLink, type SaveShortLinkInput } from '@/features/short-link';

export const EMPTY_SHORT_LINK: SaveShortLinkInput = {
  code: '',
  label: '',
  destinationUrl: '',
  source: '',
  campaign: '',
  active: true,
};

const FIELD_CLASS = 'w-full rounded-lg border border-surface-200 bg-white px-3 py-2 text-sm';

interface ShortLinkFormProps {
  initial: SaveShortLinkInput;
  onDone: () => void;
}

/** 짧은 주소를 새로 만들거나 고친다. 같은 코드로 저장하면 기존 주소를 고친다. */
export function ShortLinkForm({ initial, onDone }: ShortLinkFormProps) {
  const [form, setForm] = useState(initial);
  const saveLink = useSaveShortLink();
  const isEditing = initial.code !== '';

  const update = (patch: Partial<SaveShortLinkInput>) =>
    setForm(previous => ({ ...previous, ...patch }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    saveLink.mutate(form, { onSuccess: onDone });
  };

  return (
    <form
      onSubmit={submit}
      className="grid grid-cols-1 gap-3 rounded-2xl border border-surface-200 p-4 sm:grid-cols-2"
    >
      <label className="text-xs font-bold text-surface-500">
        코드 (/go/코드)
        <input
          className={FIELD_CLASS}
          value={form.code}
          onChange={event => update({ code: event.target.value })}
          placeholder="sw-yt"
          readOnly={isEditing}
          required
        />
      </label>
      <label className="text-xs font-bold text-surface-500">
        이름
        <input
          className={FIELD_CLASS}
          value={form.label}
          onChange={event => update({ label: event.target.value })}
          placeholder="유튜브 영상 설명 → 게임"
          required
        />
      </label>
      <label className="text-xs font-bold text-surface-500 sm:col-span-2">
        목적지 (https:// 또는 /경로)
        <input
          className={FIELD_CLASS}
          value={form.destinationUrl}
          onChange={event => update({ destinationUrl: event.target.value })}
          placeholder="https://www.roblox.com/games/..."
          required
        />
      </label>
      <label className="text-xs font-bold text-surface-500">
        출처
        <input
          className={FIELD_CLASS}
          value={form.source}
          onChange={event => update({ source: event.target.value })}
          placeholder="youtube"
          required
        />
      </label>
      <label className="text-xs font-bold text-surface-500">
        묶음 (선택)
        <input
          className={FIELD_CLASS}
          value={form.campaign ?? ''}
          onChange={event => update({ campaign: event.target.value })}
          placeholder="coldingblox"
        />
      </label>
      <label className="flex items-center gap-2 text-sm text-surface-700">
        <input
          type="checkbox"
          checked={form.active}
          onChange={event => update({ active: event.target.checked })}
        />
        켜 두기 (끄면 첫 화면으로 보냄)
      </label>
      <div className="flex items-center justify-end gap-2">
        {saveLink.isError && <span className="text-xs text-red-600">{saveLink.error.message}</span>}
        <button
          type="button"
          onClick={onDone}
          className="rounded-lg px-3 py-2 text-sm text-surface-500"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={saveLink.isPending}
          className="rounded-lg bg-surface-900 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
        >
          {saveLink.isPending ? '저장 중' : '저장'}
        </button>
      </div>
    </form>
  );
}
