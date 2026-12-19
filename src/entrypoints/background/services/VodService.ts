/**
 * VOD 데이터 수집 및 관리 서비스
 */

import { CourseInfo, CourseVodData } from '@/types';
import { CacheRepository } from '../repositories/CacheRepository';
import { CourseService } from './CourseService';
import { fetchEclassHtml, parseVodFromHtml } from '@/libs/eclassFetcher';
import type { IVodService } from '@/types/services';

export class VodService implements IVodService {
  constructor(
    private cacheRepo: CacheRepository,
    private courseService: CourseService,
  ) {}

  /**
   * 모든 강의의 VOD 데이터를 수집하고 결과를 브로드캐스트합니다.
   */
  async handleAllCourseVod(forceRefresh = false): Promise<CourseVodData[]> {
    console.log('[이코] 강의 VOD 데이터 조회 시작 (forceRefresh:', forceRefresh, ')');

    const courseList = await this.courseService.getCourseIds(forceRefresh);

    if (!courseList.length) {
      throw new Error('수강 중인 강의 목록을 불러올 수 없습니다.');
    }

    const invalidCourses = await this.getInvalidCourses(courseList, forceRefresh);

    if (invalidCourses.length > 0) {
      await Promise.all(
        invalidCourses.map(async course => {
          try {
            const html = await fetchEclassHtml(`/course/view.php?id=${course.id}`);
            const lectures = parseVodFromHtml(html);
            const courseVodData: CourseVodData = {
              courseId: course.id,
              courseTitle: course.title,
              fetchedAt: new Date().toISOString(),
              lectures,
            };
            await this.cacheRepo.setVodCache(courseVodData);
          } catch (err) {
            console.error(`[이코] ${course.title}(${course.id}) VOD 파싱 오류:`, err);
          }
        }),
      );
    }

    const allVodData = await this.cacheRepo.getAllVodData(courseList);
    this.broadcastAllVodData(allVodData);
    return allVodData;
  }

  /**
   * 캐시되지 않았거나 만료된 강의 목록을 반환합니다.
   */
  private async getInvalidCourses(
    courseList: CourseInfo[],
    forceRefresh: boolean,
  ): Promise<CourseInfo[]> {
    if (forceRefresh) return courseList;

    const invalidCourses: CourseInfo[] = [];
    for (const course of courseList) {
      const cached = await this.cacheRepo.getVodCache(course.id);
      if (!cached) {
        invalidCourses.push(course);
      }
    }
    return invalidCourses;
  }

  /**
   * 콘텐츠 스크립트로부터 수신한 개별 VOD 데이터 처리 (레거시 호환)
   */
  async onVodDataReceived(data: CourseVodData): Promise<void> {
    await this.cacheRepo.setVodCache(data);
  }

  private broadcastAllVodData(allVodData: CourseVodData[]): void {
    try {
      chrome.runtime.sendMessage({
        type: 'ALL_COURSE_VOD_DATA',
        payload: allVodData,
      }).catch(() => {});
    } catch {
      // ignore if no receiver
    }
  }

  async getVodDataByCourseId(courseId: string): Promise<CourseVodData | null> {
    return await this.cacheRepo.getVodCache(courseId);
  }
}
