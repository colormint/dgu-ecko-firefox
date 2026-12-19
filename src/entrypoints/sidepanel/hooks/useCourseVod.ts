import { useEffect, useState, useCallback } from 'react';
import type { CourseVodData } from '@/types';
import type { GetCourseVodDataMessage, AllCourseVodDataMessage } from '@/types/messages';

export function useCourseVod() {
  const [courses, setCourses] = useState<CourseVodData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isExtensionRuntime = typeof chrome !== 'undefined' && !!chrome.runtime?.sendMessage;

  const applyVodPayload = useCallback((payload: any[]) => {
    const next = (payload ?? []).map<CourseVodData>(d => ({
      courseId: d.courseId,
      courseTitle: d.courseTitle,
      fetchedAt: d.fetchedAt,
      lectures: d.lectures ?? [],
    }));
    setCourses(next);
    setLoading(false);
  }, []);

  const fetchVodData = useCallback(
    (forceRefresh = false) => {
      if (!isExtensionRuntime) return;

      setLoading(true);
      setError(null);

      const message: GetCourseVodDataMessage = {
        type: 'GET_COURSE_VOD_DATA',
        forceRefresh,
      };

      chrome.runtime.sendMessage(message, res => {
        if (chrome.runtime?.lastError) {
          setError('확장 프로그램 백그라운드와 연결할 수 없습니다.');
          setLoading(false);
          return;
        }
        if (res?.error) {
          console.error('[이코] VOD 백그라운드 요청 오류:', res.error);
          setError(res.error);
          setLoading(false);
        } else if (Array.isArray(res?.payload)) {
          applyVodPayload(res.payload);
        }
      });
    },
    [isExtensionRuntime, applyVodPayload],
  );

  useEffect(() => {
    if (!isExtensionRuntime) {
      const setupDummyData = async () => {
        try {
          const res = await fetch('/dummy-vod.json');
          const data = await res.json();
          const lectures = data.lectures || [];

          setCourses([
            {
              courseId: 'dummy',
              courseTitle: 'Dummy Course',
              fetchedAt: new Date().toISOString(),
              lectures,
            },
          ]);
        } catch (err) {
          console.error('더미 데이터를 불러오는데 실패했습니다.', err);
        } finally {
          setLoading(false);
        }
      };

      setupDummyData();
      return;
    }

    fetchVodData(false);
  }, [fetchVodData, isExtensionRuntime]);

  useEffect(() => {
    if (!isExtensionRuntime) return;

    const handleMessage = (msg: AllCourseVodDataMessage) => {
      if (msg.type !== 'ALL_COURSE_VOD_DATA') return;
      applyVodPayload(msg.payload);
    };

    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, [isExtensionRuntime, applyVodPayload]);

  const refetch = useCallback(() => {
    fetchVodData(true);
  }, [fetchVodData]);

  return { courses, loading, error, refetch };
}
