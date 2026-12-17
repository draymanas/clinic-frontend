
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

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
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '25px'
        }}>
          {filteredArticles.map(article => (
            <article key={article.id} style={{
              background: '#fff',
              borderRadius: '15px',
              overflow: 'hidden',
              boxShadow: '0 4px 15px rgba(0,0,0,0.08)'
            }}>
             {article.image_url && (
  <Link
    to={`/medical-articles/${encodeURIComponent(article.slug)}`}
    style={{
      display: 'block',
      textDecoration: 'none'
    }}
  >
    <img
      src={article.image_url}
      alt={article.title}
      style={{
        display: 'block',
        width: '100%',
        height: '200px',
        objectFit: 'cover',
        cursor: 'pointer'
      }}
    />
  </Link>
)}

              <div style={{ padding: '22px' }}>
                <span style={{ color: '#0284c7' }}>
                  {article.specialty}
                </span>

                <h2 style={{ fontSize: '20px' }}>
  <Link
    to={`/medical-articles/${encodeURIComponent(article.slug)}`}
    style={{
      color: '#0f172a',
      textDecoration: 'none',
      cursor: 'pointer'
    }}
  >
    {article.title}
  </Link>
</h2>

                <p style={{ color: '#64748b' }}>
                  {article.summary}
                </p>

                <Link
                  to={`/medical-articles/${article.slug}`}
                  style={{
                    color: '#0284c7',
                    fontWeight: 'bold',
                    textDecoration: 'none'
                  }}
                >
                  اقرأ المقال ←
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
