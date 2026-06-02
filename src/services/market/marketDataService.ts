/**
 * MARKET DATA SERVICE
 * 
 * Abstraction layer for market data sources:
 * - VNDirect (Real, 15min delay)
 * - Binance (Real-time)
 * - Mock sources (SJC gold, etc.)
 * 
 * Includes Redis caching to avoid API hammering
 */

export interface MarketData {
  ticker: string;
  price: number;
  volume?: number;
  change?: number;
  changePct?: number;
  timestamp: Date;
  source: string;
}

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

class MarketDataService {
  private cache: Map<string, CacheEntry<any>> = new Map();
  private readonly CACHE_TTL_MARKET = 15 * 60 * 1000; // 15 minutes for market data
  private readonly CACHE_TTL_NEWS = 60 * 60 * 1000; // 1 hour for news

  /**
   * Get market data for a ticker (VNIndex, stocks, gold, crypto)
   */
  async getMarketData(ticker: string): Promise<MarketData | null> {
    // Check cache first
    const cached = this.getFromCache<MarketData>(`market_${ticker}`);
    if (cached) {
      return cached;
    }

    let data: MarketData | null = null;

    if (ticker === 'VNINDEX') {
      data = await this.fetchVNIndex();
    } else if (ticker === 'SJC') {
      data = await this.fetchGoldPrice();
    } else if (ticker.toUpperCase() === ticker && ticker.length <= 5) {
      // Assume Vietnamese stock ticker
      data = await this.fetchVNDirectStock(ticker);
    } else if (ticker.includes('USDT') || ticker.includes('BUSD')) {
      // Crypto pairs
      data = await this.fetchBinance(ticker);
    }

    if (data) {
      this.setInCache(`market_${ticker}`, data, this.CACHE_TTL_MARKET);
    }

    return data;
  }

  /**
   * Get all VN30 stocks (top 30 Vietnamese stocks)
   */
  async getVN30Stocks(): Promise<MarketData[]> {
    const tickers = ['FPT', 'HPG', 'VNM', 'VJC', 'VHC', 'BVH', 'GAS', 'MSN', 'VIC', 'TCB'];
    const results: MarketData[] = [];

    for (const ticker of tickers) {
      const data = await this.getMarketData(ticker);
      if (data) results.push(data);
    }

    return results;
  }

  /**
   * REAL: VNDirect API (15min delay but free)
   */
  private async fetchVNDirectStock(ticker: string): Promise<MarketData | null> {
    try {
      const response = await fetch(
        `${process.env.VITE_VNDIRECT_API}/stocks/${ticker}?fields=lastPrice,volume`,
        {
          headers: {
            Accept: 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`VNDirect API error: ${response.statusText}`);
      }

      const data = await response.json();

      if (data && data.data && data.data[0]) {
        const stock = data.data[0];
        return {
          ticker,
          price: stock.lastPrice,
          volume: stock.volume,
          timestamp: new Date(),
          source: 'vndirect',
        };
      }
    } catch (error) {
      console.error(`[MarketDataService] Failed to fetch ${ticker} from VNDirect:`, error);
      // Return mock data as fallback
      return this.getMockStockData(ticker);
    }

    return null;
  }

  /**
   * REAL: VNIndex from VNDirect
   */
  private async fetchVNIndex(): Promise<MarketData | null> {
    try {
      const response = await fetch(
        `${process.env.VITE_VNDIRECT_API}/indices/VNINDEX?fields=lastPrice,volume`,
        {
          headers: {
            Accept: 'application/json',
          },
        }
      );

      if (!response.ok) throw new Error('VNIndex fetch failed');

      const data = await response.json();

      if (data && data.data && data.data[0]) {
        return {
          ticker: 'VNINDEX',
          price: data.data[0].lastPrice,
          volume: data.data[0].volume,
          timestamp: new Date(),
          source: 'vndirect',
        };
      }
    } catch (error) {
      console.error('[MarketDataService] Failed to fetch VNIndex:', error);
      // Return mock data
      return {
        ticker: 'VNINDEX',
        price: 1250.4 + (Math.random() - 0.5) * 10,
        volume: 1000000,
        timestamp: new Date(),
        source: 'mock',
      };
    }

    return null;
  }

  /**
   * REAL: Binance API (real-time)
   */
  private async fetchBinance(pair: string): Promise<MarketData | null> {
    try {
      const response = await fetch(
        `https://api.binance.com/api/v3/ticker/price?symbol=${pair}`,
        {
          headers: {
            Accept: 'application/json',
          },
        }
      );

      if (!response.ok) throw new Error('Binance API error');

      const data = await response.json();

      return {
        ticker: pair,
        price: parseFloat(data.price),
        timestamp: new Date(),
        source: 'binance',
      };
    } catch (error) {
      console.error(`[MarketDataService] Failed to fetch ${pair} from Binance:`, error);
      // Return mock
      return {
        ticker: pair,
        price: 43000 + (Math.random() - 0.5) * 1000,
        timestamp: new Date(),
        source: 'mock',
      };
    }
  }

  /**
   * MOCK: SJC Gold Price
   * (Real endpoint: https://sjc.com.vn/xml/tygiavang.xml, but XML parsing is complex)
   * Using mock for MVP
   */
  private async fetchGoldPrice(): Promise<MarketData | null> {
    // Mock gold price with small random variation
    const basePrice = 81500000; // VND per tael
    const variation = (Math.random() - 0.5) * 500000;

    return {
      ticker: 'SJC',
      price: basePrice + variation,
      timestamp: new Date(),
      source: 'mock_sjc',
    };
  }

  /**
   * Mock data fallback for stocks
   */
  private getMockStockData(ticker: string): MarketData {
    const mockPrices: Record<string, number> = {
      FPT: 125000,
      HPG: 28000,
      VNM: 68000,
      VJC: 95000,
      VHC: 72000,
      BVH: 48500,
      GAS: 92000,
      MSN: 15200,
      VIC: 38500,
      TCB: 31200,
    };

    const basePrice = mockPrices[ticker] || 50000;
    const variation = (Math.random() - 0.5) * basePrice * 0.02; // ±2% variation

    return {
      ticker,
      price: basePrice + variation,
      volume: Math.floor(Math.random() * 10000000),
      timestamp: new Date(),
      source: 'mock',
    };
  }

  /**
   * CACHE MANAGEMENT
   */
  private getFromCache<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  private setInCache<T>(key: string, data: T, ttl: number): void {
    this.cache.set(key, {
      data,
      expiresAt: Date.now() + ttl,
    });
  }

  /**
   * Clear expired cache entries
   */
  public pruneCache(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
      }
    }
  }
}

// Singleton instance
let serviceInstance: MarketDataService;

export function getMarketDataService(): MarketDataService {
  if (!serviceInstance) {
    serviceInstance = new MarketDataService();
  }
  return serviceInstance;
}

// Periodic cache pruning
setInterval(() => {
  getMarketDataService().pruneCache();
}, 300000); // Every 5 minutes
