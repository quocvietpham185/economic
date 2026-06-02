/**
 * AI ROUTING SYSTEM
 * 
 * Tier-based routing for different AI use cases:
 * - TIER 1 (Groq): Real-time game events (<200ms), free tier
 * - TIER 2 (Claude): Complex reasoning, lesson generation (1-3s)
 * - TIER 3 (Gemini): RAG queries, document analysis (batch)
 * - TIER 4 (Local): Causal rules engine (no API, <1ms)
 */

export interface AIRequest {
  tier: 'tier1' | 'tier2' | 'tier3' | 'tier4';
  context: string;
  prompt: string;
  maxTokens?: number;
  temperature?: number;
  cache?: boolean;
}

export interface AIResponse {
  content: string;
  tokensUsed: number;
  provider: string;
  latencyMs: number;
  cached: boolean;
}

class AIRouter {
  private groqApiKey: string;
  private claudeApiKey: string;
  private geminiApiKey: string;
  private requestCache: Map<string, { response: AIResponse; timestamp: number }> = new Map();
  private cacheMaxAge: number = 3600000; // 1 hour

  constructor() {
    this.groqApiKey = process.env.VITE_GROQ_API_KEY || '';
    this.claudeApiKey = process.env.VITE_ANTHROPIC_API_KEY || '';
    this.geminiApiKey = process.env.VITE_GEMINI_API_KEY || '';

    if (!this.groqApiKey || !this.claudeApiKey || !this.geminiApiKey) {
      console.warn('[AIRouter] One or more API keys missing. Some services may be unavailable.');
    }
  }

  /**
   * Route request to appropriate AI provider based on tier and context
   */
  async route(request: AIRequest): Promise<AIResponse> {
    const cacheKey = this.generateCacheKey(request);

    // Check cache if enabled
    if (request.cache) {
      const cached = this.getFromCache(cacheKey);
      if (cached) {
        return { ...cached, cached: true };
      }
    }

    let response: AIResponse;

    switch (request.tier) {
      case 'tier1':
        response = await this.callGroq(request);
        break;
      case 'tier2':
        response = await this.callClaude(request);
        break;
      case 'tier3':
        response = await this.callGemini(request);
        break;
      case 'tier4':
        response = await this.callLocal(request);
        break;
      default:
        throw new Error(`Unknown tier: ${request.tier}`);
    }

    // Cache result if enabled
    if (request.cache) {
      this.setInCache(cacheKey, response);
    }

    return response;
  }

  /**
   * TIER 1: Groq Llama3-70B (Real-time, <200ms, free tier)
   * Use case: Game master commentary, instant market reactions
   */
  private async callGroq(request: AIRequest): Promise<AIResponse> {
    const start = Date.now();

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.groqApiKey}`,
        },
        body: JSON.stringify({
          model: 'llama3-70b-8192',
          messages: [
            {
              role: 'system',
              content: request.context,
            },
            {
              role: 'user',
              content: request.prompt,
            },
          ],
          temperature: request.temperature || 0.7,
          max_tokens: request.maxTokens || 150,
        }),
      });

      if (!response.ok) {
        throw new Error(`Groq API error: ${response.statusText}`);
      }

      const data = await response.json();
      const latency = Date.now() - start;

      return {
        content: data.choices[0].message.content,
        tokensUsed: data.usage.total_tokens,
        provider: 'groq',
        latencyMs: latency,
        cached: false,
      };
    } catch (error) {
      console.error('[AIRouter] Groq call failed:', error);
      // Fallback to simple cached response
      return {
        content: 'Thị trường có biến động. Hãy kiểm tra dữ liệu mới nhất.',
        tokensUsed: 0,
        provider: 'groq_fallback',
        latencyMs: Date.now() - start,
        cached: false,
      };
    }
  }

  /**
   * TIER 2: Claude Sonnet (Complex reasoning, 1-3s)
   * Use case: AI Mentor lessons, strategic analysis
   */
  private async callClaude(request: AIRequest): Promise<AIResponse> {
    const start = Date.now();

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.claudeApiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-5-sonnet-20241022',
          max_tokens: request.maxTokens || 400,
          temperature: request.temperature || 0.5,
          system: request.context,
          messages: [
            {
              role: 'user',
              content: request.prompt,
            },
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(`Claude API error: ${response.statusText}`);
      }

      const data = await response.json();
      const latency = Date.now() - start;

      return {
        content: data.content[0].text,
        tokensUsed: data.usage.input_tokens + data.usage.output_tokens,
        provider: 'claude',
        latencyMs: latency,
        cached: false,
      };
    } catch (error) {
      console.error('[AIRouter] Claude call failed:', error);
      // Fallback to generic mentor response
      return {
        content:
          'Đây là một bài học về định giá tài sản. Hãy xem lại lý thuyết DCF để hiểu hơn.',
        tokensUsed: 0,
        provider: 'claude_fallback',
        latencyMs: Date.now() - start,
        cached: false,
      };
    }
  }

  /**
   * TIER 3: Gemini 2.5 Flash (RAG, batch processing)
   * Use case: Vector search in 169 documents, knowledge retrieval
   */
  private async callGemini(request: AIRequest): Promise<AIResponse> {
    const start = Date.now();

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${this.geminiApiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `${request.context}\n\n${request.prompt}`,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: request.temperature || 0.7,
              maxOutputTokens: request.maxTokens || 500,
            },
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.statusText}`);
      }

      const data = await response.json();
      const latency = Date.now() - start;

      return {
        content: data.candidates[0].content.parts[0].text,
        tokensUsed: 0, // Gemini doesn't return token count in free tier
        provider: 'gemini',
        latencyMs: latency,
        cached: false,
      };
    } catch (error) {
      console.error('[AIRouter] Gemini call failed:', error);
      return {
        content:
          'Không thể lấy dữ liệu từ kho kiến thức. Vui lòng thử lại sau.',
        tokensUsed: 0,
        provider: 'gemini_fallback',
        latencyMs: Date.now() - start,
        cached: false,
      };
    }
  }

  /**
   * TIER 4: Local Rules Engine (No API, <1ms)
   * Use case: Causal rule application, world state updates
   */
  private async callLocal(request: AIRequest): Promise<AIResponse> {
    // This is a placeholder - actual local rule logic is in eventPropagator.ts
    return {
      content: 'Local rule execution completed.',
      tokensUsed: 0,
      provider: 'local',
      latencyMs: 1,
      cached: false,
    };
  }

  /**
   * Cache management
   */
  private generateCacheKey(request: AIRequest): string {
    return `${request.tier}_${request.prompt.slice(0, 50)}`;
  }

  private getFromCache(key: string): AIResponse | null {
    const cached = this.requestCache.get(key);
    if (!cached) return null;

    const age = Date.now() - cached.timestamp;
    if (age > this.cacheMaxAge) {
      this.requestCache.delete(key);
      return null;
    }

    return cached.response;
  }

  private setInCache(key: string, response: AIResponse): void {
    this.requestCache.set(key, {
      response,
      timestamp: Date.now(),
    });
  }

  /**
   * Clear old cache entries periodically
   */
  public clearStaleCache(): void {
    const now = Date.now();
    for (const [key, entry] of this.requestCache.entries()) {
      if (now - entry.timestamp > this.cacheMaxAge) {
        this.requestCache.delete(key);
      }
    }
  }
}

// Singleton instance
let routerInstance: AIRouter;

export function getAIRouter(): AIRouter {
  if (!routerInstance) {
    routerInstance = new AIRouter();
  }
  return routerInstance;
}

// Periodic cache cleanup
setInterval(() => {
  getAIRouter().clearStaleCache();
}, 600000); // Every 10 minutes
