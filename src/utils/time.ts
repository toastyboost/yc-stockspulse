import { toZonedTime } from "date-fns-tz";
import {
  getHours,
  getMinutes,
  format,
  getDay,
  getDate,
  startOfWeek,
  startOfMonth,
  endOfMonth,
  endOfWeek,
  add,
  startOfDay,
  endOfDay,
} from "date-fns";
import { ru } from "date-fns/locale/ru";
import { TimeRange } from "#service/gql/typeDefs/generic";



type DateFormat =
  | `dd/MM/yyyy`
  | `kk:mm dd/MM/yyyy`
  | `kk:mm:ss`
  | "kk:mm"
  | "mm:ss"
  | "kkmm"
  | "dd/MM"
  | "yyyy-MM-dd"
  | "dd.MM.yyyy, kk-mm"
  | "dd/MM/yyyy kk:mm"
  | "dd.MM.yyyy, kk:mm:ss" //.toLocaleString()
  | "dd.MM.yyyy"
  | "yyyy-MM-ddTkk:mm:ss"
  | "yyyyMMdd"
  | "EEEE, d MMMM"
  | "d MMMM (EEEE)"
  | "d MMMM"
  | "MMMM"
  | "d";

type DateType = Date | string | number;

export const time = {
  toMoscow: (date: Date | string | number = new Date()) =>
    toZonedTime(
      typeof date === "number" ? new Date(date) : date,
      "Europe/Moscow"
    ),
  to: (to: DateFormat, date: DateType | undefined = new Date()) => {
    return format(new Date(date), to, {
      locale: ru,
    });
  },
  range: (range: TimeRange, date = add(new Date(), { hours: 3 })) =>
    timeRanges(range, date),
};

const timeRanges = (
  range: TimeRange,
  date: Date
): { start: Date; end: Date } => {
  const presets: Record<TimeRange, { start: Date; end: Date }> = {
    [TimeRange.Today]: {
      start: startOfDay(date),
      end: endOfDay(date),
    },
    [TimeRange.Tomorrow]: {
      start: startOfDay(add(date, { days: 1 })),
      end: endOfDay(add(date, { days: 1 })),
    },
    [TimeRange.NextMonth]: {
      start: startOfMonth(add(date, { months: 1 })),
      end: endOfMonth(add(date, { months: 1 })),
    },
    [TimeRange.NextWeek]: {
      start: startOfWeek(add(date, { weeks: 1 }), { weekStartsOn: 1 }),
      end: endOfWeek(add(date, { weeks: 1 }), { weekStartsOn: 1 }),
    },
    [TimeRange.ThisMonth]: {
      start: startOfMonth(date),
      end: endOfMonth(date),
    },
    [TimeRange.ThisWeek]: {
      start: startOfWeek(date, { weekStartsOn: 1 }),
      end: endOfWeek(date, { weekStartsOn: 1 }),
    },
    [TimeRange.Unrecognized]: {
      start: new Date(),
      end: new Date(),
    },
  };
  return presets[range];
};

export const calcMinutes = (date: Date | number): number => {
  const d = typeof date === "number" ? new Date(date) : date;

  const hours = getHours(d);
  const minutes = getMinutes(d);

  return hours * 60 + minutes;
};

export const caclulateTime = (date: Date) => {
  return {
    day: getDate(date),
    weekDay: getDay(date),
    hours: getHours(date),
    minutes: getMinutes(date),
    hours_plus_minutes_in_minutes: getHours(date) * 60 + getMinutes(date),
  };
};
