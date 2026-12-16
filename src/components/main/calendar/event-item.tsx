import { cn } from "@/utils";
import type { EventDisplayInfo } from "@fullcalendar/react";
import React from "react";

export interface CalendarEventItemProps {
  eventInfo: EventDisplayInfo;
}

const CalendarEventItem: React.FC<CalendarEventItemProps> = ({ eventInfo }) => {
  const calendarLevel = (
    eventInfo.event.extendedProps?.calendar || "primary"
  ).toLowerCase();

  // Color mappings
  const colorMap: Record<
    string,
    { bg: string; dot: string; title: string; time: string }
  > = {
    success: {
      bg: "border border-brand-cyan-100 bg-brand-cyan-50 dark:border-brand-cyan-500/20 dark:bg-brand-cyan-500/15",
      dot: "bg-brand-cyan-500",
      title: "text-brand-cyan-700 dark:text-brand-cyan-400",
      time: "text-brand-cyan-600/80 dark:text-brand-cyan-400/80",
    },
    danger: {
      bg: "border border-brand-magenta-100 bg-brand-magenta-50 dark:border-brand-magenta-500/20 dark:bg-brand-magenta-500/15",
      dot: "bg-brand-magenta-500",
      title: "text-brand-magenta-700 dark:text-brand-magenta-400",
      time: "text-brand-magenta-600/80 dark:text-brand-magenta-400/80",
    },
    primary: {
      bg: "border border-brand-100 bg-brand-50 dark:border-brand-500/20 dark:bg-brand-500/15",
      dot: "bg-brand-500",
      title: "text-brand-700 dark:text-brand-200",
      time: "text-brand-600/80 dark:text-brand-200/80",
    },
    warning: {
      bg: "border border-brand-purple-100 bg-brand-purple-50 dark:border-brand-purple-500/20 dark:bg-brand-purple-500/15",
      dot: "bg-brand-purple-500",
      title: "text-brand-purple-700 dark:text-brand-purple-400",
      time: "text-brand-purple-600/80 dark:text-brand-purple-400/80",
    },
    info: {
      bg: "border border-brand-cyan-100 bg-brand-cyan-50 dark:border-brand-cyan-500/20 dark:bg-brand-cyan-500/15",
      dot: "bg-brand-cyan-500",
      title: "text-brand-cyan-700 dark:text-brand-cyan-400",
      time: "text-brand-cyan-600/80 dark:text-brand-cyan-400/80",
    },
  };

  const colors = colorMap[calendarLevel] ?? colorMap.primary;
  const isTimeGridView =
    !eventInfo.event?.allDay &&
    eventInfo.view?.type &&
    eventInfo.view.type.startsWith("timeGrid");

  if (isTimeGridView) {
    return (
      <div
        dir="ltr"
        className={cn(
          "event-fc-color flex h-full w-full flex-col justify-start overflow-hidden rounded-md p-1 transition-colors sm:rounded-md sm:p-1.5",
          colors.bg,
        )}
      >
        <div className="flex items-center gap-1 sm:gap-1.5">
          <div
            className={cn(
              "size-1.5 shrink-0 rounded-full sm:size-2",
              colors.dot,
            )}
          />
          <div
            className={cn(
              "truncate text-[11px] leading-tight font-semibold sm:text-xs",
              colors.title,
            )}
          >
            {eventInfo.event.title || ""}
          </div>
        </div>
        {eventInfo.timeText && (
          <div
            className={cn(
              "mt-0.5 truncate ps-2.5 text-[10px] leading-tight font-medium sm:ps-3.5 sm:text-[11px]",
              colors.time,
            )}
          >
            {eventInfo.timeText}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      dir="ltr"
      className={cn(
        "event-fc-color flex items-center rounded-md py-1 ps-1.5 pe-2 transition-colors sm:rounded-md sm:py-1.5 sm:ps-2.5 sm:pe-3",
        colors.bg,
      )}
    >
      <div
        className={cn(
          "fc-daygrid-event-dot ms-0 me-1 h-2.5 w-1 shrink-0 rounded-full border-none sm:me-2 sm:h-3.5",
          colors.dot,
        )}
      />
      {eventInfo.timeText && (
        <div className="fc-event-time me-1 p-0 text-[10px] font-normal text-gray-500 sm:me-1.5 sm:text-xs dark:text-gray-400">
          {eventInfo.timeText}
        </div>
      )}
      <div className="fc-event-title truncate p-0 text-[11px] font-medium text-gray-700 sm:text-xs dark:text-white">
        {eventInfo.event.title || ""}
      </div>
    </div>
  );
};

export default CalendarEventItem;
