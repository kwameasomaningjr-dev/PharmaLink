import { SearchService, SearchResultItem } from '../availability/search.service.js';
import { ValidationError } from '../../common/errors.js';

interface ExtractedSearchIntent {
  medicine_query: string;
  city: string | null;
  fulfillment_type: 'PICKUP' | 'DELIVERY' | null;
}

const KNOWN_GHANA_CITIES = [
  'accra', 'tema', 'kumasi', 'takoradi', 'sekondi', 'tamale',
  'cape coast', 'koforidua', 'sunyani', 'ho', 'wa', 'bolgatanga',
  'east legon', 'osu', 'spintex', 'madina', 'dansoman', 'airport',
];

function normalizeCommonTypos(q: string): string {
  return q
    .replace(/\bamoxicilin\b/gi, 'amoxicillin')
    .replace(/\bparacetmol\b/gi, 'paracetamol')
    .replace(/\bibuprufen\b/gi, 'ibuprofen')
    .replace(/\bcoartam\b/gi, 'coartem');
}

function fallbackExtractIntent(message: string): ExtractedSearchIntent {
  const lower = message.toLowerCase().trim();
  let fulfillment_type: 'PICKUP' | 'DELIVERY' | null = null;
  if (/\bdeliver(y|ed)?\b/.test(lower)) fulfillment_type = 'DELIVERY';
  else if (/\bpick\s?up\b/.test(lower)) fulfillment_type = 'PICKUP';

  let city: string | null = null;
  const matchedCity = KNOWN_GHANA_CITIES.find((c) => new RegExp(`\\b${c}\\b`, 'i').test(lower));
  if (matchedCity) {
    city = matchedCity;
  } else {
    const inMatch = lower.match(/\b(?:in|at|around|near)\s+([a-z\s]{2,25})(?:\s+now|\s+please|\s+where|\s+for|$)/i);
    if (inMatch?.[1]) {
      city = inMatch[1].replace(/\b(please|now|today|for\s+delivery|for\s+pickup)\b/gi, '').trim() || null;
    }
  }

  let medicine_query = lower
    .replace(/\b(hi|hello|hey|akwaaba|i\s+am\s+in|i'm\s+in|i\s+am|what\s+about|how\s+about|i\s+want|i\s+need|looking\s+for|where\s+can\s+i\s+find|where\s+can\s+i\s+get|find\s+me|find|search|do\s+you\s+have|available|please|now|today|for\s+delivery|for\s+pickup|delivery|pickup)\b/gi, ' ');
  if (city) {
    medicine_query = medicine_query.replace(new RegExp(`\\b(?:in|at|around|near)?\\s*${city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi'), ' ');
  }
  medicine_query = normalizeCommonTypos(medicine_query.replace(/\s+/g, ' ').trim());

  return {
    medicine_query: medicine_query || normalizeCommonTypos(message.trim()),
    city,
    fulfillment_type,
  };
}

async function extractIntentWithGroq(message: string): Promise<ExtractedSearchIntent> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    return fallbackExtractIntent(message);
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL?.trim() || 'llama-3.1-8b-instant',
        temperature: 0,
        max_tokens: 120,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You are a search-query extractor for GH PharmaLink, a Ghana pharmacy availability directory. ' +
              'NEVER give medical advice. Extract JSON ONLY with keys: ' +
              '{"medicine_query": string, "city": string|null, "fulfillment_type": "PICKUP"|"DELIVERY"|null}. ' +
              'Example: "i want paracetamol in tema" -> {"medicine_query":"paracetamol","city":"Tema","fulfillment_type":null}.',
          },
          { role: 'user', content: message },
        ],
      }),
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return fallbackExtractIntent(message);
    }

    const data = (await res.json()) as any;
    const raw = data?.choices?.[0]?.message?.content;
    if (!raw) return fallbackExtractIntent(message);

    const parsed = JSON.parse(raw);
    return {
      medicine_query: typeof parsed.medicine_query === 'string' && parsed.medicine_query.trim()
        ? parsed.medicine_query.trim()
        : fallbackExtractIntent(message).medicine_query,
      city: typeof parsed.city === 'string' && parsed.city.trim() ? parsed.city.trim() : null,
      fulfillment_type: parsed.fulfillment_type === 'PICKUP' || parsed.fulfillment_type === 'DELIVERY'
        ? parsed.fulfillment_type
        : null,
    };
  } catch {
    return fallbackExtractIntent(message);
  }
}

export class SearchAssistantService {
  public static async searchFromPrompt(message: string): Promise<{
    reply: string;
    query: string;
    city: string | null;
    results: SearchResultItem[];
  }> {
    const clean = typeof message === 'string' ? message.trim() : '';
    if (!clean) {
      throw new ValidationError('Please enter what medicine or location you are looking for.');
    }
    if (clean.length > 300) {
      throw new ValidationError('Search message must be 300 characters or fewer.');
    }

    const intent = await extractIntentWithGroq(clean);
    const { results } = await SearchService.search({
      q: intent.medicine_query,
      fulfillment_type: intent.fulfillment_type || undefined,
      limit: 30,
    });

    let filtered = results;
    let cityMatched = true;
    if (intent.city) {
      const cityLower = intent.city.toLowerCase();
      const cityMatches = results.filter((r) =>
        `${r.pharmacy.city} ${r.pharmacy.region} ${r.pharmacy.address_line}`.toLowerCase().includes(cityLower)
      );
      if (cityMatches.length > 0) {
        filtered = cityMatches;
      } else {
        cityMatched = false;
      }
    }

    const top = filtered.slice(0, 5);
    let reply = '';
    if (top.length === 0) {
      reply = `No verified stock found for "${intent.medicine_query}"${intent.city ? ` in ${intent.city}` : ''}. Try searching the generic name or checking nearby cities.`;
    } else if (intent.city && !cityMatched) {
      reply = `No verified stock found in ${intent.city} for "${intent.medicine_query}" right now. Here are the closest verified options in nearby cities:`;
    } else {
      const cityNote = intent.city ? ` in ${intent.city}` : '';
      reply = `Found ${filtered.length} ${filtered.length === 1 ? 'option' : 'options'} for "${intent.medicine_query}"${cityNote}. Showing top ${top.length}:`;
    }

    return {
      reply,
      query: intent.medicine_query,
      city: intent.city,
      results: top,
    };
  }
}
