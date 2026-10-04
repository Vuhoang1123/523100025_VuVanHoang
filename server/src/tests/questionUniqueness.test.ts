import { collectUniqueQuestions, questionKey, InsufficientUniqueQuestionsError } from '../services/questionUniqueness.js';

it('ignores numbering, case, whitespace and cosmetic fallback labels', () => {
  expect(questionKey('Câu 1: Tính x + 2')).toBe(questionKey('Câu 2: TÍNH  x + 2'));
  expect(questionKey('If she (Test Set 1) studies')).toBe(questionKey('If she (Test Set 2) studies'));
  expect(questionKey('x - 2')).not.toBe(questionKey('x + 2'));
});

it('filters existing and repeated content and requests only missing questions', async () => {
  const generate = jest.fn()
    .mockResolvedValueOnce([{ content: 'Existing' }, { content: 'New' }, { content: ' NEW ' }])
    .mockResolvedValueOnce([{ content: 'Other' }]);
  const result = await collectUniqueQuestions(2, ['Existing'], generate);
  expect(result.map(q => q.content)).toEqual(['New', 'Other']);
  expect(generate.mock.calls[1]).toEqual([1, ['Existing', 'New']]);
});

it('fails before saving when repeated responses cannot supply enough questions', async () => {
  const generate = jest.fn().mockResolvedValue([{ content: 'Same' }]);
  await expect(collectUniqueQuestions(2, [], generate)).rejects.toBeInstanceOf(InsufficientUniqueQuestionsError);
  expect(generate).toHaveBeenCalledTimes(3);
});
