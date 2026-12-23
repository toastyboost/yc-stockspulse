export type EconomicCalendarArgs = {
  timeRange: "TODAY" | "TOMORROW" | "THIS_WEEK" | "NEXT_WEEK" | "THIS_MONTH" | "NEXT_MONTH";
  region: ("ALL" | "RU" | "US")[];
  sources: ("TBANK" | "BCS" | "FINANCEMARKER" | "MQL")[];
};

export type CalendarEventBase = {
  source: string;
  type: string;
  ticker: string;
  name: string;
  date: string;
  url: string | null;
};

export type EconomicIndicatorEvent = CalendarEventBase & {
  __typename: "EconomicIndicatorEvent";
  importance: string | null;
  country: string | null;
  currencyCode: string | null;
  forecastValue: string | null;
  previousValue: string | null;
  actualValue: string | null;
  releaseDate: number | null;
  impactDirection: number | null;
  impactValue: string | null;
};

export type EconomicDataEvent = CalendarEventBase & {
  __typename: "EconomicDataEvent";
  importance: string | null;
  country: string | null;
  currencyCode: string | null;
  forecastValue: string | null;
  previousValue: string | null;
  actualValue: string | null;
  releaseDate: number | null;
  impactDirection: number | null;
  impactValue: string | null;
};

export type EconomicReportEvent = CalendarEventBase & {
  __typename: "EconomicReportEvent";
  details: string | null;
  period: string | null;
  periodYear: number | null;
  periodNumber: number | null;
  isImportant: boolean;
};

export type EconomicExpirationEvent = CalendarEventBase & {
  __typename: "EconomicExpirationEvent";
  details: string | null;
  nominalValue: number | null;
  nominalCurrency: string | null;
};

export type EconomicDividendEvent = CalendarEventBase & {
  __typename: "EconomicDividendEvent";
  paymentValue: number | null;
  paymentCurrency: string | null;
  paymentYield: number | null;
  assetType: string | null;
  isImportant: boolean;
  recordDate: string | null;
  isActual: boolean | null;
  closingPrice: number | null;
  details: string | null;
  disclosureId: number | null;
  disclosureStatus: string | null;
};

export type EconomicOtherEvent = CalendarEventBase & {
  __typename: "EconomicOtherEvent";
  details: string | null;
  paymentValue: number | null;
  paymentCurrency: string | null;
  paymentYield: number | null;
  assetType: string | null;
  isImportant: boolean;
};

export type EconomicDisclosureEvent = CalendarEventBase & {
  __typename: "EconomicDisclosureEvent";
  id: number;
  category: string;
  details: string | null;
  exchange: string | null;
  dividendId: number | null;
  dividendStatus: string | null;
  period: string | null;
  year: number | null;
  month: number | null;
  reportType: string | null;
  transactionType: string | null;
  systemStatus: string | null;
  isImportant: boolean;
};

export type EconomicInsiderEvent = CalendarEventBase & {
  __typename: "EconomicInsiderEvent";
  id: number;
  transactionDate: string;
  fillingDate: string;
  amount: number | null;
  currency: string | null;
  price: number | null;
  value: number | null;
  insider: string | null;
  insiderRole: string | null;
  insiderTitle: string | null;
  reason: string | null;
  approximate: string | null;
  ownGroup: string | null;
  exchange: string | null;
  systemStatus: string | null;
  isImportant: boolean;
};

export type EconomicCalendar = {
  indicators: EconomicIndicatorEvent[];
  economic: EconomicDataEvent[];
  reports: EconomicReportEvent[];
  expirations: EconomicExpirationEvent[];
  dividends: EconomicDividendEvent[];
  other: EconomicOtherEvent[];
  disclosures: EconomicDisclosureEvent[];
  insiders: EconomicInsiderEvent[];
};

export type CompaniesCalendar = Pick<EconomicCalendar, "reports" | "disclosures" | "insiders">;
export type DividendCalendar = Pick<EconomicCalendar, "expirations" | "dividends">;
