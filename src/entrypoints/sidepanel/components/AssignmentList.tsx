import { CourseAssignmentData } from '@/types/courseAssignmentData';
import { getDday } from '@/libs/getDday';
import { parseDatetime } from '@/libs/parseDatetime';
import { openInCurrentTab } from '@/libs/openInCurrentTab';
import CourseItem from '@sidepanel/components/common/CourseItem';

interface AssignmentListProps {
  courses: CourseAssignmentData[];
  maxShow?: number;
  hideCompleted?: boolean;
}

export default function AssignmentList({
  courses,
  maxShow = 0,
  hideCompleted = false,
}: AssignmentListProps) {
  let items = courses
    .flatMap(c =>
      (c.assignments ?? []).map(assignment => ({
        ...assignment,
        courseTitle: c.courseTitle,
      })),
    )
    .filter(assignment => getDday(parseDatetime(assignment.due) ?? '') >= 0);

  if (hideCompleted) {
    items = items.filter(a => a.status !== '제출 완료');
  }

  items.sort((a, b) => getDday(parseDatetime(a.due) ?? '') - getDday(parseDatetime(b.due) ?? ''));

  if (maxShow > 0) {
    items = items.slice(0, maxShow);
  }

  if (items.length === 0) {
    return (
      <div className="py-5 px-3 text-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-muted)]">
        남은 과제가 없습니다.
      </div>
    );
  }

  return (
    <ul className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)] overflow-hidden">
      {items.map(a => (
        <CourseItem
          key={`${a.courseTitle}-${a.title}`}
          title={a.title}
          courseTitle={a.courseTitle}
          due={parseDatetime(a.due) ?? ''}
          completed={a.status === '제출 완료'}
          onSelect={event => {
            if (a.url) openInCurrentTab(a.url, event);
          }}
        />
      ))}
    </ul>
  );
}
