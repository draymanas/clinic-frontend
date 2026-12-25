import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

const usePageSeo = (title, description, path) => {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = title;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    const canonicalUrl = `https://www.doctoreg.online${path}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [title, description, path]);
};

const pageWrapperStyle = {
  direction: 'rtl',
  fontFamily: 'Cairo, sans-serif',
  backgroundColor: '#f8fafc',
  minHeight: 'calc(100vh - 80px)',
  padding: '32px 16px 60px',
  color: '#1e293b',
  lineHeight: 1.85
};

const cardStyle = {
  maxWidth: '900px',
  margin: '0 auto',
  backgroundColor: '#ffffff',
  borderRadius: '20px',
  padding: '32px 26px',
  boxShadow: '0 6px 24px rgba(15, 23, 42, 0.06)',
  border: '1px solid #e2e8f0'
};

const headerBoxStyle = {
  borderBottom: '2px solid #e2e8f0',
  paddingBottom: '18px',
  marginBottom: '24px'
};

const titleStyle = {
  margin: '0 0 8px 0',
  fontSize: '28px',
  fontWeight: '800',
  color: '#0f172a'
};

const sectionTitleStyle = {
  margin: '24px 0 10px 0',
  fontSize: '19px',
  fontWeight: '800',
  color: '#0284c7'
};

const footerNavStyle = {
  marginTop: '32px',
  paddingTop: '18px',
  borderTop: '1px solid #e2e8f0',
  display: 'flex',
  flexWrap: 'wrap',
  gap: '14px',
  justifyContent: 'center'
};

const navLinkStyle = {
  color: '#0284c7',
  textDecoration: 'none',
  fontWeight: '700',
  fontSize: '14px',
  padding: '6px 14px',
  borderRadius: '8px',
  backgroundColor: '#f0f9ff',
  border: '1px solid #bae6fd'
};

// ==========================================
// 1. صفحة من نحن (/about)
// ==========================================
export function AboutPage() {
  usePageSeo(
    'من نحن | دكتور EG',
    'تعرف على منصة دكتور EG، دليلك الطبي لحجز أفضل الأطباء والاستشاريين في مصر أونلاين مجاناً وبكل شفافية.',
    '/about'
  );

  return (
    <div style={pageWrapperStyle}>
      <div style={cardStyle}>
        <div style={headerBoxStyle}>
          <h1 style={titleStyle}>من نحن — منصة دكتور EG</h1>
          <p style={{ margin: 0, color: '#64748b', fontSize: '15px' }}>
            منصتك الطبية الرقمية لحجز أفضل الأطباء والاستشاريين في جميع محافظات مصر بسهولة ومجاناً.
          </p>
        </div>

        <p style={{ fontSize: '16px', marginBottom: '16px' }}>
          <strong>دكتور EG</strong> هي منصة طبية مصرية تهدف إلى ربط المريض بالطبيب المناسب في أسرع وقت وبأعلى درجة من الوضوح والسهولة. نساعد المرضى في العثور على الأطباء والاستشاريين حسب التخصص والمحافظة والمنطقة، مع عرض بيانات العيادة والمواعيد المتاحة وسعر الكشف الفعلي قبل تأكيد الحجز.
        </p>

        <h2 style={sectionTitleStyle}>رسالتنا ورؤيتنا</h2>
        <p style={{ fontSize: '15.5px', marginBottom: '16px' }}>
          نسعى إلى تبسيط رحلة المريض في البحث عن الرعاية الطبية الموثوقة في مصر، وتوفير تجربة حجز مباشرة وشفافة بالكامل — حيث يتم الحجز مجاناً 100% عبر المنصة، ويدفع المريض قيمة الكشف المعتمدة مباشرة داخل العيادة عند الحضور دون أي رسوم إضافية.
        </p>

        <h2 style={sectionTitleStyle}>ماذا تقدم منصة دكتور EG؟</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', margin: '14px 0 22px' }}>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '16px' }}>
            <div style={{ fontWeight: '800', color: '#0f172a', marginBottom: '6px' }}>🩺 دليل طبي شامل</div>
            <p style={{ margin: 0, fontSize: '14px', color: '#475569' }}>
              آلاف الأطباء في مختلف التخصصات الطبية موزعين على القاهرة والجيزة والإسكندرية وجميع المحافظات.
            </p>
          </div>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '16px' }}>
            <div style={{ fontWeight: '800', color: '#0f172a', marginBottom: '6px' }}>📅 حجز مواعيد منظم</div>
            <p style={{ margin: 0, fontSize: '14px', color: '#475569' }}>
              اختيار اليوم والموعد المناسب مع استلام تذكرة حجز فورية وتسجيل الموعد في سجل العيادة.
            </p>
          </div>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '16px' }}>
            <div style={{ fontWeight: '800', color: '#0f172a', marginBottom: '6px' }}>📰 توعية واستشارات طبية</div>
            <p style={{ margin: 0, fontSize: '14px', color: '#475569' }}>
              مقالات طبية موثوقة في قسم "كل يوم معلومة" ومساعد لتوجيه المريض للتخصص المناسب لأعراضه.
            </p>
          </div>
        </div>

        <h2 style={sectionTitleStyle}>تنويه طبي هام</h2>
        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRight: '4px solid #f59e0b', borderRadius: '12px', padding: '14px 16px', fontSize: '14.5px', color: '#78350f' }}>
          المعلومات والمقالات الطبية المنشورة على موقع دكتور EG مخصصة للتوعية والتثقيف الصحي فقط، ولا تُغني بأي حال عن الفحص الطبي المباشر أو استشارة الطبيب المختص لتشخيص الحالة ووصف العلاج المناسب.
        </div>

        <div style={footerNavStyle}>
          <Link to="/" style={navLinkStyle}>🏠 الرئيسية</Link>
          <Link to="/search" style={navLinkStyle}>🔍 تصفح الأطباء</Link>
          <Link to="/contact" style={navLinkStyle}>📞 اتصل بنا</Link>
          <Link to="/privacy-policy" style={navLinkStyle}>🔒 سياسة الخصوصية</Link>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 2. صفحة اتصل بنا (/contact)
// ==========================================
export function ContactPage() {
  usePageSeo(
    'اتصل بنا | دكتور EG',
    'تواصل مع فريق دعم منصة دكتور EG عبر البريد الإلكتروني أو الواتساب أو صفحتنا الرسمية على فيسبوك.',
    '/contact'
  );

  return (
    <div style={pageWrapperStyle}>
      <div style={cardStyle}>
        <div style={headerBoxStyle}>
          <h1 style={titleStyle}>اتصل بنا — دكتور EG</h1>
          <p style={{ margin: 0, color: '#64748b', fontSize: '15px' }}>
            يسعدنا تواصلكم معنا للاستفسارات، دعم المرضى، طلبات انضمام الأطباء، أو طلبات مراجعة وحذف البيانات.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '26px' }}>
          <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '16px', padding: '20px' }}>
            <div style={{ fontSize: '26px', marginBottom: '8px' }}>📧</div>
            <h2 style={{ margin: '0 0 6px', fontSize: '18px', color: '#0f172a' }}>البريد الإلكتروني</h2>
            <p style={{ margin: '0 0 12px', fontSize: '14px', color: '#475569' }}>
              للاستفسارات الرسمية، الشكاوى، وطلبات حذف الحساب والبيانات:
            </p>
            <a
              href="mailto:doctoreg2027@gmail.com"
              style={{ color: '#0284c7', fontWeight: '800', fontSize: '15px', textDecoration: 'none', wordBreak: 'break-all' }}
            >
              doctoreg2027@gmail.com
            </a>
          </div>

          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '16px', padding: '20px' }}>
            <div style={{ fontSize: '26px', marginBottom: '8px' }}>💬</div>
            <h2 style={{ margin: '0 0 6px', fontSize: '18px', color: '#0f172a' }}>واتساب التواصل</h2>
            <p style={{ margin: '0 0 12px', fontSize: '14px', color: '#475569' }}>
              للتواصل المباشر والسريع مع فريق الدعم وإدارة المنصة:
            </p>
            <a
              href="https://wa.me/201147098744"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-block',
                background: '#16a34a',
                color: '#fff',
                padding: '8px 16px',
                borderRadius: '10px',
                textDecoration: 'none',
                fontWeight: '800',
                fontSize: '14px'
              }}
            >
              واتساب: 01147098744
            </a>
          </div>

          <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '16px', padding: '20px' }}>
            <div style={{ fontSize: '26px', marginBottom: '8px' }}>📘</div>
            <h2 style={{ margin: '0 0 6px', fontSize: '18px', color: '#0f172a' }}>صفحة فيسبوك الرسمية</h2>
            <p style={{ margin: '0 0 12px', fontSize: '14px', color: '#475569' }}>
              تابع أحدث المقالات والأطباء المنضمين وتواصل معنا عبر فيسبوك:
            </p>
            <a
              href="https://www.facebook.com/profile.php?id=100094321389110"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-block',
                background: '#1d4ed8',
                color: '#fff',
                padding: '8px 16px',
                borderRadius: '10px',
                textDecoration: 'none',
                fontWeight: '800',
                fontSize: '14px'
              }}
            >
              زيارة صفحة فيسبوك
            </a>
          </div>
        </div>

        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '18px' }}>
          <h3 style={{ margin: '0 0 8px', fontSize: '16px', color: '#0f172a' }}>روابط تهمك:</h3>
          <p style={{ margin: 0, fontSize: '14.5px', color: '#475569' }}>
            إذا كنت طبيباً وترغب في تسجيل عيادتك مجاناً، يمكنك التقديم مباشرة من صفحة{' '}
            <Link to="/join" style={{ color: '#0284c7', fontWeight: '700' }}>انضمام طبيب</Link>.
            وإذا كنت مريضاً وتبحث عن التخصص المناسب لأعراضك، يمكنك استخدام صفحة{' '}
            <Link to="/symptoms" style={{ color: '#0284c7', fontWeight: '700' }}>الاستشارات الطبية</Link>.
          </p>
        </div>

        <div style={footerNavStyle}>
          <Link to="/" style={navLinkStyle}>🏠 الرئيسية</Link>
          <Link to="/about" style={navLinkStyle}>ℹ️ من نحن</Link>
          <Link to="/privacy-policy" style={navLinkStyle}>🔒 سياسة الخصوصية</Link>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 3. صفحة سياسة الخصوصية (/privacy-policy)
// ==========================================
export function PrivacyPolicyPage() {
  usePageSeo(
    'سياسة الخصوصية | دكتور EG',
    'سياسة الخصوصية لمنصة دكتور EG: كيفية جمع البيانات واستخدامها وحمايتها وآلية طلب حذف الحساب والبيانات.',
    '/privacy-policy'
  );

  return (
    <div style={pageWrapperStyle}>
      <div style={cardStyle}>
        <div style={headerBoxStyle}>
          <h1 style={titleStyle}>سياسة الخصوصية — دكتور EG</h1>
          <p style={{ margin: 0, color: '#64748b', fontSize: '14.5px', fontWeight: '700' }}>
            تاريخ التحديث: 1 يناير 2027
          </p>
        </div>

        <p style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', marginBottom: '20px' }}>
          نحن في منصة دكتور، نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية.
        </p>

        <h2 style={sectionTitleStyle}>1. البيانات التي نجمعها:</h2>
        <ul style={{ paddingRight: '20px', margin: '0 0 18px', fontSize: '15.5px' }}>
          <li><strong>البيانات الشخصية:</strong> الاسم ورقم الهاتف.</li>
          <li><strong>بيانات الحجز:</strong> المواعيد والتخصصات المطلوبة لتسهيل عملية الحجز.</li>
        </ul>

        <h2 style={sectionTitleStyle}>2. كيف نستخدم بياناتك:</h2>
        <p style={{ fontSize: '15.5px', marginBottom: '18px' }}>
          نستخدم البيانات فقط لتسهيل عملية الحجز بين المريض والطبيب، ولتحسين تجربة المستخدم على الموقع.
        </p>

        <h2 style={sectionTitleStyle}>3. مشاركة البيانات:</h2>
        <p style={{ fontSize: '15.5px', marginBottom: '18px' }}>
          لا نقوم ببيع أو مشاركة بياناتك الشخصية مع أي جهات خارجية لأغراض إعلانية.
        </p>

        <h2 style={sectionTitleStyle}>4. طلب حذف الحساب والبيانات (Account Deletion):</h2>
        <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '14px', padding: '16px 18px', marginBottom: '18px', fontSize: '15px' }}>
          <p style={{ marginTop: 0 }}>
            نحن نوفر للمستخدمين الحق في حذف بياناتهم في أي وقت. لطلب حذف حسابك أو بياناتك المسجلة لدينا (الاسم ورقم الهاتف)، يرجى اتباع الخطوات التالية:
          </p>
          <ul style={{ paddingRight: '20px', margin: 0 }}>
            <li>
              قم بإرسال رسالة بريد إلكتروني إلى:{' '}
              <a href="mailto:doctoreg2027@gmail.com" style={{ color: '#0284c7', fontWeight: '800' }}>
                doctoreg2027@gmail.com
              </a>
            </li>
            <li>يجب أن تتضمن الرسالة: <strong>(الاسم المستخدم ورقم الموبايل)</strong>.</li>
            <li>سيتم مراجعة طلبك وحذف كافة بياناتك من سجلاتنا نهائياً خلال <strong>48 ساعة</strong> من تاريخ استلام الطلب.</li>
          </ul>
        </div>

        <h2 style={sectionTitleStyle}>5. تواصل معنا:</h2>
        <p style={{ fontSize: '15.5px', marginBottom: '10px' }}>
          إذا كان لديك أي استفسار، يمكنك مراسلتنا والتواصل معنا عبر:
        </p>
        <ul style={{ paddingRight: '20px', margin: 0, fontSize: '15px' }}>
          <li>
            <strong>البريد الإلكتروني:</strong>{' '}
            <a href="mailto:doctoreg2027@gmail.com" style={{ color: '#0284c7', fontWeight: '700' }}>
              doctoreg2027@gmail.com
            </a>
          </li>
          <li>
            <strong>واتساب التواصل:</strong>{' '}
            <a href="https://wa.me/201147098744" target="_blank" rel="noopener noreferrer" style={{ color: '#16a34a', fontWeight: '700' }}>
              01147098744
            </a>
          </li>
          <li>
            <strong>صفحة فيسبوك:</strong>{' '}
            <a href="https://www.facebook.com/profile.php?id=100094321389110" target="_blank" rel="noopener noreferrer" style={{ color: '#1d4ed8', fontWeight: '700' }}>
              زيارة الصفحة الرسمية على فيسبوك
            </a>
          </li>
        </ul>

        <div style={footerNavStyle}>
          <Link to="/" style={navLinkStyle}>🏠 الرئيسية</Link>
          <Link to="/about" style={navLinkStyle}>ℹ️ من نحن</Link>
          <Link to="/contact" style={navLinkStyle}>📞 اتصل بنا</Link>
        </div>
      </div>
    </div>
  );
}