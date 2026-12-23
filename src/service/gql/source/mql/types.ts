export type MQL_EVENTS_PROPS = {
  lang?: "en" | "ru";
  start: string;
  end: string;
};

export type MQL_EVENT = {
  EventType: 0 | 1;
  TimeMode: number;
  Processed: number;
  Url: string;
  EventName: string;
  Importance: string;
  CurrencyCode: string;
  ForecastValue: string;
  PreviousValue: string;
  OldPreviousValue: string;
  ActualValue: string;
  ReleaseDate: number;
  ImpactDirection: number;
  ImpactValue: string;
  ImpactValueF: string;
  Country: number;
  CountryName: string | null;
  FullDate: string;
};
