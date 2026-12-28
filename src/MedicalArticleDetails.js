
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import AdSenseUnit from './AdSenseUnit';
const API_URL = 'https://clinic-api-ig3d.onrender.com';

export default function MedicalArticleDetails({ adminToken = null }) {
  const { slug } = useParams();


const [article, setArticle] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');
const [relatedArticles, setRelatedArticles] = useState([]);

// 💬 حالات التعليقات على المقال
const [comments, setComments] = useState([]);
const [loadingComments, setLoadingComments] = useState(false);
const [commentAuthor, setCommentAuthor] = useState('');
const [commentBody, setCommentBody] = useState('');
const [submittingComment, setSubmittingComment] = useState(false);
const [commentNotice, setCommentNotice] = useState('');
const [replyDrafts, setReplyDrafts] = useState({});
const [activeReplyId, setActiveReplyId] = useState(null);
const [savingReplyId, setSavingReplyId] = useState(null);


  useEffect(() => {
    let cancelled = false;

    async function fetchArticle() {
      setLoading(true);
      setError('');
      setArticle(null);

      try {
      
let data = null;
let lastError = null;

for (let attempt = 1; attempt <= 3; attempt++) {
  if (cancelled) return;

  try {
    const response = await fetch(
      `${API_URL}/api/medical-articles/${encodeURIComponent(slug)}`
    );

    if (response.status === 404) {
      throw new Error('المقال غير موجود أو لم يتم نشره بعد');
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    data = await response.json();
    break;

  } catch (err) {
    lastError = err;

    // لا نكرر المحاولة لو المقال غير موجود
    if (err.message === 'المقال غير موجود أو لم يتم نشره بعد') {
      throw err;
    }

    if (attempt < 3) {
      await new Promise(resolve =>
        setTimeout(resolve, attempt * 1000)
      );
    }
  }
}

if (!data) {
  throw lastError || new Error('تعذر تحميل المقال');
}

if (!cancelled) {
  setArticle(data.article);
}

      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchArticle();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  
useEffect(() => {
  if (!article) {
    setRelatedArticles([]);
    return;
  }

  let cancelled = false;

  const fetchRelatedArticles = async () => {
    try {
      const response = await fetch(
        'https://clinic-api-ig3d.onrender.com/api/medical-articles'
      );

      if (!response.ok) return;

      const data = await response.json();

      const currentSpecialties = Array.isArray(article.related_specialties)
        ? article.related_specialties
        : [];

      const articles = (data.articles || [])
        .filter(item => item.slug !== article.slug)
        .map(item => {
          const matchScore = currentSpecialties.filter(
            specialty =>
              item.specialty?.includes(specialty)
          ).length;

          return { ...item, matchScore };
        })
        .sort((a, b) =>
          b.matchScore - a.matchScore ||
          new Date(b.published_at || 0) -
          new Date(a.published_at || 0)
        )
        .slice(0, 3);

      if (!cancelled) {
        setRelatedArticles(articles);
      }

    } catch (err) {
      console.error('خطأ تحميل المقالات ذات الصلة:', err);
    }
  };

  fetchRelatedArticles();

  return () => {
    cancelled = true;
  };
}, [article]);

useEffect(() => {
    if (!slug) return;
    let cancelled = false;

    const fetchComments = async () => {
      setLoadingComments(true);
      try {
        const res = await fetch(`${API_URL}/api/medical-articles/${encodeURIComponent(slug)}/comments`);
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data.success) {
          setComments(data.comments || []);
        }
      } catch (err) {
        console.error('خطأ تحميل التعليقات:', err);
      } finally {
        if (!cancelled) setLoadingComments(false);
      }
    };

    fetchComments();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    setCommentNotice('');

    if (commentAuthor.trim().length < 2) {
      setCommentNotice('⚠️ يرجى كتابة اسمك (حرفين على الأقل)');
      return;
    }
    if (commentBody.trim().length < 3) {
      setCommentNotice('⚠️ يرجى كتابة تعليق أو استفسار واضح');
      return;
    }

    setSubmittingComment(true);
    try {
      const res = await fetch(`${API_URL}/api/medical-articles/${encodeURIComponent(slug)}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author_name: commentAuthor.trim(),
          comment: commentBody.trim()
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setCommentNotice(`⚠️ ${data.error || 'تعذر نشر التعليق'}`);
        return;
      }

      setComments((prev) => [data.comment, ...prev]);
      setCommentBody('');
      setCommentNotice('✅ تم نشر تعليقك بنجاح');
    } catch (err) {
      setCommentNotice('❌ حدث خطأ في الاتصال، حاول مرة أخرى');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleAdminReplyComment = async (commentId) => {
    if (!adminToken) return;
    setSavingReplyId(commentId);
    try {
      const res = await fetch(`${API_URL}/api/admin/article-comments/${commentId}/reply`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ reply: replyDrafts[commentId] ?? '' })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        alert(`⚠️ ${data.error || 'تعذر حفظ الرد'}`);
        return;
      }
      setComments((prev) => prev.map((c) => (c.id === commentId ? data.comment : c)));
      setActiveReplyId(null);
    } catch (err) {
      alert('❌ حدث خطأ أثناء حفظ الرد');
    } finally {
      setSavingReplyId(null);
    }
  };

  const handleAdminDeleteComment = async (commentId) => {
    if (!adminToken) return;
    if (!window.confirm('هل أنت متأكد من حذف هذا التعليق نهائياً؟')) return;
    try {
      const res = await fetch(`${API_URL}/api/admin/article-comments/${commentId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${adminToken}`
        }
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        alert(`⚠️ ${data.error || 'تعذر حذف التعليق'}`);
        return;
      }
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) {
      alert('❌ حدث خطأ أثناء حذف التعليق');
    }
  };

  const pageUrl = `https://www.doctoreg.online/medical-articles/${encodeURIComponent(slug)}`;
// رابط البروفايل الرسمي لد. أيمن
const doctorProfileUrl =
    'https://www.doctoreg.online/dr/' +
    encodeURIComponent('دكتور-ايمن-عجيب-استشاري-مخ-وأعصاب-وعمود-فقري');

// تحديد ما إذا كان المقال خاصًا بالمخ والأعصاب
const isNeuroArticle = article?.article_type === 'neuro';
  const articleTitle = article?.seo_title || article?.title || 'مقال طبي';
  
const articleDescription =
  article?.seo_description || article?.summary || 'مقالات ومعلومات طبية من دكتور EG';

// رابط المشاركة المختصر الخاص بالمقال
const shareUrl = `https://www.doctoreg.online/a/${encodeURIComponent(slug)}`;

const handleShareArticle = async () => {
  const shareData = {
    title: article?.title || 'مقال طبي - دكتور EG',
    text: article?.summary || 'اقرأ هذا المقال الطبي على دكتور EG',
    url: shareUrl
  };

  try {
    if (navigator.share) {
      await navigator.share(shareData);
    } else if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareUrl);
      alert('✅ تم نسخ رابط المقال، يمكنك مشاركته الآن');
    } else {
      window.prompt('انسخ رابط مشاركة المقال:', shareUrl);
    }
  } catch (error) {
    // إلغاء المستخدم لنافذة المشاركة لا يُعد خطأ
    if (error.name !== 'AbortError') {
      window.prompt('انسخ رابط مشاركة المقال:', shareUrl);
    }
  }
};

 
const renderFormattedText = (text) => {
  return text.split(/(\*\*.*?\*\*)/g).map((part, index) =>
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={index}>{part.slice(2, -2)}</strong>
      : part
  );
};

const contentBlocks = (article?.content || '')
  .split(/\n\s*\n/)
  .map(block => block.trim())
  .filter(Boolean);

const renderContentBlock = (block, index) => {
  if (block.startsWith('### ')) {
    return (
      <h3 key={index} style={{
        color: '#0f172a',
        fontSize: '21px',
        marginTop: '25px',
        lineHeight: '1.6'
      }}>
        {block.slice(4)}
      </h3>
    );
  }

  if (block.startsWith('## ')) {
    return (
      <h2 key={index} style={{
        color: '#0369a1',
        fontSize: '25px',
        marginTop: '35px',
        lineHeight: '1.6'
      }}>
        {block.slice(3)}
      </h2>
    );
  }

  if (block.startsWith('# ')) {
    // عنوان المقال موجود بالفعل كـ H1 أعلى الصفحة
    // نتجنب تكراره مرة ثانية داخل المحتوى
    return null;
  }

  const lines = block.split('\n');
  const isList = lines.every(line =>
    /^\s*(?:[-*]\s+|\d+\.\s+)/.test(line)
  );

  if (isList) {
    const isOrdered = lines.every(line => /^\s*\d+\.\s+/.test(line));
    const ListTag = isOrdered ? 'ol' : 'ul';

    return (
      <ListTag key={index} style={{
        paddingRight: '25px',
        paddingLeft: '10px',
        color: '#334155',
        fontSize: '17px',
        lineHeight: '2'
      }}>
        {lines.map((line, i) => (
          <li key={i}>
            {renderFormattedText(
              line.replace(/^\s*(?:[-*]\s+|\d+\.\s+)/, '')
            )}
          </li>
        ))}
      </ListTag>
    );
  }

  return (
    <p key={index} style={{
      fontSize: '17px',
      color: '#334155',
      whiteSpace: 'pre-wrap',
      lineHeight: '1.9'
    }}>
      {renderFormattedText(block)}
    </p>
  );
};


  return (
   
<div
  dir="rtl"
  style={{
    width: '100%',
    maxWidth: '900px',
    minWidth: 0,
    boxSizing: 'border-box',
    margin: '0 auto',
    padding: '20px 15px',
    fontFamily: 'Cairo, sans-serif',
    lineHeight: '1.9',
    overflowWrap: 'anywhere',
    wordBreak: 'break-word'
  }}
>

      {loading && <p>جاري تحميل المقال...</p>}

      {error && (
        <div>
          <h2>{error}</h2>
          <Link to="/medical-articles">العودة إلى كل يوم معلومة</Link>
        </div>
      )}

      {article && (
        <>
          <Helmet>
          <title>{articleTitle.includes('دكتور EG') ? articleTitle : `${articleTitle} | دكتور EG`}</title>
            <meta name="description" content={articleDescription} />
            <link rel="canonical" href={pageUrl} />
            <meta property="og:type" content="article" />
            <meta property="og:title" content={articleTitle} />
            <meta property="og:description" content={articleDescription} />
            <meta property="og:url" content={pageUrl} />
            {article.image_url && (
              <meta property="og:image" content={article.image_url} />
            )}
            
{/* 📰 بيانات المقال المنظمة لمحركات البحث */}
<script type="application/ld+json">
  {JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": pageUrl
    },
    "headline": article.title,
    "description": articleDescription,
    ...(article.image_url && {
      "image": [article.image_url]
    }),
    ...(article.published_at && {
      "datePublished": article.published_at
    }),
    ...(article.updated_at && {
      "dateModified": article.updated_at
    }),
   "author": article.author_name
    ? {
        "@type": "Person",
        "name": article.author_name,
        ...(isNeuroArticle && {
            "url": doctorProfileUrl
        })
    }
    : {
        "@type": "Organization",
        "name": "دكتور EG"
    },
    "publisher": {
      "@type": "Organization",
      "name": "دكتور EG",
      "url": "https://www.doctoreg.online",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.doctoreg.online/logo512.png"
      }
    },
    "inLanguage": "ar-EG"
  })}
</script>

          </Helmet>

          <Link to="/medical-articles" style={{ color: '#0284c7' }}>
            ← كل يوم معلومة
          </Link>

          <article>
            <header>
              {article.specialty && (
                <p style={{ color: '#0284c7', fontWeight: 'bold' }}>
                  {article.specialty}
                </p>
              )}

              <h1 style={{
                fontSize: '32px',
                color: '#0f172a',
                lineHeight: '1.5'
              }}>
                {article.title}
              </h1>

              {article.summary && (
                <p style={{ fontSize: '18px', color: '#64748b' }}>
                  {article.summary}
                </p>
              )}

              {article.published_at && (
                <p style={{ color: '#64748b', fontSize: '14px' }}>
                  تاريخ النشر:{' '}
                  {new Date(article.published_at).toLocaleDateString('ar-EG')}
                </p>
              )}
            </header>

         
{article.image_url && (
  <img
    src={article.image_url}
    alt={article.title}
    style={{
      display: 'block',
      width: '100%',
      height: 'auto',
      maxHeight: 'none',
      objectFit: 'contain',
      borderRadius: '15px',
      margin: '20px 0'
    }}
  />
)}

{/* زر مشاركة المقال */}
<div style={{
  display: 'flex',
  justifyContent: 'center',
  margin: '15px 0 30px'
}}>
  <button
    type="button"
    onClick={handleShareArticle}
    style={{
      background: '#0284c7',
      color: 'white',
      border: 'none',
      padding: '13px 28px',
      borderRadius: '10px',
      fontSize: '16px',
      fontWeight: 'bold',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    }}
  >
    🔗 مشاركة المقال
  </button>
</div>


            {(() => {
              // عند إنشاء وحدة In-Article منفصلة في AdSense، ضع رقمها هنا مع format="fluid" و layout="in-article"
              const IN_ARTICLE_AD_SLOT = '6758833972';
              const BOTTOM_ARTICLE_AD_SLOT = '6758833972';
              const firstAdBlockIndex =
                contentBlocks.length < 3
                  ? -1
                  : (() => {
                      const found = contentBlocks.findIndex(
                        (b, idx) => idx >= 1 && idx <= 3 && !b.startsWith('#')
                      );
                      return found !== -1 ? found : 1;
                    })();

              return (
                <>
                  {firstAdBlockIndex === -1 && (
                    <AdSenseUnit
                      slot={IN_ARTICLE_AD_SLOT}
                      adKey={`top-${slug}`}
                      style={{ width: '100%', margin: '20px auto' }}
                    />
                  )}

                  <section style={{ marginTop: '30px' }}>
                    {contentBlocks.map((block, index) => (
                      <React.Fragment key={index}>
                        {renderContentBlock(block, index)}
                        {index === firstAdBlockIndex && (
                          <AdSenseUnit
                            slot={IN_ARTICLE_AD_SLOT}
                            adKey={`mid-${slug}`}
                            style={{ width: '100%', margin: '26px auto' }}
                          />
                        )}
                      </React.Fragment>
                    ))}
                  </section>

                  {/* إعلان أسفل نص المقال */}
                  <AdSenseUnit
                    slot={BOTTOM_ARTICLE_AD_SLOT}
                    adKey={`bottom-${slug}`}
                    style={{ width: '100%', margin: '28px auto' }}
                  />
                </>
              );
            })()}

{/* 🩺 عرض أطباء التخصصات المرتبطة بالمقال */}
{Array.isArray(article.related_specialties) &&
  article.related_specialties.length > 0 && (

  <div style={{
    marginTop: '35px',
    padding: '25px',
    background: '#eff6ff',
    border: '1px solid #bfdbfe',
    borderRadius: '15px',
    textAlign: 'center'
  }}>

    <h2 style={{
      color: '#0f172a',
      fontSize: '24px',
      marginBottom: '10px'
    }}>
      🩺 هل تحتاج إلى استشارة طبيب متخصص؟
    </h2>

    <p style={{
      color: '#475569',
      fontSize: '16px',
      marginBottom: '20px'
    }}>
      يمكنك استعراض الأطباء المتخصصين واختيار
      الطبيب والموعد المناسب لك.
    </p>

    <div style={{
      display: 'flex',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: '12px'
    }}>

      {article.related_specialties.map((specialty, index) => (

        <Link
          key={index}
          to={`/doctors/${encodeURIComponent(
            specialty.trim().replace(/\s+/g, '-')
          )}`}
          style={{
            display: 'inline-block',
            background: '#0284c7',
            color: '#ffffff',
            textDecoration: 'none',
            padding: '14px 22px',
            borderRadius: '10px',
            fontSize: '16px',
            fontWeight: 'bold'
          }}
        >
          👨‍⚕️ عرض أطباء {specialty}
        </Link>

      ))}

    </div>
  </div>
)}
            <footer style={{
              marginTop: '40px',
              padding: '20px',
              background: '#f1f5f9',
              borderRadius: '12px'
            }}>
              {article.author_name && (
    <p>
        <strong>كاتب المقال:</strong>{' '}

        {isNeuroArticle ? (
            <Link
                to="/dr/دكتور-ايمن-عجيب-استشاري-مخ-وأعصاب-وعمود-فقري"
                style={{
                    color: '#0284c7',
                    fontWeight: 'bold',
                    textDecoration: 'none'
                }}
            >
                {article.author_name}
            </Link>
        ) : (
            article.author_name
        )}
    </p>
)}

{isNeuroArticle && (
    <div style={{ marginTop: '15px', textAlign: 'center' }}>
        <Link
            to="/dr/دكتور-ايمن-عجيب-استشاري-مخ-وأعصاب-وعمود-فقري"
            style={{
                display: 'inline-block',
                background: '#0284c7',
                color: '#ffffff',
                padding: '11px 22px',
                borderRadius: '8px',
                fontWeight: 'bold',
                fontSize: '15px',
                textDecoration: 'none',
                transition: 'background 0.2s ease'
            }}
        >
            احجز مباشرة مع الدكتور أيمن عجيب من هنا
        </Link>
    </div>
)}
              {article.reviewer_name && (
                <p><strong>المراجع الطبي:</strong> {article.reviewer_name}</p>
              )}

              {article.sources && (
                <div>
                  <strong>المصادر العلمية:</strong>
                <p style={{
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
  wordBreak: 'break-word',
  maxWidth: '100%'
}}>
  {article.sources}
</p>
                </div>
              )}

              {article.related_specialties && article.related_specialties.length > 0 && (
                <div>
                  <strong>التخصصات المرتبطة:</strong>
                  <p>{article.related_specialties.join(', ')}</p>
                </div>
              )}

              <p style={{ color: '#64748b', fontSize: '13px' }}>
                المعلومات المنشورة للتثقيف الصحي ولا تغني عن استشارة الطبيب.
              </p>
            
</footer>

{/* 💬 قسم التعليقات والاستفسارات على المقال */}
<section style={{
  marginTop: '35px',
  padding: '24px',
  background: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: '16px',
  boxShadow: '0 4px 14px rgba(15, 23, 42, 0.04)'
}}>
  <h2 style={{
    color: '#0f172a',
    fontSize: '22px',
    margin: '0 0 8px 0'
  }}>
    💬 التعليقات والاستفسارات ({comments.length})
  </h2>

  <p style={{ color: '#64748b', fontSize: '14px', margin: '0 0 18px 0' }}>
    لديك سؤال أو تعليق حول هذا المقال؟ اكتبه هنا وسيظهر مباشرة.
  </p>

  <form onSubmit={handleAddComment} style={{
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '22px'
  }}>
    <div style={{ marginBottom: '12px' }}>
      <label style={{ display: 'block', fontSize: '14px', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
        الاسم:
      </label>
      <input
        type="text"
        value={commentAuthor}
        onChange={(e) => setCommentAuthor(e.target.value)}
        placeholder="اكتب اسمك"
        maxLength={80}
        style={{
          width: '100%',
          boxSizing: 'border-box',
          padding: '10px 12px',
          borderRadius: '10px',
          border: '1px solid #cbd5e1',
          fontSize: '15px',
          fontFamily: 'inherit',
          background: '#ffffff'
        }}
      />
    </div>

    <div style={{ marginBottom: '12px' }}>
      <label style={{ display: 'block', fontSize: '14px', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
        تعليقك أو استفسارك:
      </label>
      <textarea
        rows={3}
        value={commentBody}
        onChange={(e) => setCommentBody(e.target.value)}
        placeholder="اكتب تعليقك أو سؤالك حول المقال..."
        maxLength={1500}
        style={{
          width: '100%',
          boxSizing: 'border-box',
          padding: '10px 12px',
          borderRadius: '10px',
          border: '1px solid #cbd5e1',
          fontSize: '15px',
          fontFamily: 'inherit',
          background: '#ffffff',
          resize: 'vertical'
        }}
      />
    </div>

    {commentNotice && (
      <div style={{
        marginBottom: '12px',
        padding: '8px 12px',
        borderRadius: '8px',
        fontSize: '13.5px',
        fontWeight: 'bold',
        background: commentNotice.startsWith('✅') ? '#dcfce7' : '#fef2f2',
        color: commentNotice.startsWith('✅') ? '#166534' : '#991b1b'
      }}>
        {commentNotice}
      </div>
    )}

    <button
      type="submit"
      disabled={submittingComment}
      style={{
        background: '#0284c7',
        color: '#ffffff',
        border: 'none',
        borderRadius: '10px',
        padding: '11px 22px',
        fontSize: '15px',
        fontWeight: 'bold',
        cursor: submittingComment ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit'
      }}
    >
      {submittingComment ? 'جاري النشر...' : 'نشر التعليق'}
    </button>
  </form>

  {loadingComments ? (
    <p style={{ color: '#64748b', fontSize: '14px' }}>جاري تحميل التعليقات...</p>
  ) : comments.length === 0 ? (
    <p style={{ color: '#64748b', fontSize: '14px', textAlign: 'center', margin: '10px 0' }}>
      لا توجد تعليقات حتى الآن. كن أول من يشارك برأيه أو استفساره!
    </p>
  ) : (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {comments.map((c) => (
        <div key={c.id} style={{
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '14px 16px'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            marginBottom: '6px'
          }}>
            <strong style={{ color: '#0f172a', fontSize: '15.5px' }}>
              👤 {c.author_name}
            </strong>
            <span style={{ color: '#64748b', fontSize: '12.5px' }}>
              {c.created_at ? new Date(c.created_at).toLocaleDateString('ar-EG', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              }) : ''}
            </span>
          </div>

          <p style={{
            margin: '4px 0 0 0',
            color: '#1e293b',
            fontSize: '15.5px',
            whiteSpace: 'pre-wrap',
            lineHeight: '1.8'
          }}>
            {c.comment}
          </p>

          {c.admin_reply && (
            <div style={{
              marginTop: '12px',
              padding: '10px 14px',
              background: '#eff6ff',
              borderRight: '3px solid #0284c7',
              borderRadius: '8px'
            }}>
              <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#0369a1', marginBottom: '4px' }}>
                🩺 رد إدارة دكتور EG
              </div>
              <p style={{ margin: 0, color: '#0f172a', fontSize: '14.5px', whiteSpace: 'pre-wrap', lineHeight: '1.7' }}>
                {c.admin_reply}
              </p>
            </div>
          )}

          {adminToken && (
            <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed #cbd5e1' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveReplyId(activeReplyId === c.id ? null : c.id);
                    setReplyDrafts((prev) => ({
                      ...prev,
                      [c.id]: prev[c.id] ?? c.admin_reply ?? ''
                    }));
                  }}
                  style={{
                    background: '#e0f2fe',
                    color: '#0369a1',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '5px 12px',
                    fontSize: '12.5px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  {c.admin_reply ? '✏️ تعديل الرد' : '💬 رد الإدارة'}
                </button>

                <button
                  type="button"
                  onClick={() => handleAdminDeleteComment(c.id)}
                  style={{
                    background: '#fee2e2',
                    color: '#dc2626',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '5px 12px',
                    fontSize: '12.5px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  🗑️ حذف
                </button>
              </div>

              {activeReplyId === c.id && (
                <div style={{ marginTop: '10px' }}>
                  <textarea
                    rows={2}
                    value={replyDrafts[c.id] ?? ''}
                    onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))}
                    placeholder="اكتب رد الإدارة هنا..."
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: '1px solid #94a3b8',
                      fontSize: '14px',
                      fontFamily: 'inherit',
                      marginBottom: '6px'
                    }}
                  />
                  <button
                    type="button"
                    disabled={savingReplyId === c.id}
                    onClick={() => handleAdminReplyComment(c.id)}
                    style={{
                      background: '#059669',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '6px 14px',
                      fontSize: '13px',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    {savingReplyId === c.id ? 'جاري الحفظ...' : '💾 حفظ الرد'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )}
</section>

{/* 📚 مقالات طبية ذات صلة */}
{relatedArticles.length > 0 && (
  <section style={{
    marginTop: '35px',
    paddingTop: '25px',
    borderTop: '1px solid #e2e8f0'
  }}>
    <h2 style={{
      color: '#0f172a',
      fontSize: '24px',
      marginBottom: '20px'
    }}>
      📚 مقالات طبية قد تهمك
    </h2>

    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
      gap: '18px'
    }}>
      {relatedArticles.map(item => (
        <a
          key={item.id}
          href={`/medical-articles/${encodeURIComponent(item.slug)}`}
          style={{
            display: 'block',
            textDecoration: 'none',
            color: 'inherit',
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '14px',
            overflow: 'hidden',
            boxShadow: '0 3px 10px rgba(0,0,0,0.05)'
          }}
        >
          {item.image_url && (
            <img
              src={item.image_url}
              alt={item.title}
              loading="lazy"
              style={{
                display: 'block',
                width: '100%',
                height: '160px',
                objectFit: 'cover'
              }}
            />
          )}

          <div style={{ padding: '15px' }}>
            <h3 style={{
              fontSize: '17px',
              lineHeight: '1.7',
              color: '#0369a1',
              margin: '0 0 10px'
            }}>
              {item.title}
            </h3>

            {item.summary && (
              <p style={{
                color: '#64748b',
                fontSize: '14px',
                lineHeight: '1.7',
                overflow: 'hidden',
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical'
              }}>
                {item.summary}
              </p>
            )}

            <span style={{
              color: '#0284c7',
              fontSize: '14px',
              fontWeight: 'bold'
            }}>
              اقرأ المقال ←
            </span>
          </div>
        </a>
      ))}
    </div>
  </section>
)}


</article>

        </>
      )}
    </div>
  );
}
