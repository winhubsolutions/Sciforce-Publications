/**
 * Google Analytics Integration
 * Provides utilities for tracking page views and events
 */

export const GA_TRACKING_ID = process.env.NEXT_PUBLIC_GA_ID || '';

// Track page view
export const pageview = (url: string) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', GA_TRACKING_ID, {
      page_path: url,
    });
  }
};

// Track custom event
export const event = ({ action, category, label, value }: {
  action: string;
  category: string;
  label?: string;
  value?: number;
}) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    });
  }
};

// Track article download
export const trackDownload = (articleId: string, fileType: string) => {
  event({
    action: 'download',
    category: 'Article',
    label: `${articleId}_${fileType}`,
  });
};

// Track search
export const trackSearch = (query: string) => {
  event({
    action: 'search',
    category: 'Site',
    label: query,
  });
};

// Track citation export
export const trackCitation = (format: string) => {
  event({
    action: 'export_citation',
    category: 'Article',
    label: format,
  });
};

// Extend Window interface for gtag
declare global {
  interface Window {
    gtag?: (
      command: 'config' | 'event',
      targetId: string,
      config?: Record<string, any>
    ) => void;
  }
}
