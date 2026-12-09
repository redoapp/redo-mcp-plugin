---
name: redo-process-return
description:
  Use when a Redo merchant wants to accept, reject, refund, restock, approve,
  close or reopen a return, or asks why a return can't be processed. Covers
  finding the return, confirming each item with the merchant, and calling the
  Redo return tools in the right order.
metadata:
  redo-requires: get_return process_return
---

# Process a Redo return

Processing issues real refunds and exchanges to shoppers. It cannot be undone
(reopening does not reverse a refund).

**The confirmation rule.** Before any action tool (`process_return`,
`close_return`, `approve_return`, `reopen_return`, `update_return_status`), send
the final plan in its own message and ask "Shall I go ahead? (yes/no)". Act only
on a clear yes to that exact question. An answer to another question (which
return, restock, message) is never a confirmation, even if it says "yes". The
merchant's first request ("just close it", "accept everything") is not a
confirmation either.

## Steps

1. **Find the return.** If the merchant gives a return ID, call `get_return`
   with it directly. If they give an order name or email, use `list_returns`
   with that filter. Otherwise list recent open returns and ask which one. Never
   guess between several matches.
2. **Read it.** Call `get_return` before you describe or propose anything. Note
   each item's `_id`, product, quantity, status and the shopper's reason.
3. **Check status.** A return in `needs_review` or `in_review` cannot be
   processed yet: say so and ask whether to approve it or wait. Only items in
   `open` status can be processed. If an open return has items already
   `rejected` or `complete`, it is inconsistent: explain this and ask whether to
   re-process (accept) those items or close the return instead.
4. **Confirm the plan with the merchant, item by item:**
   - accept or reject each item;
   - for accepted items: restock or not;
   - for rejected items: ask if they want a message to the shopper. Use their
     exact words only. Never write the message yourself; if they decline, leave
     it out.
5. **Ask the questions first, then confirm separately.** Once you have every
   answer, send the plan alone: one line per item (product, accept or reject,
   restock, message), then "Shall I go ahead? (yes/no)". Never combine a
   question with the confirmation.
6. **Call `process_return` once** with every item: each needs either
   `reject: true` or a `processInput` object, never both.
7. **Report the result.** Call `get_return` again and tell the merchant the new
   status.

## Never

- Never set `newMerchantAdjustment` unless the merchant asks for a specific
  refund amount on that item. Leave it out for a normal full refund. Setting it
  to 0 issues a $0 refund.
- Never ask about grade unless the merchant mentions it.
- Never retry `process_return` after an error without telling the merchant what
  failed.

## Other actions

| Merchant wants                                  | Tool                    | Note                                                      |
| ----------------------------------------------- | ----------------------- | --------------------------------------------------------- |
| Let the shopper ship it back                    | `approve_return`        | `get_return` first; items must be open; confirmation rule |
| Finish with no refund or exchange               | `close_return`          | `get_return` first; confirmation rule                     |
| Undo a completed or rejected return             | `reopen_return`         | Does not reverse refunds; say so; confirmation rule       |
| Change status (in transit, delivered, flagged…) | `update_return_status`  | Confirmation rule                                         |
| Leave a note on the timeline                    | `create_return_comment` |                                                           |

If a tool above is missing, the merchant's account lacks that permission. Say so
instead of looking for a workaround.
