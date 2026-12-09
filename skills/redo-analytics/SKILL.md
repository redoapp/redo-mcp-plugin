---
name: redo-analytics
description:
  Use when a Redo merchant asks for numbers about their store, such as return
  rates, refunds, exchanges, top returned products, trends over time, or a
  custom report, or wants to save, schedule or export a report.
metadata:
  redo-requires: get_return_analytics
---

# Answer analytics questions with Redo

## 1. Pin down the question

- Turn relative dates into explicit calendar dates and state them ("last month"
  = the full previous calendar month). With no dates given, use the last 30 days
  and say so.
- If the metric is ambiguous (for example return rate by units or by orders),
  pick the common reading, state it, and offer the other.

## 2. Pick the fastest tool

Always try a quick tool from this table first. Use the report flow (step 3) only
when none of them answers the question, or the merchant asks to save, schedule
or export a report. Never skip a quick tool to look for a saved report.

| Question                                                    | Tool                                                                                                           |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Store-wide return rate, refunds, exchanges for a period     | `get_return_analytics` (`startDate`, `endDate`, optional `viewBy`: orderDate, processedDate or submittedDate)  |
| Which products are returned most, or return rate by product | `get_product_return_analytics` (`startDate`, `endDate`, `sortKey` such as `returnRate` or `returned`, `limit`) |
| One product's variants (size, colour)                       | `get_variant_return_analytics` with a `productId` from the product tool                                        |
| Anything else, or a report to save                          | The report flow below                                                                                          |

`get_product_return_analytics` leaves out products with fewer than 10 units
sold. Mention this when a small product seems missing, and set `itemsSoldMin`
lower if the merchant wants them.

## 3. Report flow (only when step 2 can't answer)

1. `analytics_reports`: check whether a saved report already answers it; open a
   candidate with `analytics_report` and read rows with `analytics_report_rows`.
2. If none fits: `analytics_query_plan` with the question in plain words. It
   takes 10–30 seconds and uses quota. Never retry it automatically; tell the
   merchant if it fails.
3. `analytics_query_rows` with the returned `planId`.
4. Offer to save it with `analytics_report_create_from_plan`, then to schedule
   (`analytics_report_schedule_set`) or export
   (`analytics_report_export_start`).

If you don't know which field holds a metric, use `analytics_catalog_search`
before planning.

## 4. Present the answer

- Lead with the answer, then a small table.
- Always state the date range and what the rate is based on.
- Never invent or estimate numbers the tools didn't return. If a tool is
  missing, the account lacks analytics permission; say so.
