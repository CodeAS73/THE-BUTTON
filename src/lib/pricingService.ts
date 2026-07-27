import { MerchantProduct, CampaignOverride, PricingCampaign, MerchantPricingRule } from "../types";

export interface PricingResult {
  originalPrice: number;
  currentPrice: number;
  discountPercent: number;
  activeCampaignName: string | null;
  isPromoActive: boolean;
  priceSource: 'FlashSale' | 'Campaign' | 'Promotion' | 'Reservation' | 'Standard';
}

/**
 * Centrally calculates the single authoritative selling price for any given product
 * considering campaigns, flash sales, merchant promotions, reservation rules, etc.
 */
export function getProductPricing(
  product: MerchantProduct | undefined | null,
  campaignOverrides: CampaignOverride[] = [],
  pricingCampaigns: PricingCampaign[] = [],
  merchantPricingRules: MerchantPricingRule[] = [],
  selectedCampaignOverride: string = "none",
  isReservation: boolean = false
): PricingResult {
  if (!product) {
    return {
      originalPrice: 0,
      currentPrice: 0,
      discountPercent: 0,
      activeCampaignName: null,
      isPromoActive: false,
      priceSource: 'Standard'
    };
  }

  const original = product.price;
  const nowStr = new Date().toISOString();

  // 1. Check selectedCampaignOverride or active campaign overrides (Highest priority)
  const override = campaignOverrides?.find(o => o.product_id === product.id && o.is_active);
  if (selectedCampaignOverride !== 'none' || override) {
    const discount = override ? override.discount_percent : 15;
    const current = override ? override.override_price : Math.round(original * (1 - discount / 100));
    return {
      originalPrice: original,
      currentPrice: current,
      discountPercent: discount,
      activeCampaignName: override ? override.campaign_name : "Active Promo Override",
      isPromoActive: true,
      priceSource: 'FlashSale'
    };
  }

  // 2. Check active pricing campaigns matching current timestamp
  const activeCampaign = pricingCampaigns?.find(c => {
    if (c.product_id !== product.id || !c.is_active) return false;
    const startOk = !c.starts_at || c.starts_at <= nowStr;
    const endOk = !c.ends_at || c.ends_at >= nowStr;
    return startOk && endOk;
  });

  if (activeCampaign) {
    const discount = activeCampaign.discount_percent || 10;
    // preferring flash_sale_price or sale_price if specified, otherwise applying discount
    const current = activeCampaign.flash_sale_price || activeCampaign.sale_price || Math.round(original * (1 - discount / 100));
    return {
      originalPrice: original,
      currentPrice: current,
      discountPercent: discount,
      activeCampaignName: activeCampaign.campaign_name,
      isPromoActive: true,
      priceSource: 'Campaign'
    };
  }

  // 3. Check merchant promotions / rules
  const activeRule = merchantPricingRules?.find(r => r.product_id === product.id && r.is_active);
  if (activeRule) {
    const discount = activeRule.discount_percent;
    let current = Math.round(original * (1 - discount / 100));
    // respect min allowed price constraint
    if (activeRule.min_price_allowed && current < activeRule.min_price_allowed) {
      current = activeRule.min_price_allowed;
    }
    return {
      originalPrice: original,
      currentPrice: current,
      discountPercent: discount,
      activeCampaignName: `Merchant Promo (${discount}% Off)`,
      isPromoActive: true,
      priceSource: 'Promotion'
    };
  }

  // 4. Check if we have dynamic general discounts (e.g. isDiscounted products)
  const isHardcodedDiscounted = product.id === 'prod-solar-panel' || product.id === 'prod-clean-stove';
  if (isHardcodedDiscounted) {
    const discount = 10; // 10% discount for featured products
    const current = Math.round(original * (1 - discount / 100));
    return {
      originalPrice: original,
      currentPrice: current,
      discountPercent: discount,
      activeCampaignName: "Featured Storefront Discount",
      isPromoActive: true,
      priceSource: 'Campaign'
    };
  }

  // 5. Check if reservation mode applies and has specialized reservation price
  if (isReservation) {
    // Reservation gets standard price (it's paid as partial deposit later but core price is standard)
    return {
      originalPrice: original,
      currentPrice: original,
      discountPercent: 0,
      activeCampaignName: "Standard Reservation Booking",
      isPromoActive: false,
      priceSource: 'Reservation'
    };
  }

  // 6. Default to standard price
  return {
    originalPrice: original,
    currentPrice: original,
    discountPercent: 0,
    activeCampaignName: null,
    isPromoActive: false,
    priceSource: 'Standard'
  };
}
