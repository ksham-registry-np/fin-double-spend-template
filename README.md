The README has several inaccuracies when compared to the actual codebase:

1. **Test script mismatch**: README mentions `wallet.js` but package.json shows test script as `mocha tests/**/*.test.js` while actual test is in `verifier/wallet.test.js`
2. **Missing test dependencies**: The test file uses `expect` from Chai but this isn't clearly documented
3. **File structure mismatch**: README doesn't mention the `starter/` and `verifier/` directories
4. **Test expectations mismatch**: The test expects "Duplicate Transaction" error message but code throws "DUPLICATE_TRANSACTION_ID"
5. **Missing manifest.json information**
6. **Incomplete installation and usage instructions**

Here's the corrected README:

# Challenge: The Koramangala Wallet Crisis (Transactional Integrity)

## Scenario
You are part of the Core Payments team at a fintech unicorn based in Koramangala. Our platform handles millions of wallet transactions daily. Recently, we've noticed a "leaky" wallet issue where users are managing to spend more than their balance or trigger duplicate payments by tapping the "Pay" button rapidly in areas with poor network connectivity (like the basement of a Koramangala mall).

This is a critical "Severity 0" issue. We are losing trust and capital every hour this remains unfixed.

## The Technical Debt
The current `WalletService.processPayment()` method suffers from a classic **TOCTOU (Time-of-Check to Time-of-Use)** vulnerability. 

1. It checks if the `transactionId` has been processed.
2. It performs some "async processing" (simulating a database or third-party call).
3. It then marks the ID as processed.

In a high-concurrency environment, two identical requests can pass the "Check" (Step 1) before either of them completes the "Write" (Step 3).

## Repository Structure
```
├── README.md
├── manifest.json          # Challenge metadata
├── package.json          # Dependencies and scripts
├── src/
│   └── wallet.js         # Main vulnerable implementation
├── starter/
│   └── src/
│       └── wallet.js     # Copy of vulnerable code for practice
└── verifier/
    └── wallet.test.js    # Test suite to verify your solution
```

## Installation
```bash
npm install
```

## Running Tests
```bash
npm test
```

## Current Vulnerable Implementation

The `WalletService` class in `src/wallet.js` contains:

```javascript
class WalletService {
    constructor() {
        this.processedTransactionIds = new Set();
        this.balance = 10000; // 100.00 INR in cents
    }

    async processPayment(transactionId, amountCents) {
        // VULNERABLE: Race condition between check and update
        if (this.processedTransactionIds.has(transactionId)) {
            throw new Error("DUPLICATE_TRANSACTION_ID");
        }

        if (this.balance < amountCents) {
            throw new Error("INSUFFICIENT_FUNDS");
        }

        // Simulates network delay - widens race condition window
        await new Promise(resolve => setTimeout(resolve, 100));

        this.balance -= amountCents;
        this.processedTransactionIds.add(transactionId);

        return {
            status: "SUCCESS",
            transactionId: transactionId,
            remainingBalance: this.balance
        };
    }
}
```

## Your Task: Implement Idempotency & Atomicity

Refactor the wallet logic to be **Idempotent** and **Concurrency-Safe**. You must guarantee that no matter how many times a payment request is retried, it is processed exactly once.

### Requirements:
1. **Atomic State Management**: Use a mechanism that prevents race conditions between the check and the update
2. **Idempotency Key Implementation**: Use the `transactionId` as an idempotency key
3. **Correct Error Handling**: 
   - Throw `Error("Duplicate Transaction")` for duplicate attempts (to match test expectations)
   - Maintain existing `"INSUFFICIENT_FUNDS"` error for low balance
4. **Preserve API Contract**: Return the same success response format

### Test Requirements
Your solution must pass the concurrent transaction test:
- 2 simultaneous requests with identical `transactionId`
- Exactly 1 should succeed, 1 should fail
- Failed request should throw `Error("Duplicate Transaction")`
- Balance should only be debited once

## Tech Stack
- **Runtime**: Node.js
- **Testing**: Mocha + Chai
- **Language**: JavaScript (ES6 Classes)

## Success Criteria
- **Zero Double-Spends**: Pass the stress test where identical concurrent requests are processed atomically
- **Transactional Integrity**: Balance never becomes inconsistent
- **Idempotency**: Same `transactionId` always produces same result
- **API Compatibility**: Existing response format maintained

## The Scale-Up (Discussion Points)
*Real-world considerations for production systems:*
- **Distributed Locks**: Redis `SET NX` or database row locking
- **Database Transactions**: ACID compliance with proper isolation levels
- **Saga Pattern**: Multi-service transaction coordination
- **Audit Logging**: Security team visibility into double-spend attempts
- **Monitoring**: Metrics for duplicate transaction detection rates

## Getting Started
1. Clone the repository
2. Run `npm install`
3. Examine the failing test with `npm test`
4. Fix the race condition in `src/wallet.js`
5. Verify your solution passes all tests

The challenge simulates real fintech payment processing constraints where atomic operations and idempotency are critical for financial accuracy and regulatory compliance.