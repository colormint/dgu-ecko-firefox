import type { CourseInfo, VodLecture } from '@/types';
import type { Assignment } from '@/types/courseAssignmentData';

const ECLASS_BASE_URL = 'https://eclass.dongguk.edu';

/**
 * HTML 문자열이 로그인 페이지로 리다이렉트된 것인지 확인합니다.
 */
export function isLoginRequiredHtml(html: string): boolean {
  if (!html) return true;
  return (
    html.includes('login/index.php') &&
    (html.includes('name="username"') || html.includes('id="login-username"') || html.includes('class="loginform"'))
  );
}

/**
 * 열려있는 eclass 탭을 통해 fetch를 시도합니다 (Firefox 서드파티/파티션 쿠키 격리 우회용).
 */
async function fetchViaActiveTab(url: string): Promise<string | null> {
  try {
    const tabsApi: any =
      typeof browser !== 'undefined' && (browser as any).tabs
        ? (browser as any).tabs
        : typeof chrome !== 'undefined' && chrome.tabs
          ? chrome.tabs
          : null;

    const scriptingApi: any =
      typeof browser !== 'undefined' && (browser as any).scripting
        ? (browser as any).scripting
        : typeof chrome !== 'undefined' && chrome.scripting
          ? chrome.scripting
          : null;

    if (!tabsApi || !scriptingApi?.executeScript) return null;

    const tabs = await tabsApi.query({ url: 'https://eclass.dongguk.edu/*' });
    const targetTab = tabs?.[0];
    if (!targetTab?.id) return null;

    const results = await scriptingApi.executeScript({
      target: { tabId: targetTab.id },
      func: async (targetUrl: string) => {
        try {
          const res = await fetch(targetUrl, {
            method: 'GET',
            credentials: 'include',
          });
          if (!res.ok) return null;
          return await res.text();
        } catch {
          return null;
        }
      },
      args: [url],
    });

    return results?.[0]?.result ?? null;
  } catch (err) {
    console.warn('[이코] 탭 경유 fetch 실패:', err);
    return null;
  }
}

/**
 * e-Class 페이지 HTML을 가져옵니다.
 * 1) 확장 프로그램 컨텍스트에서 직접 fetch
 * 2) 실패하거나 미로그인 상태가 의심되면 열려있는 eclass 탭 컨텍스트에서 fetch
 */
export async function fetchEclassHtml(pathOrUrl: string): Promise<string> {
  const url = pathOrUrl.startsWith('http') ? pathOrUrl : `${ECLASS_BASE_URL}${pathOrUrl}`;

  // 1. 직접 fetch 시도
  try {
    const res = await fetch(url, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });

    if (res.ok) {
      const html = await res.text();
      if (!isLoginRequiredHtml(html)) {
        return html;
      }
    }
  } catch (err) {
    console.warn('[이코] 직접 fetch 실패, 탭 경유 시도:', err);
  }

  // 2. 열려있는 e-Class 탭 경유 fetch 시도 (Firefox 쿠키 격리 대응)
  const tabHtml = await fetchViaActiveTab(url);
  if (tabHtml) {
    if (isLoginRequiredHtml(tabHtml)) {
      throw new Error('동국대 e-Class 로그인이 필요합니다.');
    }
    return tabHtml;
  }

  throw new Error('e-Class 페이지에 연결할 수 없습니다. 로그인 상태를 확인해 주세요.');
}

/**
 * 메인 페이지 및 대시보드 HTML에서 수강 중인 강의 목록을 파싱합니다.
 */
export function parseCoursesFromHtml(html: string): CourseInfo[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const courseMap = new Map<string, CourseInfo>();

  // 패턴 1: 메인 대시보드 .course-label-r 내 a.course-link
  const labelElements = doc.querySelectorAll('.course-label-r');
  labelElements.forEach(el => {
    const anchor = el.querySelector<HTMLAnchorElement>('a.course-link');
    if (!anchor) return;

    const href = anchor.getAttribute('href') ?? '';
    const idMatch = href.match(/[?&]id=(\d+)/);
    const id = idMatch?.[1];
    if (!id) return;

    const titleEl = anchor.querySelector('h3, .course-title');
    const profEl = anchor.querySelector('.prof, .professor');
    const title = titleEl?.textContent?.trim() || anchor.textContent?.trim() || '';

    if (title) {
      courseMap.set(id, {
        id,
        title,
        professor: profEl?.textContent?.trim() ?? '',
      });
    }
  });

  // 패턴 2: 상단 드롭다운 또는 사이드 메뉴 내 강좌 링크 (패턴 1이 없을 때 대비)
  if (courseMap.size === 0) {
    const courseLinks = doc.querySelectorAll<HTMLAnchorElement>(
      'a.course-link, .course_lists a[href*="/course/view.php?id="], .my-course-lists a[href*="/course/view.php?id="]',
    );

    courseLinks.forEach(anchor => {
      const href = anchor.getAttribute('href') ?? '';
      const idMatch = href.match(/[?&]id=(\d+)/);
      const id = idMatch?.[1];
      if (!id || id === '1') return; // id=1은 사이트 홈

      const titleEl = anchor.querySelector('h3, .course-title');
      const rawTitle = titleEl?.textContent?.trim() || anchor.textContent?.trim() || '';
      const cleanTitle = rawTitle.replace(/\s+/g, ' ').trim();

      if (cleanTitle && !courseMap.has(id)) {
        courseMap.set(id, {
          id,
          title: cleanTitle,
          professor: anchor.querySelector('.prof')?.textContent?.trim() ?? '',
        });
      }
    });
  }

  return Array.from(courseMap.values());
}

/**
 * 강의실 HTML에서 VOD 및 e-Learning 강의 항목을 파싱합니다.
 */
export function parseVodFromHtml(html: string): VodLecture[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const parseElement = (el: Element, type: 'vod' | 'econtents'): VodLecture => {
    const rawInstanceName = el.querySelector('.instancename')?.textContent?.trim() ?? '';
    const accesshide = el.querySelector('.instancename .accesshide')?.textContent?.trim() ?? '';
    const title = (
      accesshide && rawInstanceName.endsWith(accesshide)
        ? rawInstanceName.slice(0, -accesshide.length)
        : rawInstanceName.replace(/\s+(동영상|e-Learning)$/, '')
    ).trim();

    const viewAnchor = el.querySelector<HTMLAnchorElement>('.activityinstance a');
    const rawHref = viewAnchor?.getAttribute('href') ?? '';
    const href = rawHref.startsWith('/') ? `${ECLASS_BASE_URL}${rawHref}` : rawHref;
    const onclick = viewAnchor?.getAttribute('onclick') ?? '';
    const vodId = href.match(/[?&]id=(\d+)/)?.[1] ?? '';

    const rawViewerUrl =
      onclick.match(/window\.open\(['"]([^'"]+(?:viewer|player)\.php\?id=\d+)['"]/)?.[1] ?? '';
    const viewerUrl = rawViewerUrl.startsWith('/')
      ? `${ECLASS_BASE_URL}${rawViewerUrl}`
      : rawViewerUrl;

    const dateText = el.querySelector('.displayoptions .text-ubstrap')?.textContent ?? '';
    const [startRaw, endRaw] = dateText.match(/\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/g) ?? [];
    const start = startRaw ?? '';
    const end = endRaw ?? '';
    const lateEnd =
      dateText.match(/\(지각\s*:\s*(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})\)/)?.[1] ?? '';

    const completionImg = el.querySelector<HTMLImageElement>('.autocompletion img, .actions img');
    const completionTitle =
      completionImg?.getAttribute('title') || completionImg?.getAttribute('alt') || '';
    const completed = completionTitle.includes('완료함') || completionTitle.includes('완료:');

    // 주차 추출: 상위 section 또는 제목에서 추출
    const parentSection = el.closest('li.section.main');
    const sectionName =
      parentSection?.querySelector('.sectionname, .section-title')?.textContent?.trim() ?? '';
    const week =
      title.match(/^(\d+주차)/)?.[1] || sectionName.match(/(\d+주차)/)?.[1] || sectionName || '';

    return {
      week,
      title,
      vodId,
      viewUrl: href,
      viewerUrl,
      period: { start, end, lateEnd },
      completed,
      type,
    } as VodLecture;
  };

  const vodElements = Array.from(doc.querySelectorAll('li.activity.vod'));
  const elearningElements = Array.from(doc.querySelectorAll('li.activity.econtents'));

  return [
    ...vodElements.map(el => parseElement(el, 'vod')),
    ...elearningElements.map(el => parseElement(el, 'econtents')),
  ];
}

/**
 * 과제 목록 페이지 HTML에서 과제들을 파싱합니다.
 */
export function parseAssignmentsFromHtml(html: string): Assignment[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const tableRows = doc.querySelectorAll('table.generaltable tbody tr');
  if (tableRows.length === 0) {
    return [];
  }

  const assignments: Assignment[] = [];

  for (const row of Array.from(tableRows)) {
    const tds = row.querySelectorAll('td');
    if (tds.length < 3) continue;

    // 동국대 Moodle 과제 테이블은 보통 5번째(index 4) 열에 과제 링크가 있으나,
    // 테이블 컬럼 구성이 다를 수 있으므로 href*="mod/assign/view.php" 앵커를 우선 탐색
    const titleAnchor =
      row.querySelector<HTMLAnchorElement>('a[href*="/mod/assign/view.php"]') ??
      tds[1]?.querySelector<HTMLAnchorElement>('a');

    if (!titleAnchor) continue;

    const title = titleAnchor.textContent?.trim() ?? '';
    const rawUrl = titleAnchor.getAttribute('href') ?? '';
    const url = rawUrl.startsWith('http')
      ? rawUrl
      : rawUrl.startsWith('/')
        ? `${ECLASS_BASE_URL}${rawUrl}`
        : `${ECLASS_BASE_URL}/mod/assign/${rawUrl}`;

    // 마감일(c2) 및 제출여부(c3) 추출 (클래스 또는 인덱스 기반)
    const dueCell = tds.length >= 7 ? tds[5] : tds[2];
    const statusCell = tds.length >= 7 ? tds[6] : tds[3];

    const dueRaw = dueCell?.textContent?.trim() ?? '';
    const due = !dueRaw || dueRaw === '-' ? null : dueRaw;
    const status = statusCell?.textContent?.trim() ?? '미제출';

    if (!title || !rawUrl) continue;

    assignments.push({ title, url, due, status });
  }

  return assignments;
}

