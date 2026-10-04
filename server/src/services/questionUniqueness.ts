// Keep mathematical symbols, numbers and Vietnamese accents significant.
export const questionKey = (content: string): string => content
  .normalize('NFKC')
  .toLocaleLowerCase('vi')
  .replace(/^\s*(?:câu\s*(?:hỏi\s*)?|question\s*)\d+\s*[.:)\-]\s*/iu, '')
  .replace(/\[ai[^\]]*\]/giu, '')
  .replace(/\((?:test set|item|question|mẫu thử|mẫu số)\s*\d+\)/giu, '')
  .replace(/\s+/gu, ' ')
  .trim();

export class InsufficientUniqueQuestionsError extends Error {
  constructor() {
    super('Chưa tạo đủ câu hỏi không trùng lặp. Vui lòng thử lại hoặc giảm số lượng câu hỏi.');
  }
}

export const collectUniqueQuestions = async <T extends { content: string }>(
  count: number,
  existingContents: string[],
  generate: (remaining: number, excluded: string[]) => Promise<T[]>
): Promise<T[]> => {
  if (!Number.isInteger(count) || count < 0 || count > 100) throw new Error('Invalid question count');
  const seen = new Set(existingContents.map(questionKey));
  const result: T[] = [];
  for (let attempt = 0; attempt < 3 && result.length < count; attempt++) {
    const candidates = await generate(count - result.length, [...existingContents, ...result.map(q => q.content)]);
    for (const question of candidates) {
      const key = questionKey(question.content);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      result.push(question);
      if (result.length === count) break;
    }
  }
  if (result.length !== count) throw new InsufficientUniqueQuestionsError();
  return result;
};
