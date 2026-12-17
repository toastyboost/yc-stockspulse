 -- Replace {ticker} with the instrument ticker before executing this query.
-- name: UpsertOpenInterest :exec
UPSERT INTO `stockspulse_moex/moex/futures/open_interest/history/{ticker}` (
    date,
    physical_futures_long,
    physical_futures_short,
    physical_holders_long,
    physical_holders_short,
    judicial_futures_long,
    judicial_futures_short,
    judicial_holders_long,
    judicial_holders_short
) VALUES (
    $date,
    $physical_futures_long,
    $physical_futures_short,
    $physical_holders_long,
    $physical_holders_short,
    $judicial_futures_long,
    $judicial_futures_short,
    $judicial_holders_long,
    $judicial_holders_short
);

-- name: GetOpenInterestByDate :one
SELECT
    date,
    physical_futures_long,
    physical_futures_short,
    physical_holders_long,
    physical_holders_short,
    judicial_futures_long,
    judicial_futures_short,
    judicial_holders_long,
    judicial_holders_short
FROM `stockspulse_moex/moex/futures/open_interest/history/{ticker}`
WHERE date = $date;
