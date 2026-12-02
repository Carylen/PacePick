export type Tier = "MANUAL" | "AFFILIATE" | "SCRAPE";

export type PriceQuote = {
  storeId: string;
  storeName: string;
  url: string;
  price: number; // integer rupiah
  tier: Tier;
  fetchedAt: Date;
};

export type PriceSource = {
  tier: Tier;
  fetchPrices(productId: string): Promise<PriceQuote[]>;
};
