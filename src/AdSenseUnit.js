import React, { useEffect, useRef } from 'react';

export default function AdSenseUnit({
  slot = '6758833972',
  format = 'auto',
  fullWidthResponsive = true,
  layout = '',
  style = {},
  className = '',
  adKey = '',
}) {
  const insRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;
    let timer = null;
    let observer = null;

    const tryPush = () => {
      if (cancelled) return;
      const el = insRef.current;
      if (!el) return;
      if (el.dataset.adPushed === '1' || el.getAttribute('data-adsbygoogle-status')) {
        return;
      }

      if (el.offsetWidth === 0 && attempts < 10) {
        attempts += 1;
        timer = setTimeout(tryPush, 200);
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

   const el = insRef.current;
    if (!el) return undefined;

    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer.disconnect();
            timer = setTimeout(tryPush, 120);
          }
        },
        { rootMargin: '300px 0px' }
      );
      observer.observe(el);
    } else {
      timer = setTimeout(tryPush, 200);
    }

    return () => {
      cancelled = true;
      if (observer) observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [slot, adKey]);

  return (
    <div
      className={className}
      style={{
        width: '100%',
        minWidth: '250px',
        boxSizing: 'border-box',
        margin: '24px 0',
        textAlign: 'center',
        ...style,
      }}
    >
      <ins
        key={`${slot}-${adKey}`}
        ref={insRef}
        className="adsbygoogle"
        style={{ display: 'block', width: '100%', textAlign: 'center' }}
        data-ad-client="ca-pub-3209694413830517"
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={fullWidthResponsive ? 'true' : 'false'}
        {...(layout ? { 'data-ad-layout': layout } : {})}
      />
    </div>
  );
}