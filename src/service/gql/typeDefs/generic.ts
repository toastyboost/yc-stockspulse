export type Instrument = {
  __typename?: 'Instrument';
  name: Scalars['String']['output'];
  price: Scalars['Float']['output'];
  priceChangePCT: Scalars['Float']['output'];
  ticker: Scalars['String']['output'];
};

export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  Upload: { input: any; output: any; }
};

export enum TimeRange {
  Unrecognized = 'UNRECOGNIZED',
  NextMonth = 'nextMonth',
  NextWeek = 'nextWeek',
  ThisMonth = 'thisMonth',
  ThisWeek = 'thisWeek',
  Today = 'today',
  Tomorrow = 'tomorrow'
}