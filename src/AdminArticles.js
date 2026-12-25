import { useState, useEffect } from 'react';

export default function AdminArticles({ adminToken }) {
    const [editingId, setEditingId] = useState(null);
    const [articlesList, setArticlesList] = useState([]);
const [loadingArticles, setLoadingArticles] = useState(true);
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState('');
    const [fbStatus, setFbStatus] = useState(null);
    const [fbArticle, setFbArticle] = useState(null);
    const [fbTarget, setFbTarget] = useState('doctoreg');
    const [fbMessage, setFbMessage] = useState('');
    const [fbScheduleAt, setFbScheduleAt] = useState('');
    const [fbIncludeImage, setFbIncludeImage] = useState(true);
    const [fbPostMode, setFbPostMode] = useState('photo');
    const [fbSubmitting, setFbSubmitting] = useState(false);
    const [fbFeedback, setFbFeedback] = useState('');
    const [fbAutoStatus, setFbAutoStatus] = useState(null);
    const [fbAutoBusy, setFbAutoBusy] = useState(false);
    const [fbAutoFeedback, setFbAutoFeedback] = useState('');
    const [fbClinicAutoStatus, setFbClinicAutoStatus] = useState(null);
    const [fbClinicAutoBusy, setFbClinicAutoBusy] = useState(false);
    const [fbClinicAutoFeedback, setFbClinicAutoFeedback] = useState('');

useEffect(() => {
  if (!selectedImage) {
    setImagePreview('');
    return;
  }

  const previewUrl = URL.createObjectURL(selectedImage);
  setImagePreview(previewUrl);

  return () => URL.revokeObjectURL(previewUrl);
}, [selectedImage]);
  const [article, setArticle] = useState({
    title: '',
    slug: '',
    summary: '',
    content: '',
    specialty: '',
    article_type: 'general',
    related_specialties: [],
    author_name: '',
    reviewer_name: '',
    sources: '',
    seo_title: '',
    seo_description: '',
    status: 'draft'
  });


useEffect(() => {
  if (!adminToken) {
    setLoadingArticles(false);
    return;
  }

  const fetchArticles = async () => {
    setLoadingArticles(true);

    try {
      const response = await fetch(
        'https://clinic-api-ig3d.onrender.com/api/admin/medical-articles',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${adminToken}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('فشل تحميل المقالات');
      }

      const data = await response.json();
      setArticlesList(data.articles || []);

    } catch (error) {
      console.error('خطأ تحميل المقالات:', error);
    } finally {
      setLoadingArticles(false);
    }
  };

  fetchArticles();
}, [adminToken]);

const fetchFbAutoStatus = async () => {
  if (!adminToken) return;
  try {
    const res = await fetch(
      'https://clinic-api-ig3d.onrender.com/api/admin/facebook/auto-publish/status',
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    if (!res.ok) return;
    const data = await res.json();
    if (data?.success) setFbAutoStatus(data);
  } catch {
    // ignore background status fetch failure
  }
};

const fetchFbClinicAutoStatus = async () => {
  if (!adminToken) return;
  try {
    const res = await fetch(
      'https://clinic-api-ig3d.onrender.com/api/admin/facebook/clinic-auto-publish/status',
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    if (!res.ok) return;
    const data = await res.json();
    if (data?.success) setFbClinicAutoStatus(data);
  } catch {
    // ignore background status fetch failure
  }
};

useEffect(() => {
  if (!adminToken) return;

  let cancelled = false;
  fetch('https://clinic-api-ig3d.onrender.com/api/admin/facebook/status', {
    headers: { Authorization: `Bearer ${adminToken}` }
  })
    .then(res => (res.ok ? res.json() : null))
    .then(data => {
      if (!cancelled && data?.success) setFbStatus(data);
    })
    .catch(() => {});

  fetchFbAutoStatus();
  fetchFbClinicAutoStatus();

  return () => {
    cancelled = true;
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [adminToken]);

const handleRunClinicAutoPublish = async (dryRun = true) => {
  if (!dryRun) {
    const ok = window.confirm('هل تريد نشر المنشور التالي الآن فعليًا على صفحة عيادة د. أيمن عجيب؟');
    if (!ok) return;
  }

  setFbClinicAutoBusy(true);
  setFbClinicAutoFeedback('');
  try {
    const res = await fetch(
      'https://clinic-api-ig3d.onrender.com/api/admin/facebook/clinic-auto-publish/run-now',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ dry_run: dryRun, force: true })
      }
    );
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'فشل تشغيل النشر التلقائي للعيادة');
    }
    if (data.skipped) {
      setFbClinicAutoFeedback(`⚠️ تم التخطي: ${data.reason}`);
    } else if (dryRun) {
      setFbClinicAutoFeedback(`✅ معاينة المنشور التالي: "${data.title}" (${data.kind === 'neuro_article' ? 'مقال مخ وأعصاب' : 'بوست توعوي للعيادة'}) — لم يُنشر فعليًا.`);
    } else {
      setFbClinicAutoFeedback(`✅ تم النشر على صفحة العيادة: "${data.title}"!`);
      await fetchFbClinicAutoStatus();
    }
  } catch (err) {
    setFbClinicAutoFeedback(`❌ ${err.message}`);
  } finally {
    setFbClinicAutoBusy(false);
  }
};

const handleRunAutoPublish = async (dryRun = true) => {
  if (!dryRun) {
    const ok = window.confirm('هل تريد نشر المقال التالي في الدور الآن فعليًا على صفحة فيسبوك دكتور EG؟');
    if (!ok) return;
  }

  setFbAutoBusy(true);
  setFbAutoFeedback('');
  try {
    const res = await fetch(
      'https://clinic-api-ig3d.onrender.com/api/admin/facebook/auto-publish/run-now',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ dry_run: dryRun, force: true })
      }
    );
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'فشل تشغيل النشر التلقائي');
    }
    if (data.skipped) {
      setFbAutoFeedback(`⚠️ تم التخطي: ${data.reason}`);
    } else if (dryRun) {
      setFbAutoFeedback(`✅ معاينة المقال التالي: "${data.article?.title}" (لم يُنشر فعليًا).`);
    } else {
      setFbAutoFeedback(`✅ تم نشر المقال "${data.article?.title}" على صفحة دكتور EG!`);
      await fetchFbAutoStatus();
    }
  } catch (err) {
    setFbAutoFeedback(`❌ ${err.message}`);
  } finally {
    setFbAutoBusy(false);
  }
};

const buildDefaultFbMessage = (item, target) => {
  const articleUrl = `https://www.doctoreg.online/medical-articles/${encodeURIComponent(item.slug)}`;
  const bookingUrl = target === 'clinic'
    ? 'https://www.doctoreg.online/d/ayman'
    : (item.specialty
        ? `https://www.doctoreg.online/doctors/${encodeURIComponent(item.specialty.trim().replace(/\s+/g, '-'))}`
        : 'https://www.doctoreg.online/doctors');
  const tag = item.specialty ? ` #${item.specialty.trim().replace(/\s+/g, '_')}` : '';

  return [
    `🩺 ${item.title}`,
    '',
    item.summary ? `${item.summary}\n` : '',
    `📖 اقرأ المقال كاملًا من هنا:\n${articleUrl}`,
    '',
    target === 'clinic'
      ? `📅 لحجز كشف مع د. أيمن عجيب:\n${bookingUrl}`
      : `👨‍⚕️ لحجز موعد مع طبيب متخصص:\n${bookingUrl}`,
    '',
    `#دكتور_EG #صحتك_أهم #معلومات_طبية${tag}`,
    '',
    '⚠️ هذا المحتوى للتوعية الصحية فقط ولا يغني عن استشارة الطبيب المختص.'
  ].filter(Boolean).join('\n');
};

const openFacebookPanel = (item) => {
  const defaultTarget = item.article_type === 'neuro' ? 'clinic' : 'doctoreg';
  setFbArticle(item);
  setFbTarget(defaultTarget);
  setFbMessage(buildDefaultFbMessage(item, defaultTarget));
  setFbScheduleAt('');
  setFbIncludeImage(Boolean(item.image_url));
  setFbPostMode(item.image_url ? 'photo' : 'link');
  setFbFeedback('');
};

const handleFacebookPublish = async (dryRun = false) => {
  if (!fbArticle) return;
  if (!fbMessage.trim()) {
    setFbFeedback('⚠️ يرجى كتابة نص المنشور أولًا');
    return;
  }

  setFbSubmitting(true);
  setFbFeedback('');
  try {
    const scheduledIso = fbScheduleAt
      ? new Date(fbScheduleAt).toISOString()
      : null;

    const response = await fetch(
      `https://clinic-api-ig3d.onrender.com/api/admin/facebook/publish-article/${fbArticle.id}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          target: fbTarget,
          custom_message: fbMessage.trim(),
          scheduled_publish_time: scheduledIso,
          include_image: fbIncludeImage,
          post_mode: fbPostMode,
          dry_run: dryRun
        })
      }
    );

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'فشل إرسال المنشور لفيسبوك');
    }

    if (dryRun) {
      setFbFeedback(`✅ تجربة المعاينة نجحت (${data.result.mode === 'scheduled' ? 'مجدول' : 'فوري'} — لم يُنشر فعليًا).`);
    } else if (data.result.mode === 'scheduled') {
      setFbFeedback(`✅ تمت الجدولة بنجاح! (رقم المنشور: ${data.result.fb_post_id || 'تم'})`);
    } else {
      setFbFeedback(`✅ تم النشر على فيسبوك بنجاح! (رقم المنشور: ${data.result.fb_post_id || 'تم'})`);
      if (fbTarget === 'doctoreg') fetchFbAutoStatus();
      if (fbTarget === 'clinic') fetchFbClinicAutoStatus();
    }
  } catch (err) {
    setFbFeedback(`❌ ${err.message}`);
  } finally {
    setFbSubmitting(false);
  }
};


const handleDeleteArticle = async (item) => {
  const confirmed = window.confirm(
    `هل أنت متأكد من حذف المقال "${item.title}" نهائيًا؟`
  );

  if (!confirmed) return;

  try {
    const response = await fetch(
      `https://clinic-api-ig3d.onrender.com/api/admin/medical-articles/${item.id}`,
      {
  method: 'DELETE',
  headers: {
    Authorization: `Bearer ${adminToken}`
  }
}
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || 'فشل حذف المقال');
    }

    setArticlesList(prev =>
      prev.filter(article => article.id !== item.id)
    );

    if (editingId === item.id) {
      setEditingId(null);
    }

    alert('✅ تم حذف المقال بنجاح');

  } catch (error) {
    alert(`❌ ${error.message}`);
  }
};

const handleEditArticle = (item) => {
  setEditingId(item.id);

  setArticle({
    title: item.title || '',
    slug: item.slug || '',
    summary: item.summary || '',
    content: item.content || '',
    specialty: item.specialty || '',
    article_type: item.article_type || 'general',
    related_specialties: item.related_specialties || [],
    author_name: item.author_name || '',
    reviewer_name: item.reviewer_name || '',
    sources: item.sources || '',
    seo_title: item.seo_title || '',
    seo_description: item.seo_description || '',
    status: item.status || 'draft'
  });

  setSelectedImage(null);

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

const handleSaveArticle = async () => {
  if (!article.title.trim() || !article.slug.trim() || !article.content.trim()) {
    alert('من فضلك اكتب عنوان المقال والرابط والمحتوى');
    return;
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug.trim())) {
    alert('رابط المقال يجب أن يكون بحروف إنجليزية صغيرة وأرقام وشرطات فقط');
    return;
  }

  try {
    const formData = new FormData();

  Object.entries(article).forEach(([key, value]) => {
  if (key === 'related_specialties') {
    formData.append(key, JSON.stringify(value || []));
  } else {
    formData.append(key, value || '');
  }
});

    if (selectedImage) {
      formData.append('image', selectedImage);
    }

  const response = await fetch(
  editingId
    ? `https://clinic-api-ig3d.onrender.com/api/admin/medical-articles/${editingId}`
    : 'https://clinic-api-ig3d.onrender.com/api/admin/medical-articles',
 {
  method: editingId ? 'PUT' : 'POST',
  headers: {
    Authorization: `Bearer ${adminToken}`
  },
  body: formData
}
);

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || 'فشل حفظ المقال');
    }
// ✅ تحديث قائمة المقالات بعد الحفظ أو التعديل باستخدام Admin Token
const updatedResponse = await fetch(
  'https://clinic-api-ig3d.onrender.com/api/admin/medical-articles',
  {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${adminToken}`
    }
  }
);

if (!updatedResponse.ok) {
  throw new Error('تم الحفظ لكن فشل تحديث قائمة المقالات');
}

const updatedData = await updatedResponse.json();
setArticlesList(updatedData.articles || []);

// الخروج من وضع التعديل
setEditingId(null);
    alert(
      article.status === 'published'
        ? '✅ تم نشر المقال بنجاح!'
        : '✅ تم حفظ المقال كمسودة بنجاح!'
    );

    if (article.status === 'published') {
      window.open(
        `https://www.doctoreg.online/medical-articles/${data.article.slug}`,
        '_blank'
      );
    }

  } catch (error) {
    console.error('خطأ حفظ المقال:', error);
    alert(`❌ ${error.message}`);
  }
};


  const updateField = (field, value) => {
    setArticle(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const fieldStyle = {
    width: '100%',
    padding: '12px',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    boxSizing: 'border-box',
    fontSize: '15px',
    marginTop: '6px'
  };

  const fields = [
    ['title', 'عنوان المقال'],
    ['slug', 'رابط المقال بالإنجليزية (Slug)'],
    ['specialty', 'التخصص الطبي'],
    ['author_name', 'اسم الكاتب'],
    ['reviewer_name', 'اسم المراجع الطبي'],
    ['seo_title', 'عنوان SEO']
  ];

  return (
    <div dir="rtl" style={{ maxWidth: '950px' }}>
      <h2>📰 إدارة المقالات - كل يوم معلومة</h2>



      <p style={{ color: '#64748b' }}>
        إنشاء المقالات الطبية وتجهيزها للنشر على دكتور EG
      </p>

      {fbStatus?.pages && (
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '18px'
        }}>
          <span style={{
            padding: '6px 14px',
            borderRadius: '999px',
            fontSize: '13px',
            fontWeight: 'bold',
            background: fbStatus.pages.doctoreg?.configured ? '#dcfce7' : '#fef9c3',
            color: fbStatus.pages.doctoreg?.configured ? '#166534' : '#854d0e'
          }}>
            {fbStatus.pages.doctoreg?.configured ? '✅' : '⚠️'} صفحة دكتور EG: {fbStatus.pages.doctoreg?.configured ? 'مربوطة' : 'تحتاج إضافة مفاتيح فيسبوك بالسيرفر'}
          </span>
          <span style={{
            padding: '6px 14px',
            borderRadius: '999px',
            fontSize: '13px',
            fontWeight: 'bold',
            background: fbStatus.pages.clinic?.configured ? '#dcfce7' : '#fef9c3',
            color: fbStatus.pages.clinic?.configured ? '#166534' : '#854d0e'
          }}>
            {fbStatus.pages.clinic?.configured ? '✅' : '⚠️'} صفحة العيادة: {fbStatus.pages.clinic?.configured ? 'مربوطة' : 'تحتاج إضافة مفاتيح فيسبوك بالسيرفر'}
          </span>
        </div>
      )}

      {fbAutoStatus && (
        <div style={{
          background: '#f0f9ff',
          border: '1px solid #bae6fd',
          borderRadius: '14px',
          padding: '16px 20px',
          marginBottom: '20px',
          display: 'grid',
          gap: '10px'
        }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
            <strong style={{ color: '#0369a1' }}>🤖 النشر التلقائي لفيسبوك (صفحة دكتور EG — يوم بعد يوم الساعة 8 م)</strong>
            <span style={{ fontSize: '13px', color: '#475569' }}>
              إجمالي المنشور على الموقع: <strong>{fbAutoStatus.counts?.total_published ?? 0}</strong> | لم يُنشر بعد على فيسبوك: <strong>{fbAutoStatus.counts?.never_posted_count ?? 0}</strong>
            </span>
          </div>

          <div style={{ fontSize: '14px', color: '#334155', lineHeight: '1.8' }}>
            <div>
              <strong>آخر نشر تلقائي:</strong>{' '}
              {fbAutoStatus.last_run_at
                ? new Date(fbAutoStatus.last_run_at).toLocaleString('ar-EG')
                : 'لم يبدأ بعد'}
            </div>
            <div>
              <strong>المقال التالي في الدور:</strong>{' '}
              {fbAutoStatus.next_article?.title || 'لا توجد مقالات منشورة متاحة حاليًا'}
            </div>
          </div>

          {fbAutoFeedback && (
            <div style={{
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 'bold',
              background: fbAutoFeedback.startsWith('✅') ? '#dcfce7' : fbAutoFeedback.startsWith('⚠️') ? '#fef9c3' : '#fee2e2',
              color: fbAutoFeedback.startsWith('✅') ? '#166534' : fbAutoFeedback.startsWith('⚠️') ? '#854d0e' : '#991b1b'
            }}>
              {fbAutoFeedback}
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <button
              type="button"
              disabled={fbAutoBusy}
              onClick={() => handleRunAutoPublish(true)}
              style={{
                background: '#475569',
                color: '#fff',
                border: 'none',
                padding: '9px 15px',
                borderRadius: '8px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              🧪 معاينة المقال التالي
            </button>
            <button
              type="button"
              disabled={fbAutoBusy || !fbAutoStatus.configured}
              onClick={() => handleRunAutoPublish(false)}
              style={{
                background: fbAutoStatus.configured ? '#0284c7' : '#94a3b8',
                color: '#fff',
                border: 'none',
                padding: '9px 16px',
                borderRadius: '8px',
                fontWeight: 'bold',
                cursor: fbAutoStatus.configured ? 'pointer' : 'not-allowed'
              }}
            >
              {fbAutoBusy ? 'جاري التنفيذ...' : '🚀 نشر المقال التالي الآن'}
            </button>
          </div>
        </div>
      )}

      {fbClinicAutoStatus && (
        <div style={{
          background: '#f5f3ff',
          border: '1px solid #ddd6fe',
          borderRadius: '14px',
          padding: '16px 20px',
          marginBottom: '20px',
          display: 'grid',
          gap: '10px'
        }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
            <strong style={{ color: '#5b21b6' }}>
              🏥 النشر التلقائي لصفحة العيادة (د. أيمن عجيب — كل {fbClinicAutoStatus.interval_days ?? 2} يوم الساعة {fbClinicAutoStatus.cairo_hour ?? 21}:00)
            </strong>
            <span style={{ fontSize: '13px', color: '#475569' }}>
              مقالات مخ وأعصاب: <strong>{fbClinicAutoStatus.counts?.neuro_never_posted ?? 0}/{fbClinicAutoStatus.counts?.neuro_total ?? 0}</strong> جديدة |
              بوستات العيادة: <strong>{fbClinicAutoStatus.counts?.clinic_tips_never_posted ?? 0}/{fbClinicAutoStatus.counts?.clinic_tips_total ?? 0}</strong> جديدة
            </span>
          </div>

          <div style={{ fontSize: '14px', color: '#334155', lineHeight: '1.8' }}>
            <div>
              <strong>آخر نشر تلقائي للعيادة:</strong>{' '}
              {fbClinicAutoStatus.last_run_at
                ? new Date(fbClinicAutoStatus.last_run_at).toLocaleString('ar-EG')
                : 'لم يبدأ بعد'}
            </div>
            <div>
              <strong>المنشور التالي في الدور:</strong>{' '}
              {fbClinicAutoStatus.next_item
                ? `${fbClinicAutoStatus.next_item.title} (${fbClinicAutoStatus.next_item.kind === 'neuro_article' ? 'مقال مخ وأعصاب' : 'بوست توعوي للعيادة'})`
                : 'لا يوجد محتوى متاح حاليًا'}
            </div>
          </div>

          {fbClinicAutoFeedback && (
            <div style={{
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 'bold',
              background: fbClinicAutoFeedback.startsWith('✅') ? '#dcfce7' : fbClinicAutoFeedback.startsWith('⚠️') ? '#fef9c3' : '#fee2e2',
              color: fbClinicAutoFeedback.startsWith('✅') ? '#166534' : fbClinicAutoFeedback.startsWith('⚠️') ? '#854d0e' : '#991b1b'
            }}>
              {fbClinicAutoFeedback}
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <button
              type="button"
              disabled={fbClinicAutoBusy}
              onClick={() => handleRunClinicAutoPublish(true)}
              style={{
                background: '#475569',
                color: '#fff',
                border: 'none',
                padding: '9px 15px',
                borderRadius: '8px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              🧪 معاينة المنشور التالي
            </button>
            <button
              type="button"
              disabled={fbClinicAutoBusy || !fbClinicAutoStatus.configured}
              onClick={() => handleRunClinicAutoPublish(false)}
              style={{
                background: fbClinicAutoStatus.configured ? '#6d28d9' : '#94a3b8',
                color: '#fff',
                border: 'none',
                padding: '9px 16px',
                borderRadius: '8px',
                fontWeight: 'bold',
                cursor: fbClinicAutoStatus.configured ? 'pointer' : 'not-allowed'
              }}
            >
              {fbClinicAutoBusy ? 'جاري التنفيذ...' : '🚀 نشر للعيادة الآن'}
            </button>
          </div>
        </div>
      )}

      <div style={{
        background: 'white',
        borderRadius: '14px',
        padding: '25px',
        display: 'grid',
        gap: '18px'
      }}>
        {fields.map(([key, label]) => (
          <label key={key}>
            <strong>{label}</strong>
            <input
              style={fieldStyle}
              value={article[key]}
              onChange={e => updateField(key, e.target.value)}
            />
          </label>
        ))}

{/* تحديد نوع المقال */}
<label>
  <strong>نوع المقال</strong>

  <select
    style={fieldStyle}
    value={article.article_type}
    onChange={e => updateField('article_type', e.target.value)}
  >
    <option value="general">مقال طبي عام</option>
    <option value="neuro">مقال مخ وأعصاب</option>
  </select>
</label>

{/* التخصصات المرتبطة بالمقال */}
<div style={{
  background: '#f0f9ff',
  border: '1px solid #bae6fd',
  padding: '18px',
  borderRadius: '12px'
}}>
  <h3 style={{ marginTop: 0 }}>
    🩺 تخصصات الأطباء المرتبطة بالمقال
  </h3>

  <p style={{ color: '#64748b', fontSize: '14px' }}>
    اختر تخصصًا أو تخصصين ليظهر للمرضى زر استعراض أطبائهما
    في نهاية المقال.
  </p>

  
{[
  'أسنان',
  'أطفال وحديثي الولادة',
  'أنف وأذن وحنجرة',
  'باطنة',
  'تغذية علاجية',
  'جراحة أطفال',
  'جراحة أوعية دموية',
  'جراحة أورام',
  'جراحة تجميل',
  'جراحة سمنة ونحافة',
  'عظام',
  'جراحة قلب وصدر',
  'جراحة مخ وأعصاب',
  'جراحة مسالك بولية',
  'جلدية',
  'جهاز هضمي وكبد',
  'حساسية ومناعة',
  'رمد',
  'روماتيزم',
  'ذكورة وعقم',
  'علاج طبيعي',
  'غدد صماء وسكري',
  'جراحة عامه',
  'امراض دم',
  'قلب وأوعية دموية',
  'مخ وأعصاب',
  'نسا وتوليد',
  'تخاطب',
  'كلى',
  'جراحة عمود فقري',
  'صدر',
  'نفسي أطفال',
  'نفسي',
  'علاج الألم',
  'أشعة',
  'تحاليل'
].map(specialty => {
    const selected = article.related_specialties.includes(specialty);

    return (
      <label
        key={specialty}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '10px',
          cursor: 'pointer'
        }}
      >
        <input
          type="checkbox"
          checked={selected}
          onChange={() => {
            const current = article.related_specialties || [];

            if (selected) {
              updateField(
                'related_specialties',
                current.filter(item => item !== specialty)
              );
            } else if (current.length < 2) {
              updateField(
                'related_specialties',
                [...current, specialty]
              );
            } else {
              alert('يمكن اختيار تخصصين فقط لكل مقال');
            }
          }}
        />

        {specialty}
      </label>
    );
  })}

  <p style={{ color: '#0284c7', fontWeight: 'bold' }}>
    تم اختيار {article.related_specialties.length} من 2
  </p>
</div>

        {[
          ['summary', 'ملخص المقال'],
          ['content', 'محتوى المقال الطبي'],
          ['sources', 'المصادر العلمية'],
          ['seo_description', 'وصف SEO']
        ].map(([key, label]) => (
          <label key={key}>
            <strong>{label}</strong>
            <textarea
              rows={key === 'content' ? 12 : 3}
              style={fieldStyle}
              value={article[key]}
              onChange={e => updateField(key, e.target.value)}
            />
          </label>
        ))}

{/* 📸 اختيار صورة المقال */}
<div>
  <label
    htmlFor="article-image"
    style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}
  >
    📸 صورة المقال
  </label>

  <input
    id="article-image"
    type="file"
    accept="image/jpeg,image/png,image/webp"
    onChange={(e) => {
      const file = e.target.files?.[0];

      if (!file) {
        setSelectedImage(null);
        return;
      }

      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        alert('اختر صورة JPG أو PNG أو WebP');
        e.target.value = '';
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert('حجم الصورة يجب ألا يتجاوز 5 ميجابايت');
        e.target.value = '';
        return;
      }

      setSelectedImage(file);
    }}
    style={fieldStyle}
  />

  {selectedImage && (
    <p style={{ color: '#16a34a', fontSize: '14px' }}>
      ✅ تم اختيار الصورة: {selectedImage.name}
    </p>
  )}
  {imagePreview && (
  <div style={{ marginTop: '15px' }}>
    <p style={{ fontWeight: 'bold' }}>معاينة صورة المقال:</p>

    <img
      src={imagePreview}
      alt="معاينة صورة المقال"
      style={{
        width: '100%',
        maxWidth: '450px',
        maxHeight: '280px',
        objectFit: 'cover',
        borderRadius: '12px',
        border: '1px solid #e2e8f0'
      }}
    />
  </div>
)}
</div>

{/* 📰 معاينة المقال قبل النشر */}
<details style={{
  background: '#f8fafc',
  border: '1px solid #cbd5e1',
  borderRadius: '12px',
  padding: '20px',
  marginTop: '15px'
}}>
  <summary style={{
    cursor: 'pointer',
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#0284c7'
  }}>
    👁️ معاينة المقال قبل النشر
  </summary>

  <div style={{
    background: '#fff',
    padding: '25px',
    marginTop: '20px',
    borderRadius: '12px',
    lineHeight: '1.9'
  }}>
    {article.specialty && (
      <p style={{ color: '#0284c7', fontWeight: 'bold' }}>
        {article.specialty}
      </p>
    )}

    <h1 style={{ color: '#0f172a', fontSize: '28px' }}>
      {article.title || 'عنوان المقال سيظهر هنا'}
    </h1>

    <p style={{ color: '#64748b', fontSize: '17px' }}>
      {article.summary || 'ملخص المقال سيظهر هنا'}
    </p>

    {imagePreview && (
      <img
        src={imagePreview}
        alt="صورة المقال"
        style={{
          width: '100%',
          maxHeight: '350px',
          objectFit: 'cover',
          borderRadius: '12px',
          marginBottom: '20px'
        }}
      />
    )}

    <div style={{
      whiteSpace: 'pre-wrap',
      color: '#334155',
      fontSize: '17px'
    }}>
      {article.content || 'محتوى المقال سيظهر هنا'}
    </div>

    {article.author_name && (
      <p><strong>الكاتب:</strong> {article.author_name}</p>
    )}

    {article.reviewer_name && (
      <p><strong>المراجع الطبي:</strong> {article.reviewer_name}</p>
    )}
  </div>
</details>

        <label>
          <strong>حالة المقال</strong>
          <select
            style={fieldStyle}
            value={article.status}
            onChange={e => updateField('status', e.target.value)}
          >
            <option value="draft">مسودة</option>
            <option value="published">منشور</option>
          </select>
        </label>

        <button
  type="button"
  onClick={handleSaveArticle}
          style={{
            padding: '14px',
            background: '#0284c7',
            border: 'none',
            borderRadius: '10px',
            color: 'white',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
         💾 حفظ المقال / نشر المقال
        </button>
      </div>
      <div style={{
  background: '#fff',
  padding: '20px',
  borderRadius: '12px',
  marginBottom: '25px'
}}>
  <h3>📚 المقالات الموجودة</h3>

  {loadingArticles ? (
    <p>جاري تحميل المقالات...</p>
  ) : articlesList.length === 0 ? (
    <p>لا توجد مقالات حتى الآن.</p>
  ) : (
    <div style={{ overflowX: 'auto' }}>

<table style={{ width: '100%', borderCollapse: 'collapse' }}>
  <thead>
    <tr>
      <th style={{ padding: '10px', textAlign: 'right' }}>
        العنوان
      </th>
      <th style={{ padding: '10px', textAlign: 'right' }}>
        الحالة
      </th>
      <th style={{ padding: '10px', textAlign: 'right' }}>
        الإجراء
      </th>
    </tr>
  </thead>

  <tbody>
    {articlesList.map(item => (
      <tr key={item.id}>
        <td style={{
          padding: '10px',
          borderTop: '1px solid #ddd'
        }}>
          {item.title}
        </td>

        <td style={{
          padding: '10px',
          borderTop: '1px solid #ddd'
        }}>
          {item.status === 'published' ? '✅ منشور' : '📝 مسودة'}
        </td>

        <td style={{
          padding: '10px',
          borderTop: '1px solid #ddd'
        }}>
          <button
            type="button"
            onClick={() => handleEditArticle(item)}
            style={{
              background: '#0284c7',
              color: '#fff',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            ✏️ تعديل
          </button>

          <button
            type="button"
            onClick={() => openFacebookPanel(item)}
            style={{
              background: '#1877f2',
              color: '#fff',
              border: 'none',
              padding: '8px 14px',
              borderRadius: '8px',
              cursor: 'pointer',
              marginRight: '10px'
            }}
          >
            📢 فيسبوك
          </button>

          <button
            type="button"
            onClick={() => handleDeleteArticle(item)}
            style={{
              background: '#dc2626',
              color: '#fff',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '8px',
              cursor: 'pointer',
              marginRight: '10px'
            }}
          >
            🗑️ حذف
          </button>
        </td>
      </tr>
    ))}
  </tbody>
</table>

    </div>
  )}
</div>

{fbArticle && (
  <div style={{
    background: '#eff6ff',
    border: '2px solid #93c5fd',
    borderRadius: '14px',
    padding: '22px',
    marginBottom: '25px'
  }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
      <h3 style={{ margin: 0, color: '#0f172a' }}>📢 نشر / جدولة على فيسبوك: {fbArticle.title}</h3>
      <button
        type="button"
        onClick={() => setFbArticle(null)}
        style={{ background: '#e2e8f0', border: 'none', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer' }}
      >
        إغلاق
      </button>
    </div>

    <div style={{ display: 'grid', gap: '14px' }}>
      <label>
        <strong>اختر الصفحة المستهدفة</strong>
        <select
          style={fieldStyle}
          value={fbTarget}
          onChange={e => {
            const next = e.target.value;
            setFbTarget(next);
            setFbMessage(buildDefaultFbMessage(fbArticle, next));
          }}
        >
          <option value="doctoreg">صفحة موقع دكتور EG</option>
          <option value="clinic">صفحة عيادة د. أيمن عجيب</option>
        </select>
      </label>

      <label>
        <strong>نص المنشور (قابل للتعديل)</strong>
        <textarea
          rows={9}
          style={fieldStyle}
          value={fbMessage}
          onChange={e => setFbMessage(e.target.value)}
        />
      </label>

      <label>
        <strong>موعد الجدولة (اختياري — اتركه فارغًا للنشر الفوري)</strong>
        <input
          type="datetime-local"
          style={fieldStyle}
          value={fbScheduleAt}
          onChange={e => setFbScheduleAt(e.target.value)}
        />
      </label>

      {fbArticle.status !== 'published' && (
        <div style={{
          padding: '10px 14px',
          borderRadius: '10px',
          background: '#fef9c3',
          color: '#854d0e',
          fontWeight: 'bold',
          fontSize: '14px'
        }}>
          ⚠️ هذا المقال ما زال مسودة (draft)؛ يمكنك تشغيل الاختبار فقط، وللنشر الفعلي يجب نشر المقال على الموقع أولًا.
        </div>
      )}

      <label>
        <strong>شكل المنشور على فيسبوك</strong>
        <select
          style={fieldStyle}
          value={fbPostMode}
          onChange={e => setFbPostMode(e.target.value)}
        >
          <option value="photo">صورة كبيرة + رابط المقال داخل النص (وصول أعلى)</option>
          <option value="link">بطاقة رابط قابلة للضغط مباشرة (زيارات أعلى للموقع)</option>
        </select>
      </label>

      {fbPostMode === 'photo' && (
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={fbIncludeImage}
            disabled={!fbArticle.image_url}
            onChange={e => setFbIncludeImage(e.target.checked)}
          />
          إرفاق صورة المقال {!fbArticle.image_url ? '(لا توجد صورة مرفوعة لهذا المقال بعد)' : ''}
        </label>
      )}

      {fbFeedback && (
        <div style={{
          padding: '12px',
          borderRadius: '10px',
          background: fbFeedback.startsWith('✅') ? '#dcfce7' : '#fee2e2',
          color: fbFeedback.startsWith('✅') ? '#166534' : '#991b1b',
          fontWeight: 'bold'
        }}>
          {fbFeedback}
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        <button
          type="button"
          disabled={fbSubmitting}
          onClick={() => handleFacebookPublish(true)}
          style={{
            background: '#475569',
            color: '#fff',
            border: 'none',
            padding: '12px 18px',
            borderRadius: '10px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          🧪 اختبار بدون نشر
        </button>

        <button
          type="button"
          disabled={fbSubmitting}
          onClick={() => handleFacebookPublish(false)}
          style={{
            background: '#1877f2',
            color: '#fff',
            border: 'none',
            padding: '12px 22px',
            borderRadius: '10px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          {fbSubmitting
            ? 'جاري الإرسال...'
            : (fbScheduleAt ? '🗓️ جدولة المنشور الآن' : '🚀 نشر فوري على فيسبوك')}
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
}