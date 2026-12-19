import type { CourseIdsMessage } from '@/types/messages';
import { parseCoursesFromHtml } from '@/libs/eclassFetcher';

export default defineContentScript({
  registration: 'runtime',
  main() {
    if (!document.getElementById('_ekco_marker_getCourseId')) {
      const marker = document.createElement('div');
      marker.id = '_ekco_marker_getCourseId';
      marker.style.display = 'none';
      document.body.appendChild(marker);
    }

    async function fetchCourses() {
      try {
        const res = await fetch('https://eclass.dongguk.edu/', {
          credentials: 'include',
        });
        const html = await res.text();
        const courses = parseCoursesFromHtml(html);

        const message: CourseIdsMessage = {
          type: 'COURSE_IDS',
          data: courses,
        };

        chrome.runtime.sendMessage(message);
      } catch (err) {
        console.error('[이코] fetchCourses 실패:', err);
      }
    }

    fetchCourses();
  },
});
