export type FINANCEMARKER_MARKET = "RUS" | "FOREIGN";

export type FINANCEMARKER_EVENT = {
  code: string;
  collection: string;
  exchange: string;
  impact: string;
  link: string;
  logolink: string;
  name: string;
  pub_date: string;
  sentiment: string;
  source: string;
  source_image: string;
  status: string;
  summary: string;
  title: string;
};

export type FINANCEMARKER_EVENTS_RESPONSE = {
  events: FINANCEMARKER_EVENT[];
  month: string;
  prev_month: string;
};

export type FINANCEMARKER_DISCLOSURE_EVENT = {
  category: string;
  code: string;
  date: string;
  description: string;
  dir_link: string;
  dividend_id: number | null;
  dividend_status: string | null;
  exchange: string;
  id: number;
  insider_transaction_id: number | null;
  link: string;
  logolink: string;
  month: number;
  name: string;
  period: string;
  primary_report_code: string;
  primary_report_exchange: string;
  report_id: number | null;
  spb: string;
  system_status: string;
  title: string;
  transaction_type: string | null;
  type: string;
  year: number;
};

export type FINANCEMARKER_DISCLOSURES_RESPONSE = {
  data: FINANCEMARKER_DISCLOSURE_EVENT[];
};

export type FINANCEMARKER_CALENDAR_EVENT = {
  category: string;
  code: string;
  date: string;
  disc_id: number | null;
  disc_link: string | null;
  event: string;
  exchange: string;
  id: number;
  link: string;
  logolink: string;
  month: number;
  name: string;
  period: string;
  primary_report_code: string;
  primary_report_exchange: string;
  spb: string;
  type: string;
  year: number;
};

export type FINANCEMARKER_CALENDAR_RESPONSE = {
  data: FINANCEMARKER_CALENDAR_EVENT[];
};

export type FINANCEMARKER_DIVIDEND = {
  code: string;
  disclosure_id: number;
  div_amount: number;
  div_curr: string;
  div_percent: number;
  dividend_yield_12m: number;
  dividend_yield_3y: number;
  ex_date: string;
  ex_oc: number | null;
  ex_oh: number | null;
  ex_price: number | null;
  exchange: string;
  fmp_industry: string;
  fmp_sector: string;
  id: number;
  last_buy_date: string;
  last_buy_oc: number | null;
  last_buy_oh: number | null;
  last_buy_price: number | null;
  logolink: string;
  name: string;
  primary_report_code: string;
  primary_report_exchange: string;
  reestr_close_date: string;
  spb: string;
};

export type FINANCEMARKER_DIVIDENDS_RESPONSE =
  | FINANCEMARKER_DIVIDEND[]
  | { data: FINANCEMARKER_DIVIDEND[] };

export type FINANCEMARKER_INSIDER = {
  amount: number;
  approximate: string;
  changed_at: string;
  changed_by: string;
  code: string;
  created_at: string;
  created_by: string;
  currency: string;
  disclosure_id: number | null;
  exchange: string;
  filling_date: string;
  fmp_industry: string;
  fmp_sector: string;
  id: number;
  insider: string;
  insider_role: string | null;
  insider_title: string;
  link: string;
  logolink: string;
  market_trade: string;
  name: string;
  own_group: string;
  own_type: string | null;
  price: number;
  primary_report_exchange: string;
  reason: string;
  spb: string;
  system_status: string;
  transaction_date: string;
  transaction_type: string;
  value: number;
};

export type FINANCEMARKER_INSIDERS_RESPONSE = {
  data: FINANCEMARKER_INSIDER[];
};
