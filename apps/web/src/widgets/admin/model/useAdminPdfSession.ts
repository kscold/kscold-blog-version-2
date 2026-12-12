'use client';

import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { flushSync } from 'react-dom';
import { changedSessionInOtherTab } from '@/shared/lib/authTokenStorage';
import { useAuthStore } from '@/entities/user';
import { verifyAdminDocumentSession } from '../api/adminDocumentsApi';

const SESSION_ERROR = '관리자 로그인 상태를 확인하지 못했습니다. 다시 확인해 주세요.';
const SESSION_TIMEOUT_MS = 10_000;

interface PdfSessionState {
  isActive: boolean;
  error: string;
}

interface PdfSessionRuntime {
  isMounted: boolean;
  ownerId: string;
  controller: AbortController | null;
  timeout: number | null;
  update: (state: PdfSessionState) => void;
}

function cancelSessionRequest(runtime: PdfSessionRuntime) {
  if (runtime.timeout !== null) window.clearTimeout(runtime.timeout);
  runtime.timeout = null;
  runtime.controller?.abort();
  runtime.controller = null;
}

function isCurrentRequest(runtime: PdfSessionRuntime, controller: AbortController) {
  const user = useAuthStore.getState().user;
  return (
    runtime.isMounted &&
    runtime.controller === controller &&
    !controller.signal.aborted &&
    user?.id === runtime.ownerId &&
    user.role === 'ADMIN'
  );
}

function pauseSession(runtime: PdfSessionRuntime, error = '') {
  cancelSessionRequest(runtime);
  if (!runtime.isMounted) return;
  // 브라우저가 비공개 화면을 복원용 스냅샷으로 보관하기 전에 캔버스와 작업을 정리한다.
  flushSync(() => runtime.update({ isActive: false, error }));
}

function verifySession(runtime: PdfSessionRuntime) {
  cancelSessionRequest(runtime);
  if (!runtime.isMounted) return;
  runtime.update({ isActive: false, error: '' });
  const user = useAuthStore.getState().user;
  if (document.visibilityState !== 'visible') return;
  if (!runtime.ownerId || user?.id !== runtime.ownerId || user.role !== 'ADMIN') {
    runtime.update({ isActive: false, error: SESSION_ERROR });
    return;
  }
  const controller = new AbortController();
  runtime.controller = controller;
  runtime.timeout = window.setTimeout(() => {
    if (!isCurrentRequest(runtime, controller)) return;
    controller.abort();
    runtime.update({ isActive: false, error: SESSION_ERROR });
  }, SESSION_TIMEOUT_MS);
  void verifyAdminDocumentSession(controller.signal)
    .then(verifiedUser => {
      if (!isCurrentRequest(runtime, controller)) return;
      const isActive =
        verifiedUser.id === runtime.ownerId &&
        verifiedUser.role === 'ADMIN' &&
        document.visibilityState === 'visible';
      runtime.update({ isActive, error: isActive ? '' : SESSION_ERROR });
    })
    .catch(() => {
      if (isCurrentRequest(runtime, controller))
        runtime.update({ isActive: false, error: SESSION_ERROR });
    })
    .finally(() => {
      if (runtime.controller !== controller) return;
      if (runtime.timeout !== null) window.clearTimeout(runtime.timeout);
      runtime.timeout = null;
      runtime.controller = null;
    });
}

function usePdfSessionEvents(runtimeRef: MutableRefObject<PdfSessionRuntime>, ownerId: string) {
  useEffect(() => {
    const runtime = runtimeRef.current;
    runtime.isMounted = true;
    runtime.ownerId = ownerId;
    const verify = () => verifySession(runtime);
    const hide = () => pauseSession(runtime);
    const show = (event: PageTransitionEvent) => {
      if (event.persisted) verify();
    };
    const visibility = () => {
      if (document.visibilityState === 'visible') verify();
      else hide();
    };
    const storage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== 'auth-storage') return;
      if (changedSessionInOtherTab(event, useAuthStore.getState().user)) pauseSession(runtime);
      else verify();
    };
    window.addEventListener('pagehide', hide);
    window.addEventListener('pageshow', show);
    window.addEventListener('focus', verify);
    window.addEventListener('storage', storage);
    document.addEventListener('visibilitychange', visibility);
    verify();
    return () => {
      runtime.isMounted = false;
      cancelSessionRequest(runtime);
      window.removeEventListener('pagehide', hide);
      window.removeEventListener('pageshow', show);
      window.removeEventListener('focus', verify);
      window.removeEventListener('storage', storage);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [ownerId, runtimeRef]);
}

export function useAdminPdfSession() {
  const ownerId = useAuthStore(state => state.user?.id ?? '');
  const [state, setState] = useState<PdfSessionState>({ isActive: false, error: '' });
  const runtime = useRef<PdfSessionRuntime>({
    isMounted: false,
    ownerId,
    controller: null,
    timeout: null,
    update: setState,
  });
  usePdfSessionEvents(runtime, ownerId);
  const retrySession = useCallback(() => verifySession(runtime.current), []);
  return { ...state, retrySession };
}
