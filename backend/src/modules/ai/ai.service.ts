import { AppConfig } from '../../config/env';
import { AdminError } from '../../shared/admin';
import { estimateCostUsd, AiUsage } from './aiUsage.model';
import {
  generatedQuestionsSchema,
  gradingOutputSchema,
  validateGeneratedQuestion,
  validateGradingOutput,
  type GradingOutput,
} from './ai.validation';

export interface GeneratedQuestionResult {
  questions: unknown[];
  rejected: number;
  model: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
}

interface AnthropicResponse {
  content?: { type?: string; text?: string }[];
  usage?: { input_tokens?: number; output_tokens?: number };
}

interface OpenAiCompatibleResponse {
  choices?: { message?: { content?: string } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number };
}

const TIMEOUT_MS = 30_000;

export interface ResolvedAiProvider {
  provider: 'anthropic' | 'gemini' | 'groq' | 'openrouter' | 'ollama';
  model: string;
  /** Present for hosted providers; absent for local Ollama. */
  apiKey?: string;
  /** Chat-completions base URL for OpenAI-compatible providers. */
  baseUrl?: string;
  /** Estimated USD cost is $0 on free tiers / local models. */
  isFreeTier: boolean;
}

const NOT_CONFIGURED_MESSAGE =
  'AI provider not configured on the server. Set one of: GEMINI_API_KEY (free tier), GROQ_API_KEY (free tier), ' +
  'OPENROUTER_API_KEY (free models), ANTHROPIC_API_KEY, or AI_PROVIDER=ollama for a local model.';

/**
 * Pure provider resolution (unit-testable).
 * AI_PROVIDER=auto (default) picks the first configured key in the order
 * anthropic → gemini → groq → openrouter. Ollama is used only when explicitly
 * selected, so a missing key never silently calls localhost.
 */
export function resolveAiProvider(config: AppConfig): ResolvedAiProvider {
  const wanted = config.aiProvider ?? 'gemini';
  if (wanted === 'anthropic' || (wanted === 'auto' && config.anthropicApiKey)) {
    if (!config.anthropicApiKey) throw new AdminError('AI_PROVIDER=anthropic but ANTHROPIC_API_KEY is missing on the server', 503);
    return { provider: 'anthropic', model: config.anthropicModel ?? 'claude-sonnet-4-5', apiKey: config.anthropicApiKey, isFreeTier: false };
  }
  if (wanted === 'gemini' || (wanted === 'auto' && config.geminiApiKey)) {
    if (!config.geminiApiKey) throw new AdminError('AI_PROVIDER=gemini but GEMINI_API_KEY is missing on the server', 503);
    return { provider: 'gemini', model: config.geminiModel ?? 'gemini-2.5-flash', apiKey: config.geminiApiKey, baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', isFreeTier: true };
  }
  if (wanted === 'groq' || (wanted === 'auto' && config.groqApiKey)) {
    if (!config.groqApiKey) throw new AdminError('AI_PROVIDER=groq but GROQ_API_KEY is missing on the server', 503);
    return { provider: 'groq', model: config.groqModel ?? 'openai/gpt-oss-120b', apiKey: config.groqApiKey, baseUrl: 'https://api.groq.com/openai/v1', isFreeTier: true };
  }
  if (wanted === 'openrouter' || (wanted === 'auto' && config.openRouterApiKey)) {
    if (!config.openRouterApiKey) throw new AdminError('AI_PROVIDER=openrouter but OPENROUTER_API_KEY is missing on the server', 503);
    return { provider: 'openrouter', model: config.openRouterModel ?? 'openrouter/free', apiKey: config.openRouterApiKey, baseUrl: 'https://openrouter.ai/api/v1', isFreeTier: true };
  }
  if (wanted === 'ollama') {
    return { provider: 'ollama', model: config.ollamaModel ?? 'llama3.1', baseUrl: config.ollamaBaseUrl ?? 'http://127.0.0.1:11434/v1', isFreeTier: true };
  }
  throw new AdminError(NOT_CONFIGURED_MESSAGE, 503);
}

/** Model name recorded in usage rows (provider-qualified for non-Anthropic). */
export function providerModelLabel(resolved: ResolvedAiProvider): string {
  return resolved.provider === 'anthropic' ? resolved.model : `${resolved.provider}:${resolved.model}`;
}

export function parseAnthropicResponse(data: AnthropicResponse): { text: string; inputTokens: number; outputTokens: number } {
  const text = (data.content ?? []).filter((c) => c.type === 'text').map((c) => c.text ?? '').join('');
  return { text, inputTokens: data.usage?.input_tokens ?? 0, outputTokens: data.usage?.output_tokens ?? 0 };
}

export function parseOpenAiCompatibleResponse(data: OpenAiCompatibleResponse): { text: string; inputTokens: number; outputTokens: number } {
  const text = data.choices?.[0]?.message?.content ?? '';
  return { text, inputTokens: data.usage?.prompt_tokens ?? 0, outputTokens: data.usage?.completion_tokens ?? 0 };
}

async function postJson(url: string, headers: Record<string, string>, body: unknown, attemptRef: { attempt: number }): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { method: 'POST', signal: controller.signal, headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
    if (!res.ok) {
      if (res.status >= 500 && attemptRef.attempt < 2) throw Object.assign(new Error(`AI provider HTTP ${res.status}`), { retryable: true });
      const detail = await res.text().catch(() => '');
      throw new Error(`AI provider HTTP ${res.status}${detail ? `: ${detail.slice(0, 200)}` : ''}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function callAiProvider(config: AppConfig, prompt: string, maxTokens = 4096): Promise<{ text: string; inputTokens: number; outputTokens: number; latencyMs: number; model: string; isFreeTier: boolean }> {
  const resolved = resolveAiProvider(config);
  const label = providerModelLabel(resolved);
  const started = Date.now();
  let lastError: unknown;
  // Bounded retry: 2 attempts total, only on network/5xx errors.
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      let parsed: { text: string; inputTokens: number; outputTokens: number };
      if (resolved.provider === 'anthropic') {
        const data = (await postJson('https://api.anthropic.com/v1/messages', {
          'x-api-key': resolved.apiKey as string,
          'anthropic-version': '2023-06-01',
        }, { model: resolved.model, max_tokens: maxTokens, messages: [{ role: 'user', content: prompt }] }, { attempt })) as AnthropicResponse;
        parsed = parseAnthropicResponse(data);
      } else {
        const headers: Record<string, string> = resolved.apiKey ? { Authorization: `Bearer ${resolved.apiKey}` } : {};
        if (resolved.provider === 'openrouter') headers['X-Title'] = 'PROSTUTI Admin';
        const data = (await postJson(`${resolved.baseUrl}/chat/completions`, headers, {
          model: resolved.model,
          max_tokens: maxTokens,
          temperature: 0.2,
          messages: [
            { role: 'system', content: 'You are a JSON-only exam-question assistant. Respond with a single valid JSON object and nothing else.' },
            { role: 'user', content: prompt },
          ],
        }, { attempt })) as OpenAiCompatibleResponse;
        parsed = parseOpenAiCompatibleResponse(data);
      }
      if (!parsed.text.trim()) throw new Error('Empty AI provider response');
      return { ...parsed, latencyMs: Date.now() - started, model: label, isFreeTier: resolved.isFreeTier };
    } catch (err) {
      lastError = err;
      const retryable = (err as { retryable?: boolean })?.retryable === true || !(err instanceof Error) || (err instanceof TypeError);
      if (attempt < 2 && retryable) continue;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('AI provider request failed');
}

function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start < 0 || end < 0) throw new Error('AI response contained no JSON object');
  return JSON.parse(candidate.slice(start, end + 1)) as unknown;
}

async function recordUsage(entry: Parameters<typeof AiUsage.create>[0]): Promise<void> {
  try { await AiUsage.create(entry); } catch { /* usage logging must not break the AI call path */ }
}

export async function generateQuestionsWithAi(
  config: AppConfig,
  input: {
    type: string; count: number; language: string;
    className?: string; subjectName?: string; chapterName?: string; topicName?: string;
    instructions?: string; sourceText?: string;
    difficultyDistribution?: { easy: number; medium: number; hard: number };
  },
  actor: { actorId: string },
): Promise<GeneratedQuestionResult> {
  const model = (() => { try { return providerModelLabel(resolveAiProvider(config)); } catch { return 'unconfigured'; } })();
  const started = Date.now();
  try {
    const prompt = [
      'Generate exam questions as strict JSON only: {"questions":[{...}]}.',
      `Context: class=${input.className ?? ''}, subject=${input.subjectName ?? ''}, chapter=${input.chapterName ?? ''}, topic=${input.topicName ?? ''}.`,
      `type=${input.type}, count=${input.count}, language=${input.language}, difficultyDistribution=${JSON.stringify(input.difficultyDistribution ?? { easy: 40, medium: 40, hard: 20 })}.`,
      'Each question: {type, text, difficulty, totalMarks, options?, correctOptions?, multipleSelect?, explanation?, modelAnswer?, rubric?, creativeParts?, passage?}.',
      'MCQ: options array + correctOptions indices. Written: modelAnswer + rubric whose marks sum to totalMarks. Creative: passage + creativeParts ক,খ,গ,ঘ whose marks sum to totalMarks.',
      input.instructions ? `Instructions: ${input.instructions}` : '',
      input.sourceText ? `Source material:\n${input.sourceText.slice(0, 12000)}` : '',
    ].filter(Boolean).join('\n');
    const out = await callAiProvider(config, prompt);
    const parsed = generatedQuestionsSchema.safeParse(extractJson(out.text));
    if (!parsed.success) throw new Error('AI response failed schema validation');
    const accepted: unknown[] = [];
    let rejected = 0;
    for (const q of parsed.data.questions) {
      if (validateGeneratedQuestion(q).length === 0) accepted.push(q);
      else rejected++;
    }
    await recordUsage({
      userId: actor.actorId, feature: 'generation', model: out.model,
      inputTokens: out.inputTokens, outputTokens: out.outputTokens,
      estimatedCostUsd: out.isFreeTier ? 0 : estimateCostUsd(out.model, out.inputTokens, out.outputTokens),
      latencyMs: out.latencyMs, status: 'succeeded',
    });
    return { questions: accepted, rejected, model: out.model, inputTokens: out.inputTokens, outputTokens: out.outputTokens, latencyMs: out.latencyMs };
  } catch (err) {
    await recordUsage({
      userId: actor.actorId, feature: 'generation', model,
      inputTokens: 0, outputTokens: 0, estimatedCostUsd: 0,
      latencyMs: Date.now() - started, status: 'failed',
      errorCategory: err instanceof Error ? err.name : 'unknown',
    });
    if (err instanceof AdminError) throw err;
    throw new AdminError(err instanceof Error ? err.message : 'AI generation failed', 502);
  }
}

export interface GradeInput {
  questionId: string;
  questionText: string;
  modelAnswer: string;
  rubric: { text: string; marks: number; alternative?: string }[];
  maxMarks: number;
  answerImageRef?: string;
  detectedAnswerText?: string;
}

export async function gradeWrittenAnswerWithAi(
  config: AppConfig,
  input: GradeInput,
  actor: { actorId: string },
  evaluationId?: string,
): Promise<{ output: GradingOutput; needsReview: boolean; model: string; latencyMs: number }> {
  const model = (() => { try { return providerModelLabel(resolveAiProvider(config)); } catch { return 'unconfigured'; } })();
  const started = Date.now();
  try {
    const prompt = [
      'Grade a student written answer. Respond with strict JSON only matching:',
      '{"question_id":string,"awarded_marks":number,"max_marks":number,"detected_answer":string,"mistakes":string[],"explanation":string,"suggested_answer":string,"confidence":number 0..1,"needs_review":boolean}',
      `question_id=${input.questionId}`,
      `Question: ${input.questionText}`,
      `Maximum marks: ${input.maxMarks}`,
      `Model answer: ${input.modelAnswer}`,
      `Rubric: ${JSON.stringify(input.rubric)}`,
      input.answerImageRef ? `Student answer image reference (private storage): ${input.answerImageRef}` : '',
      input.detectedAnswerText ? `Detected student answer text: ${input.detectedAnswerText}` : '',
      'Rules: awarded_marks must be between 0 and max_marks. If the answer is unreadable, set needs_review=true and confidence low — do not guess marks.',
    ].filter(Boolean).join('\n');
    const out = await callAiProvider(config, prompt);
    const parsed = gradingOutputSchema.safeParse(extractJson(out.text));
    if (!parsed.success) throw new Error('AI grading response failed schema validation');
    const { errors, needsReview } = validateGradingOutput(parsed.data);
    if (errors.length) throw new Error(errors[0]);
    await recordUsage({
      userId: actor.actorId, feature: 'grading', model: out.model,
      inputTokens: out.inputTokens, outputTokens: out.outputTokens,
      estimatedCostUsd: out.isFreeTier ? 0 : estimateCostUsd(out.model, out.inputTokens, out.outputTokens),
      latencyMs: out.latencyMs, status: 'succeeded', relatedQuestionId: input.questionId, evaluationId,
    });
    return { output: parsed.data, needsReview, model: out.model, latencyMs: out.latencyMs };
  } catch (err) {
    await recordUsage({
      userId: actor.actorId, feature: 'grading', model,
      inputTokens: 0, outputTokens: 0, estimatedCostUsd: 0,
      latencyMs: Date.now() - started, status: 'failed',
      errorCategory: err instanceof Error ? err.name : 'unknown',
      relatedQuestionId: input.questionId, evaluationId,
    });
    if (err instanceof AdminError) throw err;
    throw new AdminError(err instanceof Error ? err.message : 'AI grading failed', 502);
  }
}
