import { generateAITutorResponse } from '../services/aiService.js';

jest.mock('../models/Subject.js', () => ({
  __esModule: true,
  default: { findOne: jest.fn().mockResolvedValue(null) }
}));

jest.mock('../models/Lesson.js', () => ({
  __esModule: true,
  default: { find: jest.fn(() => ({ populate: () => ({ limit: async () => [] }) })) }
}));

const originalGeminiKey = process.env.GEMINI_API_KEY;
const originalOpenAIKey = process.env.OPENAI_API_KEY;
afterEach(() => {
  jest.restoreAllMocks();
  if (originalGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
  else process.env.GEMINI_API_KEY = originalGeminiKey;
  if (originalOpenAIKey === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = originalOpenAIKey;
});

it('returns only the scope notice even if the model appends instructions to its scope label', async () => {
  process.env.GEMINI_API_KEY = 'test-key';
  delete process.env.OPENAI_API_KEY;
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    json: async () => ({ candidates: [{ content: { parts: [{ text: '[OUT_OF_SCOPE]\nBước 1: hướng dẫn ngoài phạm vi' }] } }] })
  } as Response);
  const result = await generateAITutorResponse('Một yêu cầu ngoài học tập', {});
  expect(result.reply).toContain('ngoài phạm vi');
  expect(result.reply).not.toContain('Bước 1');
  expect(result.citations).toEqual([]);
  const body = JSON.parse(fetchMock.mock.calls[0][1]!.body as string);
  expect(body.systemInstruction.parts[0].text).toContain('Các yêu cầu sau chỉ áp dụng cho câu hỏi thuộc phạm vi');
});

it('does not return generic step instructions when AI is unavailable', async () => {
  delete process.env.GEMINI_API_KEY;
  delete process.env.OPENAI_API_KEY;
  const result = await generateAITutorResponse('Một yêu cầu ngoài học tập', { subjectCode: 'math' });
  expect(result.reply).toContain('chưa khả dụng');
  expect(result.reply).not.toContain('đạo hàm');
  expect(result.citations).toEqual([]);
});
