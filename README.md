# DockRecheck MCP server for 3PL invoice audits

[![DockRecheck MCP server](https://glama.ai/mcp/servers/homer246/dockrecheck-mcp/badges/score.svg)](https://glama.ai/mcp/servers/homer246/dockrecheck-mcp)
[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/homer246/dockrecheck-mcp)
[![M8ven Score](https://m8ven.ai/badge/mcp/homer246-dockrecheck-mcp-fd3udy?v=731ca4f8a743529365fe462592d01fe7)](https://m8ven.ai/mcp/homer246-dockrecheck-mcp-fd3udy?s=readme)

Check a warehouse charge against your rate card, spot repeated fees and reconcile credits. Use the free browser tools below or run the local MCP server with Node.js 22 or newer.

## Check a line from your own invoice

Start with one fee you can verify. Remove names, addresses and tracking numbers. The browser tools run locally without a sign-up. No need to post your invoice here or send it to anyone.

| What you have | Where to start |
| --- | --- |
| An invoice, no rate card | [Check the math and flag repeated lines](https://dockrecheck.com/warehouse-invoice-error-checker) |
| A contract price and an order count | [Compare a billed fee with the agreed rate](https://dockrecheck.com/guides/3pl-invoice-audit) |
| A bill that doubled | [Compare two periods by fee](https://dockrecheck.com/guides/why-did-my-3pl-bill-double) or [see six ways to check the same $2,400 charge](./examples/why-did-my-3pl-bill-double.md) |
| A bill for both bins and pallets | [Check the pallet count and download a 30-day CSV](https://dockrecheck.com/guides/3pl-bin-and-pallet-storage-fees) |
| A ShipBob invoice with extra picks | [Count the picks above your allowance per order](https://dockrecheck.com/guides/shipbob-invoice-audit) |
| A credit promised on an earlier bill | [Subtract posted credits and draft a follow-up](https://dockrecheck.com/guides/missing-3pl-credits) |

**More pallets on the bill than in the dashboard?** Ask for the location IDs at each billing cutoff and the rule used to count them. Keep bin fees separate. If you pay per occupied position per day, count each position once per day, even when several SKUs share it. For a monthly peak, use the highest count for the agreed period and grouping. A single inventory snapshot cannot establish an overcharge.

For the invoice-only check, paste the header and a row like this. Replace the numbers with yours. Use the unit price printed on the bill.

~~~csv
fee,qty,rate,amount
Receiving,8,35,315
~~~

In this fictional example, 8 hours × $35 = $280. The $315 charge leaves $35 to explain. Ask whether the line includes a minimum or an adjustment before disputing it. The same check cannot tell you if $35 is your contracted rate.

[Check a complete invoice with a rate card](https://dockrecheck.com/#new) · [Try the MCP tools](https://dockrecheck.com/mcp-tools) · [Inspect a sample report](https://dockrecheck.com/sample-report)

## How do I check shared receiving hours?

Check when the free hours reset before you enter a second row. In this fictional example, the warehouse billed $120 for 4 hours and $240 for 8 hours at $30 per hour. The contract includes 3 hours **once per month**. These are the only two receipts for that month.

| Contract rule | Expected charge | Difference to review |
| --- | ---: | ---: |
| 3 hours per month | (4 + 8 − 3) × $30 = $270 | $90 |
| 3 hours per receipt, one row per receipt | (4 − 3 + 8 − 3) × $30 = $180 | $180 |

**In [the browser audit](https://dockrecheck.com/#new) or the local v1.2.0 server**, keep the dated invoice rows separate. Use these two tables as the invoice and rate card. For a monthly allowance, include every eligible gross charge for a single contract at one hourly rate. Exclude previously deducted hours and credits from this example.

~~~csv
invoice,date,fee,qty,amount
SIM-01,2026-12-01,Receiving,4,120
SIM-01,2026-12-02,Receiving,8,240
~~~

~~~csv
fee,rate,free,scope
Receiving,30,3,month
~~~

Run `node smoke-test.mjs` to check the local version and sample math. For `scope=month`, the calendar year and month come from each billing date. Move the second receipt to January 2027 and the allowance resets, giving a $180 difference. Use `scope=invoice` for one allowance per invoice ID or `scope=line` for a separate allowance on each line. The local calculation allocates shared hours in input order. Review the group total before treating any individual line as an error. A review flag means the numbers need checking, even when the reported difference is zero.

**For older clients**, check the server version before using shared hours. In v1.1.0, `free` applies to each row. The server can silently ignore `scope` or `monthly included hours`. For the monthly example, use this single summary as the entire input to `audit_invoice`.

~~~json
{
  "currency": "USD",
  "invoice": [{"fee":"Receiving","qty":12,"amount":360}],
  "rates": [{"fee":"Receiving","rate":30,"free":3}]
}
~~~

Compare the $90 estimate with posted credits before disputing it. Keep the original rows for evidence. Only combine complete gross hours under one contract, rate and allowance period. Check for duplicates, reversals and prior deductions first. Never add the summary to the original rows.

## Run the sample

With Node.js 22 or newer, run this command from the repository root. No package installation is necessary.

~~~sh
node smoke-test.mjs
~~~

The test checks the built-in sample against the four fictional CSV files in [examples](./examples). On December 14, 2026, invoice DT-1068 totals $12,480. The test checks each difference in USD.

| Charge | Billed | Expected | Difference to review |
| --- | ---: | ---: | ---: |
| Storage, 40 pallets | $1,800 | 40 × $36 = $1,440 | $360 |
| Pick and pack, 1,200 orders | $3,120 | 1,200 × $2.40 = $2,880 | $240 |
| Receiving, 24 hours with 4 included | $576 | 20 × $24 = $480 | $96 |
| **Total difference** | | | **$696** |

The $60 special handling charge needs a contract reference. It stays outside the $696. Earlier credits have $280 outstanding, including $200 overdue. Keep these credits separate from the new differences. This example assumes no recovery.

## Connect your client

**Desktop extension.** If your client accepts MCP bundles, download [DockRecheck.mcpb](https://dockrecheck.com/downloads/DockRecheck.mcpb), review the contents and open it with that client. The website bundle is distributed separately. For the shared-hours changes, use the manual setup below with this repository. The historical v1.1.0 bundle had the following SHA-256 digest.

~~~text
108fe12c574fd42e28ab62ccd0334b3ba4f51836030d1c94b2313cfd855c4441
~~~

**Manual setup.** Copy this repository to your machine. In a client that accepts an mcpServers configuration, add the entry below. Replace the example path with the absolute path to server/index.js. If your client cannot find Node, set the command to the absolute path to your Node executable. Restart the client if needed.

~~~json
{
  "mcpServers": {
    "dockrecheck": {
      "command": "node",
      "args": ["/absolute/path/to/dockrecheck-mcp/server/index.js"]
    }
  }
}
~~~

Try asking your assistant

> Run audit_sample. Show the three differences and their calculations. Separate outstanding credits from overdue credits, and flag any charge with no matching rate.

## Check one charge

Use these arguments for **audit_invoice**. The warehouse billed $1,800 for 40 pallets at an agreed rate of $36 each. The expected fee is $1,440, leaving $360 to verify.

~~~json
{
  "currency": "USD",
  "invoice": [{"fee":"Pallet storage","qty":40,"amount":1800}],
  "rates": [{"fee":"Pallet storage","rate":36}]
}
~~~

## Tools and limits

| Tool | Local behavior |
| --- | --- |
| audit_sample | Runs the fictional audit without requesting your data. |
| get_templates | Lists accepted headers and required fields. |
| audit_invoice | Compares line amounts, rates, allowances and order quantities. |
| check_pick_pack | Groups orders by size and applies included picks to each order. |
| check_credits | Reports unposted balances and past-due credits as of the supplied date. |
| draft_dispute | Drafts text from supplied invoice data. You review and send it yourself. |

The protocol also lists **list_audits** and **read_audit**. The local process has no saved reports. Listing returns an empty set, and reading a saved ID returns an error.

- Pass each table as CSV text with headers or an array of row objects. The server cannot open a local path or fetch a URL. The smoke test reads the example files and passes their contents.
- Keep each JSON-RPC request on one UTF-8 line of at most 256 KiB. Each invoice, rates, orders or credits table accepts up to 1,000 rows. Use one currency per check, dates in YYYY-MM-DD format and amounts in major currency units.
- Provide the agreement's billing units, quantities and applicable rates. Review duplicates, reversals and missing rates against supporting records. Check the agreed dispute window before sending any claim.
- The stdio server makes no network calls and writes no reports. Your AI client may send content to its provider. Remove customer names, addresses and other unnecessary identifiers before sharing rows.

## Inspect on Glama

DockRecheck is listed on [Glama MCP Directory](https://glama.ai/mcp/servers/homer246/dockrecheck-mcp), where you can:

- browse all 8 3PL audit tools and verify its container build & quality score
- test the server online before local setup using [MCP Inspector](https://glama.ai/mcp/inspector)

## Provider-Specific 3PL Invoice Audit Guides & Open Benchmarks

- [Open 3PL Fee Benchmarks Dataset (CSV, MIT)](https://github.com/homer246/3pl-fee-benchmarks) — reproducible pick-fee order-mix & daily vs. peak pallet storage simulations ([study methodology](https://dockrecheck.com/3pl-pick-fee-study))
- [ShipBob Invoice Audit Guide](https://dockrecheck.com/guides/shipbob-invoice-audit)
- [ShipMonk Invoice Audit Guide](https://dockrecheck.com/guides/shipmonk-invoice-audit) & [ShipMonk Storage Fees](https://dockrecheck.com/guides/shipmonk-storage-fees)
- [Flexport 3PL Invoice Audit Guide](https://dockrecheck.com/guides/flexport-3pl-invoice-audit)
- [Amazon MCF Fee Audit Guide](https://dockrecheck.com/guides/amazon-mcf-fee-audit)
- [Red Stag Fulfillment Invoice Audit Guide](https://dockrecheck.com/guides/red-stag-invoice-audit)
- [ShipHero 3PL Billing Audit Guide](https://dockrecheck.com/guides/shiphero-3pl-invoice-audit)
- Directory listings: [Glama MCP Directory](https://glama.ai/mcp/servers/homer246/dockrecheck-mcp) · [MCPServers.org](https://mcpservers.org/servers/homer246/dockrecheck-mcp) · [M8ven Trust Index](https://trym8ven.com/mcp/homer246/dockrecheck-mcp)

## License

[MIT](./LICENSE)
