import { apiFetchJson } from '../lib/api'

export function categorizeDescriptions(descriptions) {
  return apiFetchJson('/ai/categorize', {
    method: 'POST',
    body: JSON.stringify({ descriptions }),
  })
}

export function askAssistant(question) {
  return apiFetchJson('/ai/ask', {
    method: 'POST',
    body: JSON.stringify({ question }),
  })
}
