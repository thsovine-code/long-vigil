-- How hard each night is in real play, from the vigils players chose to share.
-- npx wrangler d1 execute long-vigil-board --remote --file server/curve.sql
-- faced: vigils that saw the night through or fell on it. fell_pct is the share of those that fell.
-- left_here: vigils given up during the night, which count toward the nights before it only.
-- The daily is left out, since a town's help sits out there. To judge one version, add AND edition = 17.
WITH RECURSIVE nights (n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM nights WHERE n < 200)
SELECT winter, n AS night,
  SUM(night > n OR how <> 'left') AS faced,
  SUM(night = n AND how = 'fell') AS fell,
  ROUND(100.0 * SUM(night = n AND how = 'fell') / SUM(night > n OR how <> 'left')) AS fell_pct,
  SUM(night = n AND how = 'left') AS left_here
FROM ends JOIN nights ON n <= night
WHERE daily = 0
GROUP BY winter, n
ORDER BY winter, n;
