import React, { useEffect, useRef } from 'react';

export default function AdSenseUnit({
  slot = '6758833972',
  format = 'auto',
  fullWidthResponsive = true,
  layout = '',
  layoutKey = '',
  style = {},
  className = '',
  adKey = '',
}) {
  const insRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;
    let timer = null;

    const tryPush = () => {
      if (cancelled) return;
      const el = insRef.current;
      if (!el) return;
      if (el.dataset.adPushed === '1' || el.getAttribute('data-adsbygoogle-status')) {
        return;
      }

      // انتظر جاهزية عرض الحاوية (وتحقق أن العرض الفعلي > 0 قبل الطلب من AdSense)
      const hasWidth = el.offsetWidth > 0 || (el.parentElement && el.parentElement.offsetWidth > 0);
      if (!hasWidth && attempts < 20) {
        attempts += 1;
        timer = setTimeout(tryPush, 250);
        return;
      }

      if (!hasWidth) {
        return;
      }

      el.dataset.adPushed = '1';
      try {
        if (typeof window !== 'undefined') {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        }
      } catch (e) {
        // تجاهل أخطاء التكرار إن وجدت
      }
    };

    timer = setTimeout(tryPush, 250);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [slot, adKey, format, layout, layoutKey]);

  const isInArticle = layout === 'in-article';
  const isInFeed = Boolean(layoutKey);

  return (
    <div
      className={className}
      data-ad-wrapper={adKey || slot}
      style={{
        width: '100%',
        maxWidth: '100%',
        minWidth: '250px',
        overflow: 'hidden',
        boxSizing: 'border-box',
        margin: '24px 0',
        textAlign: 'center',
        ...style,
      }}
    >
      <ins
        key={`${slot}-${adKey}-${format}-${layout}`}
        ref={insRef}
        className="adsbygoogle"
        style={{ display: 'block', width: '100%', textAlign: 'center' }}
        data-ad-client="ca-pub-3209694413830517"
        data-ad-slot={slot}
        data-ad-format={format}
        {...(!isInArticle && !isInFeed
          ? { 'data-full-width-responsive': fullWidthResponsive ? 'true' : 'false' }
          : {})}
        {...(layout ? { 'data-ad-layout': layout } : {})}
        {...(layoutKey ? { 'data-ad-layout-key': layoutKey } : {})}
      />
    </div>
  );
}
