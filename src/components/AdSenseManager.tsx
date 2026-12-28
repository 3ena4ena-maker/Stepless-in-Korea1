import React, { useEffect, useRef } from 'react';

export const ADSENSE_CLIENT_ID = 'ca-pub-1023768343506419';

export interface AdEligibilityParams {
  currentTab: string;
  searchViewMode?: 'OVERVIEW' | 'DETAIL';
  selectedStationId?: string | null;
  tipsSubPage?: string;
  siteSubPage?: string;
  selectedItineraryCategory?: string | null;
  explorationItemId?: string | null;
  showPrivacyModal?: boolean;
  showTermsModal?: boolean;
  submittingReport?: boolean;
  reportSuccess?: boolean;
  geoLoading?: boolean;
  isAdminMode?: boolean;
  searchQuery?: string;
}

/**
 * Pure predicate to determine if current screen qualifies as a rich publisher content page
 * for Google AdSense compliance.
 */
export function isAdEligibleScreen(params: AdEligibilityParams): boolean {
  // 1. If any modal or form submission/loading state is active, strictly NO ADS
  if (
    params.showPrivacyModal ||
    params.showTermsModal ||
    params.submittingReport ||
    params.reportSuccess ||
    params.geoLoading ||
    params.isAdminMode
  ) {
    return false;
  }

  // 2. Station Detail pages (/station/:id) ARE rich publisher content pages;
  //    only the /search overview directory, /about* policy pages, and /my-route tool are NO ADS.
  if (params.currentTab === 'search') {
    return params.searchViewMode === 'DETAIL' && Boolean(params.selectedStationId);
  }
  if (
    params.currentTab === 'about' ||
    params.selectedItineraryCategory === 'MY_ROUTE'
  ) {
    return false;
  }

  // 3. Exclude category selection hubs (/tips, /tips/courses hub, and /tips/exploration article list hub)
  if (params.currentTab === 'tips' && (params.tipsSubPage === 'index' || !params.tipsSubPage)) {
    return false;
  }
  if (
    (params.currentTab === 'courses' || (params.currentTab === 'tips' && params.tipsSubPage === 'courses')) &&
    !params.selectedItineraryCategory
  ) {
    return false;
  }
  if (
    (params.currentTab === 'exploration' || (params.currentTab === 'tips' && params.tipsSubPage === 'exploration')) &&
    !params.explorationItemId
  ) {
    return false;
  }

  // 4. Approved rich editorial content tabs
  if (
    params.currentTab === 'home' ||
    params.currentTab === 'transit' ||
    params.currentTab === 'courses' ||
    params.currentTab === 'exploration' ||
    params.currentTab === 'tips' ||
    params.currentTab === 'schedule' ||
    params.currentTab === 'tourapi' ||
    params.currentTab.startsWith('itinerary-')
  ) {
    return true;
  }

  return false;
}

interface AdSenseUnitProps {
  slotId?: string;
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal';
  responsive?: boolean;
  className?: string;
  style?: React.CSSProperties;
  currentParams: AdEligibilityParams;
}

/**
 * AdSenseUnit Component
 * Renders an ad unit ONLY when the active screen is verified as an eligible content page
 * and after the surrounding view has finished mounting (never during Suspense/loading fallbacks).
 */
export const AdSenseUnit: React.FC<AdSenseUnitProps> = ({
  slotId,
  format = 'auto',
  responsive = true,
  className = '',
  style = {},
  currentParams
}) => {
  const adRef = useRef<HTMLModElement | null>(null);
  const isPushedRef = useRef<boolean>(false);

  // Manual <ins class="adsbygoogle"> units require a valid numeric slotId from AdSense console.
  // Without slotId, rendering an unconfigured <ins> and calling adsbygoogle.push({}) triggers TagError.
  const hasValidSlot = Boolean(slotId && /^\d+$/.test(slotId.trim()));
  const isEligible = hasValidSlot && isAdEligibleScreen(currentParams);

  useEffect(() => {
    if (!isEligible) {
      isPushedRef.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      // Never push ads if a loading fallback is currently visible in the DOM
      const activeLoader = document.querySelector('[data-loading-fallback="true"]');
      if (activeLoader) {
        return;
      }

      if (!isPushedRef.current && adRef.current) {
        try {
          if (typeof window !== 'undefined') {
            const adsbygoogle = (window as unknown as { adsbygoogle?: unknown[] }).adsbygoogle || [];
            (window as unknown as { adsbygoogle: unknown[] }).adsbygoogle = adsbygoogle;
            adsbygoogle.push({});
            isPushedRef.current = true;
          }
        } catch (err) {
          console.warn('[AdSenseUnit] Safely handled ad push lifecycle:', err);
        }
      }
    }, 150);

    return () => window.clearTimeout(timer);
  }, [isEligible, currentParams.currentTab, currentParams.tipsSubPage, currentParams.siteSubPage]);

  // If not eligible or no explicit ad-slot ID is configured yet, strictly do NOT render broken <ins> markup
  if (!isEligible || !slotId) {
    return null;
  }

  return (
    <div 
      className={`adsense-content-container text-center overflow-hidden transition-all ${className}`}
      data-ad-eligible="true"
    >
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{
          display: 'block',
          ...style
        }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive={responsive ? 'true' : 'false'}
      />
    </div>
  );
};
