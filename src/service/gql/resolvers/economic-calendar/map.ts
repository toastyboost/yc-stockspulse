import { paths } from "#utils/paths";
import type {
  TBANK_CALENDAR_DATE,
  TBANK_COUPON,
  TBANK_DIVIDEND,
  TBANK_MATURITY,
  TBANK_REPORT,
} from "#service/gql/source/tbank";
import type { BCS_DIVIDEND, BCS_EXPECTED_EVENT } from "#service/gql/source/bcs/types";
import type {
  FINANCEMARKER_CALENDAR_EVENT,
  FINANCEMARKER_DIVIDEND,
  FINANCEMARKER_DISCLOSURE_EVENT,
  FINANCEMARKER_INSIDER,
  FINANCEMARKER_DIVIDENDS_RESPONSE,
  FINANCEMARKER_DISCLOSURES_RESPONSE,
  FINANCEMARKER_CALENDAR_RESPONSE,
  FINANCEMARKER_INSIDERS_RESPONSE,
} from "#service/gql/source/financemarker";
import type { MQL_EVENT } from "#service/gql/source/mql";
import type {
  CalendarEventBase,
  EconomicCalendar,
  EconomicDisclosureEvent,
  EconomicDataEvent,
  EconomicDividendEvent,
  EconomicExpirationEvent,
  EconomicOtherEvent,
  EconomicIndicatorEvent,
  EconomicInsiderEvent,
  EconomicReportEvent,
} from "./types";

const instrumentUrl = (event: { symbolType: string; ticker: string }): string | null => {
  const ticker = encodeURIComponent(event.ticker);
  switch (event.symbolType.toLowerCase()) {
    case "stock": return paths.tbank.stocks(ticker);
    case "bond": return paths.tbank.bonds(ticker);
    case "etf": return paths.tbank.etfs(ticker);
    case "future":
    case "futures": return paths.tbank.futures(ticker);
    default: return null;
  }
};

const baseEvent = (
  date: string,
  event: TBANK_COUPON | TBANK_DIVIDEND | TBANK_REPORT | TBANK_MATURITY,
): CalendarEventBase => ({
  source: "tbank",
  type: event.eventType,
  ticker: event.ticker,
  name: event.name,
  date,
  url: instrumentUrl(event),

});

export const mapTbankCoupon = (date: string, event: TBANK_COUPON): EconomicOtherEvent => ({
  __typename: "EconomicOtherEvent",
  ...baseEvent(date, event),
  details: event.ext?.bond?.yieldValue == null ? null : `Доходность: ${event.ext.bond.yieldValue}%`,
  paymentValue: event.payment?.value ?? null,
  paymentCurrency: event.payment?.currency ?? null,
  paymentYield: event.ext?.bond?.yieldValue ?? null,
  assetType: event.symbolType,
  isImportant: false,
});

export const mapTbankDividend = (date: string, event: TBANK_DIVIDEND): EconomicDividendEvent => ({
  __typename: "EconomicDividendEvent",
  ...baseEvent(date, event),
  paymentValue: event.payment?.value ?? null,
  paymentCurrency: event.payment?.currency ?? null,
  paymentYield: event.yieldValue ?? null,
  assetType: event.symbolType,
  isImportant: false,
  recordDate: null,
  isActual: null,
  closingPrice: null,
  details: null,
  disclosureId: null,
  disclosureStatus: null,
});

export const mapTbankReport = (date: string, event: TBANK_REPORT): EconomicReportEvent => ({
  __typename: "EconomicReportEvent",
  ...baseEvent(date, event),
  details: event.eventSubtype ?? event.type ?? null,
  period: event.period ?? null,
  periodYear: event.periodYear ?? null,
  periodNumber: event.periodNumber ?? null,
  isImportant: false,
});

export const mapTbankMaturity = (date: string, event: TBANK_MATURITY): EconomicExpirationEvent => ({
  __typename: "EconomicExpirationEvent",
  ...baseEvent(date, event),
  details: event.eventSubtype ?? event.type ?? null,
  nominalValue: event.nominal?.value ?? null,
  nominalCurrency: event.nominal?.currency ?? null,
});

export const mapTbankCalendar = (dates: TBANK_CALENDAR_DATE[]): EconomicCalendar => {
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

  for (const day of dates) {
    calendar.reports.push(...(day.reports ?? []).map(event => mapTbankReport(day.date, event)));
    calendar.expirations.push(...(day.maturities ?? []).map(event => mapTbankMaturity(day.date, event)));
    calendar.dividends.push(...(day.dividends ?? []).map(event => mapTbankDividend(day.date, event)));
    calendar.other.push(...(day.coupons ?? []).map(event => mapTbankCoupon(day.date, event)));
  }

  return calendar;
};

const expectedEventCategory = (event: BCS_EXPECTED_EVENT): "dividend" | "report" | "other" => {
  const text = `${event.title} ${event.description}`.toLowerCase();
  if (/(последний день.{0,30}реестр|реестр акционер|экс.?дивиденд|выплат.{0,20}дивиденд)/u.test(text)) return "dividend";
  if (/(отчет|финансов.{0,20}результат|операционн.{0,20}результат)/u.test(text)) return "report";
  return "other";
};

export const mapBcsExpectedEvents = (events: BCS_EXPECTED_EVENT[]): EconomicCalendar => {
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

  for (const event of events) {
    const base: CalendarEventBase = {
      source: "bcs",
      type: expectedEventCategory(event),
      ticker: event.instrument?.secureCode ?? "",
      name: event.title,
      date: event.earningDate.slice(0, 10),
      url: null,

    };
    const details = event.description || null;

    switch (expectedEventCategory(event)) {
      case "dividend":
        calendar.dividends.push({
          __typename: "EconomicDividendEvent",
          ...base,
          paymentValue: null,
          paymentCurrency: null,
          paymentYield: null,
          assetType: event.instrument?.classCode ?? null,
          isImportant: event.isImportance,
          recordDate: null,
          isActual: null,
          closingPrice: null,
          details: details,
          disclosureId: null,
          disclosureStatus: null,
        });
        break;
      case "report":
        calendar.reports.push({
          __typename: "EconomicReportEvent",
          ...base,
          details,
          period: null,
          periodYear: null,
          periodNumber: null,
          isImportant: event.isImportance,
        });
        break;
      default:
        calendar.other.push({
          __typename: "EconomicOtherEvent",
          ...base,
          details,
          paymentValue: null,
          paymentCurrency: null,
          paymentYield: null,
          assetType: event.instrument?.classCode ?? null,
          isImportant: event.isImportance,
        });
    }
  }

  return calendar;
};

export const mapBcsDividends = (events: BCS_DIVIDEND[]): EconomicDividendEvent[] =>
  events.map(event => ({
    __typename: "EconomicDividendEvent",
    source: "bcs",
    type: "dividend",
    ticker: event.securCode,
    name: event.securityName || event.issuerName,
    date: event.exDividendDate.slice(0, 10),
    url: null,
    metadata: JSON.stringify(event),
    paymentValue: event.size,
    paymentCurrency: event.currency,
    paymentYield: event.rate,
    assetType: event.classCode,
    isImportant: false,
    recordDate: event.recordDate.slice(0, 10),
    isActual: event.isActual,
    closingPrice: event.closingPrice,
    details: null,
    disclosureId: null,
    disclosureStatus: null,
  }));

const financeBase = (event: {
  code: string;
  name: string;
  title?: string;
  date: string;
  url?: string | null;
  metadata: unknown;
  type: string;
}): CalendarEventBase => ({
  source: "financemarker:rus",
  type: event.type,
  ticker: event.code,
  name: event.title || event.name,
  date: event.date,
  url: event.url ?? null,
});

const emptyCalendar = (): EconomicCalendar => ({
  indicators: [],
  economic: [],
  reports: [],
  expirations: [],
  dividends: [],
  other: [],
  disclosures: [],
  insiders: [],
});

export const mapFinancemarkerDisclosures = (
  response: FINANCEMARKER_DISCLOSURES_RESPONSE,
): EconomicDisclosureEvent[] => response.data.map(event => {
  const base = financeBase({
    code: event.code,
    name: event.name,
    title: event.title,
    date: event.date,
    url: event.dir_link || event.link,
    metadata: event,
    type: event.category.toLowerCase(),
  });
  return {
    __typename: "EconomicDisclosureEvent",
    ...base,
    id: event.id,
    category: event.category,
    details: event.description || null,
    exchange: event.exchange || null,
    dividendId: event.dividend_id,
    dividendStatus: event.dividend_status,
    period: event.period || null,
    year: event.year || null,
    month: event.month || null,
    reportType: event.type || null,
    transactionType: event.transaction_type,
    systemStatus: event.system_status || null,
    isImportant: false,
  };
});

export const mapFinancemarkerCalendar = (
  response: FINANCEMARKER_CALENDAR_RESPONSE,
): EconomicCalendar => {
  const calendar = emptyCalendar();
  for (const event of response.data) {
    const base = financeBase({
      code: event.code,
      name: event.name,
      title: event.event,
      date: event.date,
      url: event.disc_link || event.link,
      metadata: event,
      type: event.category.toLowerCase(),
    });

    if (event.category === "OPERATING_RESULTS") {
      calendar.reports.push({
        __typename: "EconomicReportEvent",
        ...base,
        details: event.event,
        period: event.period,
        periodYear: event.year || null,
        periodNumber: event.month || null,
        isImportant: false,
      });
    } else {
      calendar.other.push({
        __typename: "EconomicOtherEvent",
        ...base,
        details: event.event,
        paymentValue: null,
        paymentCurrency: null,
        paymentYield: null,
        assetType: event.exchange,
        isImportant: false,
      });
    }
  }
  return calendar;
};

export const mapFinancemarkerDividends = (
  response: FINANCEMARKER_DIVIDENDS_RESPONSE,
): EconomicDividendEvent[] => {
  const events = Array.isArray(response) ? response : response.data;
  if (!Array.isArray(events)) {
    throw new Error("Unexpected FinanceMarker dividends response: expected an array or { data: array }");
  }

  return events.map(event => ({
    __typename: "EconomicDividendEvent",
    source: "financemarker:rus",
    type: "dividend",
    ticker: event.code,
    name: event.name,
    date: event.last_buy_date,
    url: null,
    metadata: JSON.stringify(event),
    paymentValue: event.div_amount,
    paymentCurrency: event.div_curr,
    paymentYield: event.dividend_yield_12m,
    assetType: event.exchange,
    isImportant: false,
    recordDate: event.reestr_close_date,
    isActual: true,
    closingPrice: event.last_buy_price,
    details: null,
    disclosureId: event.disclosure_id,
    disclosureStatus: null,
  }));
};

export const mapFinancemarkerInsiders = (
  response: FINANCEMARKER_INSIDERS_RESPONSE,
): EconomicInsiderEvent[] => response.data.map(event => ({
  __typename: "EconomicInsiderEvent",
  source: "financemarker:rus",
  type: "insider_transaction",
  ticker: event.code,
  name: event.name,
  date: event.transaction_date,
  url: event.link || null,
  metadata: JSON.stringify(event),
  id: event.id,
  transactionDate: event.transaction_date,
  fillingDate: event.filling_date,
  amount: event.amount,
  currency: event.currency,
  insider: event.insider,
  insiderRole: event.insider_role,
  insiderTitle: event.insider_title,
  reason: event.reason,
  approximate: event.approximate,
  ownGroup: event.own_group,
  exchange: event.exchange,
  systemStatus: event.system_status,
  isImportant: event.own_group === "SIGNIFICANT",
  price: event.price,
  value: event.value,
}));

const mqlCountry = (event: MQL_EVENT): string | null => {
  if (event.CountryName) return event.CountryName;
  if (event.CurrencyCode === "USD") return "Америка";
  if (event.CurrencyCode === "EUR") return "Евросоюз";
  if (event.EventName.includes("ЕЦБ")) return "Евросоюз";
  if (event.EventName.includes("ФРС")) return "Америка";
  return null;
};

const mapMqlBase = (event: MQL_EVENT) => {
  const parsedDate = new Date(event.FullDate);
  return {
    source: "mql",
    type: event.EventType === 1 ? "indicator" : "economic",
    ticker: event.CurrencyCode,
    name: event.EventName,
    date: Number.isNaN(parsedDate.getTime()) ? event.FullDate : parsedDate.toISOString(),
    url: event.Url || null,
    metadata: JSON.stringify(event),
    importance: event.Importance || null,
    country: mqlCountry(event),
    currencyCode: event.CurrencyCode || null,
    forecastValue: event.ForecastValue || null,
    previousValue: event.PreviousValue || null,
    actualValue: event.ActualValue || null,
    releaseDate: event.ReleaseDate,
    impactDirection: event.ImpactDirection,
    impactValue: event.ImpactValue || null,
  };
};

export const mapMqlEvent = (event: MQL_EVENT): EconomicIndicatorEvent | EconomicDataEvent => {
  const base = mapMqlBase(event);
  return event.EventType === 1
    ? { __typename: "EconomicIndicatorEvent", ...base }
    : { __typename: "EconomicDataEvent", ...base };
};

