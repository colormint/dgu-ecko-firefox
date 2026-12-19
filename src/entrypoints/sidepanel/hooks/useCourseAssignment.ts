import { useEffect, useState, useCallback } from 'react';
import type { CourseAssignmentCache } from '@/types/storage';
import type {
  GetCourseAssignmentDataMessage,
  AllCourseAssignmentDataMessage,
} from '@/types/messages';

export function useCourseAssignments() {
  const [courses, setCourses] = useState<CourseAssignmentCache[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isExtensionRuntime = typeof chrome !== 'undefined' && !!chrome.runtime?.sendMessage;

  const fetchAssignments = useCallback(
    (forceRefresh = false) => {
      if (!isExtensionRuntime) return;

      setLoading(true);
      setError(null);

      const message: GetCourseAssignmentDataMessage = {
        type: 'GET_COURSE_ASSIGNMENT_DATA',
        forceRefresh,
      };

      chrome.runtime.sendMessage(message, res => {
        if (chrome.runtime?.lastError) {
          setError('확장 프로그램 백그라운드와 연결할 수 없습니다.');
          setLoading(false);
          return;
        }
        if (res?.error) {
          console.error('[이코] 과제 백그라운드 요청 오류:', res.error);
          setError(res.error);
          setLoading(false);
        } else if (Array.isArray(res?.payload)) {
          setCourses(res.payload);
          setLoading(false);
        }
      });
    },
    [isExtensionRuntime],
  );

  useEffect(() => {
    fetchAssignments(false);
  }, [fetchAssignments]);

  useEffect(() => {
    if (!isExtensionRuntime) return;

    const handleMessage = (msg: AllCourseAssignmentDataMessage) => {
      if (msg.type !== 'ALL_COURSE_ASSIGNMENT_DATA') return;
      setCourses(msg.payload);
      setLoading(false);
    };

    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, [isExtensionRuntime]);

  const refetch = useCallback(() => {
    fetchAssignments(true);
  }, [fetchAssignments]);

  return { courses, loading, error, refetch };
}
