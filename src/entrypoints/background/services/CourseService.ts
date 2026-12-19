/**
 * 강의 목록 관리 서비스
 */

import { CourseInfo } from '@/types';
import { CacheRepository } from '../repositories/CacheRepository';
import { fetchEclassHtml, parseCoursesFromHtml } from '@/libs/eclassFetcher';
import type { ICourseService } from '@/types/services';

export class CourseService implements ICourseService {
  private courseIdsPromise: Promise<CourseInfo[]> | null = null;

  constructor(private cacheRepo: CacheRepository) {}

  /**
   * 강의 목록을 가져옵니다. (캐시 우선, 없거나 강제 새로고침 시 직접 e-Class 요청)
   */
  async getCourseIds(forceRefresh = false): Promise<CourseInfo[]> {
    if (this.courseIdsPromise) {
      return this.courseIdsPromise;
    }

    this.courseIdsPromise = this.fetchCourseIds(forceRefresh);

    try {
      return await this.courseIdsPromise;
    } finally {
      this.courseIdsPromise = null;
    }
  }

  /**
   * 실제 강의 ID 가져오기 로직
   */
  private async fetchCourseIds(forceRefresh = false): Promise<CourseInfo[]> {
    if (!forceRefresh) {
      const cachedCourseIds = await this.cacheRepo.getCourseIdsCache();
      if (cachedCourseIds && cachedCourseIds.length > 0) {
        return cachedCourseIds;
      }
    }

    console.log('[이코] e-Class 메인 페이지에서 강의 목록 조회 시작');
    const html = await fetchEclassHtml('/');
    const courseIds = parseCoursesFromHtml(html);

    if (courseIds.length === 0) {
      throw new Error('수강 중인 강의를 찾지 못했습니다. e-Class 로그인 상태를 확인해 주세요.');
    }

    await this.cacheRepo.setCourseIdsCache(courseIds);
    return courseIds;
  }

  /**
   * 강의 ID 캐시를 무효화합니다.
   */
  async invalidateCourseIdsCache(): Promise<void> {
    await this.cacheRepo.invalidateCourseIdsCache();
    this.courseIdsPromise = null;
  }
}
