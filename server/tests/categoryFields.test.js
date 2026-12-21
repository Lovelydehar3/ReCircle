const { createPostSchema } = require('../src/validators/post.validator');

const base = {
  type: 'SELL', title: 'Item', description: 'Good', price: 10,
  contact: { phone: '9876543210' },
};

describe('category-specific post fields', () => {
  test.each(['PYQ', 'ASSIGNMENT'])('%s publishes without condition or age', (category) => {
    const result = createPostSchema.parse({ ...base, category, condition: 'SCRAP', ageYears: 3 });
    expect(result.condition).toBeUndefined();
    expect(result.ageYears).toBeUndefined();
  });

  test('books reject device-only conditions', () => {
    expect(createPostSchema.safeParse({ ...base, category: 'BOOKS', condition: 'SCRAP' }).success).toBe(false);
    expect(createPostSchema.safeParse({ ...base, category: 'BOOKS', condition: 'GOOD' }).success).toBe(true);
  });

  test('phones require condition only when selling', () => {
    expect(createPostSchema.safeParse({ ...base, category: 'PHONE' }).success).toBe(false);
    expect(createPostSchema.safeParse({ ...base, category: 'PHONE', type: 'REQUEST' }).success).toBe(true);
  });
});
