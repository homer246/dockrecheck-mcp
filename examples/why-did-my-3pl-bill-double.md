# Why did my 3PL bill double? Six ways to read the same $2,400 charge

A receiving bill rose from $1,200 to $2,400. **Which part can you challenge?** Check the hours first, then match the billing date to the signed hourly rate. In these six fictional alternatives, only case B establishes a specific rate discrepancy. Moving just one date from November 30 to December 1 changes that discrepancy from $480 to $0.

[Check your own fee in the browser](https://dockrecheck.com/guides/why-did-my-3pl-bill-double). Start with one charge, verified hours and the rate for that period. Keep the original invoice private.

## The agreement

All figures are in USD. The warehouse charges $40 per labor hour through November 30 and $50 starting December 1. The agreement uses the billing date. There are no minimums, included hours, surcharges, credits or taxes. Assume the hours in A, B and C match signed logs. The October baseline is 30 hours × $40 = $1,200.

| Case | What the $2,400 covers | Result | What to check next |
| --- | --- | --- | --- |
| A | Nov 30, 60 hours × $40 | $0 rate gap | Hours doubled. Confirm the logs cover all workers. |
| B | Nov 30, 48 hours × $50 | **$480 above contract** | Ask why the December rate appeared in November. |
| C | Dec 1, 48 hours × $50 | $0 rate gap | Both hours and the agreed rate rose. |
| D | Date missing, 48 hours × $50 | Review | Ask which date controls the rate. |
| E | Nov 30, two identical lines of 30 hours × $40 | Review both lines | Match each line to a distinct receiving job. |
| F | Same invoice as B, no rate card provided | Untested against contract | Request the signed schedule. The arithmetic alone checks out. |

### Where the extra $1,200 went

In B, 18 more hours at the old rate explain $720. The remaining 48 × ($50 − $40) = $480 comes from the early price change. The expected charge is 48 × $40 = $1,920. In C, that same $480 is covered by the agreement.

In E, two separate crews could have worked 30 hours each. Check job IDs, time sheets and the original invoice before requesting a credit. A duplicated row in an export may never have been billed twice.

### A question to send the warehouse for case B

> Could you check the November 30 receiving charge? Our log shows 48 labor hours. The signed schedule lists $40 per hour through November 30, which comes to $1,920. The invoice shows $2,400. Can you share the amendment authorizing $50 for that date, or issue a $480 credit if the December rate was applied early?

## Reproduce the checks

These are alternative invoices. **Run one case at a time.** For the [full checker](https://dockrecheck.com/#new) or the local MCP tool `audit_invoice`, use the invoice header and only the rows with the chosen ID. Keep both E rows together. Supply the rate table for BASE and A–E. Omit it for F. Use USD and an as-of date of 2026-12-14.

**Invoice rows**

~~~csv
invoice,date,fee,qty,rate,amount
BASE,2026-10-31,Receiving,30,40,1200
A,2026-11-30,Receiving,60,40,2400
B,2026-11-30,Receiving,48,50,2400
C,2026-12-01,Receiving,48,50,2400
D,,Receiving,48,50,2400
E,2026-11-30,Receiving,30,40,1200
E,2026-11-30,Receiving,30,40,1200
F,2026-11-30,Receiving,48,50,2400
~~~

**Rate table**

~~~csv
fee,rate,unit,start,end
Receiving,40,hour,2026-10-01,2026-11-30
Receiving,50,hour,2026-12-01,2026-12-31
~~~

The expected row statuses are `ok` for BASE, A and C, `dispute` for B, `review` for D and both E rows, and `untested` for F. A zero dispute total on an unresolved case does not clear that charge. All examples are simulated. No money has been recovered in this exercise.
