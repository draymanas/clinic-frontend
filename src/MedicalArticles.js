
import React, { useEffect, useState } from 'react';

import AdSenseUnit from './AdSenseUnit';

// ضع هنا رقم وحدة العرض الرئيسية، ورقم وحدة In-feed المنفصلة لاحقًا بعد إنشائها من لوحة AdSense
const ARTICLES_TOP_AD_SLOT = '6758833972';
const ARTICLES_FEED_AD_SLOT = '6758833972';
const ARTICLES_FEED_AD_INTERVAL = 5;

export default function MedicalArticles() {
const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const normalizeArabicText = (text) => {
    if (!text) return '';
    return String(text)
      .trim()
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // إزالة التشكيل والتطويل
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ');
  };

  const normalizedQuery = normalizeArabicText(searchQuery);
  const filteredArticles = !normalizedQuery
    ? articles
    : articles.filter((article) =>
        normalizeArabicText(article?.title).includes(normalizedQuery)
      );

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const response = await fetch(
          'https://clinic-api-ig3d.onrender.com/api/medical-articles'
        );

        if (!response.ok) {
          throw new Error('فشل تحميل المقالات');
        }

        const data = await response.json();
        setArticles(data.articles || []);
      } catch (error) {
        console.error('خطأ تحميل المقالات:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  return (
    <div dir="rtl" style={{
      maxWidth: '1200px',
      margin: 'auto',
      padding: '40px 20px',
      fontFamily: 'Cairo, sans-serif'
    }}>
      <header style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ color: '#0284c7' }}>
          📰 كل يوم معلومة
        </h1>

        <p style={{ color: '#64748b', fontSize: '17px' }}>
          مقالات ومعلومات طبية من دكتور EG
        </p>
      </header>
      {!loading && articles.length > 0 && (
        <div style={{ maxWidth: '640px', margin: '0 auto 32px auto' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: '#ffffff',
              border: '1.5px solid #cbd5e1',
              borderRadius: '14px',
              padding: '6px 14px',
              boxShadow: '0 4px 14px rgba(15, 23, 42, 0.05)'
            }}
          >
            <span style={{ fontSize: '18px', color: '#0284c7' }}>🔍</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في عناوين المقالات (مثال: الصداع، السكري، آلام الظهر)..."
              aria-label="ابحث في عناوين المقالات الطبية"
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                fontSize: '15px',
                padding: '10px 4px',
                fontFamily: 'inherit',
                color: '#0f172a',
                background: 'transparent'
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                title="مسح البحث"
                style={{
                  background: '#f1f5f9',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '6px 10px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  color: '#475569',
                  cursor: 'pointer',
                  fontFamily: 'inherit'
                }}
              >
                ✕ مسح
              </button>
            )}
          </div>

          {normalizedQuery && (
            <div style={{ textAlign: 'center', marginTop: '10px', fontSize: '14px', color: '#475569', fontWeight: 600 }}>
              {filteredArticles.length > 0
                ? `تم العثور على ${filteredArticles.length} مقال مطابق لعنوان البحث`
                : 'لم يتم العثور على مقالات مطابقة'}
            </div>
          )}
        </div>
      )}

      {!loading && filteredArticles.length > 0 && (
        <AdSenseUnit
          slot={ARTICLES_TOP_AD_SLOT}
          adKey="articles-index"
          style={{ width: '100%', margin: '0 auto 28px auto', maxWidth: '970px' }}
        />
      )}

     {loading ? (
        <p style={{ textAlign: 'center' }}>جاري تحميل المقالات...</p>
      ) : articles.length === 0 ? (
        <div style={{
          textAlign: 'center',
          background: '#f1f5f9',
          padding: '50px 20px',
          borderRadius: '15px'
        }}>
          <h3>قريبًا أولى مقالاتنا الطبية</h3>
          <p>تابعنا لمعلومات طبية جديدة ومفيدة.</p>
        </div>
      ) : filteredArticles.length === 0 ? (
        <div style={{
          textAlign: 'center',
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          padding: '45px 20px',
          borderRadius: '16px'
        }}>
          <h3 style={{ margin: '0 0 8px 0', color: '#0f172a' }}>
            لا توجد مقالات تحتوي في عنوانها على "{searchQuery.trim()}"
          </h3>
          <p style={{ margin: '0 0 16px 0', color: '#64748b' }}>
            جرّب كلمة بحث أخرى أو جزءاً أقصر من الجملة.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            style={{
              background: '#0284c7',
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              padding: '10px 20px',
              fontSize: '14px',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontFamily: 'inherit'
            }}
          >
            عرض جميع المقالات
          </button>
        </div>
      ) : (
       <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '24px',
          alignItems: 'stretch'
        }}>
         {filteredArticles.map((article, index) => (
            <React.Fragment key={article.id}>
            <article style={{
              background: '#ffffff',
              borderRadius: '16px',
              overflow: 'hidden',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 15px rgba(15, 23, 42, 0.06)',
              display: 'flex',
              flexDirection: 'column',
              height: '100%'
            }}>
              {article.image_url ? (
               <a
                  href={`/medical-articles/${encodeURIComponent(article.slug)}`}
                  style={{
                    display: 'block',
                    textDecoration: 'none',
                    width: '100%',
                    aspectRatio: '16 / 10',
                    background: '#f8fafc',
                    borderBottom: '1px solid #f1f5f9',
                    overflow: 'hidden',
                    flexShrink: 0
                  }}
                >
                  <img
                    src={article.image_url}
                    alt={article.title}
                    loading="lazy"
                    style={{
                      display: 'block',
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      cursor: 'pointer'
                    }}
                  />
                </a>
              ) : (
                <div style={{
                  width: '100%',
                  aspectRatio: '16 / 10',
                  background: 'linear-gradient(135deg, #e0f2fe, #f8fafc)',
                  borderBottom: '1px solid #f1f5f9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '36px',
                  flexShrink: 0
                }}>
                  📰
                </div>
              )}

              <div style={{
                padding: '18px 20px 20px',
                display: 'flex',
                flexDirection: 'column',
                flex: 1
              }}>
                <span
                  title={article.specialty || ''}
                  style={{
                    display: 'block',
                    color: '#0284c7',
                    fontSize: '13px',
                    fontWeight: '700',
                    marginBottom: '8px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {article.specialty}
                </span>

                <h2 style={{
                  fontSize: '18px',
                  lineHeight: '1.55',
                  margin: '0 0 10px 0',
                  minHeight: '56px',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  <a
                    href={`/medical-articles/${encodeURIComponent(article.slug)}`}
                    style={{
                      color: '#0f172a',
                      textDecoration: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    {article.title}
                  </a>
                </h2>

                <p style={{
                  color: '#64748b',
                  fontSize: '14px',
                  lineHeight: '1.7',
                  margin: '0 0 16px 0',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  {article.summary}
                </p>

               <a
                  href={`/medical-articles/${encodeURIComponent(article.slug)}`}
                  style={{
                    marginTop: 'auto',
                    paddingTop: '12px',
                    borderTop: '1px solid #f1f5f9',
                    color: '#0284c7',
                    fontWeight: 'bold',
                    fontSize: '14px',
                    textDecoration: 'none',
                    display: 'inline-block'
                  }}
                >
                  اقرأ المقال ←
                </a>
              </div>
            </article>
              {(index + 1) % ARTICLES_FEED_AD_INTERVAL === 0 && index < filteredArticles.length - 1 && (
                <AdSenseUnit
                  slot={ARTICLES_FEED_AD_SLOT}
                  adKey={`articles-feed-${Math.floor((index + 1) / ARTICLES_FEED_AD_INTERVAL)}`}
                  style={{
                    gridColumn: '1 / -1',
                    width: '100%',
                    margin: '8px auto',
                    maxWidth: '970px'
                  }}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}
