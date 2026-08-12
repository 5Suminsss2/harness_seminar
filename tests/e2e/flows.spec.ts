import { expect, test } from '@playwright/test';
import path from 'node:path';
import type { Page } from '@playwright/test';

const SCREENSHOT_DIR = 'test-results/screenshots';

async function shot(page: Page, project: string, name: string) {
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, project, `${name}.png`),
    fullPage: true,
  });
}

// One continuous walkthrough per viewport (mobile/tablet/desktop projects)
// covering the 10 flows requested for manual/browser verification. Kept as
// a single sequential test because the app's state (guest ticket, session)
// carries across steps within one browser context.
test('오리지널 티켓 생성기 — 10개 핵심 플로우', async ({ page }, testInfo) => {
  const project = testInfo.project.name;

  // 1. 홈 화면
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /감상문 한 편이/ })).toBeVisible();
  await shot(page, project, '01-home');

  // 2. 감상문 입력 및 유효성 검사
  await page.getByRole('link', { name: '티켓 만들기' }).first().click();
  await page.getByRole('radio', { name: '영화' }).click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByLabel('작품명').fill('테스트 영화');
  await page.getByRole('button', { name: '다음' }).click();

  const reviewInput = page.getByLabel('감상문');
  await reviewInput.fill('짧은 글');
  await expect(page.getByRole('button', { name: 'AI 분석 시작' })).toBeDisabled();
  await reviewInput.fill(
    '엔딩까지 눈을 뗄 수 없었던 작품이다. 잔잔하지만 강렬한 여운이 오래도록 남았고, 다시 보고 싶다는 생각이 들었다.',
  );
  await expect(page.getByRole('button', { name: 'AI 분석 시작' })).toBeEnabled();
  await shot(page, project, '02-review-validation');

  // 3. AI 분석 로딩 및 결과 화면
  await page.getByRole('button', { name: 'AI 분석 시작' }).click();
  await expect(page.getByText('감상문을 분석하고 있어요')).toBeVisible();
  await shot(page, project, '03a-analysis-loading');
  await expect(page.getByRole('heading', { name: '분석 결과' })).toBeVisible({
    timeout: 10_000,
  });
  await shot(page, project, '03b-analysis-result');

  // 4. 티켓 앞면·뒷면 미리보기
  await page.getByRole('button', { name: '티켓 생성하기' }).click();
  await expect(page.getByRole('heading', { name: '티켓 미리보기' })).toBeVisible({
    timeout: 10_000,
  });
  await shot(page, project, '04-ticket-preview');

  // 5. 티켓 이미지 저장
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: '이미지 저장' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain('.png');
  await shot(page, project, '05-image-saved');

  // 5b. 공유하기 — Web Share API/클립보드 모두 미지원 시 다운로드로 폴백하고 안내 문구를 표시
  await page.evaluate(() => {
    Object.defineProperty(window.navigator, 'share', { value: undefined, configurable: true });
    Object.defineProperty(window.navigator, 'clipboard', {
      value: { write: () => Promise.reject(new Error('클립보드 미지원(테스트 환경 강제)')) },
      configurable: true,
    });
  });
  const shareDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: '공유하기' }).click();
  const shareDownload = await shareDownloadPromise;
  expect(shareDownload.suggestedFilename()).toContain('.png');
  await expect(page.getByText('이 브라우저는 공유를 지원하지 않아')).toBeVisible();
  await shot(page, project, '05b-share-fallback');

  await page.getByRole('button', { name: '보관함에 저장' }).click();
  await expect(page).toHaveURL(/\/tickets\//);

  // 6. 보관함과 필터
  await page.getByRole('link', { name: '보관함' }).click();
  await expect(page.getByRole('heading', { name: '보관함' })).toBeVisible();
  await shot(page, project, '06a-archive');
  await page.getByLabel('작품 유형').selectOption('movie');
  await expect(page.getByText('테스트 영화')).toBeVisible();
  await shot(page, project, '06b-archive-filtered');
  await page.getByLabel('작품 유형').selectOption('all');

  // 7. 티켓 상세 화면
  await page.getByText('테스트 영화').first().click();
  await expect(page.getByRole('heading', { name: '감상문' })).toBeVisible();
  await shot(page, project, '07-ticket-detail');

  // 7b. 공유하기 — Web Share API 지원 시 네이티브 공유 시트 성공 처리
  await page.evaluate(() => {
    Object.defineProperty(window.navigator, 'share', {
      value: () => Promise.resolve(),
      configurable: true,
    });
    Object.defineProperty(window.navigator, 'canShare', {
      value: () => true,
      configurable: true,
    });
  });
  await page.getByRole('button', { name: '공유하기' }).click();
  await expect(page.getByText('공유했어요.')).toBeVisible();
  await shot(page, project, '07b-share-success');

  // 8. AI 생성 실패 및 재시도 화면
  await page.getByRole('link', { name: '티켓 만들기' }).first().click();
  await page.getByRole('radio', { name: '드라마' }).click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByLabel('작품명').fill('실패 테스트');
  await page.getByRole('button', { name: '다음' }).click();
  await page
    .getByLabel('감상문')
    .fill(
      '이 리뷰는 의도적으로 강제실패 트리거 문구를 포함시켜 AI 분석이 실패하는 상황과 재시도 화면을 테스트하기 위해 작성한 문장입니다.',
    );
  await page.getByRole('button', { name: 'AI 분석 시작' }).click();
  await expect(page.getByText('AI 분석에 실패했어요')).toBeVisible({ timeout: 10_000 });
  await shot(page, project, '08-analysis-error');

  // 9. 비로그인 로컬 저장 확인
  const guestTickets = await page.evaluate(() => localStorage.getItem('otg_guest_tickets'));
  expect(guestTickets).toContain('테스트 영화');
  await shot(page, project, '09-guest-local-storage');

  // 10. 로그인 후 (mock) 동기화
  await page.getByRole('link', { name: '로그인', exact: true }).click();
  await page.getByRole('link', { name: '회원가입' }).click();
  const email = `e2e-${project}-${Date.now()}@example.com`;
  await page.getByLabel('이메일').fill(email);
  await page.getByLabel('비밀번호').fill('password123');
  await page.getByRole('button', { name: '회원가입' }).click();
  await expect(page).toHaveURL(/\/archive/, { timeout: 10_000 });
  await expect(page.getByText('테스트 영화')).toBeVisible();
  const guestAfterSync = await page.evaluate(() => localStorage.getItem('otg_guest_tickets'));
  expect(guestAfterSync).toBeNull();
  await shot(page, project, '10-login-synced');
});
