jest.mock('../src/db', () => ({
  pool: { query: jest.fn() },
  checkConnection: jest.fn()
}));

const request = require('supertest');
const { checkConnection } = require('../src/db');
const app = require('../src/app');

describe('GET /health', () => {
  test('mengembalikan status ok saat database terhubung', async () => {
    checkConnection.mockResolvedValueOnce(true);
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('SENGAJA_SALAH');
    expect(res.body.db).toBe('connected');
  });

  test('mengembalikan status error saat database tidak terhubung', async () => {
    checkConnection.mockRejectedValueOnce(new Error('connection refused'));
    const res = await request(app).get('/health');
    expect(res.status).toBe(503);
    expect(res.body.status).toBe('error');
  });
});
