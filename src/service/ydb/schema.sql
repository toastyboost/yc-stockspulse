-- Replace {ticker} with the instrument ticker before executing this DDL.
CREATE TABLE IF NOT EXISTS `stockspulse_moex/moex/futures/open_interest/history/{ticker}` (
    date String NOT NULL,
    physical_futures_long Float NOT NULL,
    physical_futures_short Float NOT NULL,
    physical_holders_long Float NOT NULL,
    physical_holders_short Float NOT NULL,
    judicial_futures_long Float NOT NULL,
    judicial_futures_short Float NOT NULL,
    judicial_holders_long Float NOT NULL,
    judicial_holders_short Float NOT NULL,
    PRIMARY KEY (date)
);
