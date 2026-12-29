# Energy Ledger 365

See what you earned, what you spent and which months you finished in credit. This Home Assistant dashboard card plots a full year of energy balances. Choose a different year with the arrows.

![Monthly income, costs and annual net balance with twelve monthly bars](docs/dashboard.png)

In the example, December income of £28.24 less £118.77 in costs gives a **£90.53 net cost for December**. The **£469.62 annual net cost** includes the other eleven months. Green bars show a surplus and red bars show a cost. A dash means the figure is missing. The annual balance includes only recorded months.

## Install with HACS

This repository is included in the default HACS catalogue. No custom repository needs to be added.

1. Open Home Assistant Marketplace (HACS) and search for **Energy Ledger 365**.
2. Download the card and reload your browser.
3. Edit your dashboard and choose **Add card → Energy Ledger 365**.

<details><summary>Manual installation</summary>

Copy [energy-ledger-365.js](dist/energy-ledger-365.js) to `/config/www/`. If you just created the www folder, restart Home Assistant. In **Settings → Dashboards → Resources**, add `/local/energy-ledger-365.js` as a JavaScript module. Refresh your browser.

</details>

## Set up the card

Choose your currency and electricity cost sensor. Add gas, export income and any extra earnings you want to include. You can use the card without solar panels or batteries.

- Use positive monetary amounts in the same currency. Energy in kWh, unit prices, reward points and account balances give the wrong result.
- Choose a standing charge setting separately for electricity and gas. If the cost sensor already includes the charge, select **Already included or no charge**. Otherwise choose a daily rate sensor or a fixed daily amount in the main currency. Fixed amounts apply to every date. For a rate sensor in pence or cents, enable division by 100.
- Turn on **All money sensors reset monthly** only if every cost and income sensor resets monthly. The current month then updates from live values. For cumulative counters leave it off to use Recorder changes, which may lag.
- For Axle or other rewards, add a compatible monetary sensor under **Extra earnings**. Count each payment once.

### Example with monthly Octopus sensors

Replace the example IDs with your own. This setup assumes both costs include standing charges. These names are examples of custom sensors and may differ in your installation.

```yaml
type: custom:energy-ledger-365
currency: GBP
electricity: sensor.electric_cost_monthly_octopus
electricity_mode: included
gas: sensor.gas_cost_monthly_octopus
gas_mode: included
export: sensor.octopus_export_earnings_month
monthly: true
```

### Already have a monthly net balance?

Select the standalone net sensor instead of the individual inputs. This shows the annual balance and graph. The optional helper below stores signed monthly amounts in JSON, for example `{"2025-01":-34.10,"2025-02":18.50}`. You can also use this helper in the itemised setup.

```yaml
type: custom:energy-ledger-365
net: sensor.monthly_net_energy
history: input_text.monthly_energy_history
currency: GBP
```

## Fill gaps in previous months

![Optional year selector and monthly balance fields](docs/history.png)

Expand **Previous monthly balances**, choose a year and enter one figure for any completed month. Enter `-25` for a £25 cost, `15` for a £15 surplus or `0` for break-even. Save the card. Clear a field to return to automatic history. The current month always comes from sensors or statistics.

Manual figures override automatic history for that month. With individual inputs, the card tries Recorder next and uses the optional helper if any required amount is missing. In standalone net mode, saved history takes priority over Recorder. The card reads your sensors and never writes to your database or history helper.

[Missing months or unexpected totals? Read the troubleshooting guide.](docs/troubleshooting.md)

## Development

Open demo.html from the extracted repository for an example with fictional data. Run `node test.cjs` for simulated statistics and month-end tests. [MIT licence](LICENSE).

## Support development

If you find this card useful and would like to support future development, you are welcome to buy me a coffee. All contributions are entirely optional and the card will always remain free.

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/peterbuch4)
