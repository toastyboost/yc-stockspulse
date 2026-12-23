import { time } from "#utils/time";
import { tbank } from "#service/gql/source/tbank";
import { bcs } from "#service/gql/source/bcs";
import { financemarker } from "#service/gql/source/financemarker";
import { mql } from "#service/gql/source/mql";
import { TimeRange } from "#service/gql/typeDefs/generic";
import type { CompaniesCalendar, DividendCalendar, EconomicCalendar, EconomicCalendarArgs } from "./types";
import {
  mapBcsDividends,
  mapBcsExpectedEvents,
  mapFinancemarkerCalendar,
  mapFinancemarkerDisclosures,
  mapFinancemarkerDividends,
  mapFinancemarkerInsiders,
  mapMqlEvent,
  mapTbankCalendar,
} from "./map";

const timeRangeMap = {
  TODAY: TimeRange.Today,
  TOMORROW: TimeRange.Tomorrow,
  THIS_WEEK: TimeRange.ThisWeek,
  NEXT_WEEK: TimeRange.NextWeek,
  THIS_MONTH: TimeRange.ThisMonth,
  NEXT_MONTH: TimeRange.NextMonth,
} as const;

const timed = async <T>(label: string, operation: () => Promise<T>): Promise<T> => {
  const startedAt = Date.now();
  console.info(`[economicCalendar] ${label}: started`);
  try {
    return await operation();
  } finally {
    console.info(`[economicCalendar] ${label}: ${Date.now() - startedAt}ms`);
  }
};

const financeFallback = async <T>(label: string, request: Promise<T>, empty: T): Promise<T> => {
  try {
    return await request;
  } catch (error) {
    console.warn(`[economicCalendar] ${label} unavailable; returning no events`, error);
    return empty;
  }
};

type CalendarKind = "economic" | "companies" | "dividends";

const collectCalendarData = async (
  { timeRange, region, sources }: EconomicCalendarArgs,
  kind: CalendarKind,
): Promise<EconomicCalendar> => {
  const startedAt = Date.now();
  // Invest Calendar does not expose a region filter; keep the argument in the
  // shared resolver contract for sources that can apply it.
  void region;
  const range = time.range(timeRangeMap[timeRange]);
  const startDate = time.to("yyyy-MM-dd", range.start);
  const endDate = time.to("yyyy-MM-dd", range.end);
  const calendar: EconomicCalendar = {
    indicators: [],
    economic: [],
    reports: [],
    expirations: [],
    dividends: [],
    other: [],
    disclosures: [],
    insiders: [],
  };
  const sourceTasks: Promise<void>[] = [];

  if (sources.includes("TBANK")) {
    sourceTasks.push((async () => {
      const response = await timed("TBANK investCalendar", () => tbank.investCalendar.events({ startDate, endDate }));
      const tbankEvents = mapTbankCalendar(response.dates);
      calendar.indicators.push(...tbankEvents.indicators);
      calendar.economic.push(...tbankEvents.economic);
      calendar.reports.push(...tbankEvents.reports);
      calendar.expirations.push(...tbankEvents.expirations);
      calendar.dividends.push(...tbankEvents.dividends);
      calendar.other.push(...tbankEvents.other);
    })());
  }

  if (sources.includes("BCS")) {
    sourceTasks.push((async () => {
      const [expectedResponse, dividendsResponse] = await Promise.all([
        timed("BCS expected events", () => bcs.getExpectedEvents(100)),
        kind === "dividends" ? timed("BCS dividends", () => bcs.getDividends()) : Promise.resolve(null),
      ]);
      const events = expectedResponse.data.filter(event => {
        const date = event.earningDate.slice(0, 10);
        return date >= startDate && date <= endDate;
      });
      const bcsEvents = mapBcsExpectedEvents(events);
      const dividends = dividendsResponse
        ? mapBcsDividends(dividendsResponse.data).filter(event => event.date >= startDate && event.date <= endDate)
        : [];
      calendar.indicators.push(...bcsEvents.indicators);
      calendar.economic.push(...bcsEvents.economic);
      calendar.reports.push(...bcsEvents.reports);
      calendar.expirations.push(...bcsEvents.expirations);
      calendar.dividends.push(...bcsEvents.dividends, ...dividends);
      calendar.other.push(...bcsEvents.other);
    })());
  }

  if (sources.includes("FINANCEMARKER")) {
    sourceTasks.push((async () => {
      const market = "RUS" as const;
      if (kind === "economic") {
        const calendarResponse = await financeFallback(
          "FinanceMarker calendar",
          timed("FinanceMarker calendar", () => financemarker.calendar(market)),
          { data: [] },
        );
        const financeCalendar = mapFinancemarkerCalendar({
          data: calendarResponse.data.filter(event => event.date >= startDate && event.date <= endDate),
        });
        calendar.other.push(...financeCalendar.other);
        return;
      }

      if (kind === "companies") {
        const [disclosuresResponse, calendarResponse, insidersResponse] = await Promise.all([
          financeFallback(
            "FinanceMarker disclosures",
            timed("FinanceMarker disclosures", () => financemarker.disclosures(market)),
            { data: [] },
          ),
          financeFallback(
            "FinanceMarker calendar",
            timed("FinanceMarker calendar", () => financemarker.calendar(market)),
            { data: [] },
          ),
          financeFallback(
            "FinanceMarker insiders",
            timed("FinanceMarker insiders", () => financemarker.insiders(market)),
            { data: [] },
          ),
        ]);
        const disclosures = mapFinancemarkerDisclosures({
          data: disclosuresResponse.data.filter(event => event.date >= startDate && event.date <= endDate),
        });
        const financeCalendar = mapFinancemarkerCalendar({
          data: calendarResponse.data.filter(event => event.date >= startDate && event.date <= endDate),
        });
        const insiders = mapFinancemarkerInsiders({
          data: insidersResponse.data.filter(event =>
            event.transaction_date >= startDate && event.transaction_date <= endDate,
          ),
        });
        calendar.disclosures.push(...disclosures);
        calendar.insiders.push(...insiders);
        calendar.reports.push(...financeCalendar.reports);
        calendar.other.push(...financeCalendar.other);
        return;
      }

      const dividendResponse = await financeFallback(
        "FinanceMarker dividends",
        timed("FinanceMarker dividends", () => financemarker.dividends(startDate, market)),
        [],
      );
      calendar.dividends.push(...mapFinancemarkerDividends(dividendResponse).filter(
        event => event.date >= startDate && event.date <= endDate,
      ));
    })());
  }

  if (kind === "economic" && sources.includes("MQL")) {
    sourceTasks.push((async () => {
      const events = await timed("MQL events", () => mql.getEvents({ start: startDate, end: endDate }));
      const mapped = events.map(mapMqlEvent);
      calendar.indicators.push(
        ...mapped.filter((event): event is Extract<typeof event, { __typename: "EconomicIndicatorEvent" }> =>
          event.__typename === "EconomicIndicatorEvent",
        ),
      );
      calendar.economic.push(
        ...mapped.filter((event): event is Extract<typeof event, { __typename: "EconomicDataEvent" }> =>
          event.__typename === "EconomicDataEvent",
        ),
      );
    })());
  }

  await Promise.all(sourceTasks);

  console.info(`[economicCalendar] collectCalendarData total: ${Date.now() - startedAt}ms`, { sources, region });
  return calendar;
};

export const calendarResolvers = {
  /** Макроэкономические события и прочие события календаря. */
  async economicCalendar(_: unknown, args: EconomicCalendarArgs): Promise<Pick<EconomicCalendar, "indicators" | "economic" | "other">> {
    const calendar = await collectCalendarData(args, "economic");
    const isRussiaOnly = args.region.includes("RU") && !args.region.includes("US") && !args.region.includes("ALL");
    const includeForRegion = <T extends { ticker: string }>(events: T[]): T[] =>
      isRussiaOnly ? events.filter(event => !["USD", "EUR"].includes(event.ticker.toUpperCase())) : events;

    return {
      indicators: includeForRegion(calendar.indicators),
      economic: includeForRegion(calendar.economic),
      other: includeForRegion(calendar.other),
    };
  },

  /** Корпоративная отчётность, раскрытия и сделки инсайдеров. */
  async companiesCalendar(_: unknown, args: EconomicCalendarArgs): Promise<CompaniesCalendar> {
    const calendar = await collectCalendarData(args, "companies");
    return { reports: calendar.reports, disclosures: calendar.disclosures, insiders: calendar.insiders };
  },

  /** Дивиденды и даты экспирации инструментов. */
  async dividendCalendar(_: unknown, args: EconomicCalendarArgs): Promise<DividendCalendar> {
    const calendar = await collectCalendarData(args, "dividends");
    const dividends = args.region.length === 1 && args.region[0] === "RU"
      ? calendar.dividends.map(event => ({ ...event, paymentCurrency: "RUB" }))
      : calendar.dividends;
    return { expirations: calendar.expirations, dividends };
  },
};
