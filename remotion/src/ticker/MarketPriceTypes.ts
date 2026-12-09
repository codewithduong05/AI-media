export type MarketPriceCardData = {
  id: string;
  category: 'fuel' | 'electricity' | 'oil' | 'gold';
  product: string;
  unit: string;
  value: string;
  change?: {
    direction: 'up' | 'down' | 'flat' | 'unknown';
    amount?: string;
    reference?: string;
  };
  effectiveDate?: string;
  source: string;
  sourceUrl?: string;
  fetchedAt?: string;
};

export type MarketPriceStickersData = {
  fuel?: MarketPriceCardData[];
  electricity?: MarketPriceCardData[];
  oil?: MarketPriceCardData[];
  gold?: MarketPriceCardData[];
};

export type HotNewsItem = {
  id: string;
  headline: string; // Short, non-sensational headline
  source: string;
  category: 'breaking' | 'impact' | 'economy' | 'international' | 'tech';
  verificationStatus: 'confirmed' | 'attributed_claim' | 'unverified';
};

export type HotNewsTickerData = {
  items: HotNewsItem[]; // 2-3 most important news
  snapshotAt: string; // ISO 8601
};
