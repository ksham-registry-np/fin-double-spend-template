const WalletService = require('../src/wallet');

describe('Transactional Integrity: Double Spend Prevention', () => {
    it('should NOT allow concurrent duplicate transactions', async () => {
        const wallet = new WalletService();
        const txId = "TX_BATCH_001";

        // Concurrent requests for the same ID
        const results = await Promise.allSettled([
            wallet.processPayment(txId, 100),
            wallet.processPayment(txId, 100)
        ]);

        const successes = results.filter(r => r.status === 'fulfilled');
        const rejections = results.filter(r => r.status === 'rejected');

        expect(successes.length).toBe(1);
        expect(rejections.length).toBe(1);
        expect(rejections[0].reason.message).toBe("Duplicate Transaction");
    });
});
