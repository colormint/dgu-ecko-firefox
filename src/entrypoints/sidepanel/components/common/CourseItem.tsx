import React from 'react';
import { getDday } from '@/libs/getDday';

interface CourseItemProps {
  title: string;
  courseTitle: string;
  due: string;
  completed: boolean;
  onSelect?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

export default function CourseItem({
  title,
  courseTitle,
  due,
  completed,
  onSelect,
}: CourseItemProps) {
  const dday = due ? getDday(due) : -999;

  const formattedDue = React.useMemo(() => {
    if (!due) return '';
    const date = new Date(due);
    if (isNaN(date.getTime())) return due;
    return date.toLocaleString('ko-KR', {
      month: 'numeric',
      day: 'numeric',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }, [due]);

  const { label, style } = React.useMemo(() => {
    if (completed) {
      return { label: '완료', style: 'text-[var(--text-muted)]' };
    }
    if (!due || dday === -999) {
      return { label: '상시', style: 'text-[var(--text-muted)]' };
    }
    if (dday < 0) {
      return { label: '마감', style: 'text-[var(--text-muted)]' };
    }
    if (dday === 0) {
      return {
        label: '오늘 마감',
        style: 'px-1.5 py-0.5 rounded bg-[var(--accent)] text-white text-[10px] font-semibold',
      };
    }
    if (dday <= 3) {
      return {
        label: `D-${dday}`,
        style: 'text-[var(--accent)] font-semibold',
      };
    }
    return {
      label: `D-${dday}`,
      style: 'text-[var(--text-secondary)]',
    };
  }, [completed, dday, due]);

  const cleanCourseTitle = courseTitle.split('-')[0]?.trim() || courseTitle;

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        onAuxClick={event => {
          if (event.button === 1) {
            event.preventDefault();
            onSelect?.(event);
          }
        }}
        className={`w-full text-left px-3 py-2.5 flex flex-col gap-0.5 transition-colors cursor-pointer hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:bg-[var(--bg-hover)] ${
          completed ? 'opacity-60 hover:opacity-90' : ''
        }`}
      >
        <div className="flex items-center justify-between gap-2 min-w-0">
          <span
            className={`text-[13px] font-medium truncate ${
              completed
                ? 'text-[var(--text-muted)] line-through'
                : 'text-[var(--text-primary)]'
            }`}
            title={title}
          >
            {title}
          </span>
          <span className={`shrink-0 text-[11px] tabular-nums leading-none ${style}`}>
            {label}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] min-w-0">
          <span className="truncate" title={courseTitle}>
            {cleanCourseTitle}
          </span>
          {formattedDue && (
            <>
              <span aria-hidden="true">·</span>
              <span className="shrink-0 tabular-nums">{formattedDue}</span>
            </>
          )}
        </div>
      </button>
    </li>
  );
}
