import { useNavigate } from 'react-router';
import { useCourseVod } from '@sidepanel/hooks/useCourseVod';
import { useCourseAssignments } from '@sidepanel/hooks/useCourseAssignment';
import CourseVodList from '@sidepanel/components/VodList';
import AssignmentList from '@sidepanel/components/AssignmentList';
import { LuRefreshCw } from 'react-icons/lu';
import { formatDateTime } from '@/libs/formatDateTime';
import { getDday } from '@/libs/getDday';
import { parseDatetime } from '@/libs/parseDatetime';
import { openInCurrentTab } from '@/libs/openInCurrentTab';

export default function HomePage() {
  const navigate = useNavigate();
  const {
    courses: vodData,
    loading: vodLoading,
    error: vodError,
    refetch: vodRefetch,
  } = useCourseVod();
  const {
    courses: assignmentData,
    loading: assignmentLoading,
    error: assignmentError,
    refetch: assignmentRefetch,
  } = useCourseAssignments();

  const isInitialLoading =
    (vodLoading && vodData.length === 0) || (assignmentLoading && assignmentData.length === 0);

  if (isInitialLoading) {
    return (
      <div className="p-3 w-full flex flex-col gap-3 text-xs text-[var(--text-muted)]">
        <div className="h-24 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] animate-pulse" />
        <div className="h-24 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] animate-pulse" />
      </div>
    );
  }

  const remainingAssignments = assignmentData
    .flatMap(c => c.assignments ?? [])
    .filter(a => getDday(parseDatetime(a.due) ?? '') >= 0 && a.status !== '제출 완료').length;

  const remainingVods = vodData
    .flatMap(c => c.lectures ?? [])
    .filter(l => getDday(l.period.end) >= 0 && !l.completed).length;

  const hasNoData = vodData.length === 0 && assignmentData.length === 0;
  const currentError = assignmentError || vodError;

  return (
    <div className="p-3 w-full flex flex-col gap-4">
      {currentError && (
        <div className="p-3 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs flex flex-col gap-2">
          <div>
            <p className="font-medium text-[var(--text-primary)]">데이터를 불러오지 못했습니다</p>
            <p className="mt-0.5 text-[var(--text-muted)]">{currentError}</p>
          </div>
          <div className="flex gap-1.5 justify-end">
            <button
              type="button"
              onClick={event => openInCurrentTab('https://eclass.dongguk.edu/', event)}
              className="px-2.5 py-1 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded text-xs font-medium transition-colors cursor-pointer"
            >
              e-Class 열기
            </button>
            <button
              type="button"
              onClick={() => {
                assignmentRefetch();
                vodRefetch();
              }}
              className="px-2.5 py-1 border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] rounded text-xs font-medium transition-colors cursor-pointer"
            >
              다시 시도
            </button>
          </div>
        </div>
      )}

      {!currentError && hasNoData && (
        <div className="p-3 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs flex items-center justify-between gap-2">
          <p className="text-[var(--text-secondary)]">e-Class 로그인 후 새로고침하세요.</p>
          <button
            type="button"
            onClick={event => openInCurrentTab('https://eclass.dongguk.edu/', event)}
            className="shrink-0 px-2.5 py-1 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded text-xs font-medium transition-colors cursor-pointer"
          >
            e-Class 열기
          </button>
        </div>
      )}

      <section className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-1.5">
            <h2 className="text-xs font-semibold text-[var(--text-primary)]">과제</h2>
            <span
              className={`text-[11px] font-semibold tabular-nums ${
                remainingAssignments > 0 ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
              }`}
            >
              {remainingAssignments}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
            {assignmentData[0]?.fetchedAt && (
              <span className="tabular-nums">{formatDateTime(assignmentData[0].fetchedAt)}</span>
            )}
            <button
              type="button"
              onClick={assignmentRefetch}
              disabled={assignmentLoading}
              title="과제 새로고침"
              className="p-1 rounded hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer disabled:opacity-50"
            >
              <LuRefreshCw className={`w-3 h-3 ${assignmentLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => navigate('/assignment')}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              전체
            </button>
          </div>
        </div>

        <AssignmentList courses={assignmentData} maxShow={4} />
      </section>

      <section className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-1.5">
            <h2 className="text-xs font-semibold text-[var(--text-primary)]">동영상 강의</h2>
            <span
              className={`text-[11px] font-semibold tabular-nums ${
                remainingVods > 0 ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
              }`}
            >
              {remainingVods}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
            {vodData[0]?.fetchedAt && (
              <span className="tabular-nums">{formatDateTime(vodData[0].fetchedAt)}</span>
            )}
            <button
              type="button"
              onClick={vodRefetch}
              disabled={vodLoading}
              title="강의 새로고침"
              className="p-1 rounded hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer disabled:opacity-50"
            >
              <LuRefreshCw className={`w-3 h-3 ${vodLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => navigate('/vod')}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              전체
            </button>
          </div>
        </div>

        <CourseVodList courses={vodData} maxShow={4} />
      </section>
    </div>
  );
}
