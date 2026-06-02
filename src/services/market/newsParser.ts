import { getAIRouter } from '../ai/aiRouter';
import type { AIResponse } from '../ai/aiRouter';

/**
 * NEWS PARSER WITH 3-LAYER FILTERING
 * 
 * Prevents false positive event fires from noisy headlines.
 * 
 * Layer 1: Whitelist trusted sources
 * Layer 2: Keyword scoring (cumulative points, threshold = 4)
 * Layer 3: Groq semantic confirmation
 */

export interface NewsItem {
  title: string;
  description?: string;
  pubDate: Date;
  source: string; // 'cafef', 'vnexpress', 'sbv', 'ssi'
  url?: string;
}

export interface WorldEventCandidate {
  headline: string;
  eventType: string; // 'gdp', 'interest_rate', 'earnings', etc
  severity: 1 | 2 | 3 | 4 | 5;
  affectedSectors: string[];
  triggerRuleIds: string[];
}

const TRUSTED_SOURCES = ['cafef.vn', 'vnexpress.net', 'sbv.gov.vn', 'ssi.com.vn', 'vietstock.vn'];

const KEYWORD_SCORES: Record<string, number> = {
  // HIGH confidence terms (3+ points)
  'NHNN': 3,
  'Ngân hàng Nhà nước': 3,
  'thống đốc': 3,
  'lãi suất điều hành': 4,
  'quyết định chính sách': 4,

  // MEDIUM confidence (2 points)
  'lãi suất': 1,
  'tăng': 1,
  'giảm': 1,
  'GDP': 2,
  'tăng trưởng': 1,
  'lạm phát': 2,
  'chỉ số': 1,

  // NEGATIVE modifiers (reduce score)
  'tiết kiệm': -2,
  'cá nhân': -1,
  'khách hàng': -1,
  'hộ gia đình': -1,
};

/**
 * Parse news RSS feed to detect world state events
 */
export async function parseNewsToEvents(newsItems: NewsItem[]): Promise<WorldEventCandidate[]> {
  const candidates: WorldEventCandidate[] = [];

  for (const news of newsItems) {
    const event = await parseNewsItem(news);
    if (event) {
      candidates.push(event);
    }
  }

  return candidates;
}

/**
 * Parse a single news item through 3-layer filter
 */
async function parseNewsItem(news: NewsItem): Promise<WorldEventCandidate | null> {
  // LAYER 1: Source whitelist
  const isFromTrustedSource = TRUSTED_SOURCES.some((source) =>
    news.source.toLowerCase().includes(source)
  );

  if (!isFromTrustedSource) {
    console.log(`[NewsParser] Rejected untrusted source: ${news.source}`);
    return null;
  }

  // LAYER 2: Keyword scoring
  const score = scoreHeadline(news.title);

  if (score < 4) {
    console.log(`[NewsParser] Headline scored too low (${score}/10): "${news.title.slice(0, 50)}..."`);
    return null;
  }

  // LAYER 3: Groq semantic confirmation
  const isConfirmed = await confirmWithGroq(news.title);

  if (!isConfirmed) {
    console.log(`[NewsParser] Groq rejected headline: "${news.title.slice(0, 50)}..."`);
    return null;
  }

  // Convert to world event
  const eventType = inferEventType(news.title);
  const severity = estimateSeverity(score);
  const triggerRules = mapRulesForEvent(eventType);

  console.log(
    `[NewsParser] ✓ Accepted event: [${eventType}] severity=${severity}, score=${score}, rules=${triggerRules.length}`
  );

  return {
    headline: news.title,
    eventType,
    severity,
    affectedSectors: [],
    triggerRuleIds: triggerRules,
  };
}

/**
 * LAYER 2: Cumulative keyword scoring
 */
function scoreHeadline(headline: string): number {
  let score = 0;

  for (const [keyword, points] of Object.entries(KEYWORD_SCORES)) {
    // Case-insensitive match
    const regex = new RegExp(`\\b${keyword}\\b`, 'i');
    if (regex.test(headline)) {
      score += points;
    }
  }

  // Clamp score 0-10
  return Math.max(0, Math.min(10, score));
}

/**
 * LAYER 3: Groq semantic confirmation
 * 
 * Quick <200ms call to confirm this is a real macro event
 */
async function confirmWithGroq(headline: string): Promise<boolean> {
  try {
    const router = getAIRouter();

    const response = await router.route({
      tier: 'tier1',
      context: `Bạn là công cụ lọc tin tức kinh tế Việt Nam.
      
Xác nhận: Tiêu đề này có đề cập đến thay đổi chính sách tiền tệ/kinh tế VỊ MỚ của NHNN hoặc Chính phủ không?

Tiêu chí:
- YES: Thay đổi lãi suất, thay đổi chính sách tiền tệ, công bố GDP, dữ liệu lạm phát chính thức
- NO: Lãi suất cá nhân, tin tức doanh nghiệp thông thường, giá cổ phiếu đơn lẻ

Trả lời CHỈ với "YES" hoặc "NO", không giải thích.`,
      prompt: `Tiêu đề: "${headline}"`,
      maxTokens: 10,
      cache: true, // Cache confirmation results
    });

    return response.content.trim().toUpperCase() === 'YES';
  } catch (error) {
    console.error('[NewsParser] Groq confirmation failed:', error);
    // Conservative: reject if Groq fails
    return false;
  }
}

/**
 * Infer event type from headline
 */
function inferEventType(
  headline: string
): 'gdp' | 'interest_rate' | 'inflation' | 'exchange_rate' | 'earnings' | 'geopolitical' | 'policy' {
  const lowerHeadline = headline.toLowerCase();

  if (lowerHeadline.includes('lãi suất')) return 'interest_rate';
  if (lowerHeadline.includes('gdp')) return 'gdp';
  if (lowerHeadline.includes('lạm phát')) return 'inflation';
  if (lowerHeadline.includes('tỷ giá')) return 'exchange_rate';
  if (lowerHeadline.includes('lợi nhuận')) return 'earnings';
  if (lowerHeadline.includes('chiến tranh') || lowerHeadline.includes('xung đột'))
    return 'geopolitical';

  return 'policy'; // Default
}

/**
 * Estimate severity based on keyword score
 */
function estimateSeverity(score: number): 1 | 2 | 3 | 4 | 5 {
  if (score >= 9) return 5; // CRISIS
  if (score >= 7) return 4; // HIGH
  if (score >= 5) return 3; // MEDIUM
  if (score >= 4) return 2; // LOW
  return 1; // MINIMAL
}

/**
 * Map event type to applicable causal rules
 */
function mapRulesForEvent(eventType: string): string[] {
  const ruleMap: Record<string, string[]> = {
    interest_rate: ['CR_001', 'CR_006', 'CR_053'],
    gdp: ['CR_005', 'CR_192'],
    inflation: ['CR_002', 'CR_009'],
    exchange_rate: ['CR_003', 'CR_008'],
    earnings: ['CR_051', 'CR_059'],
    geopolitical: ['CR_004', 'CR_007'],
    policy: ['CR_191', 'CR_192'],
  };

  return ruleMap[eventType] || [];
}

/**
 * Parse RSS feed from URL
 * (In production, would use proper RSS parser library)
 */
export async function fetchAndParseRSS(feedUrl: string): Promise<NewsItem[]> {
  try {
    const response = await fetch(feedUrl);
    if (!response.ok) throw new Error(`RSS fetch failed: ${response.statusText}`);

    const text = await response.text();

    // Very basic RSS parsing (production would use cheerio/xml2js)
    const items: NewsItem[] = [];
    const itemRegex = /<item>.*?<\/item>/gs;
    const matches = text.match(itemRegex) || [];

    for (const match of matches.slice(0, 20)) {
      // Only parse first 20 items
      const titleMatch = match.match(/<title>(.*?)<\/title>/);
      const descMatch = match.match(/<description>(.*?)<\/description>/);
      const pubMatch = match.match(/<pubDate>(.*?)<\/pubDate>/);

      if (titleMatch) {
        items.push({
          title: titleMatch[1],
          description: descMatch ? descMatch[1] : undefined,
          pubDate: pubMatch ? new Date(pubMatch[1]) : new Date(),
          source: feedUrl,
        });
      }
    }

    return items;
  } catch (error) {
    console.error(`[NewsParser] Failed to parse RSS from ${feedUrl}:`, error);
    return [];
  }
}

/**
 * Batch process multiple RSS feeds
 */
export async function fetchAllNewsFeeds(): Promise<WorldEventCandidate[]> {
  const feeds = [
    'https://cafef.vn/thi-truong-chung-khoan.rss',
    'https://vnexpress.net/rss/kinh-doanh.rss',
  ];

  const allNews: NewsItem[] = [];

  for (const feed of feeds) {
    const items = await fetchAndParseRSS(feed);
    allNews.push(...items);
  }

  // Parse all news through 3-layer filter
  return parseNewsToEvents(allNews);
}
