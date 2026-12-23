import OpenAI from 'openai';
import { getOpenAIConfig } from '../../utils/env';

let client: OpenAI | null = null;

/** Lazily-created OpenAI client. Returns null when no API key is configured. */
export const getOpenAI = (): OpenAI | null => {
  const { apiKey } = getOpenAIConfig();
  if (!apiKey) return null;
  if (!client) client = new OpenAI({ apiKey, timeout: 60_000, maxRetries: 2 });
  return client;
};

export const getModel = () => getOpenAIConfig().model;

/**
 * Ask the model for JSON matching a schema (OpenAI structured outputs).
 * Throws if AI is disabled or the response cannot be parsed.
 */
export const completeJSON = async <T>(opts: {
  system: string;
  user: string;
  schemaName: string;
  schema: Record<string, unknown>;
}): Promise<T> => {
  const openai = getOpenAI();
  if (!openai) throw new Error('AI is not configured (OPENAI_API_KEY missing)');

  const completion = await openai.chat.completions.create({
    model: getModel(),
    messages: [
      { role: 'system', content: opts.system },
      { role: 'user', content: opts.user },
    ],
    response_format: {
      type: 'json_schema',
      json_schema: { name: opts.schemaName, strict: true, schema: opts.schema },
    },
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) throw new Error('Empty response from AI model');
  return JSON.parse(content) as T;
};
