# NOTES.md

## Booksy One PMS – My Implementation Notes

**Branch:** `internship-work`

### 1. Date Overlap (D1)
- Added logic to check whether two bookings overlap.
- Used check-in and check-out dates for comparison.
- Same-day checkout and check-in are allowed.

**What could break it:** Incorrect date comparison or removing the overlap check.

### 2. Date Validation (D2)
- Check-out must be after check-in.
- Past check-in dates are not allowed.
- Maximum stay is 30 nights.
- Booking dates must be within 365 days.

**What could break it:** Removing validation rules or incorrect date handling.

### 3. Booking Concurrency (D3)
- Used database transactions while creating bookings.
- Added room locking using `FOR UPDATE`.
- Checked existing bookings before confirming a room.
- Added database protection against overlapping bookings.
- Booking and booking event are saved in the same transaction.

**What could break it:** Removing transactions, room locks, or the database constraint.

### 4. Webhook Support (D4–D7 – Partial)
- Added webhook signature verification.
- Added event validation and storage.
- Invalid signatures return HTTP 401.
- Tested receiving a valid webhook event.

**Still pending:** Complete reservation processing and safer duplicate-event handling.

### 5. Testing Done
- Domain tests: 4 passed.
- API tests: 2 passed.
- API build: Successful.
- Concurrent booking test: 3 successful responses and 5 conflict responses.
- Invalid webhook signature test: HTTP 401.
- Valid webhook test: HTTP 201.

### 6. Current Status
- D1–D3: Implemented.
- D4–D7: Partially implemented.
- D8–D20: Not completed yet.

