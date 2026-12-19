/**
 * 과제 데이터 수집 및 관리 서비스
 */

import { CourseInfo } from '@/types';
import { CacheRepository } from '../repositories/CacheRepository';
import { CourseService } from './CourseService';
import { fetchEclassHtml, parseAssignmentsFromHtml } from '@/libs/eclassFetcher';
import type { IAssignmentService } from '@/types/services';
import type { CourseAssignmentCache } from '@/types/storage';

export class AssignmentService implements IAssignmentService {
  constructor(
    private cacheRepo: CacheRepository,
    private courseService: CourseService,
  ) {}

  /**
   * 모든 강의의 과제 데이터를 수집합니다.
   */
  async handleAllCourseAssignments(forceRefresh = false): Promise<CourseAssignmentCache[]> {
    console.log('[이코] 과제 데이터 조회 시작 (forceRefresh:', forceRefresh, ')');

    const courseList = await this.courseService.getCourseIds(forceRefresh);

    if (!courseList.length) {
      throw new Error('수강 중인 강의 목록을 불러올 수 없습니다.');
    }

    const invalidCourses = await this.getInvalidCourses(courseList, forceRefresh);

    if (invalidCourses.length > 0) {
      await Promise.all(
        invalidCourses.map(async course => {
          try {
            const html = await fetchEclassHtml(`/mod/assign/index.php?id=${course.id}`);
            const assignments = parseAssignmentsFromHtml(html);
            const courseAssignmentData: CourseAssignmentCache = {
              courseId: course.id,
              courseTitle: course.title,
              fetchedAt: new Date().toISOString(),
              assignments,
            };
            await this.cacheRepo.setAssignmentCache(courseAssignmentData);
          } catch (err) {
            console.error(`[이코] ${course.title}(${course.id}) 과제 파싱 오류:`, err);
          }
        }),
      );
    }

    const allAssignmentData = await this.cacheRepo.getAllAssignmentData(courseList);
    this.broadcastAllAssignmentData(allAssignmentData);
    return allAssignmentData;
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
      const cached = await this.cacheRepo.getAssignmentCache(course.id);
      if (!cached) {
        invalidCourses.push(course);
      }
    }
    return invalidCourses;
  }

  /**
   * 콘텐츠 스크립트로부터 받은 과제 데이터 처리 (레거시 호환)
   */
  async onAssignmentDataReceived(data: CourseAssignmentCache): Promise<void> {
    await this.cacheRepo.setAssignmentCache(data);
  }

  private broadcastAllAssignmentData(allAssignmentData: CourseAssignmentCache[]): void {
    try {
      chrome.runtime.sendMessage({
        type: 'ALL_COURSE_ASSIGNMENT_DATA',
        payload: allAssignmentData,
      }).catch(() => {});
    } catch {
      // ignore if no receiver
    }
  }

  async getAssignmentDataByCourseId(courseId: string): Promise<CourseAssignmentCache | null> {
    return await this.cacheRepo.getAssignmentCache(courseId);
  }
}
