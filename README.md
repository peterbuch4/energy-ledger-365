# Energy Ledger 365 • 1.0.0-rc.4

Open demo.html in a browser after extracting the whole archive. Its figures are fictional.

## Manual installation

1. Copy dist/energy-ledger-365.js into /config/www/ on Home Assistant. Create www if needed and restart Home Assistant if you just created it.
2. In Settings → Dashboards → Resources (advanced mode), add /local/energy-ledger-365.js as a JavaScript module. Refresh your browser.
3. Add Energy Ledger 365 to a dashboard. For the existing monthly net and JSON history setup use a Manual card with this YAML.

```yaml
type: custom:energy-ledger-365
net: sensor.monthly_net_energy
history: input_text.monthly_energy_history
currency: GBP
```

This mode shows only net figures. Current month uses the live state. For earlier months saved YYYY-MM amounts take priority over Recorder's last monthly state. Check reset timing. Never add income or charges already in net.

## Itemised mode

Use the visual editor on a fresh card. Choose electricity, optionally gas, export and extra income. Use positive cumulative amounts with usable Recorder change statistics, all in the same currency. Use monetary earnings, never kWh, points, account balances or overlapping rewards. Select live monthly mode only when every financial input resets monthly and represents the current month. Otherwise the current month follows Recorder, which may lag. No currency conversion.

With monthly resets enabled, the card reads each completed month's last recorded state for all financial inputs. For electricity or gas cost sensors with measurement statistics and no closing state, it uses the monthly maximum and flags this on the card. This is accurate only when the monthly cost rises or stays flat until reset. A refund or downward correction can make the peak too high. Check the bill and override the affected monthly balance if needed. Other missing inputs fall back to saved balances where available. With monthly resets disabled, the card uses Recorder changes as before.

For each cost choose included, fixed daily amount in main currency units, or daily rate sensor. Fixed rates apply retrospectively to every day. For changing tariffs use a daily rate sensor with historical daily mean statistics and choose whether to divide by 100. Today uses the current rate. A day with a rate change uses its recorded mean. Calculations use the Home Assistant time zone.

The two monthly figures show income and costs for the current month. Annual net balance adds the available months in the selected year. Past years show only the annual balance.

## Previous monthly balances

Expand **Previous monthly balances (optional)** in the visual editor. Choose a year and enter one signed amount per completed month. Use a minus sign for a net cost. A zero means break-even. Clear a field to restore automatic history. Save the card to keep entries in its dashboard configuration. No helper is required.

In itemised mode, manual balances take priority, then available Recorder statistics for all inputs, then the optional saved history helper. In standalone net mode, manual balances take priority, then the helper, then recorded monthly states. Current and future months ignore saved and manual balances. The card never writes to Recorder or the helper.

Example settings to add to an existing card in YAML

```yaml
balances:
  "2025-01": -43.25
  "2025-02": 0
  "2025-03": 15.50
```

Months without a usable source are excluded from the annual total. Partial statistics within a month can still produce incomplete figures. Check a full month against your bill before relying on totals. The chart scales to fit all twelve months.

## Testing

Run node test.cjs for simulated Recorder tests. No dependencies. The included HACS manifest is for future repository packaging. This candidate has not been verified against a running Home Assistant instance.
