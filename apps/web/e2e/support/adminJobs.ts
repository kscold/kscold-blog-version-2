import { expect, type Page } from '@playwright/test';
import { mockShellApis, success } from './api';
import { mockPrivateDocuments, privateDocument } from './adminDocuments';
import { seedAdminSession } from './auth';

export const jobsPath = '/admin/documents/jobs';
const sent = {
  purpose: 'SENT',
  label: '서버 개발 이력서 2판',
  fileName: 'resume.pdf',
  documentId: 'doc-1',
  url: '',
};
const changes = [{ stage: 'SUBMITTED', archived: false, recordedAt: '2025-04-03T03:00:00Z' }];

function sample(index: number) {
  const applied = index === 0;
  return {
    id: 'job-' + index,
    version: 1,
    posting: {
      company: index < 2 ? '예시회사' : '기술기업 ' + index,
      position: applied ? '서버 개발' : '제품 개발 ' + index,
      url: 'https://example.org/jobs/' + index,
      location: '서울',
      platform: '채용 게시판',
      referrer: index === 1 ? '동료' : '',
      starred: false,
      deadline: '',
      kind: 'JOB',
    },
    progress: {
      stage: applied ? 'SUBMITTED' : 'SAVED',
      archived: false,
      appliedAt: applied ? '2025-04-03T12:00' : '',
      channel: applied ? '공식 채용 사이트' : '',
      nextAt: '',
      nextStep: '',
      notes: '',
    },
    submittedText: applied ? '지원서에 입력한 문장' : '',
    materials: applied
      ? [sent, { ...sent, purpose: 'REFERENCE', label: '면접 연습용', documentId: 'doc-2' }]
      : [],
    history: applied ? changes : [],
    updatedAt: '2025-04-03T03:00:00Z',
  };
}

export async function setupJobs(page: Page, count = 2) {
  await mockShellApis(page);
  await seedAdminSession(page);
  await mockPrivateDocuments(page, {
    documents: [privateDocument({ title: '보관 이력서', fileName: 'resume.pdf' })],
  });
  const records = Array.from({ length: count }, (_, i) => sample(i));
  await page.route('**/api/admin/job-applications**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const id = url.pathname.split('/')[4];
    if (request.method() === 'GET') {
      if (id) return route.fulfill({ json: success(records.find(r => r.id === id)) });
      const offset = Number(url.searchParams.get('page')) * 100;
      const content = records
        .slice(offset, offset + 100)
        .map(row => ({ ...row, submittedText: null, history: null }));
      return route.fulfill({
        json: success({ content, totalPages: Math.ceil(records.length / 100) }),
      });
    }
    const index = id ? records.findIndex(r => r.id === id) : records.length;
    const data = request.postDataJSON() as ReturnType<typeof sample>;
    const previous = records[index];
    if (previous) expect(data.version).toBe(previous.version);
    const history = [
      ...(previous?.history ?? []),
      { ...changes[0], stage: data.progress.stage, archived: data.progress.archived },
    ];
    records[index] = {
      ...sample(index),
      ...data,
      version: (previous?.version ?? 0) + 1,
      history,
      materials: data.materials.map(m => ({ ...m, fileName: m.documentId ? 'resume.pdf' : '' })),
    };
    return route.fulfill({ json: success(records[index]) });
  });
  return records;
}
