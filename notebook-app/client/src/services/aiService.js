import api from './api.js';

export const summarizeNote = (text) => api.post('/ai/summarize', { text }).then((r) => r.data.summary);

export const getActionItems = (text) =>
  api.post('/ai/action-items', { text }).then((r) => r.data.actionItems);

export const enhanceNote = (text, mode = 'grammar') =>
  api.post('/ai/enhance', { text, mode }).then((r) => r.data.result);

export const generateFlashcards = (text) =>
  api.post('/ai/flashcards', { text }).then((r) => r.data.flashcards);
