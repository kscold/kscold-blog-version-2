import { expect, test } from '@playwright/test';
import { mockApi, success } from './support/api';
import { prepareAgentChat, chatAnswer, agentPacket } from './support/agent-chat';

for (const hasAnswer of [true, false]) {
  test(
    '복원된 마지막 질문은 저장된 답변이 ' +
      (hasAnswer ? '있으면 다시 보내지 않는다' : '없으면 직접 다시 보낼 수 있다'),
    async ({ page }) => {
      await prepareAgentChat(page);
      const question = '가독 개발기를 찾아줘';
      const messages = [{ id: 'q', role: 'user', content: question, sources: [], stages: [] }];
      if (hasAnswer)
        messages.push({
          id: 'a',
          role: 'assistant',
          content: '이미 받은 답변',
          sources: [],
          stages: [],
        });
      await mockApi(
        page,
        'GET',
        '**/api/vault/agent/history*',
        success({ sessionId: chatAnswer.sessionId, messages })
      );
      const requests: string[] = [];
      await page.route('**/api/vault/agent/chat/stream', route => {
        requests.push(route.request().postDataJSON().message);
        return route.fulfill({
          contentType: 'text/event-stream',
          body: agentPacket('complete', chatAnswer),
        });
      });
      await page.goto('/feed?chat=open');
      const dialog = page.getByRole('dialog');
      await expect(dialog.getByText(question, { exact: true })).toBeVisible();
      const retry = dialog.getByRole('button', { name: '마지막 질문 다시 보내기' });
      expect(requests).toEqual([]);
      if (hasAnswer) {
        await expect(retry).toHaveCount(0);
        return;
      }
      const draft = dialog.getByRole('textbox', { name: 'Agent에게 보낼 질문' });
      await draft.fill('새 질문 초안');
      await expect(retry).toBeVisible({ timeout: 3000 });
      await retry.click();
      await expect(dialog.getByText(chatAnswer.answer)).toBeVisible();
      await expect(dialog.getByText(question, { exact: true })).toHaveCount(1);
      await expect(draft).toHaveValue('새 질문 초안');
      await expect(retry).toHaveCount(0);
      expect(requests).toEqual([question]);
    }
  );
}
