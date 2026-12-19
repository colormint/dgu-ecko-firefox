import { useState, useEffect } from 'react';
import { useCourseVod } from '@sidepanel/hooks/useCourseVod';
import CourseVodList from '@sidepanel/components/VodList';
import { LuRefreshCw } from 'react-icons/lu';
import { formatDateTime } from '@/libs/formatDateTime';
import { getDday } from '@/libs/getDday';

export default function VodPage() {
  const { courses: vodData, loading: vodLoading, refetch: vodRefetch } = useCourseVod();
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [hideCompleted, setHideCompleted] = useState(false);

  useEffect(() => {
    if (!vodLoading) {
      setIsDataLoaded(true);
    }
  }, [vodLoading]);

  if (!isDataLoaded && vodLoading) {
    return (
      <div className="p-3 w-full">
        <div className="h-32 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] animate-pulse" />
      </div>
    );
  }

  const allVods = vodData.flatMap(c => c.lectures ?? []);
  const pendingCount = allVods.filter(l => getDday(l.period.end) >= 0 && !l.completed).length;

  return (
    <div className="p-3 w-full flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-1.5">
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">동영상 강의</h2>
          <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
            미수강 {pendingCount}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {vodData[0]?.fetchedAt && (
            <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
              {formatDateTime(vodData[0].fetchedAt)}
            </span>
          )}
          <button
            type="button"
            onClick={vodRefetch}
            disabled={vodLoading}
            title="새로고침"
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer disabled:opacity-50"
          >
            <LuRefreshCw className={`w-3 h-3 ${vodLoading ? 'animate-spin' : ''}`} />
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
            미수강만
          </button>
        </div>
      </div>

      <CourseVodList courses={vodData} hideCompleted={hideCompleted} />
    </div>
  );
}
