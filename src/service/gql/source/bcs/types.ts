import { BCS_INSTRUMENT_NAME_MAP } from "./map";

export type MarketDomain =
  | "futures"
  | "indices"
  | "resources"
  | "indicators"
  | "currencies"
  | "metals"
  | "bonds"
  | "crypto";

export type BSC_FUTURES_LIST_RESULT_ITEM = {
  issuer: string;
  currency: string;
  secur_code: string;
  class_code: string;
  price_scale: number;
  last_price: number;
  last_price_time: string;
  price_change_percent: number;
  price_change: number;
  open_price: number;
  close_price: number;
  min_price: number;
  max_price: number;
  trading_volumes: number;
  capitalization: number;
  price_change_1w?: number;
  price_change_1w_percent?: number;
  price_change_1m?: number;
  price_change_1m_percent?: number;
  price_change_3m?: number;
  price_change_3m_percent?: number;
  price_change_3y?: any;
  price_change_3y_percent?: any;
  price_change_5y?: any;
  price_change_5y_percent?: any;
  price_change_6m?: number;
  price_change_6m_percent?: number;
  price_change_1y?: number;
  price_change_1y_percent?: number;
  price_change_ytd: number;
  price_change_ytd_percent: number;
  portfolio_id: number;
  portfolio_name: string;
  sector: {
    id: number;
    name: string;
  };
  company_logo: string;
  relative_reference: string[];
  last_value: number;
  total: number;
  has_more: boolean;
};

export type BSC_FUTURES_LIST_RESULT = {
  has_more: boolean;
  last_value: number;
  total: number;
  data: BSC_FUTURES_LIST_RESULT_ITEM[];
};

export type BSC_CALENDAR_DIVIDENDS_RESULT = {
  checked: boolean;
  history_dates: string[];
  history_values: string[];
  history_yields: string[];
  previous_dividends: {
    id: number;
    company_name: string;
    last_buy_day: string;
    closing_date: string;
    dividend_value: number;
    close_price: number;
    yield: number;
  }[];
  id: number;
  isin_code: string;
  company_name: string;
  last_buy_day: string;
  closing_date: string;
  dividend_value: number;
  dividend_currency_code: string;
  quote_currency_code: string | null;
  close_price: number;
  yield: number;
  secure_code: string;
  class_code: string;
  year: number;
  actual: boolean;
  foreign_stock: number;
  ticker_id: number;
  sector: number;
};

export type BCS_INSTRUMENTS_RESULT = {
  capitalization: null | number;
  classCode: null | string;
  logoPrimaryColor: any;
  relativeReference: string;
  type: string;
  yield: null | number;
  dividendLink: string | null;
  currencyCode: null | string;

  info: {
    close: number;
    firstTradeDate: string;
    high: number;
    lastTradeDate: string;
    low: number;
    open: number;
    tradeCount: number;
    tradeDate: string;
    value: number;
  };
  logoUrl: null | string;
  monthClose: number;
  outstandingStock: number | null;
  previousClose: number;
  profit: number;
  scale: number;
  securCode: keyof typeof BCS_INSTRUMENT_NAME_MAP | string;
  shortName: string;
  yearClose: number;
  ideaLink: string | null;
};

export type BSC_CHART_RESULT = {
  scale: number;
  t: number[];
  c: number[];
  o: number[];
  h: number[];
  l: number[];
  v: number[];
  s: "ok";
};

export interface BCS_ARTICLES {
  data: BCS_ARTICLE[];
  lastValue: string;
  hasMore: boolean;
  total: number;
}

export interface BCS_ARTICLE {
  id: string;
  type: number;
  title: string;
  hyperLink: string;
  announce?: string;
  imageSrc: string;
  publishedDate: string;
  updatedDate: string;
  instruments?: BCS_ARTICLE_INSTRUMENT[];
  rubric: BCS_ARTICLE_RUBRIC;
  author?: BCS_ARTICLE_AUTHOR | null;
  educationThemes: any[];
  source: BCS_ARTICLE_SOURCE;
  isCommentDisable: boolean;
  isVisibleAnnounce: boolean;
  keyPoints: string[];
  imagesSrc: string[];
}

export interface BCS_ARTICLE_INSTRUMENT {
  id: string;
  secureCode: string;
  classCode: string;
  shortName: string;
  type: string;
}

export interface BCS_ARTICLE_RUBRIC {
  id: string;
  name: string;
  nameTransliteration: string;
}

export interface BCS_ARTICLE_AUTHOR {
  id: string;
  name: string;
  imageSrc: string;
  typeName: string;
  authorTypeId: string;
}

export interface BCS_ARTICLE_SOURCE {
  id: string;
  name: string;
}

export interface BCS_FULL_ARTICLE {
  previous?: any;
  current: BCS_FULL_ARTICLE_CURRENT;
  next?: any;
}

export interface BCS_FULL_ARTICLE_CURRENT {
  instruments: BCS_ARTICLE_INSTRUMENT[];
  educationThemes: any[];
  keyPoints: string[];
  isVisibleAnnounce: boolean;
  id: string;
  publishedDate: string;
  title: string;
  titleTransliteration: string;
  announce: string;
  body: { content: BCS_FULL_ARTICLE_CONTENT[] };
  bodyHtml: string;
  isCommentDisable: boolean;
  rubric: {
    id: string;
    name: string;
    nameTransliteration: string;
  };
  imageSrc: string;
  tags: BCS_FULL_ARTICLE_DATA_TAG[];
  author: any;
  url: string;
  type: number;
  source: {
    id: string;
    name: string;
  };
}

interface BCS_FULL_ARTICLE_CONTENT {
  type: string;
  dataImage?: any;
  dataText?: BCS_FULL_ARTICLE_DATA_TEXT;

  dataTicker?: {
    groupTicker?: any[];
    orientation?: string;
    singleTicker?: {
      classCode: string;
      securityCode: string;
    };
  };
}

interface BCS_FULL_ARTICLE_DATA_TEXT {
  text: string;
  options?: BCS_FULL_ARTICLE_DATA_TEXT_OPTION[];
}

interface BCS_FULL_ARTICLE_DATA_TEXT_OPTION {
  type: string;
  range: {
    location: number;
    length: number;
  };
  url?: string;
}

interface BCS_FULL_ARTICLE_DATA_TAG {
  id: string;
  name: string;
  nameTransliteration: string;
}

