import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/config/env';
import { validateEnv } from '../src/config/env';
import {
  parseAnthropicResponse,
  parseOpenAiCompatibleResponse,
  providerModelLabel,
  resolveAiProvider,
} from '../src/modules/ai/ai.service';
import { generateRequestSchema } from '../src/modules/ai/ai.validation';

const SECRET = 'test-secret-that-is-at-least-32-characters-long';
const URI = 'mongodb://127.0.0.1:27017/db';

function cfg(partial: Partial<AppConfig>): AppConfig {
  return {
    mongodbUri: URI, port: 5000, nodeEnv: 'test', corsOrigin: [], jwtSecret: SECRET, jwtAccessTtl: 900,
    aiProvider: 'auto', anthropicModel: 'claude-sonnet-4-5', geminiModel: 'gemini-2.5-flash',
    groqModel: 'openai/gpt-oss-120b', openRouterModel: 'openrouter/free',
    ollamaBaseUrl: 'http://127.0.0.1:11434/v1', ollamaModel: 'llama3.1',
    ...partial,
  };
}

describe('resolveAiProvider (auto order: anthropic > gemini > groq > openrouter)', () => {
  it('throws 503 with setup guidance when nothing is configured', () => {
    expect(() => resolveAiProvider(cfg({}))).toThrow(/503|not configured|GEMINI_API_KEY/);
    try { resolveAiProvider(cfg({})); } catch (e) { expect((e as { status: number }).status).toBe(503); }
  });
  it('defaults to Gemini Flash when AI_PROVIDER is unset', () => {
    const c = cfg({ aiProvider: undefined, geminiApiKey: 'g-key' });
    expect(resolveAiProvider(c).provider).toBe('gemini');
    expect(resolveAiProvider(c).model).toBe('gemini-2.5-flash');
    const env = validateEnv({ MONGODB_URI: URI, JWT_SECRET: SECRET });
    expect(env.aiProvider).toBe('gemini');
  });
  it('auto picks Gemini free tier when only GEMINI_API_KEY is set', () => {
    const r = resolveAiProvider(cfg({ geminiApiKey: 'g-key' }));
    expect(r.provider).toBe('gemini');
    expect(r.model).toBe('gemini-2.5-flash');
    expect(r.baseUrl).toBe('https://generativelanguage.googleapis.com/v1beta/openai');
    expect(r.isFreeTier).toBe(true);
    expect(providerModelLabel(r)).toBe('gemini:gemini-2.5-flash');
  });
  it('auto picks Groq when only GROQ_API_KEY is set', () => {
    const r = resolveAiProvider(cfg({ groqApiKey: 'gr-key' }));
    expect(r.provider).toBe('groq');
    expect(r.model).toBe('openai/gpt-oss-120b');
    expect(r.baseUrl).toContain('api.groq.com');
  });
  it('auto picks OpenRouter free router when only OPENROUTER_API_KEY is set', () => {
    const r = resolveAiProvider(cfg({ openRouterApiKey: 'or-key' }));
    expect(r.provider).toBe('openrouter');
    expect(r.model).toBe('openrouter/free');
  });
  it('explicit AI_PROVIDER wins over auto order', () => {
    const r = resolveAiProvider(cfg({ aiProvider: 'groq', anthropicApiKey: 'a-key', groqApiKey: 'gr-key' }));
    expect(r.provider).toBe('groq');
    const g = resolveAiProvider(cfg({ aiProvider: 'gemini', anthropicApiKey: 'a-key', geminiApiKey: 'g-key' }));
    expect(g.provider).toBe('gemini');
  });
  it('Ollama is used only when explicitly selected (no key needed)', () => {
    const r = resolveAiProvider(cfg({ aiProvider: 'ollama' }));
    expect(r.provider).toBe('ollama');
    expect(r.apiKey).toBeUndefined();
    expect(r.baseUrl).toBe('http://127.0.0.1:11434/v1');
    expect(() => resolveAiProvider(cfg({ aiProvider: 'auto' }))).toThrow();
  });
  it('explicit provider without its key is a 503, never a silent fallback', () => {
    expect(() => resolveAiProvider(cfg({ aiProvider: 'gemini', groqApiKey: 'gr-key' }))).toThrow(/GEMINI_API_KEY/);
  });
});

describe('provider response parsers', () => {
  it('parses Anthropic Messages responses', () => {
    const p = parseAnthropicResponse({ content: [{ type: 'text', text: '{"questions":[]}' }], usage: { input_tokens: 10, output_tokens: 5 } });
    expect(p).toEqual({ text: '{"questions":[]}', inputTokens: 10, outputTokens: 5 });
  });
  it('parses OpenAI-compatible responses (Gemini/Groq/OpenRouter/Ollama share this shape)', () => {
    const p = parseOpenAiCompatibleResponse({ choices: [{ message: { content: '{"questions":[]}' } }], usage: { prompt_tokens: 20, completion_tokens: 7 } });
    expect(p).toEqual({ text: '{"questions":[]}', inputTokens: 20, outputTokens: 7 });
    expect(parseOpenAiCompatibleResponse({})).toEqual({ text: '', inputTokens: 0, outputTokens: 0 });
  });
});

describe('AI generation request placement is optional', () => {
  const hex = '507f1f77bcf86cd799439011';
  it('accepts a prompt-only request with no class/curriculum/subject', () => {
    const r = generateRequestSchema.safeParse({ type: 'mcq' });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.classId).toBeUndefined();
      expect(r.data.curriculumVersionId).toBeUndefined();
      expect(r.data.subjectId).toBeUndefined();
      expect(r.data.count).toBe(3);
      expect(r.data.language).toBe('bn');
    }
  });
  it('accepts subject-only placement (curriculum derived server-side)', () => {
    expect(generateRequestSchema.safeParse({ type: 'written', subjectId: hex }).success).toBe(true);
    expect(generateRequestSchema.safeParse({ type: 'mcq', subjectId: 'not-an-id' }).success).toBe(false);
  });
});

describe('env free-provider configuration', () => {
  it('defaults: gemini provider (Flash), free model ids, local Ollama defaults', () => {
    const c = validateEnv({ MONGODB_URI: URI, JWT_SECRET: SECRET });
    expect(c.aiProvider).toBe('gemini');
    expect(c.geminiModel).toBe('gemini-2.5-flash');
    expect(c.groqModel).toBe('openai/gpt-oss-120b');
    expect(c.openRouterModel).toBe('openrouter/free');
    expect(c.ollamaBaseUrl).toBe('http://127.0.0.1:11434/v1');
    expect(c.geminiApiKey).toBeUndefined();
  });
  it('reads free-tier keys and rejects an unknown AI_PROVIDER', () => {
    const c = validateEnv({ MONGODB_URI: URI, JWT_SECRET: SECRET, GEMINI_API_KEY: ' g ', AI_PROVIDER: 'gemini' });
    expect(c.geminiApiKey).toBe('g');
    expect(c.aiProvider).toBe('gemini');
    expect(() => validateEnv({ MONGODB_URI: URI, JWT_SECRET: SECRET, AI_PROVIDER: 'banana' })).toThrow(/AI_PROVIDER/);
  });
});
