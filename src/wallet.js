/**
 * THE KORAMANGALA WALLET CRISIS
 * 
 * Your goal is to fix the TOCTOU (Time-of-Check to Time-of-Use) bug below.
 */
class WalletService {
    constructor() {
        // In a real system, this would be a Database or Redis
        this.processedTransactionIds = new Set();
        this.balance = 10000; // 100.00 INR in cents
    }

    /**
     * PROCESS PAYMENT:
     * Vulnerable to race conditions. Two requests with the same transactionId
     * can both pass the 'has' check before the first one adds it to the set.
     */
    async processPayment(transactionId, amountCents) {
        // 1. Check for Duplicate (TOCTOU Vulnerability starts here)
        if (this.processedTransactionIds.has(transactionId)) {
            throw new Error("DUPLICATE_TRANSACTION_ID");
        }

        if (this.balance < amountCents) {
            throw new Error("INSUFFICIENT_FUNDS");
        }

        // 2. Simulate heavy asynchronous processing (e.g., calling a bank API)
        // This makes the race condition window much wider.
        await new Promise(resolve => setTimeout(resolve, 100));

        // 3. Update State
        this.balance -= amountCents;
        this.processedTransactionIds.add(transactionId);

        return {
            status: "SUCCESS",
            transactionId: transactionId,
            remainingBalance: this.balance
        };
    }
}

module.exports = WalletService;
