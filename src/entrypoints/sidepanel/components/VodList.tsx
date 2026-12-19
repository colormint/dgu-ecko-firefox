import { CourseVodData } from '@/types/courseVodData';
import { getDday } from '@/libs/getDday';
import { openInCurrentTab } from '@/libs/openInCurrentTab';
import CourseItem from '@sidepanel/components/common/CourseItem';

interface VodListProps {
  courses: CourseVodData[];
  maxShow?: number;
  hideCompleted?: boolean;
}

export default function CourseVodList({
  courses,
  maxShow = 0,
  hideCompleted = false,
}: VodListProps) {
  let vods = courses
    .flatMap(c =>
      c.lectures.map(lec => ({
        ...lec,
        courseTitle: c.courseTitle,
      })),
    )
    .filter(v => getDday(v.period.end) >= 0);

  if (hideCompleted) {
    vods = vods.filter(v => !v.completed);
  }

  vods.sort((a, b) => getDday(a.period.end) - getDday(b.period.end));

  if (maxShow > 0) {
    vods = vods.slice(0, maxShow);
  }

  if (vods.length === 0) {
    return (
      <div className="py-5 px-3 text-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-muted)]">
        시청할 동영상 강의가 없습니다.
      </div>
    );
  }

  return (
    <ul className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)] overflow-hidden">
      {vods.map(v => {
        const targetUrl = v.viewerUrl || v.viewUrl;
        return (
          <CourseItem
            key={v.vodId || `${v.courseTitle}-${v.week}-${v.title}`}
            title={v.title}
            courseTitle={v.courseTitle}
            due={v.period.end}
            completed={v.completed}
            onSelect={event => {
              if (targetUrl) openInCurrentTab(targetUrl, event);
            }}
          />
        );
      })}
    </ul>
  );
}
