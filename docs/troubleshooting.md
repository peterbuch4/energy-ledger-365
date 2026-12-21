# Troubleshooting Energy Ledger 365

## Only this month appears

Check the recorded month count below the balance. Live monthly sensors can work even if older statistics are missing. If one cost, reward or standing charge is unavailable, the month needs a saved or manual balance.

1. In **Developer Tools → States**, check that each sensor reports a number and that monetary units match the configured currency code. GBP and £ are different unit strings in this version.
2. In **Developer Tools → Statistics**, check the exact entity IDs. If you use Recorder inclusion filters, check that each ID is covered. Keep existing entries. Enabling recording today cannot recreate earlier months.
3. To inspect the figures, open **Developer Tools → Actions → YAML mode**. Replace these IDs and choose a start date in your local time zone. Run the read-only action.

```yaml
action: recorder.get_statistics
data:
  statistic_ids:
    - sensor.electric_cost_monthly_octopus
    - sensor.gas_cost_monthly_octopus
    - sensor.octopus_export_earnings_month
  start_time: "2025-01-01T00:00:00+00:00"
  period: month
  types: [state, change, max]
```

A newly added sensor needs time to produce statistics. If older data is unavailable, use **Previous monthly balances**. There is no need to edit the database.

## A previous month looks wrong

With monthly resets enabled the card reads the last recorded state for each completed month. For a measurement-class electricity or gas cost sensor without a closing state it uses the monthly maximum and displays a warning. A refund, correction or late reset can make that peak too high. Check against your bill and enter a manual net balance if necessary.

With monthly resets disabled the card uses monthly changes. Partial recording can produce an incomplete figure even when a bar is visible. The chart uses Home Assistant’s configured time zone. Check that all sensors reset on the same calendar boundary.

## Costs are too high

Check for duplicate standing charges and any appliance costs already included in your household import total. Historical daily rate sensors use daily means and today's charge uses the current rate. If your tariff changed, a single fixed amount may misstate earlier months.

## The card is missing after installation

Check that the resource is registered once, refresh the browser and confirm the card type is `custom:energy-ledger-365`. If a problem persists, [open an issue](https://github.com/peterbuch4/energy-ledger-365/issues) with your version, sensor units, state classes and redacted YAML. Remove account numbers, meter identifiers and credentials.
