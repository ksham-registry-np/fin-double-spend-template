# Challenge: The Koramangala Wallet Crisis (Transactional Integrity)

## Scenario
You are part of the Core Payments team at a fintech unicorn based in Koramangala. Our platform handles millions of wallet transactions daily. Recently, we've noticed a "leaky" wallet issue where users are managing to spend more than their balance or trigger duplicate payments by tapping the "Pay" button rapidly in areas with poor network connectivity (like the basement of a Koramangala mall).

This is a critical "Severity 0" issue. We are losing trust and capital every hour this remains unfixed.

## The Technical Debt
The current `WalletService.processPayment()` method suffers from a classic **TOCTOU (Time-of-Check to Time-of-Use)** vulnerability. 

1.  It checks if the `transactionId` has been processed.
2.  It performs some "async processing" (simulating a database or third-party call).
3.  It then marks the ID as processed.

In a high-concurrency environment, two identical requests can pass the "Check" (Step 1) before either of them completes the "Write" (Step 3).

## Your Task: Idempotency & Atomicity
Refactor the wallet logic to be **Idempotent** and **Concurrency-Safe**. You must guarantee that no matter how many times a payment request is retried, it is processed exactly once.

### Requirements:
1.  **Atomic State Management**: Use a mechanism that prevents race conditions between the check and the update.
2.  **Idempotency Key Implementation**: Use the `transactionId` as an idempotency key.
3.  **Correct Response Handling**: 
    *   `200 OK` for the first successful processing.
    *   `400 Bad Request` or `409 Conflict` for duplicate attempts.

## The Scale-Up (Stretch Goals)
*In a real tech round, we would discuss these next steps:*
- **Distributed Wallets**: If the wallet state is distributed across multiple instances, how would you ensure consistency? (e.g., Redis `SET NX`).
- **Distributed Transactions (Sagas)**: If the payment involves multiple services (Wallet + Order + Inventory), how do you ensure "all or nothing"?
- **Audit Logging**: How would you structure the "Double Spend" attempt logs for the security team?

## Success Criteria
- **Zero Double-Spends**: Passed a stress test where 10 identical requests are sent within 100ms.
- **Transactional Atomic**: The balance must never become negative unless explicitly allowed.
- **Production-Grade Logging**: Includes structured logs for every state transition.

---

## Starter Code (Node.js)
- `wallet.js`: The class where you'll fix the TOCTOU vulnerability.
- `package.json`: Dependencies.
