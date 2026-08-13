import { GoogleGenAI } from '@google/genai';
import { AppError } from '../middleware/errorHandler.js';

let client = null;
const getClient = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new AppError('AI service is not configured (missing GEMINI_API_KEY)', 500);
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return client;
};

const MODEL = 'gemini-2.0-flash';

const runPrompt = async (prompt) => {
  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    });
    return response.text?.trim() || '';
  } catch (err) {
    throw new AppError(`AI generation failed: ${err.message}`, 502);
  }
};

/** Summarize note text into an executive, bullet-point summary. */
export const summarizeText = async (text) => {
  const prompt = `You are an expert editor. Summarize the following note into a concise executive summary with 3-6 bullet points. Keep it tight and factual, no fluff.\n\nNOTE CONTENT:\n"""\n${text}\n"""\n\nReturn only the bullet-point summary, no preamble.`;
  return runPrompt(prompt);
};

/** Extract actionable tasks / checklist items from note content. */
export const extractActionItems = async (text) => {
  const prompt = `Extract clear, actionable to-do items from the note below. Return them as a markdown checklist (using "- [ ] "). If there are no action items, return "- [ ] No action items found.".\n\nNOTE CONTENT:\n"""\n${text}\n"""`;
  return runPrompt(prompt);
};

/** Improve grammar, tone, and clarity of the provided text. */
export const enhanceText = async (text, mode = 'grammar') => {
  const instructions = {
    grammar: 'Fix grammar, spelling, and punctuation errors without changing the meaning or tone.',
    tone: 'Improve the tone to be clearer and more professional while preserving the original meaning.',
    expand: 'Expand on the bullet points or ideas below with additional clarifying detail, keeping the same structure.',
  };
  const instruction = instructions[mode] || instructions.grammar;
  const prompt = `${instruction}\n\nTEXT:\n"""\n${text}\n"""\n\nReturn only the revised text, no explanation.`;
  return runPrompt(prompt);
};

/** Generate study flashcards (Q&A pairs) from note content. */
export const generateFlashcards = async (text) => {
  const prompt = `Generate 5-10 study flashcards from the note content below. Respond ONLY with valid JSON: an array of objects like [{"question": "...", "answer": "..."}]. No markdown fences, no preamble.\n\nNOTE CONTENT:\n"""\n${text}\n"""`;
  const raw = await runPrompt(prompt);
  const cleaned = raw.replace(/```json|```/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    throw new AppError('AI returned an unexpected format for flashcards', 502);
  }
};
