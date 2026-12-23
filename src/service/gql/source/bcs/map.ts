
import { Instrument, TimeRange } from "#service/gql/typeDefs/generic";
import {
  BCS_ARTICLE,
  BCS_INSTRUMENTS_RESULT,
  BSC_FUTURES_LIST_RESULT_ITEM,
  BCS_MARKET_DOMAIN,
} from "./types";

export const BCS_INSTRUMENT_NAME_MAP: Record<string, string> = {
  RTSI: "RTS",
  IMOEX: "MOEX",
  MOEXBC: "MOEX 10",
  DAX30: "DAX 30",
  FTSE100: "FTSE 100",
  CAC40: "CAC 40",
  USD000UTSTOM: "USDRUB",
  EUR_RUB__TOM: "EURRUB",
  EUR_RUB: "EURRUB",
  CNYRUB_TOM: "CNYRUB",
  CNY000000TOD: "CNYRUB",
  HKDRUB_TOM: "HKDRUB",
  HKDRUB_TOD: "HKDRUB",
  JPY: "JPYUSD",
  RVI: "RTS VIX",
  MOEXOG: "Нефть и газ",
  MOEXCH: "Нефтехимия",
  MOEXTL: "Телекомы",
  MOEXEU: "Энергетика",
  MOEXFN: "Финансы",
  MOEXMM: "Металлургия",
  MOEXCN: "Потреб. товары",
  MOEXTN: "Транспорт",
  MOEXINN: "Инновации",
  MOEXBMI: "Широкий рынок",
  RGBI: "RGBI",
  MXZ2: "MOEX",
  MXH3: "MOEX",
  RIZ2: "RTS",
  RIH3: "RTS",
  SiZ2: "USD/RUB",
  SiH3: "USD/RUB",
  CRZ2: "CNY/RUB",
  CRH3: "CNY/RUB",
  EuZ2: "EUR/RUB",
  EuH3: "EUR/RUB",
  // "GDZ2": "Золото",
  // "SVZ2": "Серебро",
  RUGBITR1Y: "Облигации до 1 года",
  RUGBITR3Y: "Облигации на 1-3 года",
  RUGBITR5Y: "Облигации на 3-5 лет",
  // futures
  "5YT-NoteINTR": "5-летние облигации",
  "10YT-NoteINT": "10-летние облигации",
  "30YT-BondINT": "30-летние облигации",
  "S&P500": "S&P 500",
  NSD100: "NASDAQ 100",
  VIXVolatilit: "VIX",
  Gold: "Золото",
  Silver: "Серебро",
  Platinum: "Платина",
  PALLAD: "Палладий",
  AL3M: "Алюминий",
  Copper3M: "Медь",
  BRENT: "Нефть (Brent)",
  LCROIL: "Нефть (WTI)",
  // rts
  RTSIT: "Информационные технологии",
  RTSRE: "Строительные компании",
  RTSIN: "Машиностроение",
  RTSMM: "Металлы и добыча",
  RTSOG: "Нефть и газ",
  RTSCR: "Потреб. товары и торговля",
  RTSTL: "Телекоммуникации",
  RTSTN: "Транспорт",
  RTSFN: "Банки и финансы",
  RTSCH: "Химическая промышленность",
  RTSEU: "Энергетика",
  NGF3: "Газ",
};

const replaceBcsName = (str: string) => {
  let s = str;

  if (str.includes("NGAS")) {
    s = str.slice(0, 4);
  }

  return s.replace("Naturalgas", "NG");
};

const replaceBcsTicker = (str: string) =>
  str.replace("NGAS0324", "NGH4").replace("NGAS0424", "NGH5");

export const mapBcsFuturesPerformance = (
  item: BSC_FUTURES_LIST_RESULT_ITEM,
  timeRange: TimeRange
): Instrument => {
  let priceChangePCT = item?.price_change_1w_percent || 0;

  if (timeRange === TimeRange.ThisWeek) {
    priceChangePCT = item?.price_change_1w_percent || 0;
  }

  return {
    ticker: replaceBcsTicker(item?.secur_code || ""),
    name: replaceBcsName(item?.issuer) || "",
    price: item?.last_price || 0,
    priceChangePCT,
  };
};

export const mapBcsInstrument = (instrument: BCS_INSTRUMENTS_RESULT) => {
  const { securCode, info, profit } = instrument;
  return {
    name: BCS_INSTRUMENT_NAME_MAP[securCode],
    ticker: securCode,
    price: Number(info.close.toFixed(2)),
    priceChangePCT: profit,
  };
};

export const bcsInstruments: Record<BCS_MARKET_DOMAIN, string[]> = {
  futures: [],
  indices: ["RGBI"],
  indicators: [],
  currencies: [],
  resources: ["BRENT", "LCROIL"],
  metals: [],
  bonds: ["RGBI", "RUGBITR1Y", "RUGBITR3Y", "RUGBITR5Y"],
  crypto: [],
};

export function mapBcsArticleToShortArticle(a: BCS_ARTICLE) {
  return {
    id: a.id,
    title: a.title,
    url: a.hyperLink,
    excerpt: a.announce ?? '',
    image: a.imageSrc,
    publishedAt: a.publishedDate,
    category: a.rubric?.name ?? '',
    author: a.author?.name ?? null,
    source: a.source?.name ?? '',
  };
}
