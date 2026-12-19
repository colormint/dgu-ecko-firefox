import { useState, useEffect } from 'react';
import { useCourseAssignments } from '@sidepanel/hooks/useCourseAssignment';
import AssignmentList from '@sidepanel/components/AssignmentList';
import { LuRefreshCw } from 'react-icons/lu';
import { formatDateTime } from '@/libs/formatDateTime';
import { getDday } from '@/libs/getDday';
import { parseDatetime } from '@/libs/parseDatetime';

export default function AssignmentPage() {
  const {
    courses: assignmentData,
    loading: assignmentLoading,
    refetch: assignmentRefetch,
  } = useCourseAssignments();
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [hideCompleted, setHideCompleted] = useState(false);

  useEffect(() => {
    if (!assignmentLoading) {
      setIsDataLoaded(true);
    }
  }, [assignmentLoading]);

  if (!isDataLoaded && assignmentLoading) {
    return (
      <div className="p-3 w-full">
        <div className="h-32 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] animate-pulse" />
      </div>
    );
  }

  const allAssignments = assignmentData.flatMap(c => c.assignments ?? []);
  const pendingCount = allAssignments.filter(
    a => getDday(parseDatetime(a.due) ?? '') >= 0 && a.status !== '제출 완료',
  ).length;

  return (
    <div className="p-3 w-full flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-1.5">
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">과제</h2>
          <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
            미제출 {pendingCount}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {assignmentData[0]?.fetchedAt && (
            <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
              {formatDateTime(assignmentData[0].fetchedAt)}
            </span>
          )}
          <button
            type="button"
            onClick={assignmentRefetch}
            disabled={assignmentLoading}
            title="새로고침"
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer disabled:opacity-50"
          >
            <LuRefreshCw className={`w-3 h-3 ${assignmentLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setHideCompleted(prev => !prev)}
            className={`text-[11px] px-2 py-0.5 rounded border transition-colors cursor-pointer ${
              hideCompleted
                ? 'bg-[var(--accent)] text-white border-[var(--accent)] font-medium'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            미제출만
          </button>
        </div>
      </div>

      <AssignmentList courses={assignmentData} hideCompleted={hideCompleted} />
    </div>
  );
}
