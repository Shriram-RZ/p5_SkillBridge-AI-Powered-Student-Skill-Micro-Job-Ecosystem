const fetch = require('node-fetch');
const config = require('../config/config');

class AIServiceError extends Error {
  constructor(message) {
    super(message);
    this.name = 'AIServiceError';
  }
}

class GroqService {
  get headers() {
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.GROQ_API_KEY}`,
    };
  }

  truncate(text, maxChars = 24000) {
    if (text.length <= maxChars) return text;
    return text.slice(0, maxChars / 2) + '\n…\n[truncated]\n…\n' + text.slice(-maxChars / 2);
  }

  extractText(payload) {
    try { return payload.choices[0].message.content || ''; } catch { return ''; }
  }

  extractStreamText(payload) {
    try { return payload.choices[0].delta?.content || ''; } catch { return ''; }
  }

  extractJSON(raw) {
    if (!raw) return null;
    const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
    const candidate = fenced ? fenced[1] : raw;
    for (const [opener, closer] of [['{', '}'], ['[', ']']]) {
      const start = candidate.indexOf(opener);
      const end = candidate.lastIndexOf(closer);
      if (start !== -1 && end !== -1 && end > start) {
        try { return JSON.parse(candidate.slice(start, end + 1)); } catch {}
      }
    }
    return null;
  }

  buildBody(prompt, { system, temperature = 0.7, jsonMode = false, stream = false }) {
    prompt = this.truncate(prompt);
    if (jsonMode && !prompt.toLowerCase().includes('json') && !(system || '').toLowerCase().includes('json')) {
      prompt += '\n\nRespond with a single valid JSON object.';
    }
    const messages = [];
    if (system) messages.push({ role: 'system', content: system });
    messages.push({ role: 'user', content: prompt });

    const body = { model: config.GROQ_MODEL, messages, temperature, top_p: 0.95, max_tokens: 4096 };
    if (jsonMode) body.response_format = { type: 'json_object' };
    if (stream) body.stream = true;
    return body;
  }

  async generate(prompt, { system, temperature = 0.7, jsonMode = false } = {}) {
    if (!config.GROQ_API_KEY) throw new AIServiceError('GROQ_API_KEY is not configured.');

    const url = `${config.GROQ_BASE_URL}/chat/completions`;
    const body = this.buildBody(prompt, { system, temperature, jsonMode });

    let lastError;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await fetch(url, { method: 'POST', headers: this.headers, body: JSON.stringify(body) });
        if (response.status >= 500) {
          lastError = new AIServiceError(`Groq upstream error: ${response.status}`);
          await new Promise(r => setTimeout(r, Math.min(1000 * Math.pow(2, attempt), 10000)));
          continue;
        }
        if (response.status >= 400) {
          const text = await response.text();
          throw new AIServiceError(`Groq error ${response.status}: ${text.slice(0, 300)}`);
        }
        const data = await response.json();
        return this.extractText(data);
      } catch (err) {
        if (err instanceof AIServiceError) throw err;
        lastError = new AIServiceError(`Could not reach Groq API: ${err.message}`);
        await new Promise(r => setTimeout(r, Math.min(1000 * Math.pow(2, attempt), 10000)));
      }
    }
    throw lastError;
  }

  async generateJSON(prompt, { system, temperature = 0.4 } = {}) {
    const raw = await this.generate(prompt, { system, temperature, jsonMode: true });
    const parsed = this.extractJSON(raw);
    if (parsed === null) throw new AIServiceError('AI returned non-JSON output');
    return parsed;
  }

  async streamToResponse(prompt, { system, temperature = 0.7 } = {}, res) {
    if (!config.GROQ_API_KEY) throw new AIServiceError('GROQ_API_KEY is not configured.');

    const url = `${config.GROQ_BASE_URL}/chat/completions`;
    const body = this.buildBody(prompt, { system, temperature, stream: true });

    const response = await fetch(url, { method: 'POST', headers: this.headers, body: JSON.stringify(body) });
    if (response.status >= 400) {
      const text = await response.text();
      throw new AIServiceError(`Groq error ${response.status}: ${text.slice(0, 300)}`);
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const fullChunks = [];
    let buffer = '';

    return new Promise((resolve, reject) => {
      response.body.on('data', (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split('\n');
        buffer = lines.pop();
        for (const line of lines) {
          if (!line || !line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          try {
            const parsed = JSON.parse(payload);
            const text = this.extractStreamText(parsed);
            if (text) {
              fullChunks.push(text);
              res.write(`data: ${JSON.stringify({ delta: text })}\n\n`);
            }
          } catch {}
        }
      });
      response.body.on('end', () => {
        res.write('data: [DONE]\n\n');
        resolve(fullChunks.join(''));
      });
      response.body.on('error', (err) => {
        reject(new AIServiceError(`Stream error: ${err.message}`));
      });
    });
  }
}

const aiService = new GroqService();
module.exports = { aiService, AIServiceError };
