const { describe, test, expect } = require('@jest/globals');

jest.mock('../src/config/env', () => ({ nodeEnv: 'production' }));

const { errorHandler } = require('../src/middlewares/errorHandler');

describe('production error responses', () => {
  test('returns a generic 500 message instead of the thrown error message', () => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const next = jest.fn();
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});

    errorHandler(new Error('database connection secret'), {}, response, next);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      message: 'Internal server error',
      code: 'INTERNAL_ERROR',
    });
    expect(JSON.stringify(response.json.mock.calls[0][0])).not.toContain('database connection secret');
    expect(next).not.toHaveBeenCalled();
    log.mockRestore();
  });
});
