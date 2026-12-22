# ROSTER

A daily list of pump.fun wallets with a record of taking profit, ready to import.

- `scripts/update.mjs` builds the list from pumpdata.fun's free public data. No keys.
- `.github/workflows/roster.yml` runs it every day and saves the result.
- `data/` holds every list ever made. `data/latest.json` is the current one.
- `kit.js` draws the players. The same address always gets the same jersey.
- `config.js` holds the X link and the contract address.

Trade data from [pumpdata.fun](https://pumpdata.fun). Not affiliated with pump.fun. Not financial advice.
