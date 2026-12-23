export type TBANK_CALENDAR_REQUEST = {
  startDate: string;
  endDate: string;
  mySecuritiesFlag?: boolean;
  qualFlag?: boolean;
  limit?: number;
  offset?: number;
};

export type TBANK_MONEY = {
  value: number;
  currency: string;
};

export type TBANK_CALENDAR_INSTRUMENT = {
  name: string;
  logoName?: string;
  ticker: string;
  instrumentUid: string;
  symbolType: string;
  eventType: string;
};

export type TBANK_COUPON = TBANK_CALENDAR_INSTRUMENT & {
  eventType: "coupon";
  payment?: TBANK_MONEY;
  ext?: { bond?: { yieldValue?: number } };
};

export type TBANK_DIVIDEND = TBANK_CALENDAR_INSTRUMENT & {
  eventType: "dividend";
  payment?: TBANK_MONEY;
  yieldValue?: number;
  status?: string;
};

export type TBANK_REPORT = TBANK_CALENDAR_INSTRUMENT & {
  eventType: "report";
  eventSubtype?: string;
  type?: string;
  period?: string;
  periodYear?: number;
  periodNumber?: number;
};

export type TBANK_MATURITY = TBANK_CALENDAR_INSTRUMENT & {
  eventType: "maturity";
  eventSubtype?: string;
  type?: string;
  nominal?: TBANK_MONEY;
};

export type TBANK_CALENDAR_DATE = {
  date: string;
  coupons?: TBANK_COUPON[];
  dividends?: TBANK_DIVIDEND[];
  reports?: TBANK_REPORT[];
  maturities?: TBANK_MATURITY[];
};

export type TBANK_CALENDAR_RESPONSE = {
  dates: TBANK_CALENDAR_DATE[];
  count: number;
  limit: number;
};
