import React, { useEffect, useRef } from 'react';

function AdSenseUnit({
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
    const timer = setTimeout(() => {
      const el = insRef.current;
      if (!el) return;
      if (el.dataset.adPushed === '1' || el.getAttribute('data-adsbygoogle-status')) return;

      el.dataset.adPushed = '1';
      try {
        if (typeof window !== 'undefined') {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        }
      } catch (e) {
        // تجاهل الخطأ بصمت إذا كان هناك مانع إعلانات أو تحميل مكرر
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [slot, adKey]);

  return (
    <div
      className={className}
      style={{
        margin: '24px 0',
        textAlign: 'center',
        overflow: 'hidden',
        ...style,
      }}
    >
      <ins
        key={`${slot}-${adKey}`}
        ref={insRef}
        className="adsbygoogle"
        style={{ display: 'block', textAlign: 'center' }}
        data-ad-client="ca-pub-3209694413830517"
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={fullWidthResponsive ? 'true' : 'false'}
        {...(layout ? { 'data-ad-layout': layout } : {})}
      />
    </div>
  );
}

export default AdSenseUnit;