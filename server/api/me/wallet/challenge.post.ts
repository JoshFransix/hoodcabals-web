export default defineEventHandler((event) =>
  withSession(event, (token) => botAuth<WalletChallenge>(event, '/api/auth/wallet/challenge', { method: 'POST', token })),
)
