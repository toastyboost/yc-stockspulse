-- name: UpsertOpenInterest :exec
UPSERT INTO `stockspulse_moex/moex/futures/open_interest/open_interest_history_by_ticker` (
    ticker,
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
    $ticker,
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
    ticker,
    date,
    physical_futures_long,
    physical_futures_short,
    physical_holders_long,
    physical_holders_short,
    judicial_futures_long,
    judicial_futures_short,
    judicial_holders_long,
    judicial_holders_short
FROM `stockspulse_moex/moex/futures/open_interest/open_interest_history_by_ticker`
WHERE ticker = $ticker AND date = $date;

-- name: GetOpenInterestDatesByTicker :many
SELECT date
FROM `stockspulse_moex/moex/futures/open_interest/open_interest_history_by_ticker`
WHERE ticker = $ticker;

-- name: GetOpenInterestTickers :many
SELECT DISTINCT ticker
FROM `stockspulse_moex/moex/futures/open_interest/open_interest_history_by_ticker`
ORDER BY ticker;

-- name: GetOpenInterestHistory :many
SELECT
    ticker,
    date,
    physical_futures_long,
    physical_futures_short,
    physical_holders_long,
    physical_holders_short,
    judicial_futures_long,
    judicial_futures_short,
    judicial_holders_long,
    judicial_holders_short
FROM `stockspulse_moex/moex/futures/open_interest/open_interest_history_by_ticker`
WHERE ticker = $ticker AND date >= $from AND date <= $to
ORDER BY date DESC
LIMIT 1000;
