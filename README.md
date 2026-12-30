# Tallyleaf

[Open the dashboard](https://ethansinclair1.github.io/tallyleaf/)

Tallyleaf helps a sole trader answer two questions. How much of the money coming in is profit? How much of it should stay in reserve for Self Assessment?

## Try it

1. Open the sample business and click a month in the chart.
2. Add a £100 phone bill as an expense with 60% business use. Cash profit falls by £100 while allowable expenses increase by £60.
3. Compare actual expenses with the trading allowance in Tax breakdown. Check eligibility before choosing either.
4. Enter savings and any payments already made towards the selected year. Tax savings separates the outstanding balance from advances for the following year.
5. Filter transactions to export a CSV, or print an annual statement from Reports. Your data also supports JSON backup and restore.

## Development

Serve the project with `python -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000/. Run `node test.mjs` with Node 20 or newer. No package install or build is needed.

- `tax.mjs` calculates in pence and groups receipts and expenses from the sixth to the fifth.
- `app.mjs` keeps sample and personal books separate by year, validates imported data and renders the dashboard.
- `test.mjs` checks tax bands, tapering, losses, payments on account, business percentages and tax-year boundaries.

## Scope

The 2025/26 and 2026/27 model assumes one trade, no other income, standard Class 4 eligibility and residence in England, Wales or Northern Ireland. Estimates use recorded entries. The guide lists exclusions. This application cannot file returns or pay HMRC.

Browser storage is unencrypted and shared by sites on the same origin. Use fictional or anonymised data on GitHub Pages. For sensitive records use an isolated local origin and a protected device. Clearing storage removes the books. Backups contain the full selected book in plain text.

## References

- [Income Tax rates](https://www.gov.uk/income-tax-rates)
- [Self-employed National Insurance](https://www.gov.uk/self-employed-national-insurance-rates)
- [Business expenses](https://www.gov.uk/expenses-if-youre-self-employed)
- [Payments on account](https://www.gov.uk/understand-self-assessment-bill/payments-on-account)
- [Filing deadlines](https://www.gov.uk/self-assessment-tax-returns/deadlines)
