# Energy Ledger 365 • 1.0.0-rc.1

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

For each cost choose included, fixed daily amount in main currency units, or daily rate sensor. Fixed rates apply retrospectively to every day. For changing tariffs use a daily rate sensor with historical daily mean statistics and choose whether to divide by 100. Today uses the current rate. A day with a rate change uses its recorded mean. Calculations use the Home Assistant time zone.

Missing monthly inputs exclude the month from all totals. Partial statistics within a month can still produce incomplete figures. Check a full month against your bill before relying on totals. On small screens scroll the chart sideways.

## Testing

Run node test.cjs for simulated Recorder tests. No dependencies. The included HACS manifest is for future repository packaging. This candidate has not been verified against a running Home Assistant instance.
