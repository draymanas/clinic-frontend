// App.js

import React, { useState, useEffect, lazy, Suspense } from 'react';
import ScrollToTop from './ScrollToTop';
import { Helmet } from 'react-helmet';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useNavigate,
  useLocation,
  Navigate
} from 'react-router-dom';
import MedicalArticles from './MedicalArticles';
import { FaBell, FaCheck } from 'react-icons/fa';
import AdminArticles from './AdminArticles';
import { requestForToken, onMessageListener } from './firebase';
import MedicalArticleDetails from './MedicalArticleDetails';
import HomePage from './HomePage';
import PediatricHydrocephalus from './PediatricHydrocephalus';
import SearchPage from './SearchPage';
import DirectBooking from './DirectBooking';
import { AboutPage, ContactPage, PrivacyPolicyPage } from './InfoPages';
// =====================================================
// تحميل الصفحات عند الحاجة فقط - React Lazy Loading
// =====================================================

const DoctorDashboard = lazy(() => import('./DoctorDashboard'));

const AymanProfile = lazy(() => import('./AymanProfile'));

const ServiceDetails = lazy(() => import('./ServiceDetails'));

const QandA = lazy(() => import('./QandA'));

const NotificationPage = lazy(() => import('./NotificationPage'));

const SymptomsPage = lazy(() => import('./SymptomsPage'));

// --- 1. الثوابت العامة ---
const egyptLocations = {
    // ... (احتفظ بالثوابت هنا إذا لم تنقلها إلى ملف منفصل)
    "القاهرة": ["مدينة نصر", "مصر الجديدة", "المعادي", "وسط البلد", "حلوان", "شبرا", "التجمع الخامس", "التجمع الأول", "الزمالك", "المقطم", "عين شمس", "السلام", "المرج", "الزيتون", "حدائق القبة", "روض الفرج"],
    "الجيزة": [
    "الدقي",
    "المهندسين",
    "العجوزة",
    "6 أكتوبر",
    "حدائق أكتوبر",
    "الشيخ زايد",
    "الهرم",
    "حدائق الأهرام",
    "فيصل",
    "ميدان الجيزة",
    "بولاق الدكرور",
    "إمبابة",
    "العمرانية",
    "البدرشين",
    "الصف",
    "أبو النمرس",
    "الحوامدية",
    "كرداسة",
    "أوسيم"
],"الإسكندرية": ["سموحة", "سيدي جابر", "محرم بك", "المنتزه", "لوران", "سيدي بشر", "العصافرة", "ميامي", "العجمي", "الدخيلة", "الورديان"],
    "القليوبية": ["بنها", "شبرا الخيمة", "قليوب", "قها", "الخانكة", "العبور", "كفر شكر", "شبين القناطر", "طوخ"],
    "الشرقية": ["الزقازيق", "العاشر من رمضان", "بلبيس", "منيا القمح", "أبو كبير", "فاقوس", "ههيا", "ديرب نجم", "الحسينية"],
    "الدقهلية": ["المنصورة", "طلخا", "ميت غمر", "دكرنس", "بلقاس", "شربين", "أجا", "المنزلة", "السنبلاوين"],
    "الغربية": ["طنطا", "المحلة الكبرى", "كفر الزيات", "زفتى", "بسيون", "قطور", "سمنود"],
    "المنوفية": ["شبين الكوم", "السادات", "منوف", "أشمون", "الباجور", "قويسنا", "تلا", "بركة السبع"],
    "البحيرة": ["دمنهور", "كفر الدوار", "إدكو", "رشيد", "أبو حمص", "الدلنجات", "حوش عيسى", "إيتاي البارود", "كوم حمادة"],
    "كفر الشيخ": ["كفر الشيخ", "دسوق", "فوه", "مطوبس", "سيدي سالم", "بيلا", "الرياض"],
    "الفيوم": ["الفيوم", "سنورس", "إطسا", "طامية", "يوسف الصديق", "إبشواي"],
    "بني سويف": ["بني سويف", "الواسطى", "ناصر", "إهناسيا", "ببا", "الفشن", "سمسطا"],
    "المنيا": ["المنيا", "ملوي", "مغاغة", "بني مزار", "مطاي", "سمالوط", "دير مواس", "أبو قرقاص"],
    "أسيوط": ["أسيوط", "ديروط", "منفلوط", "القوصية", "أبنوب", "أبو تيج", "البداري", "ساحل سليم"],
    "سوهاج": ["سوهاج", "طهطا", "جرجا", "أخميم", "المراغة", "جهينة", "البلينا", "دار السلام"],
    "قنا": ["قنا", "قفط", "قوص", "نجع حمادي", "دشنا", "أبو تشت", "الوقف"],
    "الأقصر": ["الأقصر", "البياضية", "القرنة", "الزينية", "إسنا", "أرمنت"],
    "أسوان": ["أسوان", "كوم أمبو", "إدفو", "دراو", "أبو سمبل"],
    "البحر الأحمر": ["الغردقة", "سفاجا", "القصير", "مرسى علم", "رأس غارب"],
    "جنوب سيناء": ["شرم الشيخ", "دهب", "نويبع", "طابا", "رأس سدر", "أبو زنيمة"],
    "شمال سيناء": ["العريش", "الشيخ زويد", "رفح", "بئر العبد"],
    "مطروح": ["مرسى مطروح", "الحمام", "العلمين", "الضبعة", "السلوم", "سيوة"],
    "الوادي الجديد": ["الخارجة", "الداخلة", "الفرافرة", "باريس"]
};

const normalizeArabicText = (text) => {
  return String(text || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[ىئ]/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
};

const matchesArabicSearch = (target, query) => {
  const cleanQuery = normalizeArabicText(query).replace(/^(دكتور|د\.?)\s+/, '');
  if (!cleanQuery) return true;
  const cleanTarget = normalizeArabicText(target);
  return cleanQuery.split(' ').filter(Boolean).every(word => cleanTarget.includes(word));
};

const medicalSpecialties = [
  "الكل", "أسنان", "أطفال وحديثي الولادة", "أنف وأذن وحنجرة", "باطنة", "تغذية علاجية",
  "جراحة أطفال", "جراحة أوعية دموية", "جراحة أورام", "جراحة تجميل", "جراحة سمنة ونحافة",
  "عظام", "جراحة قلب وصدر", "جراحة مخ وأعصاب", "جراحة مسالك بولية", "جلدية",
  "جهاز هضمي وكبد", "حساسية ومناعة", "رمد", "روماتيزم", "ذكورة وعقم", "علاج طبيعي", "غدد صماء وسكري",
  "جراحة عامه","امراض دم","قلب وأوعية دموية", "مخ وأعصاب", "نسا وتوليد", "تخاطب", "كلى", "جراحة عمود فقري", "صدر", "نفسي أطفال", "نفسي"
];


const inputStyle = { padding: '12px', borderRadius: '8px', border: '1px solid #ddd', width: '100%', boxSizing: 'border-box' };

const getOptimizedImage = (url) => {
  if (!url) return null;
  // تحسين صور كلاودينري أوتوماتيكياً لأقصى سرعة وخفة
  if (url.includes('cloudinary.com')) {
    return url.replace('/image/upload/', '/image/upload/w_200,h_200,c_fill,f_auto,q_auto/');
  }
  return url;
};
const getNextDateForDay = (dayName) => {
    const daysMap = { "الأحد": 0, "الاثنين": 1, "الثلاثاء": 2, "الأربعاء": 3, "الخميس": 4, "الجمعة": 5, "السبت": 6 };
    const targetDay = daysMap[dayName];
    const today = new Date();
    let daysToAdd = (targetDay + 7 - today.getDay()) % 7;
    if (daysToAdd === 0) daysToAdd = 7; 
    const resultDate = new Date(today);
    resultDate.setDate(today.getDate() + daysToAdd);
    return resultDate.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
};

// ... (DoctorRegister, AdminPage, AccountingPage تبقى كما هي أو تنقل لملفاتها الخاصة)

// مكون تسجيل الدكتور (DoctorRegister)
function DoctorRegister() {
    
    const [newDoc, setNewDoc] = useState({
    name: '',
    mobile: '',
    specialty: '',
    additional_specialty: '',
    bio: '',
    fee: '',
    address: '',
    personal_mobile: '',
    title: '',
    city: '',
    area: '',
    password: ''
});const [scheduleDetails, setScheduleDetails] = useState({});
    const [selectedFile, setSelectedFile] = useState(null);
    const weekDays = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
   const hoursArr = Array.from({ length: 12 }, (_, i) => i + 1);
const minutesArr = ["00", "30"];
const periodsArr = ["مساءً", "صباحاً"];

    const handleTimeChange = (day, field, value) => {
        setScheduleDetails(prev => ({ ...prev, [day]: { ...prev[day], [field]: value } }));
    };

    const handleRegister = async () => {
      const availabilityString = weekDays.map(day => {
    const d = scheduleDetails[day];

    if (d?.startH && d?.endH) {
        return `${day} (${d.startH}:${d.startM ?? '00'} ${d.startP || 'مساءً'} إلى ${d.endH}:${d.endM ?? '00'} ${d.endP || 'مساءً'})`;
    }

    return null;
}).filter(Boolean).join(' - ');

       const cleanRegDigits = (v) =>
            String(v || '')
                .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF\u00A0]/g, '')
                .trim()
                .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
                .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06F0));

        const cleanRegPhone = (v) => {
            let digits = cleanRegDigits(v).replace(/\D/g, '');
            if (digits.startsWith('0020')) digits = '0' + digits.slice(4);
            else if (digits.startsWith('20') && digits.length >= 12) digits = '0' + digits.slice(2);
            else if (digits.length === 10 && digits.startsWith('1')) digits = '0' + digits;
            return digits;
        };

        const formData = new FormData();
        formData.append('name', String(newDoc.name || '').trim());
        formData.append('mobile', cleanRegPhone(newDoc.mobile));
        formData.append('specialty', newDoc.specialty);
        formData.append(
    'additional_specialty',
    newDoc.additional_specialty || ''
);
        formData.append('bio', newDoc.bio)
        formData.append('fee', newDoc.fee);
        formData.append('address', newDoc.address);
        formData.append('personal_mobile', cleanRegPhone(newDoc.personal_mobile));
        formData.append('title', newDoc.title);
        formData.append('city', newDoc.city);
        formData.append('area', newDoc.area);
        formData.append('availability', availabilityString);
        const cleanPass = cleanRegDigits(newDoc.password).trim();
        const finalPassword = cleanPass === '' ? '1234' : cleanPass;
        formData.append('password', finalPassword);
        if (selectedFile) formData.append('image', selectedFile);

        const res = await fetch('https://www.doctoreg.online/backend/register-doctor', {
            method: 'POST',
            body: formData,
        });
        if (res.ok) {
            alert("✅ تم إرسال بياناتك وصورتك بنجاح !");
            window.fbq('track', 'CompleteRegistration');
        }
    };

    return (
        <div style={{ maxWidth: '850px', margin: '30px auto', padding: '30px', direction: 'rtl', backgroundColor: '#fff', borderRadius: '20px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' }}>
           <Helmet>
                <title>انضم مجاناً كطبيب في منصة دكتور EG | عزز ظهور عيادتك على جوجل</title>
                <meta
                    name="description"
                    content="أنشئ صفحتك الطبية مجاناً في منصة دكتور EG، واستقبل حجوزات مرضاك بسهولة مع تنظيم مواعيد العيادة وظهور أقوى في نتائج البحث."
                />
                <link rel="canonical" href="https://www.doctoreg.online/join" />
                <meta property="og:type" content="website" />
                <meta property="og:title" content="دكتور.. خلّي اسمك ظاهر أكثر على جوجل! انضم مجاناً إلى دكتور EG" />
                <meta
                    property="og:description"
                    content="أنشئ صفحتك الطبية مجاناً في منصة دكتور EG، واستقبل حجوزات مرضاك بسهولة مع تنظيم مواعيد العيادة وظهور أقوى في نتائج البحث."
                />
                <meta property="og:url" content="https://www.doctoreg.online/join" />
                <meta property="og:image" content="https://www.doctoreg.online/join-doctors-card.jpg" />
            </Helmet>
           <div
                style={{
                    background: 'linear-gradient(135deg, #0f4c81 0%, #1a73e8 100%)',
                    borderRadius: '18px',
                    padding: '28px 22px',
                    color: '#fff',
                    marginBottom: '26px',
                    boxShadow: '0 8px 24px rgba(26, 115, 232, 0.18)',
                    textAlign: 'center'
                }}
            >
                <div
                    style={{
                        display: 'inline-block',
                        backgroundColor: '#27ae60',
                        color: '#fff',
                        padding: '6px 16px',
                        borderRadius: '50px',
                        fontSize: '13px',
                        fontWeight: 'bold',
                        marginBottom: '12px'
                    }}
                >
                    ✨ اشترك مجانًا
                </div>

                <h2
                    style={{
                        margin: '0 0 10px 0',
                        fontSize: '26px',
                        fontWeight: 'bold',
                        color: '#fff'
                    }}
                >
                    أهلاً بيك في DoctorEg
                </h2>

                <p
                    style={{
                        margin: '0 auto 22px auto',
                        maxWidth: '620px',
                        fontSize: '15px',
                        lineHeight: '1.8',
                        color: '#eaf4ff'
                    }}
                >
                    ابدأ في إنشاء صفحتك الطبية، وعزز ظهور عيادتك على الإنترنت، واستقبل حجوزات مرضاك بسهولة.
                </p>

                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
                        gap: '12px',
                        marginBottom: '20px'
                    }}
                >
                    <div
                        style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.14)',
                            border: '1px solid rgba(255, 255, 255, 0.25)',
                            borderRadius: '12px',
                            padding: '14px 12px',
                            fontWeight: 'bold',
                            fontSize: '14px'
                        }}
                    >
                        🩺 صفحة طبية خاصة بك
                    </div>

                    <div
                        style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.14)',
                            border: '1px solid rgba(255, 255, 255, 0.25)',
                            borderRadius: '12px',
                            padding: '14px 12px',
                            fontWeight: 'bold',
                            fontSize: '14px'
                        }}
                    >
                        📅 تنظيم وحجز المواعيد
                    </div>

                    <div
                        style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.14)',
                            border: '1px solid rgba(255, 255, 255, 0.25)',
                            borderRadius: '12px',
                            padding: '14px 12px',
                            fontWeight: 'bold',
                            fontSize: '14px'
                        }}
                    >
                        📢 فرص ترويجية وتسويقية
                    </div>
                </div>

                <div
                    style={{
                        display: 'inline-block',
                        backgroundColor: '#fff',
                        color: '#0f4c81',
                        padding: '8px 20px',
                        borderRadius: '10px',
                        fontWeight: 'bold',
                        fontSize: '14px'
                    }}
                >
                    👇 التسجيل مجاني.. ابدأ الآن
                </div>
            </div>
            <div style={{ display: 'grid', gap: '15px' }}>
                <input placeholder="الاسم الكامل" onChange={e => setNewDoc({...newDoc, name: e.target.value})} style={inputStyle} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <select onChange={e => setNewDoc({...newDoc, title: e.target.value})} style={inputStyle}>
                        <option value="">اللقب المهني</option>
                        <option value="أخصائي">أخصائي</option><option value="استشاري">استشاري</option><option value="أستاذ دكتور">أستاذ دكتور</option>
                    </select>
                   {/* التخصص الأساسي */}
<select
    value={newDoc.specialty}
    onChange={e => setNewDoc({
        ...newDoc,
        specialty: e.target.value,
        additional_specialty:
            e.target.value === newDoc.additional_specialty
                ? ''
                : newDoc.additional_specialty
    })}
    style={inputStyle}
>
    <option value="">التخصص الطبي الأساسي</option>
    {medicalSpecialties
        .filter(s => s !== "الكل")
        .map(s => (
            <option key={s} value={s}>{s}</option>
        ))}
</select>

{/* التخصص الإضافي */}
<select
    value={newDoc.additional_specialty}
    onChange={e => setNewDoc({
        ...newDoc,
        additional_specialty: e.target.value
    })}
    style={inputStyle}
>
    <option value="">التخصص الإضافي (اختياري)</option>
    {medicalSpecialties
        .filter(s =>
            s !== "الكل" &&
            s !== newDoc.specialty
        )
        .map(s => (
            <option key={s} value={s}>{s}</option>
        ))}
</select>
                    <textarea 
                        placeholder="نبذة مختصرة عنك (الخبرات، الشهادات، إلخ...)" 
                        onChange={e => setNewDoc({...newDoc, bio: e.target.value})} 
                        style={{...inputStyle, height: '80px', resize: 'none'}} 
                    />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
    <select
        value={newDoc.city}
        onChange={e => setNewDoc({ ...newDoc, city: e.target.value, area: '' })}
        style={inputStyle}
    >
        <option value="">المحافظة</option>
        {Object.keys(egyptLocations).map(g => (
            <option key={g} value={g}>{g}</option>
        ))}
    </select>

    <select
        value={newDoc.area}
        onChange={e => setNewDoc({ ...newDoc, area: e.target.value })}
        disabled={!newDoc.city}
        style={inputStyle}
    >
        <option value="">المدينة/المنطقة</option>
        {newDoc.city && egyptLocations[newDoc.city]?.map(a => (
            <option key={a} value={a}>{a}</option>
        ))}
    </select>
</div>

<input
    type="text"
    placeholder="العنوان التفصيلي للعيادة (الشارع، رقم العقار، الدور، علامة مميزة)"
    value={newDoc.address}
    onChange={e => setNewDoc({ ...newDoc, address: e.target.value })}
    style={inputStyle}
/>
<div style={{ backgroundColor: '#f9f9f9', padding: '15px', borderRadius: '8px', border: '1px solid #eee' }}>
    <h3 style={{ fontSize: '16px', color: '#007bff', marginTop: 0, marginBottom: '15px' }}>
        📅 مواعيد العيادة:
    </h3>

    {weekDays.map((day) => {
        const d = scheduleDetails[day] || {};

        return (
            <div
                key={day}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '12px',
                    borderBottom: '1px solid #eee',
                    paddingBottom: '5px',
                    flexWrap: 'wrap'
                }}
            >
                <span style={{ minWidth: '60px', fontWeight: 'bold' }}>
                    {day}
                </span>

                {/* ساعة البداية */}
                <select
                    onChange={(e) => handleTimeChange(day, 'startH', e.target.value)}
                    value={d.startH || ''}
                >
                    <option value="">ساعة</option>
                    {hoursArr.map(h => (
                        <option key={h} value={h}>{h}</option>
                    ))}
                </select>

                {/* دقائق البداية */}
                <select
                    onChange={(e) => handleTimeChange(day, 'startM', e.target.value)}
                    value={d.startM ?? '00'}
                >
                    {minutesArr.map(m => (
                        <option key={m} value={m}>{m}</option>
                    ))}
                </select>

                {/* الفترة الصباحية أو المسائية للبداية */}
                <select
                    onChange={(e) => handleTimeChange(day, 'startP', e.target.value)}
                    value={d.startP || 'مساءً'}
                >
                    {periodsArr.map(p => (
                        <option key={p} value={p}>{p}</option>
                    ))}
                </select>

                <span>إلى</span>

                {/* ساعة النهاية */}
                <select
                    onChange={(e) => handleTimeChange(day, 'endH', e.target.value)}
                    value={d.endH || ''}
                >
                    <option value="">ساعة</option>
                    {hoursArr.map(h => (
                        <option key={h} value={h}>{h}</option>
                    ))}
                </select>

                {/* دقائق النهاية */}
                <select
                    onChange={(e) => handleTimeChange(day, 'endM', e.target.value)}
                    value={d.endM ?? '00'}
                >
                    {minutesArr.map(m => (
                        <option key={m} value={m}>{m}</option>
                    ))}
                </select>

                {/* الفترة الصباحية أو المسائية للنهاية */}
                <select
                    onChange={(e) => handleTimeChange(day, 'endP', e.target.value)}
                    value={d.endP || 'مساءً'}
                >
                    {periodsArr.map(p => (
                        <option key={p} value={p}>{p}</option>
                    ))}
                </select>
            </div>
        );
    })}
</div>
                <input placeholder="سعر الكشف" onChange={e => setNewDoc({...newDoc, fee: e.target.value})} style={inputStyle} />
                <input type="file" accept="image/*" onChange={(e) => setSelectedFile(e.target.files[0])} />
                <input placeholder="موبايل الحجز" onChange={e => setNewDoc({...newDoc, mobile: e.target.value})} style={inputStyle} />
                <input placeholder="موبايل شخصي (للتواصل)" onChange={e => setNewDoc({...newDoc, personal_mobile: e.target.value})} style={inputStyle} />
                <input placeholder="كلمة المرور" type="password" onChange={e => setNewDoc({...newDoc, password: e.target.value})} style={inputStyle} />
                <button onClick={handleRegister} style={{ padding: '15px', background: '#27ae60', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>إرسال البيانات</button>
            </div>
        </div>
    );
}

// مكون صفحة الإدارة (AdminPage)

// ==========================================
// 🌟 المكون الرئيسي للوحة تحكم الإدارة المطورة (Admin Dashboard)
// ==========================================
function AdminPage({ doctors, appointments, fetchData, adminToken }) {
  // التبويب النشط حالياً: 'doctors' | 'accounting' | 'appointments' | 'notifications' | 'consultations'
  const [activeTab, setActiveTab] = useState('doctors');

  // --- حالات إدارة الأطباء ---
  const [adminSearch, setAdminSearch] = useState('');
  const [adminSpecialty, setAdminSpecialty] = useState('الكل');

  // --- حالات الاستشارات الطبية ---
  const [consultations, setConsultations] = useState([]);
  const ADMIN_API_URL = "https://www.doctoreg.online/backend/api/admin/consultations";
  // ==========================================
// 🩺 حالات تحرير الاستشارة الجديدة
// ==========================================

const [consultationDrafts, setConsultationDrafts] = useState({});

const [savingConsultationId, setSavingConsultationId] = useState(null);

const [consultationFilter, setConsultationFilter] = useState('all');
  // --- حالات الإشعارات ---
  const [notifTarget, setNotifTarget] = useState('all_patients');
  const [selectedDoctorForNotif, setSelectedDoctorForNotif] = useState('');
  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');
  const [isSendingNotif, setIsSendingNotif] = useState(false);

  // جلب الاستشارات
const fetchConsultations = async () => {
  try {
    const response = await fetch(ADMIN_API_URL, {
      headers: {
        Authorization: `Bearer ${adminToken}`
      }
    });

    if (!response.ok) throw new Error("فشل في جلب البيانات");

    const data = await response.json();
    setConsultations(data);
  } catch (error) {
    console.error("Error fetching consultations:", error);
  }
};

useEffect(() => {
  if (adminToken) {
    fetchConsultations();
  }
}, [adminToken]);

const [articleComments, setArticleComments] = useState([]);
const [articleReplyDrafts, setArticleReplyDrafts] = useState({});
const [savingArticleCommentId, setSavingArticleCommentId] = useState(null);

const fetchArticleComments = async () => {
  try {
    const res = await fetch('https://www.doctoreg.online/backend/api/admin/article-comments', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    if (!res.ok) return;
    const data = await res.json();
    if (data.success) setArticleComments(data.comments || []);
  } catch (err) {
    console.error('Error fetching article comments:', err);
  }
};

useEffect(() => {
  if (adminToken) {
    fetchArticleComments();
  }
}, [adminToken]);

const handleSaveArticleCommentReply = async (commentId, replyText) => {
  setSavingArticleCommentId(commentId);
  try {
    const res = await fetch(`https://www.doctoreg.online/backend/api/admin/article-comments/${commentId}/reply`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({ reply: replyText })
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      alert(`⚠️ ${data.error || 'فشل حفظ الرد'}`);
      return;
    }
    setArticleComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, ...data.comment } : c))
    );
    alert('✅ تم حفظ الرد بنجاح');
  } catch (err) {
    alert('❌ حدث خطأ أثناء حفظ الرد');
  } finally {
    setSavingArticleCommentId(null);
  }
};

const handleDeleteArticleComment = async (commentId) => {
  if (!window.confirm('هل أنت متأكد من حذف هذا التعليق نهائياً؟')) return;
  try {
    const res = await fetch(`https://www.doctoreg.online/backend/api/admin/article-comments/${commentId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      alert(`⚠️ ${data.error || 'فشل حذف التعليق'}`);
      return;
    }
    setArticleComments((prev) => prev.filter((c) => c.id !== commentId));
  } catch (err) {
    alert('❌ حدث خطأ أثناء حذف التعليق');
  }
};

// دوال إدارة الأطباء
const handleDelete = async (id) => {
  try {
    const response = await fetch(
      `https://www.doctoreg.online/backend/delete-doctor/${id}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${adminToken}`
        }
      }
    );

    if (!response.ok) throw new Error("فشل حذف الطبيب");

    fetchData();
  } catch (error) {
    console.error("Error deleting doctor:", error);
  }
};

  const handleToggle = async (id, s) => {
    await fetch(`https://www.doctoreg.online/backend/toggle-doctor/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({ status: s })
    });
    fetchData();
  };

const handleSuspendToggle = async (id, nextSuspended) => {
    try {
      const response = await fetch(`https://www.doctoreg.online/backend/toggle-doctor-suspend/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ suspended: nextSuspended })
      });
      if (!response.ok) throw new Error('فشل تحديث حالة التعليق');
      fetchData();
    } catch (err) {
      console.error('Error suspending doctor:', err);
      alert('❌ حدث خطأ أثناء تحديث حالة تعليق الطبيب');
    }
  };

  const handleFeaturedToggle = async (id, currentStatus) => {
    try {
      await fetch(`https://www.doctoreg.online/backend/update-doctor-featured/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ featured: !currentStatus })
      });
      fetchData();
    } catch (err) {
      console.error("Error:", err);
    }
  };

 // ==========================================
// 🔢 تحديث ترتيب ظهور الطبيب
// ==========================================

const handleOrderChange = async (id, newOrder) => {
  try {

    const response = await fetch(
      `https://www.doctoreg.online/backend/update-doctor-order/${id}`,
      {
        method: 'PUT',

        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },

        body: JSON.stringify({
          sort_order:
            newOrder === '' || newOrder === null
              ? 999
              : Number(newOrder)
        })
      }
    );

    if (!response.ok) {
      throw new Error('فشل تحديث ترتيب الطبيب');
    }

    await fetchData();

  } catch (err) {

    console.error('❌ Error updating doctor order:', err);

    alert('حدث خطأ أثناء تحديث ترتيب الطبيب. يرجى المحاولة مرة أخرى.');

  }
};

const handleSendWelcomeWhatsApp = (doctor) => {
  const normalizeEgyptianPhone = (value) => {
    let digits = String(value || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('0020')) digits = digits.slice(2);
    if (digits.startsWith('20')) return digits;
    if (digits.startsWith('0')) return `20${digits.slice(1)}`;
    if (digits.length === 10 && digits.startsWith('1')) return `20${digits}`;
    return digits;
  };

  const isEgyptianMobile = (value) => {
    const digits = String(value || '').replace(/\D/g, '');
    return (
      /^01[0125]\d{8}$/.test(digits) ||
      /^201[0125]\d{8}$/.test(digits) ||
      /^00201[0125]\d{8}$/.test(digits) ||
      /^1[0125]\d{8}$/.test(digits)
    );
  };

  const clinicPhone = doctor?.clinic_whatsapp || doctor?.mobile || '';
  const personalPhone = doctor?.personal_mobile || '';

  // يرسل لرقم العيادة أولاً، ولو كان أرضياً أو فارغاً يتحول تلقائياً للموبايل الشخصي
  const targetRawPhone = isEgyptianMobile(clinicPhone)
    ? clinicPhone
    : isEgyptianMobile(personalPhone)
    ? personalPhone
    : clinicPhone || personalPhone;

  const waPhone = normalizeEgyptianPhone(targetRawPhone);
  if (!waPhone) {
    alert(`لا يوجد رقم موبايل مسجل للطبيب: ${doctor?.name || ''}`);
    return;
  }

  const loginPhone = doctor?.mobile || doctor?.personal_mobile || '';

  const message =
    `مرحباً د. ${doctor?.name || ''} 🌟\n\n` +
    `يسعدنا إبلاغكم بأنه تم قبول وتفعيل حسابكم بنجاح على موقع *دكتور EG* ✅\n\n` +
    `🔐 *بيانات الدخول إلى لوحة التحكم:*\n` +
    `• كود الطبيب: ${doctor?.id}\n` +
    `• رقم الموبايل: ${loginPhone}\n` +
    `• كلمة المرور الافتراضية: 1234 (أو كلمة المرور التي اخترتها عند التسجيل)\n\n` +
    `🌐 *رابط الموقع:*\n` +
    `https://www.doctoreg.online/\n\n` +
    `📲 *رابط تحميل التطبيق على جوجل بلاي:*\n` +
    `https://play.google.com/store/apps/details?id=com.doctorplatform.app&pcampaignid=web_share\n\n` +
    `مع تمنياتنا لكم بدوام التوفيق،\n` +
    `فريق دكتور EG`;

  const waUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
  window.open(waUrl, '_blank', 'noopener,noreferrer');
};

  // الرد على الاستشارة
 // ==========================================
// 🩺 حفظ / نشر استشارة
// ==========================================

const handleAnswerSubmit = async (id, draft) => {

  if (!draft) {
    alert("❌ لم يتم العثور على بيانات الاستشارة.");
    return;
  }

  const answerText = (draft.answer || '').trim();

  if (!answerText) {
    alert("⚠️ من فضلك اكتب الرد الطبي أولاً.");
    return;
  }

  if (draft.status === 'answered' && !draft.specialty) {
    alert("⚠️ من فضلك اختر التخصص المقترح.");
    return;
  }

  if (draft.is_published && !draft.specialty) {
    alert("⚠️ لا يمكن نشر الاستشارة بدون تحديد التخصص.");
    return;
  }

  try {

    setSavingConsultationId(id);

    const response = await fetch(
      `${ADMIN_API_URL}/${id}`,
      {
        method: 'PUT',

       headers: {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${adminToken}`
},

        body: JSON.stringify({

          answer: answerText,

          status: draft.status || 'pending',

          specialty:
            draft.specialty || null,

          doctor_id:
            draft.doctor_id
              ? Number(draft.doctor_id)
              : null,

          service_id:
            draft.service_id || null,

          is_published:
            Boolean(draft.is_published)

        })
      }
    );

    const data = await response.json();

    if (!response.ok) {

      throw new Error(
        data?.error ||
        "فشل تحديث الاستشارة"
      );

    }

    alert(
      draft.is_published
        ? "✅ تم حفظ الرد ونشر الاستشارة للعامة بنجاح."
        : "✅ تم حفظ الاستشارة بنجاح."
    );

    await fetchConsultations();

  } catch (error) {

    console.error(
      "❌ خطأ أثناء حفظ الاستشارة:",
      error
    );

    alert(
      `❌ ${error.message || 'حدث خطأ أثناء الحفظ'}`
    );

  } finally {

    setSavingConsultationId(null);

  }
};

// ==========================================
// ✏️ تحديث بيانات استشارة أثناء التحرير
// ==========================================

const updateConsultationDraft = (id, field, value) => {

  setConsultationDrafts(prev => ({

    ...prev,

    [id]: {

      ...(prev[id] || {}),

      [field]: value

    }

  }));

};

// ==========================================
// 📋 الحصول على بيانات التحرير الحالية
// ==========================================

const getConsultationDraft = (consultation) => {

  return {

    answer:
      consultationDrafts[consultation.id]?.answer
      ??
      consultation.answer
      ??
      '',

    status:
      consultationDrafts[consultation.id]?.status
      ??
      consultation.status
      ??
      'pending',

    specialty:
      consultationDrafts[consultation.id]?.specialty
      ??
      consultation.specialty
      ??
      '',

    doctor_id:
      consultationDrafts[consultation.id]?.doctor_id
      ??
      consultation.doctor_id
      ??
      '',

    service_id:
      consultationDrafts[consultation.id]?.service_id
      ??
      consultation.service_id
      ??
      '',

    is_published:
      consultationDrafts[consultation.id]?.is_published
      ??
      consultation.is_published
      ??
      false

  };

};

  // إرسال الإشعارات من السيرفر
  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!notifTitle.trim() || !notifBody.trim()) {
      alert("يرجى إدخال عنوان الإشعار ونصه");
      return;
    }

    setIsSendingNotif(true);
    try {
      const payload = {
        targetType: notifTarget,
        targetId: notifTarget === 'specific_doctor' ? selectedDoctorForNotif : undefined,
        title: notifTitle,
        body: notifBody
      };

      const res = await fetch("https://www.doctoreg.online/backend/api/send-bulk-notification", {
        method: 'POST',
        headers: {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${adminToken}`
},
        body: JSON.stringify(payload)
      });

      const resData = await res.json();
      if (res.ok) {
        alert(`✅ ${resData.message || 'تم إرسال الإشعار بنجاح!'}`);
        setNotifTitle('');
        setNotifBody('');
      } else {
        alert(`⚠️ ${resData.error || 'فشل إرسال الإشعار'}`);
      }
    } catch (err) {
      console.error(err);
      alert("❌ حدث خطأ أثناء الاتصال بخادم الإشعارات");
    } finally {
      setIsSendingNotif(false);
    }
  };

  // فلترة الأطباء
  const medicalSpecialties = [
    'مخ وأعصاب', 'جراحة مخ وأعصاب', 'عظام', 'باطنة', 'أطفال', 'نساء وتوليد',
    'قلب وأوعية دموية', 'جلدية', 'عيون', 'أنف وأذن وحنجرة', 'مسالك بولية', 'علاج طبيعي'
  ];

const normalizeAdminDigits = (val) =>
  String(val || '')
    .replace(/[٠-٩]/g, (d) => '0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)])
    .replace(/[۰-۹]/g, (d) => '0123456789'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)]);

const normalizeAdminArabic = (val) =>
  String(val || '')
    .toLowerCase()
    .trim()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه');

const normalizeAdminPhone = (val) => {
  let digits = normalizeAdminDigits(val).replace(/\D/g, '');
  if (digits.startsWith('0020')) digits = '0' + digits.slice(4);
  else if (digits.startsWith('20') && digits.length >= 11) digits = '0' + digits.slice(2);
  return digits;
};

const rawAdminSearch = adminSearch.trim();
const searchTextNorm = normalizeAdminArabic(rawAdminSearch);
const searchDigitsRaw = normalizeAdminDigits(rawAdminSearch).replace(/\D/g, '');
const searchPhoneNorm = normalizeAdminPhone(rawAdminSearch);

const filteredAdminDoctors = (doctors || [])
  .filter((d) => {
    const matchSpecialty =
      adminSpecialty === 'الكل' ||
      d.specialty === adminSpecialty ||
      d.additional_specialty === adminSpecialty;

    if (!matchSpecialty) return false;
    if (!rawAdminSearch) return true;

    const docName = String(d.name || '').toLowerCase();
    const docNameNorm = normalizeAdminArabic(d.name);
    const matchName =
      docName.includes(rawAdminSearch.toLowerCase()) ||
      (searchTextNorm && docNameNorm.includes(searchTextNorm));

    const matchId =
      searchDigitsRaw.length > 0 &&
      String(d.id || '') === searchDigitsRaw;

    const clinicRawDigits = normalizeAdminDigits(d.mobile).replace(/\D/g, '');
    const personalRawDigits = normalizeAdminDigits(d.personal_mobile).replace(/\D/g, '');
    const clinicPhoneNorm = normalizeAdminPhone(d.mobile);
    const personalPhoneNorm = normalizeAdminPhone(d.personal_mobile);

    const canMatchPhone =
      searchDigitsRaw.length >= 4 ||
      (searchDigitsRaw.startsWith('0') && searchDigitsRaw.length >= 3);

    const matchPhone =
      canMatchPhone &&
      (
        clinicRawDigits.includes(searchDigitsRaw) ||
        personalRawDigits.includes(searchDigitsRaw) ||
        (searchPhoneNorm && (
          clinicRawDigits.includes(searchPhoneNorm) ||
          personalRawDigits.includes(searchPhoneNorm) ||
          clinicPhoneNorm.includes(searchPhoneNorm) ||
          personalPhoneNorm.includes(searchPhoneNorm)
        ))
      );

    return matchName || matchId || matchPhone;
  })
  .sort((a, b) => {
    if (!searchDigitsRaw) return 0;
    const aExact = String(a.id || '') === searchDigitsRaw ? 1 : 0;
    const bExact = String(b.id || '') === searchDigitsRaw ? 1 : 0;
    return bExact - aExact;
  });

// --- حالات ودالة تسجيل حضور الحجوزات للأدمن ---
  const [appointmentSearch, setAppointmentSearch] = useState('');
  const [appointmentDoctorFilter, setAppointmentDoctorFilter] = useState('الكل');
  const [appointmentStatusFilter, setAppointmentStatusFilter] = useState('الكل');
  const [updatingAppointmentId, setUpdatingAppointmentId] = useState(null);

  const currentAdminDate = new Date();
  const [appointmentMonthFilter, setAppointmentMonthFilter] = useState(currentAdminDate.getMonth() + 1);
  const [appointmentYearFilter, setAppointmentYearFilter] = useState(currentAdminDate.getFullYear());

  const adminMonthNames = [
    'يناير', 'فبراير', 'مارس', 'أبريل',
    'مايو', 'يونيو', 'يوليو', 'أغسطس',
    'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  const getAdminAppointmentDate = (app) => {
    const raw = app?.booking_date || app?.appointment_date;
    if (!raw) return null;
    if (typeof raw === 'string') {
      const pureDateMatch = raw.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (pureDateMatch) {
        const year = Number(pureDateMatch[1]);
        const month = Number(pureDateMatch[2]);
        const day = Number(pureDateMatch[3]);
        return new Date(year, month - 1, day);
      }
    }
    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };

  const appointmentYearOptions = Array.from(
    new Set([
      currentAdminDate.getFullYear(),
      currentAdminDate.getFullYear() + 1,
      2026,
      2025,
      2024,
      ...(appointments || [])
        .map((a) => getAdminAppointmentDate(a)?.getFullYear())
        .filter(Boolean)
    ])
  ).sort((a, b) => b - a);

  const handleUpdateAppointmentStatus = async (appointmentId, newStatus) => {
    setUpdatingAppointmentId(appointmentId);
    try {
      const response = await fetch(
        `https://www.doctoreg.online/backend/update-appointment-status/${appointmentId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`
          },
          body: JSON.stringify({ status: newStatus })
        }
      );

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'فشل تحديث حالة الحجز');
      }

      if (typeof fetchData === 'function') {
        await fetchData();
      }
    } catch (err) {
      console.error('Error updating appointment status:', err);
      alert(`❌ ${err.message || 'حدث خطأ أثناء تحديث حالة الحجز'}`);
    } finally {
      setUpdatingAppointmentId(null);
    }
  };

  const findAppointmentDoctor = (app) =>
    (doctors || []).find(
      (d) =>
        (app.doctor_id && String(d.id) === String(app.doctor_id)) ||
        (!app.doctor_id && app.doctor_name && d.name === app.doctor_name)
    );

  const filteredAdminAppointments = (appointments || []).filter((app) => {
    const searchVal = appointmentSearch.trim().toLowerCase();
    const docInfo = findAppointmentDoctor(app);
    const docSpecialty = docInfo?.specialty || app.specialty || '';
    const docArea = docInfo?.area || docInfo?.city || app.area || '';

    const matchSearch =
      !searchVal ||
      String(app.patient_name || '').toLowerCase().includes(searchVal) ||
      String(app.mobile || '').toLowerCase().includes(searchVal) ||
      String(app.doctor_name || '').toLowerCase().includes(searchVal) ||
      String(docSpecialty).toLowerCase().includes(searchVal) ||
      String(docArea).toLowerCase().includes(searchVal);

    const matchDoctor =
      appointmentDoctorFilter === 'الكل' ||
      String(app.doctor_id) === String(appointmentDoctorFilter);

    const appStatus = String(app.status || 'pending').toLowerCase().trim();
    const normalizedAppStatus = ['completed', 'done', 'تم', 'attended'].includes(appStatus)
      ? 'completed'
      : ['absent', 'no_show', 'no-show', 'غائب'].includes(appStatus)
        ? 'absent'
        : ['cancelled', 'canceled', 'ملغي'].includes(appStatus)
          ? 'cancelled'
          : 'pending';

    const matchStatus =
      appointmentStatusFilter === 'الكل' ||
      normalizedAppStatus === appointmentStatusFilter;

    const appDate = getAdminAppointmentDate(app);
    const matchMonthYear =
      Boolean(appDate) &&
      appDate.getMonth() + 1 === Number(appointmentMonthFilter) &&
      appDate.getFullYear() === Number(appointmentYearFilter);

    return matchSearch && matchDoctor && matchStatus && matchMonthYear;
  });
  // قائمة أزرار القائمة الجانبية بالترتيب المطلوب
  const menuItems = [
    { id: 'doctors', title: 'إدارة الأطباء', icon: '👨‍⚕️' },
    { id: 'accounting', title: 'إدارة الحسابات', icon: '💰' },
    { id: 'appointments', title: 'إدارة الحجوزات', icon: '📅' },
    { id: 'notifications', title: 'الإشعارات', icon: '🔔' },
    { id: 'consultations', title: 'الاستشارات الطبية', icon: '💬' },
    { id: 'articles', title: 'إدارة المقالات', icon: '📰' },
    { id: 'article_comments', title: 'تعليقات المقالات', icon: '🗨️' },
  ];

  return (
    
    <div className="admin-layout" style={{ display: 'flex', minHeight: '100vh', direction: 'rtl', fontFamily: 'Cairo, sans-serif', background: '#f1f5f9' }}>  
<style>{`
@media screen and (max-width: 768px) {

  .admin-layout {
    width: 100vw !important;
    height: 100dvh !important;
    min-height: 100dvh !important;
    box-sizing: border-box;
    overflow-x: auto !important;
    overflow-y: auto !important;
    -webkit-overflow-scrolling: touch;
    touch-action: pan-x pan-y;
    overscroll-behavior-x: contain;
    align-items: stretch;
  }

  .admin-sidebar {
    width: 220px !important;
    min-width: 220px !important;
    flex: 0 0 220px !important;
    box-sizing: border-box;
  }

  .admin-main {
    width: 900px !important;
    min-width: 900px !important;
    flex: 0 0 900px !important;
    box-sizing: border-box;
    overflow: visible !important;
    padding: 20px !important;
  }
}
`}</style>

      {/* 🌟 1. العمود الجانبي (Sidebar) على اليمين */}
      <aside className="admin-sidebar" style={{
        width: '260px',
        backgroundColor: '#1e293b',
        color: '#fff',
        padding: '24px 14px',
        boxShadow: '-4px 0 15px rgba(0,0,0,0.05)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        flexShrink: 0
      }}>
        <div style={{ textAlign: 'center', paddingBottom: '20px', borderBottom: '1px solid #334155', marginBottom: '12px' }}>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '20px', color: '#38bdf8', fontWeight: '800' }}>لوحة الإدارة</h3>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>دكتور EG | DoctorEG</span>
        </div>

        {/* أزرار التبويبات بالترتيب المطلوب */}
        {menuItems.map(item => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%',
                padding: '13px 16px',
                borderRadius: '12px',
                border: 'none',
                backgroundColor: isActive ? '#0284c7' : 'transparent',
                color: isActive ? '#fff' : '#cbd5e1',
                fontSize: '15.5px',
                fontWeight: isActive ? '700' : '500',
                cursor: 'pointer',
                textAlign: 'right',
                transition: 'all 0.2s ease',
                boxShadow: isActive ? '0 4px 12px rgba(2,132,199,0.3)' : 'none'
              }}
            >
              <span style={{ fontSize: '20px' }}>{item.icon}</span>
              <span>{item.title}</span>
            </button>
          );
        })}
      </aside>

      {/* 🌟 2. منطقة العرض الرئيسية (Main Content) */}
     <main className="admin-main" style={{ flex: 1, padding: '30px 35px', overflowY: 'auto' }}>

{/* 📰 إدارة المقالات الطبية - كل يوم معلومة */}
{activeTab === 'articles' && (
<AdminArticles adminToken={adminToken} />
)}
{/* 🗨️ إدارة تعليقات المقالات */}
{activeTab === 'article_comments' && (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
      <h2 style={{ margin: 0, color: '#0f172a', fontSize: '24px', fontWeight: '800' }}>🗨️ تعليقات المقالات</h2>
      <button
        type="button"
        onClick={fetchArticleComments}
        style={{
          background: '#0284c7',
          color: '#fff',
          border: 'none',
          padding: '8px 16px',
          borderRadius: '10px',
          fontWeight: 'bold',
          cursor: 'pointer'
        }}
      >
        🔄 تحديث التعليقات ({articleComments.length})
      </button>
    </div>

    {articleComments.length === 0 ? (
      <div style={{ background: '#fff', padding: '30px', borderRadius: '16px', textAlign: 'center', color: '#64748b' }}>
        لا توجد تعليقات على المقالات حالياً.
      </div>
    ) : (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {articleComments.map((c) => {
          const draftValue = articleReplyDrafts[c.id] ?? c.admin_reply ?? '';
          return (
            <div key={c.id} style={{ background: '#fff', borderRadius: '16px', padding: '18px', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '8px' }}>
                <div>
                  <strong style={{ color: '#0f172a', fontSize: '16px' }}>👤 {c.author_name}</strong>
                  <span style={{ marginRight: '10px', fontSize: '12.5px', color: '#64748b' }}>
                    {c.created_at ? new Date(c.created_at).toLocaleString('ar-EG') : ''}
                  </span>
                </div>
                <span style={{
                  padding: '3px 10px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  background: c.admin_reply ? '#dcfce7' : '#fef3c7',
                  color: c.admin_reply ? '#166534' : '#92400e'
                }}>
                  {c.admin_reply ? '✅ تم الرد' : '⏳ بانتظار الرد'}
                </span>
              </div>

              <div style={{ fontSize: '13.5px', color: '#0284c7', fontWeight: 'bold', marginBottom: '8px' }}>
                📰 المقال:{' '}
                <Link to={`/medical-articles/${encodeURIComponent(c.article_slug)}`} style={{ color: '#0284c7' }}>
                  {c.article_title}
                </Link>
              </div>

              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', color: '#1e293b', marginBottom: '12px', whiteSpace: 'pre-wrap' }}>
                {c.comment}
              </div>

              <textarea
                rows={2}
                value={draftValue}
                onChange={(e) => setArticleReplyDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))}
                placeholder="اكتب رد الإدارة هنا..."
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  marginBottom: '10px'
                }}
              />

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  disabled={savingArticleCommentId === c.id}
                  onClick={() => handleSaveArticleCommentReply(c.id, draftValue)}
                  style={{
                    background: '#059669',
                    color: '#fff',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  {savingArticleCommentId === c.id ? 'جاري الحفظ...' : '💾 حفظ الرد'}
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteArticleComment(c.id)}
                  style={{
                    background: '#fee2e2',
                    color: '#dc2626',
                    border: 'none',
                    padding: '8px 14px',
                    borderRadius: '8px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  🗑️ حذف التعليق
                </button>
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
)}

        {/* -------------------- 1. إدارة الأطباء -------------------- */}
        {activeTab === 'doctors' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
              <h2 style={{ margin: 0, color: '#0f172a', fontSize: '24px', fontWeight: '800' }}>👨‍⚕️ إدارة الأطباء</h2>
              <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '6px 16px', borderRadius: '20px', fontWeight: 'bold', fontSize: '14px' }}>
                إجمالي الأطباء: {doctors ? doctors.length : 0}
              </span>
            </div>

            {/* أدوات البحث والفلترة */}
            <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', backgroundColor: '#fff', padding: '16px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={adminSearch}
                placeholder="🔍 ابحث بالاسم أو الـ ID أو موبايل العيادة أو الموبايل الشخصي..."
                style={{ flex: 2, minWidth: '220px', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '15px', outline: 'none' }}
                onChange={(e) => setAdminSearch(e.target.value)}
              />
              <select
                style={{ flex: 1, minWidth: '180px', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '15px', outline: 'none', background: '#fff' }}
                onChange={(e) => setAdminSpecialty(e.target.value)}
              >
                <option value="الكل">كل التخصصات</option>
                {medicalSpecialties.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

           {/* جدول الأطباء */}
            <div style={{ background: '#fff', borderRadius: '16px', overflowX: 'auto', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
             <table style={{ width: '100%', minWidth: '1020px', tableLayout: 'fixed', borderCollapse: 'collapse', textAlign: 'right' }}>
                <thead style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                  <tr>
                    <th style={{ padding: '14px 14px', color: '#475569', width: '190px', textAlign: 'right' }}>الدكتور</th>
                    <th style={{ padding: '14px 10px', color: '#475569', width: '130px', whiteSpace: 'nowrap', textAlign: 'right' }}>موبايل العيادة</th>
                    <th style={{ padding: '14px 12px', color: '#475569', textAlign: 'right' }}>المحافظة والمنطقة</th>
                    <th style={{ padding: '14px 10px', color: '#475569', textAlign: 'center', width: '75px', whiteSpace: 'nowrap' }}>مميز ⭐</th>
                    <th style={{ padding: '14px 10px', color: '#475569', textAlign: 'center', width: '115px', whiteSpace: 'nowrap' }}>الحالة</th>
                    <th style={{ padding: '14px 10px', color: '#475569', textAlign: 'center', width: '80px', whiteSpace: 'nowrap' }}>الترتيب</th>
                    <th style={{ padding: '14px 12px', color: '#475569', textAlign: 'center', width: '305px', whiteSpace: 'nowrap' }}>الإجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAdminDoctors.map(d => (
                    <tr key={d.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 18px', fontWeight: 'bold', color: '#1e293b' }}>
                        {d.name}
                        <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'normal' }}>{d.specialty}</div>
                        <div style={{ fontSize: '11.5px', color: '#475569', fontWeight: 'normal', marginTop: '4px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          <span style={{ background: '#e2e8f0', padding: '1px 7px', borderRadius: '6px', fontWeight: 'bold' }}>ID: {d.id}</span>
                          {d.mobile && <span>🏥 {d.mobile}</span>}
                          {d.personal_mobile && <span>📱 {d.personal_mobile}</span>}
                        </div>
                      </td>
                      <td style={{ padding: '14px 10px', color: '#0f172a', fontWeight: 'bold', whiteSpace: 'nowrap', width: '130px', textAlign: 'right' }}>
                        {d.mobile ? (
                          <a
                            href={`tel:${d.mobile}`}
                            dir="ltr"
                            style={{ color: '#0284c7', textDecoration: 'none', display: 'inline-block' }}
                            title="اضغط للاتصال بالعيادة"
                          >
                            📞 {d.mobile}
                          </a>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '12.5px', fontWeight: 'normal' }}>غير متاح</span>
                        )}
                      </td>
                      <td style={{ padding: '14px 12px', color: '#475569', textAlign: 'right' }}>{d.city} - {d.area || 'عام'}</td>
                      <td style={{ textAlign: 'center', padding: '14px' }}>
                        <input
                          type="checkbox"
                          checked={d.featured || false}
                          onChange={() => handleFeaturedToggle(d.id, d.featured)}
                          style={{ cursor: 'pointer', transform: 'scale(1.3)' }}
                        />
                      </td>
                      <td style={{ padding: '14px 18px' }}>
                        <span style={{
                          display: 'inline-block',
                          padding: '4px 10px',
                          borderRadius: '8px',
                          fontSize: '12.5px',
                          fontWeight: 'bold',
                          background: !d.is_active ? '#fee2e2' : d.is_suspended ? '#fef3c7' : '#dcfce7',
                          color: !d.is_active ? '#991b1b' : d.is_suspended ? '#92400e' : '#166534'
                        }}>
                          {!d.is_active ? '❌ متوقف' : d.is_suspended ? '⏸️ معلق (إجازة)' : '✅ مفعل'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center', padding: '14px' }}>
                        <input
                          type="number"
                          defaultValue={d.sort_order === 999 ? '' : d.sort_order}
                          placeholder="999"
                          style={{ width: '60px', textAlign: 'center', padding: '6px', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: 'bold' }}
                          onBlur={(e) => handleOrderChange(d.id, e.target.value)}
                        />
                      </td>
                     <td style={{ textAlign: 'center', padding: '14px 12px', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', flexWrap: 'nowrap' }}>
                        <button
                            onClick={() => handleToggle(d.id, !d.is_active)}
                            style={{
                              background: d.is_active ? '#f59e0b' : '#10b981',
                              color: '#fff',
                              border: 'none',
                              padding: '6px 14px',
                              borderRadius: '8px',
                              cursor: 'pointer',
                              fontWeight: 'bold',
                              fontSize: '13px'
                            }}
                          >
                            {d.is_active ? 'إيقاف' : 'تفعيل'}
                          </button>
                          <button
                            onClick={() => handleSendWelcomeWhatsApp(d)}
                            disabled={!d.mobile && !d.personal_mobile && !d.clinic_whatsapp}
                            title="إرسال رسالة الترحيب وبيانات الدخول عبر واتساب"
                            style={{
                              background: (d.mobile || d.personal_mobile || d.clinic_whatsapp) ? '#25D366' : '#cbd5e1',
                              color: '#fff',
                              border: 'none',
                              padding: '6px 12px',
                              borderRadius: '8px',
                              cursor: (d.mobile || d.personal_mobile || d.clinic_whatsapp) ? 'pointer' : 'not-allowed',
                              fontWeight: 'bold',
                              fontSize: '13px'
                            }}
                          >
                            💬 إرسال
                          </button>
                          <button
                            onClick={() => handleSuspendToggle(d.id, !d.is_suspended)}
                            style={{
                              background: d.is_suspended ? '#0284c7' : '#64748b',
                              color: '#fff',
                              border: 'none',
                              padding: '6px 12px',
                              borderRadius: '8px',
                              cursor: 'pointer',
                              fontWeight: 'bold',
                              fontSize: '13px'
                            }}
                          >
                            {d.is_suspended ? 'إلغاء التعليق' : 'تعليق'}
                          </button>
                          <button
                            onClick={() => handleDelete(d.id)}
                            style={{
                              background: '#fee2e2',
                              color: '#ef4444',
                              border: 'none',
                              padding: '6px 12px',
                              borderRadius: '8px',
                              cursor: 'pointer',
                              fontWeight: 'bold',
                              fontSize: '13px'
                            }}
                          >
                            حذف
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* -------------------- 2. إدارة الحسابات -------------------- */}
        {activeTab === 'accounting' && (
      <AccountingPage
  doctors={doctors}
  appointments={appointments}
  adminToken={adminToken}
  fetchData={fetchData}
/>
        )}

       {/* -------------------- 3. إدارة الحجوزات -------------------- */}
        {activeTab === 'appointments' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <h2 style={{ margin: 0, color: '#0f172a', fontSize: '24px', fontWeight: '800' }}>📅 سجل الحجوزات</h2>
              <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '6px 16px', borderRadius: '20px', fontWeight: 'bold', fontSize: '14px' }}>
                المعروض: {filteredAdminAppointments.length} من {appointments ? appointments.length : 0}
              </span>
            </div>

            {/* أدوات البحث والفلترة */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '18px', backgroundColor: '#fff', padding: '14px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={appointmentSearch}
                onChange={(e) => setAppointmentSearch(e.target.value)}
                placeholder="🔍 ابحث باسم المريض أو الموبايل أو الدكتور..."
                style={{ flex: 2, minWidth: '220px', padding: '10px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' }}
              />

              <select
                value={appointmentDoctorFilter}
                onChange={(e) => setAppointmentDoctorFilter(e.target.value)}
                style={{ flex: 1, minWidth: '180px', padding: '10px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
              >
                <option value="الكل">كل الأطباء</option>
                {(doctors || []).map((doc) => (
                  <option key={doc.id} value={doc.id}>{doc.name}</option>
                ))}
              </select>

              <select
                value={appointmentStatusFilter}
                onChange={(e) => setAppointmentStatusFilter(e.target.value)}
                style={{ flex: 1, minWidth: '150px', padding: '10px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
              >
                <option value="الكل">كل الحالات</option>
                <option value="pending">⏳ قيد الانتظار</option>
                <option value="completed">✅ حضر (مكتمل)</option>
                <option value="absent">❌ لم يحضر (غائب)</option>
                <option value="cancelled">🚫 ملغي</option>
              </select>
              <select
                value={appointmentMonthFilter}
                onChange={(e) => setAppointmentMonthFilter(Number(e.target.value))}
                style={{ flex: 1, minWidth: '140px', padding: '10px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff', fontWeight: 'bold', color: '#0369a1' }}
              >
                {adminMonthNames.map((mName, idx) => (
                  <option key={mName} value={idx + 1}>
                    📅 {mName}
                  </option>
                ))}
              </select>

              <select
                value={appointmentYearFilter}
                onChange={(e) => setAppointmentYearFilter(Number(e.target.value))}
                style={{ flex: 1, minWidth: '110px', padding: '10px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff', fontWeight: 'bold', color: '#0369a1' }}
              >
                {appointmentYearOptions.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

           <div style={{ background: '#fff', borderRadius: '16px', overflowX: 'auto', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
              <table style={{ width: '100%', minWidth: '1020px', borderCollapse: 'collapse', textAlign: 'right' }}>
                <thead style={{ background: '#0f172a', color: '#fff' }}>
                  <tr>
                    <th style={{ padding: '14px 14px' }}>المريض</th>
                    <th style={{ padding: '14px 14px' }}>الموبايل</th>
                    <th style={{ padding: '14px 14px' }}>الدكتور والعيادة</th>
                    <th style={{ padding: '14px 14px' }}>التخصص</th>
                    <th style={{ padding: '14px 14px' }}>المنطقة</th>
                    <th style={{ padding: '14px 14px' }}>تاريخ الحجز</th>
                    <th style={{ padding: '14px 14px', textAlign: 'center' }}>الحالة</th>
                    <th style={{ padding: '14px 14px', textAlign: 'center' }}>تسجيل الحضور</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAdminAppointments.map(app => {
                    const st = String(app.status || 'pending').toLowerCase().trim();
                    const isCompleted = ['completed', 'done', 'تم', 'attended'].includes(st);
                    const isAbsent = ['absent', 'no_show', 'no-show', 'غائب'].includes(st);
                    const isCancelled = ['cancelled', 'canceled', 'ملغي'].includes(st);
                    const isPending = !isCompleted && !isAbsent && !isCancelled;
                    const isBusy = updatingAppointmentId === app.id;
                    const docInfo = findAppointmentDoctor(app);
                    const docSpecialty = docInfo?.specialty || app.specialty || '—';
                    const docArea = docInfo?.area || docInfo?.city || app.area || '—';

                    return (
                      <tr key={app.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '14px 14px', fontWeight: 'bold', color: '#1e293b' }}>{app.patient_name}</td>
                        <td style={{ padding: '14px 14px', color: '#475569', direction: 'ltr', textAlign: 'right', whiteSpace: 'nowrap' }}>{app.mobile}</td>
                        <td style={{ padding: '14px 14px', color: '#0369a1', fontWeight: '600' }}>{app.doctor_name}</td>
                        <td style={{ padding: '14px 14px', color: '#334155', fontWeight: '600', whiteSpace: 'nowrap' }}>{docSpecialty}</td>
                        <td style={{ padding: '14px 14px', color: '#475569', whiteSpace: 'nowrap' }}>{docArea}</td> <td style={{ padding: '14px 14px', color: '#16a34a', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                          {app.booking_date || app.appointment_date
                            ? new Date(app.booking_date || app.appointment_date).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })
                            : "غير محدد"}
                          {app.appointment_time ? (
                            <div style={{ fontSize: '12px', color: '#0369a1', marginTop: '4px' }}>
                              ⏰ {app.appointment_time}
                            </div>
                          ) : null}
                        </td>
                        <td style={{ padding: '14px 14px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                          <span style={{
                            padding: '4px 10px',
                            borderRadius: '8px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            background: isCompleted ? '#dcfce7' : isAbsent ? '#fee2e2' : isCancelled ? '#f1f5f9' : '#fef3c7',
                            color: isCompleted ? '#166534' : isAbsent ? '#b91c1c' : isCancelled ? '#475569' : '#92400e'
                          }}>
                            {isCompleted ? '✅ حضر (مكتمل)' : isAbsent ? '❌ لم يحضر' : isCancelled ? '🚫 ملغي' : '⏳ قيد الانتظار'}
                          </span>
                        </td>
                        <td style={{ padding: '14px 14px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                            <button
                              type="button"
                              disabled={isBusy || isCompleted}
                              onClick={() => handleUpdateAppointmentStatus(app.id, 'completed')}
                              style={{
                                background: isCompleted ? '#15803d' : '#dcfce7',
                                color: isCompleted ? '#fff' : '#166534',
                                border: '1px solid #86efac',
                                padding: '5px 10px',
                                borderRadius: '8px',
                                fontSize: '12px',
                                fontWeight: 'bold',
                                cursor: isBusy || isCompleted ? 'default' : 'pointer',
                                opacity: isBusy ? 0.6 : 1
                              }}
                            >
                              ✅ حضر
                            </button>

                            <button
                              type="button"
                              disabled={isBusy || isAbsent}
                              onClick={() => handleUpdateAppointmentStatus(app.id, 'absent')}
                              style={{
                                background: isAbsent ? '#b91c1c' : '#fee2e2',
                                color: isAbsent ? '#fff' : '#b91c1c',
                                border: '1px solid #fca5a5',
                                padding: '5px 10px',
                                borderRadius: '8px',
                                fontSize: '12px',
                                fontWeight: 'bold',
                                cursor: isBusy || isAbsent ? 'default' : 'pointer',
                                opacity: isBusy ? 0.6 : 1
                              }}
                            >
                              ❌ لم يحضر
                            </button>

                            {!isPending && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleUpdateAppointmentStatus(app.id, 'pending')}
                                title="إرجاع لقيد الانتظار"
                                style={{
                                  background: '#f1f5f9',
                                  color: '#475569',
                                  border: '1px solid #cbd5e1',
                                  padding: '5px 8px',
                                  borderRadius: '8px',
                                  fontSize: '12px',
                                  fontWeight: 'bold',
                                  cursor: isBusy ? 'wait' : 'pointer'
                                }}
                              >
                                ↺
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredAdminAppointments.length === 0 && (
                    <tr>
                      <td colSpan={8} style={{ padding: '28px', textAlign: 'center', color: '#64748b', fontWeight: 'bold' }}>
                        لا توجد حجوزات مطابقة في شهر {adminMonthNames[appointmentMonthFilter - 1]} {appointmentYearFilter}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* -------------------- 4. إدارة الإشعارات -------------------- */}
        {activeTab === 'notifications' && (
          <div>
            <h2 style={{ margin: '0 0 25px 0', color: '#0f172a', fontSize: '24px', fontWeight: '800' }}>🔔 إرسال الإشعارات</h2>
            
            <div style={{ background: '#fff', padding: '30px', borderRadius: '20px', boxShadow: '0 4px 15px rgba(0,0,0,0.04)', maxWidth: '650px' }}>
              <form onSubmit={handleSendNotification}>
                <div style={{ marginBottom: '18px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#334155' }}>الفئة المستهدفة:</label>
                  <select
                    value={notifTarget}
                    onChange={(e) => setNotifTarget(e.target.value)}
                    style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '15px', background: '#fff' }}
                  >
                    <option value="all_patients">📢 جميع المرضى المسجلين</option>
                    <option value="all_doctors">👨‍⚕️ جميع الأطباء المشتركين</option>
                    <option value="specific_doctor">🎯 طبيب محدد بالاسم</option>
                  </select>
                </div>

                {notifTarget === 'specific_doctor' && (
                  <div style={{ marginBottom: '18px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#334155' }}>اختر الطبيب:</label>
                    <select
                      value={selectedDoctorForNotif}
                      onChange={(e) => setSelectedDoctorForNotif(e.target.value)}
                      required
                      style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '15px', background: '#fff' }}
                    >
                      <option value="">-- اضغط لاختيار الطبيب --</option>
                      {(doctors || []).map(d => (
                        <option key={d.id} value={d.id}>{d.name} ({d.specialty})</option>
                      ))}
                    </select>
                  </div>
                )}

                <div style={{ marginBottom: '18px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#334155' }}>عنوان الإشعار:</label>
                  <input
                    type="text"
                    placeholder="مثال: تنبيه هام بخصوص مواعيد العيادة"
                    value={notifTitle}
                    onChange={(e) => setNotifTitle(e.target.value)}
                    required
                    style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '15px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#334155' }}>نص الرسالة / الإشعار:</label>
                  <textarea
                    rows={4}
                    placeholder="اكتب تفاصيل الإشعار هنا..."
                    value={notifBody}
                    onChange={(e) => setNotifBody(e.target.value)}
                    required
                    style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '15px', boxSizing: 'border-box', resize: 'vertical' }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSendingNotif}
                  style={{
                    width: '100%',
                    padding: '14px',
                    background: isSendingNotif ? '#94a3b8' : '#0284c7',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: isSendingNotif ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 12px rgba(2,132,199,0.3)'
                  }}
                >
                  {isSendingNotif ? 'جاري إرسال الإشعار...' : '🚀 إرسال الإشعار الآن'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* -------------------- 5. الاستشارات الطبية -------------------- */}
{/* =====================================================
    🩺 نظام "احكي لنا عن أعراضك"
    لوحة إدارة الاستفسارات
===================================================== */}

{activeTab === 'consultations' && (

  <div
    style={{
      direction: 'rtl'
    }}
  >

    {/* ==========================================
        Header
    ========================================== */}

    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '15px',
        flexWrap: 'wrap',
        marginBottom: '25px'
      }}
    >

      <div>

        <h2
          style={{
            margin: 0,
            color: '#0f172a',
            fontSize: '25px',
            fontWeight: '800'
          }}
        >
          🩺 استفسارات المرضى
        </h2>

        <p
          style={{
            margin: '7px 0 0',
            color: '#64748b',
            fontSize: '14px'
          }}
        >
          مراجعة الأعراض وتوجيه المريض إلى التخصص والطبيب المناسب
        </p>

      </div>


      {/* عدد الاستفسارات */}

      <div
        style={{
          background: '#e0f2fe',
          color: '#0369a1',
          padding: '9px 17px',
          borderRadius: '20px',
          fontWeight: '800'
        }}
      >
        📋 {consultations.length} استفسار
      </div>

    </div>


    {/* ==========================================
        Filter
    ========================================== */}

    <div
      style={{
        background: '#fff',
        borderRadius: '16px',
        padding: '15px',
        marginBottom: '20px',
        border: '1px solid #e2e8f0',
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
        alignItems: 'center'
      }}
    >

      <span
        style={{
          fontWeight: '800',
          color: '#334155'
        }}
      >
        عرض:
      </span>


      <button
        type="button"
        onClick={() =>
          setConsultationFilter('all')
        }
        style={{
          border: 'none',
          borderRadius: '10px',
          padding: '8px 15px',
          cursor: 'pointer',
          fontWeight: '700',
          background:
            consultationFilter === 'all'
              ? '#0284c7'
              : '#f1f5f9',
          color:
            consultationFilter === 'all'
              ? '#fff'
              : '#475569'
        }}
      >
        الكل
      </button>


      <button
        type="button"
        onClick={() =>
          setConsultationFilter('pending')
        }
        style={{
          border: 'none',
          borderRadius: '10px',
          padding: '8px 15px',
          cursor: 'pointer',
          fontWeight: '700',
          background:
            consultationFilter === 'pending'
              ? '#f59e0b'
              : '#f1f5f9',
          color:
            consultationFilter === 'pending'
              ? '#fff'
              : '#475569'
        }}
      >
        ⏳ معلقة
      </button>


      <button
        type="button"
        onClick={() =>
          setConsultationFilter('answered')
        }
        style={{
          border: 'none',
          borderRadius: '10px',
          padding: '8px 15px',
          cursor: 'pointer',
          fontWeight: '700',
          background:
            consultationFilter === 'answered'
              ? '#10b981'
              : '#f1f5f9',
          color:
            consultationFilter === 'answered'
              ? '#fff'
              : '#475569'
        }}
      >
        ✅ تم الرد
      </button>


      <button
        type="button"
        onClick={() =>
          fetchConsultations()
        }
        style={{
          marginRight: 'auto',
          border: '1px solid #cbd5e1',
          background: '#fff',
          color: '#334155',
          borderRadius: '10px',
          padding: '8px 15px',
          cursor: 'pointer',
          fontWeight: '700'
        }}
      >
        🔄 تحديث
      </button>

    </div>


    {/* ==========================================
        القائمة
    ========================================== */}

    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
      }}
    >

      {consultations

        .filter(item => {

          if (
            consultationFilter === 'all'
          ) {
            return true;
          }

          return (
            item.status ===
            consultationFilter
          );

        })

        .map(c => {

          const draft =
            getConsultationDraft(c);

          const isSaving =
            savingConsultationId === c.id;


          // الأطباء المطابقون للتخصص

          const matchingDoctors =
            draft.specialty
              ? (doctors || []).filter(
                  doctor =>
                    doctor.specialty ===
                    draft.specialty
                )
              : [];


          return (

            <article
              key={c.id}
              style={{
                background: '#fff',
                borderRadius: '22px',
                padding: '24px',
                border:
                  c.status === 'pending'
                    ? '2px solid #fde68a'
                    : '1px solid #e2e8f0',
                boxShadow:
                  '0 6px 25px rgba(15,23,42,0.06)'
              }}
            >

              {/* ==================================
                  رأس الاستفسار
              ================================== */}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '15px',
                  flexWrap: 'wrap',
                  marginBottom: '20px'
                }}
              >

                <div>

                  <div
                    style={{
                      fontSize: '12px',
                      color: '#94a3b8',
                      marginBottom: '5px'
                    }}
                  >
                    رقم الاستفسار: #{c.id}
                  </div>

                  <h3
                    style={{
                      margin: 0,
                      color: '#0f172a',
                      fontSize: '18px',
                      fontWeight: '800'
                    }}
                  >
                    👤 {c.name || 'مستخدم بدون اسم'}
                  </h3>

                  {c.phone && (

                    <div
                      style={{
                        marginTop: '5px',
                        color: '#64748b',
                        direction: 'ltr',
                        textAlign: 'right'
                      }}
                    >
                      📞 {c.phone}
                    </div>

                  )}

                </div>


                {/* الحالة */}

                <div
                  style={{
                    padding: '8px 14px',
                    borderRadius: '20px',
                    fontWeight: '800',
                    fontSize: '13px',

                    background:
                      c.status === 'answered'
                        ? '#dcfce7'
                        : '#fef3c7',

                    color:
                      c.status === 'answered'
                        ? '#166534'
                        : '#92400e'
                  }}
                >

                  {c.status === 'answered'
                    ? '✅ تم الرد'
                    : '⏳ في انتظار الرد'}

                </div>

              </div>


              {/* ==================================
                  السؤال
              ================================== */}

              <div
                style={{
                  background: '#f8fafc',
                  border:
                    '1px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '18px',
                  marginBottom: '20px'
                }}
              >

                <div
                  style={{
                    color: '#0284c7',
                    fontWeight: '800',
                    marginBottom: '8px'
                  }}
                >
                  ❓ أعراض المريض / الاستفسار
                </div>

                <div
                  style={{
                    color: '#334155',
                    lineHeight: '1.9',
                    fontSize: '15px',
                    whiteSpace: 'pre-wrap'
                  }}
                >
                  {c.question}
                </div>

              </div>

{/* ==========================================
    🩻 صور الأشعة المرفقة
========================================== */}

{Array.isArray(c.image_urls) &&
  c.image_urls.length > 0 && (

  <div
    style={{
      background: '#f0f9ff',
      border: '1px solid #bae6fd',
      borderRadius: '15px',
      padding: '18px',
      marginBottom: '20px'
    }}
  >

    <h4
      style={{
        margin: '0 0 12px',
        color: '#0369a1',
        fontSize: '16px'
      }}
    >
      🩻 صور الأشعة المرفقة ({c.image_urls.length})
    </h4>

    <p
      style={{
        fontSize: '13px',
        color: '#475569',
        margin: 0,
        lineHeight: '1.8'
      }}
    >
      أرفق المريض {c.image_urls.length} صورة أو تقرير طبي.
      اضغط على الصورة لعرضها بالحجم الكامل.
    </p>

    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
        gap: '12px',
        marginTop: '15px'
      }}
    >

      {c.image_urls.map((publicId, index) => {

        const imageUrl =
          `https://res.cloudinary.com/enxkc3ah/image/upload/${publicId}`;

        return (
          <a
            key={index}
            href={imageUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'block',
              textDecoration: 'none'
            }}
          >

            <img
              src={imageUrl}
              alt={`صورة الأشعة رقم ${index + 1}`}
              loading="lazy"
              style={{
                width: '100%',
                height: '150px',
                objectFit: 'contain',
                borderRadius: '12px',
                border: '1px solid #cbd5e1',
                background: '#fff'
              }}
            />

            <div
              style={{
                textAlign: 'center',
                marginTop: '6px',
                color: '#0284c7',
                fontWeight: '700',
                fontSize: '13px'
              }}
            >
              🔍 فتح الصورة {index + 1}
            </div>

          </a>
        );

      })}

    </div>

  </div>

)}

              {/* ==================================
                  الرد
              ================================== */}

              <div
                style={{
                  marginBottom: '20px'
                }}
              >

                <label
                  style={{
                    display: 'block',
                    fontWeight: '800',
                    color: '#334155',
                    marginBottom: '8px'
                  }}
                >
                  🩺 الرد الطبي / التوجيه
                </label>

                <textarea
                  value={draft.answer}
                  onChange={e =>
                    updateConsultationDraft(
                      c.id,
                      'answer',
                      e.target.value
                    )
                  }
                  rows={6}
                  placeholder="اكتب الرد والتوجيه المناسب للمريض هنا..."
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '14px',
                    borderRadius: '14px',
                    border:
                      '1px solid #cbd5e1',
                    fontSize: '15px',
                    lineHeight: '1.9',
                    resize: 'vertical',
                    fontFamily: 'inherit',
                    outline: 'none'
                  }}
                />

              </div>


              {/* ==================================
                  التخصص والطبيب
              ================================== */}

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns:
                    'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: '15px',
                  marginBottom: '20px'
                }}
              >

                {/* التخصص */}

                <div>

                  <label
                    style={{
                      display: 'block',
                      fontWeight: '800',
                      color: '#334155',
                      marginBottom: '8px'
                    }}
                  >
                    🩺 التخصص المقترح
                  </label>

                 <select
  value={draft.specialty}
  onChange={e => {

    setConsultationDrafts(prev => ({

      ...prev,

      [c.id]: {

        ...(prev[c.id] || {}),

        specialty: e.target.value,

        doctor_id: ''

      }

    }));

  }}
  style={{
    width: '100%',
    boxSizing: 'border-box',
    padding: '12px',
    borderRadius: '12px',
    border: '1px solid #cbd5e1',
    background: '#fff',
    fontSize: '15px',
    fontFamily: 'inherit'
  }}
>

                    <option value="">
                      اختر التخصص
                    </option>

                    {[
                      ...new Set(
                        (doctors || [])
                          .map(d =>
                            d.specialty
                          )
                          .filter(Boolean)
                      )
                    ]
                      .sort((a, b) =>
                        a.localeCompare(
                          b,
                          'ar'
                        )
                      )
                      .map(specialty => (

                        <option
                          key={specialty}
                          value={specialty}
                        >
                          {specialty}
                        </option>

                      ))}

                  </select>

                </div>


                {/* الطبيب */}

                <div>

                  <label
                    style={{
                      display: 'block',
                      fontWeight: '800',
                      color: '#334155',
                      marginBottom: '8px'
                    }}
                  >
                    👨‍⚕️ الطبيب المقترح
                  </label>

                  <select
                    value={draft.doctor_id}
                    disabled={
                      !draft.specialty ||
                      matchingDoctors.length === 0
                    }
                    onChange={e =>
                      setConsultationDrafts(prev => ({
                        ...prev,
                        [c.id]: {
                          ...(prev[c.id] || {}),
                          doctor_id: e.target.value
                        }
                      }))
                    }
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '12px',
                      borderRadius: '12px',
                      border:
                        '1px solid #cbd5e1',
                      background:
                        !draft.specialty
                          ? '#f1f5f9'
                          : '#fff',
                      fontSize: '15px',
                      fontFamily: 'inherit'
                    }}
                  >

                    <option value="">
                      {!draft.specialty
                        ? 'اختر التخصص أولاً'
                        : matchingDoctors.length === 0
                        ? 'لا يوجد أطباء بهذا التخصص'
                        : 'اختر الطبيب المقترح'}
                    </option>

                    {matchingDoctors.map(
                      doctor => (

                        <option
                          key={doctor.id}
                          value={doctor.id}
                        >
                          {doctor.name}
                          {doctor.title
                            ? ` - ${doctor.title}`
                            : ''}
                        </option>

                      )
                    )}

                  </select>

                </div>

              </div>


              {/* ==================================
                  اختيار حالة الاستشارة
              ================================== */}

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns:
                    'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: '15px',
                  marginBottom: '20px'
                }}
              >

                <div>

                  <label
                    style={{
                      display: 'block',
                      fontWeight: '800',
                      color: '#334155',
                      marginBottom: '8px'
                    }}
                  >
                    📌 حالة الاستشارة
                  </label>

                  <select
                    value={draft.status}
                    onChange={e =>
                      updateConsultationDraft(
                        c.id,
                        'status',
                        e.target.value
                      )
                    }
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '12px',
                      borderRadius: '12px',
                      border:
                        '1px solid #cbd5e1',
                      background: '#fff',
                      fontSize: '15px',
                      fontFamily: 'inherit'
                    }}
                  >

                    <option value="pending">
                      ⏳ معلقة
                    </option>

                    <option value="answered">
                      ✅ تم الرد
                    </option>

                  </select>

                </div>


                {/* نشر */}

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    paddingTop: '27px'
                  }}
                >

                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      cursor: 'pointer',
                      background:
                        draft.is_published
                          ? '#ecfdf5'
                          : '#f8fafc',
                      border:
                        `1px solid ${
                          draft.is_published
                            ? '#a7f3d0'
                            : '#e2e8f0'
                        }`,
                      borderRadius: '12px',
                      padding: '12px 15px',
                      width: '100%',
                      boxSizing: 'border-box'
                    }}
                  >

                    <input
                      type="checkbox"
                      checked={
                        Boolean(
                          draft.is_published
                        )
                      }
                      onChange={e =>
                        updateConsultationDraft(
                          c.id,
                          'is_published',
                          e.target.checked
                        )
                      }
                      style={{
                        width: '18px',
                        height: '18px'
                      }}
                    />

                    <span
                      style={{
                        fontWeight: '800',
                        color:
                          draft.is_published
                            ? '#047857'
                            : '#475569'
                      }}
                    >
                      {draft.is_published
                        ? '🌍 منشور للعامة'
                        : '🔒 غير منشور للعامة'}
                    </span>

                  </label>

                </div>

              </div>


              {/* ==================================
                  معلومات النشر
              ================================== */}

              {draft.is_published && (

                <div
                  style={{
                    background: '#ecfdf5',
                    border:
                      '1px solid #a7f3d0',
                    color: '#065f46',
                    borderRadius: '13px',
                    padding: '13px 15px',
                    marginBottom: '18px',
                    lineHeight: '1.8',
                    fontSize: '14px'
                  }}
                >
                  🌍 عند الحفظ، سيظهر هذا السؤال والإجابة
                  في الصفحة العامة <b>/symptoms</b>،
                  وسيظهر للزوار التخصص والطبيب المقترح إذا تم اختيارهما.
                </div>

              )}


              {/* ==================================
                  أزرار الحفظ
              ================================== */}

              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                  justifyContent: 'flex-start',
                  flexWrap: 'wrap'
                }}
              >

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() =>
                    handleAnswerSubmit(
                      c.id,
                      draft
                    )
                  }
                  style={{
                    border: 'none',
                    borderRadius: '12px',
                    padding: '13px 22px',
                    background:
                      isSaving
                        ? '#94a3b8'
                        : '#0284c7',
                    color: '#fff',
                    fontWeight: '800',
                    fontSize: '15px',
                    cursor:
                      isSaving
                        ? 'not-allowed'
                        : 'pointer',
                    boxShadow:
                      '0 4px 12px rgba(2,132,199,0.25)'
                  }}
                >

                  {isSaving
                    ? '⏳ جاري الحفظ...'
                    : draft.is_published
                    ? '🌍 حفظ ونشر'
                    : '💾 حفظ الرد'}

                </button>

              </div>

            </article>

          );

        })}

    </div>


    {/* ==========================================
        لا توجد نتائج
    ========================================== */}

    {consultations.filter(item => {

      if (consultationFilter === 'all') {
        return true;
      }

      return item.status === consultationFilter;

    }).length === 0 && (

      <div
        style={{
          background: '#fff',
          borderRadius: '18px',
          padding: '45px 20px',
          textAlign: 'center',
          color: '#64748b',
          border:
            '1px solid #e2e8f0'
        }}
      >
        <div
          style={{
            fontSize: '42px',
            marginBottom: '10px'
          }}
        >
          📭
        </div>

        لا توجد استفسارات في هذا القسم حاليًا.

      </div>

    )}

  </div>

)}

      </main>
    </div>
  );
}
// =====================================================
// 💰 نظام الحسابات والفواتير الشهرية - دكتور EG
// =====================================================

function AccountingPage({ doctors = [], appointments = [], adminToken, fetchData }) {

  // ==========================================
  // 🎨 أنماط واجهة الحسابات
  // ==========================================
  const styles = {
    input: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #cbd5e1',
      borderRadius: '9px',
      background: '#fff',
      color: '#0f172a',
      fontSize: '14px',
      outline: 'none',
      boxSizing: 'border-box'
    },

    card: {
      background: '#fff',
      border: '1px solid #e2e8f0',
      borderRadius: '14px',
      padding: '18px',
      boxShadow: '0 2px 8px rgba(15,23,42,0.04)'
    },

    th: {
      padding: '11px 9px',
      background: '#eaf2f8',
      color: '#1e293b',
      border: '1px solid #dbe3ec',
      textAlign: 'center',
      fontWeight: '800',
      whiteSpace: 'nowrap'
    },

    td: {
      padding: '10px 9px',
      border: '1px solid #e2e8f0',
      textAlign: 'center',
      verticalAlign: 'middle',
      color: '#334155',
      fontSize: '13px'
    }
  };

  const today = new Date();

  const [selectedDocId, setSelectedDocId] = React.useState('');
  const [doctorSearch, setDoctorSearch] = React.useState('');
  const [selectedMonth, setSelectedMonth] = React.useState(
    today.getMonth() + 1
  );
  const [selectedYear, setSelectedYear] = React.useState(
    today.getFullYear()
  );
  const [discount, setDiscount] = React.useState(0);
  const [downloading, setDownloading] = React.useState(false);
  const [sendingWhatsApp, setSendingWhatsApp] = React.useState(false);
  const [generatingGroupKey, setGeneratingGroupKey] = React.useState('');
  const [sendingGroupKey, setSendingGroupKey] = React.useState('');
  const [combinedSearch, setCombinedSearch] = React.useState('');
  const [customCombinedIds, setCustomCombinedIds] = React.useState([]);
    // حالات سجل الفواتير المحفوظة
  const [savedInvoices, setSavedInvoices] = React.useState([]);
  const [loadingInvoices, setLoadingInvoices] = React.useState(false);
  const [invoicesError, setInvoicesError] = React.useState('');
  const [issuingInvoice, setIssuingInvoice] = React.useState(false);
  const [invoiceLogFilter, setInvoiceLogFilter] = React.useState('all');
  const [updatingClaimId, setUpdatingClaimId] = React.useState(null);

  const getInvoiceManualKey = (invoice) =>
    `${invoice.invoice_year}-${String(invoice.invoice_month).padStart(2, '0')}-${invoice.doctor_id}`;

  const toggleInvoiceClaimStatus = async (invoice) => {
    const currentClaimed = invoice.is_claimed !== false;
    const nextClaimed = !currentClaimed;

    try {
      setUpdatingClaimId(invoice.id);

      const response = await fetch(
        `https://www.doctoreg.online/backend/api/accounting/invoices/${invoice.id}/claim`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`
          },
          body: JSON.stringify({ is_claimed: nextClaimed })
        }
      );

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data?.error || data?.message || 'تعذر حفظ حالة المطالبة');
      }

      setSavedInvoices(prev =>
        prev.map(item =>
          item.id === invoice.id ? { ...item, is_claimed: nextClaimed } : item
        )
      );
      setDoctorInvoiceHistory(prev =>
        prev.map(item =>
          item.id === invoice.id ? { ...item, is_claimed: nextClaimed } : item
        )
      );
    } catch (error) {
      console.error('خطأ تحديث حالة المطالبة:', error);
      alert(error.message || 'حدث خطأ أثناء حفظ حالة المطالبة.');
    } finally {
      setUpdatingClaimId(null);
    }
  };
  // ==========================================
// 📊 حالات التقرير الشهري والإصدار الجماعي
// ==========================================

const [selectedBulkDoctors, setSelectedBulkDoctors] = React.useState([]);
const [bulkDiscount, setBulkDiscount] = React.useState(0);
const [doctorDiscounts, setDoctorDiscounts] = React.useState({});
const [issuingBulkInvoices, setIssuingBulkInvoices] = React.useState(false);
const [bulkIssueResults, setBulkIssueResults] = React.useState(null);
const [issuingRowDoctorId, setIssuingRowDoctorId] = React.useState(null);
const [sendingRowDoctorId, setSendingRowDoctorId] = React.useState(null);
const [downloadingMonthlyReport, setDownloadingMonthlyReport] = React.useState(false);
// ==========================================
// 🟢 علامات السداد اليدوية - محلية على الجهاز فقط
// ==========================================

const [manualPaidMarks, setManualPaidMarks] = React.useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem('doctoreg_manual_paid_marks') || '{}'
    );
  } catch {
    return {};
  }
});
const monthlyReportRef = React.useRef(null);
  // سجل جميع فواتير الطبيب
const [doctorInvoiceHistory, setDoctorInvoiceHistory] = React.useState([]);
const [loadingDoctorHistory, setLoadingDoctorHistory] = React.useState(false);
const [doctorHistoryError, setDoctorHistoryError] = React.useState('');
  // ==========================================
// 💸 حالات تسجيل التحويلات المالية
// ==========================================

const [selectedPaymentInvoiceId, setSelectedPaymentInvoiceId] = React.useState('');
const [paymentAmount, setPaymentAmount] = React.useState('');
const [paymentDate, setPaymentDate] = React.useState(() => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
});
const [paymentReference, setPaymentReference] = React.useState('');
const [paymentNotes, setPaymentNotes] = React.useState('');
const [recordingPayment, setRecordingPayment] = React.useState(false);
// حالات سجل التحويلات المالية
const [savedPayments, setSavedPayments] = React.useState([]);
const [loadingPayments, setLoadingPayments] = React.useState(false);
const [paymentsError, setPaymentsError] = React.useState('');
  const invoiceRef = React.useRef(null);
  // جلب الفواتير المحفوظة من قاعدة البيانات
  const fetchSavedInvoices = async () => {
    try {
      setLoadingInvoices(true);
      setInvoicesError('');

      const params = new URLSearchParams();

      if (selectedDocId) {
        params.append('doctor_id', selectedDocId);
      }

      params.append('year', selectedYear);
      params.append('month', selectedMonth);

     const response = await fetch(
  `https://www.doctoreg.online/backend/api/accounting/invoices?${params.toString()}`,
  {
    headers: {
      Authorization: `Bearer ${adminToken}`
    }
  }
);

      if (!response.ok) {
        throw new Error('تعذر جلب الفواتير المحفوظة');
      }

      const data = await response.json();

      setSavedInvoices(
        Array.isArray(data.invoices) ? data.invoices : []
      );

    } catch (error) {
      console.error('خطأ جلب الفواتير:', error);
      setInvoicesError('حدث خطأ أثناء تحميل سجل الفواتير.');
    } finally {
      setLoadingInvoices(false);
    }
  };

  React.useEffect(() => {
    fetchSavedInvoices();
  }, [selectedDocId, selectedMonth, selectedYear]);

  React.useEffect(() => {
  fetchSavedPayments();
}, [selectedDocId]);

const fetchDoctorInvoiceHistory = async () => {
  if (!selectedDocId) {
    setDoctorInvoiceHistory([]);
    return;
  }

  try {
    setLoadingDoctorHistory(true);
    setDoctorHistoryError('');

    const params = new URLSearchParams();
    params.append('doctor_id', selectedDocId);

    const response = await fetch(
      `https://www.doctoreg.online/backend/api/accounting/invoices?${params.toString()}`,
  {
    headers: {
      Authorization: `Bearer ${adminToken}`
    }
  }
);
    

    if (!response.ok) {
      throw new Error('تعذر جلب فواتير الطبيب');
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'فشل تحميل الفواتير');
    }

    setDoctorInvoiceHistory(
      Array.isArray(data.invoices) ? data.invoices : []
    );

  } catch (error) {
    console.error('خطأ جلب فواتير الطبيب:', error);
    setDoctorHistoryError('حدث خطأ أثناء تحميل سجل فواتير الطبيب.');
  } finally {
    setLoadingDoctorHistory(false);
  }
};
React.useEffect(() => {
  setSelectedPaymentInvoiceId('');
  setPaymentAmount('');
  fetchDoctorInvoiceHistory();
}, [selectedDocId]);

// ==========================================
// جلب سجل التحويلات المالية
// ==========================================

const fetchSavedPayments = async () => {
  try {
    setLoadingPayments(true);
    setPaymentsError('');

    const params = new URLSearchParams();

    if (selectedDocId) {
      params.append('doctor_id', selectedDocId);
    }

    const response = await fetch(
      `https://www.doctoreg.online/backend/api/accounting/payments?${params.toString()}`,
  {
    headers: {
      Authorization: `Bearer ${adminToken}`
    }
  }

    );

    if (!response.ok) {
      throw new Error('تعذر جلب سجل التحويلات');
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'فشل تحميل سجل التحويلات');
    }

    setSavedPayments(
      Array.isArray(data.payments) ? data.payments : []
    );

  } catch (error) {
    console.error('خطأ جلب سجل التحويلات:', error);
    setPaymentsError('حدث خطأ أثناء تحميل سجل التحويلات.');
  } finally {
    setLoadingPayments(false);
  }
};

  const months = [
    'يناير', 'فبراير', 'مارس', 'أبريل',
    'مايو', 'يونيو', 'يوليو', 'أغسطس',
    'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

// ==========================================
// 💰 نسب عمولة المنصة حسب التخصص
// ==========================================

const COMMISSION_RATE = 0.20; // باقي التخصصات 20%
const DENTIST_COMMISSION_RATE = 0.50; // الأسنان 50%

const getDoctorCommissionRate = (doctor) => {
  const specialties = [
    doctor?.specialty,
    doctor?.additional_specialty
  ];

  const isDentist = specialties.some(specialty => {
    const normalized = String(specialty || '')
      .trim()
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/[ًٌٍَُِّْـ]/g, '');

    return normalized.includes('اسنان');
  });

  return isDentist
    ? DENTIST_COMMISSION_RATE
    : COMMISSION_RATE;
};
  // ==========================================
  // دوال مساعدة
  // ==========================================

  const money = value => {
    return Number(value || 0).toLocaleString('ar-EG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const getAppointmentDate = app => {
    const raw = app.booking_date || app.appointment_date;

    if (!raw) return null;

    // استخراج التاريخ كما هو بدون تحويل منطقة زمنية
    // في حالة YYYY-MM-DD
    if (typeof raw === 'string') {
      const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);

      if (match) {
        const year = Number(match[1]);
        const month = Number(match[2]);
        const day = Number(match[3]);

        const date = new Date(year, month - 1, day);

        if (
          date.getFullYear() === year &&
          date.getMonth() + 1 === month &&
          date.getDate() === day
        ) {
          return date;
        }
      }
    }

    const parsed = new Date(raw);

    return Number.isNaN(parsed.getTime())
      ? null
      : parsed;
  };

  const getStatus = status => {
    const normalized = String(status || '').toLowerCase().trim();

    if (['completed', 'done', 'تم', 'attended'].includes(normalized)) {
      return {
        label: 'تم',
        color: '#15803d',
        background: '#dcfce7',
        completed: true
      };
    }

    if (['absent', 'no_show', 'no-show', 'غائب'].includes(normalized)) {
      return {
        label: 'غائب',
        color: '#b91c1c',
        background: '#fee2e2',
        completed: false
      };
    }

    if (['cancelled', 'canceled', 'ملغي'].includes(normalized)) {
      return {
        label: 'ملغي',
        color: '#64748b',
        background: '#f1f5f9',
        completed: false
      };
    }

    return {
      label: 'معلق',
      color: '#a16207',
      background: '#fef3c7',
      completed: false
    };
  };

  const doctorsList = Array.isArray(doctors) ? doctors : [];
  const appointmentsList = Array.isArray(appointments) ? appointments : [];
  const [updatingAccountingAppId, setUpdatingAccountingAppId] = React.useState(null);

  const handleAccountingAppointmentStatus = async (appointmentId, newStatus) => {
    setUpdatingAccountingAppId(appointmentId);
    try {
      const response = await fetch(
        `https://www.doctoreg.online/backend/update-appointment-status/${appointmentId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`
          },
          body: JSON.stringify({ status: newStatus })
        }
      );
      if (!response.ok) {
        throw new Error('فشل تحديث حالة الحجز');
      }
      if (typeof fetchData === 'function') {
        await fetchData();
      }
    } catch (err) {
      console.error(err);
      alert('❌ حدث خطأ أثناء تحديث حالة الحجز');
    } finally {
      setUpdatingAccountingAppId(null);
    }
  };
  // ==========================================
// 📊 التقرير الشهري الشامل لكل العيادات
// ==========================================

const monthlyAppointments = appointmentsList.filter(app => {
  const date = getAppointmentDate(app);

  if (!date) return false;

  return (
    date.getMonth() + 1 === Number(selectedMonth) &&
    date.getFullYear() === Number(selectedYear)
  );
});

const monthlyReportRows = doctorsList.map(doc => {
  const docAppointments = monthlyAppointments.filter(
    app => String(app.doctor_id) === String(doc.id)
  );

  const completed = docAppointments.filter(
    app => getStatus(app.status).completed
  ).length;

  const pending = docAppointments.filter(
    app => getStatus(app.status).label === 'معلق'
  ).length;

  const absent = docAppointments.filter(
    app => getStatus(app.status).label === 'غائب'
  ).length;

  const cancelled = docAppointments.filter(
    app => getStatus(app.status).label === 'ملغي'
  ).length;

  const fee = Math.max(0, Number(doc.fee) || 0);

const totalAmount = completed * fee;

// تحديد نسبة العمولة حسب تخصص الطبيب
const commissionRate = getDoctorCommissionRate(doc);
const commissionPercent = Math.round(commissionRate * 100);

const platformFee = totalAmount * commissionRate;

  const effectiveDiscount = Math.min(
    100,
    Math.max(
      0,
      Number(
        doctorDiscounts[String(doc.id)] !== undefined
          ? doctorDiscounts[String(doc.id)]
          : bulkDiscount
      ) || 0
    )
  );

  const discountAmount = platformFee * effectiveDiscount / 100;
  const finalAmount = Math.max(0, platformFee - discountAmount);

  return {
    doctor: doc,
    doctorId: doc.id,
    doctorName: doc.name || 'بدون اسم',
    total: docAppointments.length,
    completed,
    pending,
    absent,
    cancelled,
    fee,
    totalAmount,
    platformFee,
    commissionRate,
    commissionPercent,
    discountRate: effectiveDiscount,
    discountAmount,
    finalAmount
  };
}).filter(row => row.total > 0);

const monthlyReportTotals = monthlyReportRows.reduce(
  (totals, row) => ({
    total: totals.total + row.total,
    completed: totals.completed + row.completed,
    pending: totals.pending + row.pending,
    absent: totals.absent + row.absent,
    cancelled: totals.cancelled + row.cancelled,
    totalAmount: totals.totalAmount + row.totalAmount,
    platformFee: totals.platformFee + row.platformFee,
    discountAmount: totals.discountAmount + row.discountAmount,
    finalAmount: totals.finalAmount + row.finalAmount
  }),
  {
    total: 0,
    completed: 0,
    pending: 0,
    absent: 0,
    cancelled: 0,
    totalAmount: 0,
    platformFee: 0,
    discountAmount: 0,
    finalAmount: 0
  }
);

  const currentDoc = doctorsList.find(
    d => String(d.id) === String(selectedDocId)
  );

 // البحث بالاسم أو الكود أو المنطقة
  const filteredDoctors = doctorsList.filter(doc => {
    const text = [
      doc.name,
      doc.id,
      doc.area
    ].filter(Boolean).join(' ');

    return matchesArabicSearch(text, doctorSearch);
  });

  // ==========================================
// 🔎 اختيار الطبيب بالاسم أو الكود عند Enter
// ==========================================

const handleDoctorSearch = () => {

  const searchValue = doctorSearch.trim().toLowerCase();

  if (!searchValue) return;

  // أولًا: البحث عن تطابق كامل مع كود الطبيب
  const doctorByCode = doctorsList.find(
    d => String(d.id) === searchValue
  );

  if (doctorByCode) {
    setSelectedDocId(String(doctorByCode.id));
    setDiscount(0);
    return;
  }

  // ثانيًا: البحث عن تطابق كامل مع الاسم
 const doctorByName = doctorsList.find(
    d => normalizeArabicText(d.name) === normalizeArabicText(searchValue)
  );

  if (doctorByName) {
    setSelectedDocId(String(doctorByName.id));
    setDiscount(0);
    return;
  }

  // ثالثًا: لو فيه نتيجة واحدة فقط
  if (filteredDoctors.length === 1) {
    setSelectedDocId(String(filteredDoctors[0].id));
    setDiscount(0);
    return;
  }

  if (filteredDoctors.length > 1) {
    alert(
      `تم العثور على ${filteredDoctors.length} طبيب مطابق. اختر الطبيب المطلوب من القائمة.`
    );
  } else {
    alert('لم يتم العثور على طبيب بهذا الاسم أو الكود.');
  }
};

  // ==========================================
  // حجوزات الطبيب خلال الشهر والسنة
  // ==========================================

  const doctorAppointments = appointmentsList
    .filter(app => {

      if (!currentDoc) return false;

      if (String(app.doctor_id) !== String(currentDoc.id)) {
        return false;
      }

      const date = getAppointmentDate(app);

      if (!date) return false;

      return (
        date.getMonth() + 1 === Number(selectedMonth) &&
        date.getFullYear() === Number(selectedYear)
      );

    })
    .sort((a, b) => {
      const dateA = getAppointmentDate(a);
      const dateB = getAppointmentDate(b);

      return dateA - dateB;
    });

  const completedAppointments = doctorAppointments.filter(
    app => getStatus(app.status).completed
  );

  const pendingCount = doctorAppointments.filter(
    app => getStatus(app.status).label === 'معلق'
  ).length;

  const absentCount = doctorAppointments.filter(
    app => getStatus(app.status).label === 'غائب'
  ).length;

  // ==========================================
  // الحسابات المالية
  // ==========================================

  const consultationFee = Math.max(
    0,
    Number(currentDoc?.fee) || 0
  );

  // نستخدم سعر الكشف الحالي المسجل للطبيب
  const totalAmount =
    completedAppointments.length * consultationFee;

 // تحديد نسبة العمولة حسب تخصص الطبيب
const commissionRate = getDoctorCommissionRate(currentDoc);
const commissionPercent = Math.round(commissionRate * 100);

const platformFee = totalAmount * commissionRate;

  // خصم الإدارة على عمولة المنصة فقط
  const discountRate = Math.min(
    100,
    Math.max(0, Number(discount) || 0)
  );

  const discountAmount =
    platformFee * discountRate / 100;

  const finalAmount = Math.max(
    0,
    platformFee - discountAmount
  );

  // ==========================================
  // بيانات الفاتورة
  // ==========================================

  const monthName = months[Number(selectedMonth) - 1];

  const invoiceNumber = currentDoc
    ? `DOC-${selectedYear}${String(selectedMonth).padStart(2, '0')}-${currentDoc.id}`
    : '';

  const doctorPhone = String(
    currentDoc?.clinic_whatsapp ||
    currentDoc?.clinic_mobile ||
    currentDoc?.mobile ||
    currentDoc?.personal_mobile ||
    ''
  ).replace(/\D/g, '');

  // تهيئة رقم الهاتف لواتساب مصر
  const whatsappPhone = (() => {
    if (!doctorPhone) return '';

    if (doctorPhone.startsWith('20')) {
      return doctorPhone;
    }

    if (doctorPhone.startsWith('0')) {
      return `20${doctorPhone.slice(1)}`;
    }

    return doctorPhone;
  })();

const finalMessage = currentDoc ? `
🧾 فاتورة مستحقات دكتور EG

رقم الفاتورة: ${invoiceNumber}
الطبيب: ${currentDoc.name}
كود الطبيب: ${currentDoc.id}
الفترة: ${monthName} ${selectedYear}

إجمالي الحجوزات: ${doctorAppointments.length}
الحجوزات المكتملة: ${completedAppointments.length}
الحجوزات المعلقة: ${pendingCount}
الحجوزات الغائبة: ${absentCount}

إجمالي الكشوفات المكتملة: ${money(totalAmount)} ج.م
مستحقات المنصة ${commissionPercent}%: ${money(platformFee)} ج.م
${discountAmount > 0 ? `خصم الإدارة ${discountRate}%: ${money(discountAmount)} ج.م\n` : ''}
✅ صافي المستحق للمنصة: ${money(finalAmount)} ج.م

طرق السداد:
فودافون كاش: 01032368436
إنستاباي: 01225929828

برجاء إرسال صورة إيصال التحويل بعد السداد.
` : '';


// ==========================================
// إصدار وحفظ الفاتورة في قاعدة البيانات
// ==========================================

const issueInvoice = async () => {
  if (!currentDoc) {
    alert('اختر الطبيب أولاً.');
    return;
  }

  if (finalAmount <= 0) {
    alert('لا يمكن إصدار فاتورة بقيمة صفر أو أقل.');
    return;
  }

  const confirmed = window.confirm(
    `تأكيد إصدار الفاتورة؟\n\n` +
    `الطبيب: ${currentDoc.name}\n` +
    `الكود: ${currentDoc.id}\n` +
    `الفترة: ${monthName} ${selectedYear}\n` +
    `عدد الكشوفات المكتملة: ${completedAppointments.length}\n` +
    `قيمة الفاتورة: ${money(finalAmount)} جنيه\n\n` +
    `سيتم حفظ الفاتورة نهائياً بهذه القيمة.`
  );

  if (!confirmed) return;

  try {
    setIssuingInvoice(true);

    // التأكد أولاً من عدم وجود فاتورة لنفس الشهر
const checkResponse = await fetch(
  `https://www.doctoreg.online/backend/api/accounting/invoices?doctor_id=${currentDoc.id}&year=${selectedYear}&month=${selectedMonth}`,
  {
    headers: {
      Authorization: `Bearer ${adminToken}`
    }
  }
);

    const checkData = await checkResponse.json();

    if (!checkResponse.ok || !checkData.success) {
      throw new Error('تعذر التأكد من وجود فاتورة سابقة.');
    }

    const alreadyExists = (checkData.invoices || []).some(
      invoice =>
        String(invoice.doctor_id) === String(currentDoc.id) &&
        Number(invoice.invoice_year) === Number(selectedYear) &&
        Number(invoice.invoice_month) === Number(selectedMonth)
    );

    if (alreadyExists) {
      alert('توجد فاتورة محفوظة لهذا الطبيب عن هذا الشهر بالفعل.');
      return;
    }
// استخدام نسبة العمولة والمبلغ المحسوبين بالفعل للطبيب المحدد
// 50% للأسنان و20% لباقي التخصصات
// platformFee هنا هو إجمالي عمولة المنصة قبل خصم الإدارة
    // حفظ الفاتورة
    const response = await fetch(
      'https://www.doctoreg.online/backend/api/accounting/invoices/issue',
      {
        method: 'POST',
        headers: {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${adminToken}`
},
        body: JSON.stringify({
          doctor_id: Number(currentDoc.id),
          invoice_year: Number(selectedYear),
          invoice_month: Number(selectedMonth),
          invoice_total: Number(Number(finalAmount).toFixed(2)),
       notes: [
  `عدد الكشوفات المكتملة: ${completedAppointments.length}`,
 `عمولة المنصة (${commissionPercent}%): ${money(platformFee)} جنيه`,
  ...(discountAmount > 0
    ? [
        `خصم الإدارة: ${discountRate}%`,
        `قيمة الخصم: ${money(discountAmount)} جنيه`
      ]
    : [])
].join(' | ')
        })
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || 'فشل إصدار الفاتورة.');
    }

   alert('تم إصدار الفاتورة وحفظها بنجاح.');

await fetchSavedInvoices();
await fetchDoctorInvoiceHistory();

  } catch (error) {
    console.error('Invoice issue error:', error);
    alert(error.message || 'حدث خطأ أثناء إصدار الفاتورة.');
  } finally {
    setIssuingInvoice(false);
  }
};

// ==========================================
// ☑️ تحديد العيادات للإصدار الجماعي
// ==========================================

const toggleBulkDoctor = doctorId => {
  setSelectedBulkDoctors(previous => {
    const id = String(doctorId);

    return previous.includes(id)
      ? previous.filter(item => item !== id)
      : [...previous, id];
  });
};

const selectAllBulkDoctors = () => {
  setSelectedBulkDoctors(
    monthlyReportRows.map(row => String(row.doctorId))
  );
};

const clearBulkDoctors = () => {
  setSelectedBulkDoctors([]);
};

const updateDoctorDiscount = (doctorId, value) => {
  setDoctorDiscounts(previous => ({
    ...previous,
    [String(doctorId)]: value
  }));
};

// ==========================================
// 💰 تطبيق الخصم الجماعي على كل العيادات
// ==========================================

const applyBulkDiscountToAll = value => {
  setBulkDiscount(value);
  setDoctorDiscounts({});
};

// ==========================================
// 🧾 إصدار الفواتير الجماعي
// ==========================================

const issueBulkInvoices = async () => {
  const selectedRows = monthlyReportRows.filter(row =>
    selectedBulkDoctors.includes(String(row.doctorId))
  );

  if (selectedRows.length === 0) {
    alert('حدد عيادة واحدة على الأقل لإصدار الفواتير.');
    return;
  }

  const eligibleRows = selectedRows.filter(
    row => row.completed > 0 && row.finalAmount > 0
  );

  if (eligibleRows.length === 0) {
    alert('لا توجد عيادات محددة لديها حجوزات مكتملة ومبالغ مستحقة للإصدار.');
    return;
  }

  const skippedLocally = selectedRows.length - eligibleRows.length;

  const confirmed = window.confirm(
    `تأكيد الإصدار الجماعي؟\n\n` +
    `عدد العيادات المحددة: ${selectedRows.length}\n` +
    `عدد الفواتير المستحقة للإصدار: ${eligibleRows.length}\n` +
    `عدد العيادات بدون مبلغ مستحق: ${skippedLocally}\n\n` +
    `الفترة: ${monthName} ${selectedYear}\n` +
    `إجمالي الفواتير المتوقع: ${money(
      eligibleRows.reduce((sum, row) => sum + row.finalAmount, 0)
    )} جنيه\n\n` +
    `سيتم فحص كل عيادة قبل إصدار فاتورتها.`
  );

  if (!confirmed) return;

  setIssuingBulkInvoices(true);
  setBulkIssueResults(null);

  const results = {
    success: [],
    skipped: [],
    failed: []
  };

  try {
    // الإصدار بالتتابع لتجنب الضغط على السيرفر
    for (const row of eligibleRows) {
      try {
        // فحص وجود فاتورة سابقة لنفس العيادة والفترة
        const checkParams = new URLSearchParams({
          doctor_id: String(row.doctorId),
          year: String(selectedYear),
          month: String(selectedMonth)
        });

        const checkResponse = await fetch(
          `https://www.doctoreg.online/backend/api/accounting/invoices?${checkParams.toString()}`,
          {
            headers: {
              Authorization: `Bearer ${adminToken}`
            }
          }
        );

        const checkData = await checkResponse.json();

        if (checkResponse.status === 401) {
          throw new Error('انتهت جلسة الأدمن، يرجى تسجيل الخروج وإعادة الدخول ثم المحاولة مرة أخرى.');
        }

        if (checkResponse.status === 401) {
          throw new Error('انتهت جلسة الأدمن، يرجى تسجيل الخروج وإعادة الدخول ثم المحاولة مرة أخرى.');
        }

        if (!checkResponse.ok || !checkData.success) {
          throw new Error(
            checkData.error ||
            checkData.message ||
            `تعذر التحقق من الفواتير السابقة (HTTP ${checkResponse.status}).`
          );
        }

        const alreadyExists = (checkData.invoices || []).some(
          invoice =>
            String(invoice.doctor_id) === String(row.doctorId) &&
            Number(invoice.invoice_year) === Number(selectedYear) &&
            Number(invoice.invoice_month) === Number(selectedMonth)
        );

        if (alreadyExists) {
          results.skipped.push({
            doctorId: row.doctorId,
            doctorName: row.doctorName,
            reason: 'توجد فاتورة سابقة لهذه الفترة'
          });

          continue;
        }

        // إصدار الفاتورة
        const response = await fetch(
          'https://www.doctoreg.online/backend/api/accounting/invoices/issue',
          {
            method: 'POST',
           headers: {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${adminToken}`
},
            body: JSON.stringify({
              doctor_id: Number(row.doctorId),
              invoice_year: Number(selectedYear),
              invoice_month: Number(selectedMonth),
              invoice_total: Number(Number(row.finalAmount).toFixed(2)),
              notes: [
  `عدد الكشوفات المكتملة: ${row.completed}`,
  `عمولة المنصة (${row.commissionPercent}%): ${money(row.platformFee)} جنيه`,
  ...(Number(row.discountAmount) > 0
    ? [
        `خصم الإدارة: ${row.discountRate}%`,
        `قيمة الخصم: ${money(row.discountAmount)} جنيه`
      ]
    : [])
].join(' | ')
            })
          }
        );

        const data = await response.json();

        if (response.status === 409) {
          results.skipped.push({
            doctorId: row.doctorId,
            doctorName: row.doctorName,
            reason: data.error || 'توجد فاتورة سابقة لهذه الفترة'
          });
          continue;
        }

        if (!response.ok || !data.success) {
          throw new Error(
            data.error || 'فشل إصدار الفاتورة.'
          );
        }

        results.success.push({
          doctorId: row.doctorId,
          doctorName: row.doctorName,
          amount: Number(Number(row.finalAmount).toFixed(2))
        });

      } catch (error) {
        console.error(
          `فشل إصدار فاتورة العيادة ${row.doctorId}:`,
          error
        );

        results.failed.push({
          doctorId: row.doctorId,
          doctorName: row.doctorName,
          reason: error.message || 'خطأ غير معروف'
        });
      }
    }

    // تسجيل العيادات التي لا تستحق فاتورة
    selectedRows
      .filter(row => row.completed === 0 || row.finalAmount <= 0)
      .forEach(row => {
        results.skipped.push({
          doctorId: row.doctorId,
          doctorName: row.doctorName,
          reason: 'لا توجد حجوزات مكتملة أو قيمة الفاتورة صفر'
        });
      });

    setBulkIssueResults(results);

   // تحديث سجل الفواتير بعد انتهاء العملية
    await fetchSavedInvoices();
    if (selectedDocId) {
      await fetchDoctorInvoiceHistory();
    }

    const message =
      `انتهت عملية الإصدار الجماعي.\n\n` +
      `تم الإصدار بنجاح: ${results.success.length}\n` +
      `تم التخطي: ${results.skipped.length}\n` +
      `فشل الإصدار: ${results.failed.length}`;

    alert(message);

  } catch (error) {
    console.error('خطأ الإصدار الجماعي:', error);
    alert('حدث خطأ عام أثناء عملية الإصدار الجماعي.');
  } finally {
    setIssuingBulkInvoices(false);
  }
};

// ==========================================
// 🧾 إصدار فاتورة فردية من صف العيادة بالجدول
// ==========================================

const issueSingleRowInvoice = async row => {
  const roundedAmount = Number(Number(row.finalAmount || 0).toFixed(2));

  if (!row.completed || row.completed <= 0) {
    alert('لا يمكن إصدار فاتورة لعيادة بدون كشوفات مكتملة في هذا الشهر.');
    return;
  }

  if (roundedAmount <= 0) {
    alert('لا يمكن إصدار فاتورة بقيمة صفر أو أقل.');
    return;
  }

  const confirmed = window.confirm(
    `تأكيد إصدار الفاتورة؟\n\n` +
    `الطبيب: ${row.doctorName}\n` +
    `الكود: ${row.doctorId}\n` +
    `الفترة: ${monthName} ${selectedYear}\n` +
    `عدد الكشوفات المكتملة: ${row.completed}\n` +
    `قيمة الفاتورة: ${money(roundedAmount)} جنيه\n\n` +
    `سيتم حفظ الفاتورة نهائياً بهذه القيمة.`
  );

  if (!confirmed) return;

  try {
    setIssuingRowDoctorId(String(row.doctorId));

    const checkParams = new URLSearchParams({
      doctor_id: String(row.doctorId),
      year: String(selectedYear),
      month: String(selectedMonth)
    });

    const checkResponse = await fetch(
      `https://www.doctoreg.online/backend/api/accounting/invoices?${checkParams.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${adminToken}`
        }
      }
    );

    const checkData = await checkResponse.json();

    if (!checkResponse.ok || !checkData.success) {
      throw new Error(checkData.error || 'تعذر التحقق من الفواتير السابقة.');
    }

    const alreadyExists = (checkData.invoices || []).some(
      invoice =>
        String(invoice.doctor_id) === String(row.doctorId) &&
        Number(invoice.invoice_year) === Number(selectedYear) &&
        Number(invoice.invoice_month) === Number(selectedMonth)
    );

    if (alreadyExists) {
      alert('توجد فاتورة محفوظة لهذا الطبيب عن هذا الشهر بالفعل.');
      await fetchSavedInvoices();
      return;
    }

    const response = await fetch(
      'https://www.doctoreg.online/backend/api/accounting/invoices/issue',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          doctor_id: Number(row.doctorId),
          invoice_year: Number(selectedYear),
          invoice_month: Number(selectedMonth),
          invoice_total: roundedAmount,
          notes: [
            `عدد الكشوفات المكتملة: ${row.completed}`,
            `عمولة المنصة (${row.commissionPercent}%): ${money(row.platformFee)} جنيه`,
            ...(Number(row.discountAmount) > 0
              ? [
                  `خصم الإدارة: ${row.discountRate}%`,
                  `قيمة الخصم: ${money(row.discountAmount)} جنيه`
                ]
              : [])
          ].join(' | ')
        })
      }
    );

    const data = await response.json();

    if (response.status === 409) {
      alert(data.error || 'توجد فاتورة محفوظة لهذا الطبيب عن هذا الشهر بالفعل.');
      await fetchSavedInvoices();
      return;
    }

    if (!response.ok || !data.success) {
      throw new Error(data.error || 'فشل إصدار الفاتورة.');
    }

    alert(`تم إصدار فاتورة د. ${row.doctorName} بنجاح لشهر ${monthName} ${selectedYear}.`);

    await fetchSavedInvoices();
    if (String(selectedDocId) === String(row.doctorId)) {
      await fetchDoctorInvoiceHistory();
    }
  } catch (error) {
    console.error(`فشل إصدار فاتورة العيادة ${row.doctorId}:`, error);
    alert(error.message || 'حدث خطأ أثناء إصدار الفاتورة.');
  } finally {
    setIssuingRowDoctorId(null);
  }
};
// ==========================================
// 💬 إرسال الفاتورة PDF + الملخص واتساب من صف العيادة مباشرة
// ==========================================

const escapeInvoiceHtml = value =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const resolveFreshDoctorWhatsAppPhone = async (doctorId, fallbackDoc) => {
  let latestDoc = fallbackDoc || null;

  try {
    const res = await fetch(`https://www.doctoreg.online/backend/doctors?t=${Date.now()}`, {
      cache: 'no-store'
    });
    if (res.ok) {
      const list = await res.json();
      const found = Array.isArray(list)
        ? list.find((d) => Number(d.id) === Number(doctorId))
        : null;
      if (found) latestDoc = found;
    }
  } catch (err) {
    console.warn('تعذر تحديث رقم الطبيب لحظياً، سيتم استخدام الرقم المحمل مسبقاً:', err);
  }

  const normalizeWaPhone = (value) => {
    let digits = String(value || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('0020')) digits = digits.slice(2);
    if (digits.startsWith('20')) return digits;
    if (digits.startsWith('0')) return `20${digits.slice(1)}`;
    if (digits.length === 10 && digits.startsWith('1')) return `20${digits}`;
    return digits;
  };

  const isEgyptMobile = (value) => {
    const digits = String(value || '').replace(/\D/g, '');
    return (
      /^01[0125]\d{8}$/.test(digits) ||
      /^201[0125]\d{8}$/.test(digits) ||
      /^00201[0125]\d{8}$/.test(digits) ||
      /^1[0125]\d{8}$/.test(digits)
    );
  };

  // الأولوية لرقم العيادة أولاً، وإن كان أرضياً أو فارغاً يرجع للموبايل الشخصي
  const clinicPhone = latestDoc?.clinic_whatsapp || latestDoc?.clinic_mobile || latestDoc?.mobile || '';
  const personalPhone = latestDoc?.personal_mobile || '';

  const pickedPhone = isEgyptMobile(clinicPhone)
    ? clinicPhone
    : isEgyptMobile(personalPhone)
    ? personalPhone
    : clinicPhone || personalPhone;

  return normalizeWaPhone(pickedPhone);
};

const sendRowWhatsApp = async row => {
  const doc = row.doctor;
  if (!doc) return;

  let waPhone = '';

  const rowInvoiceNumber = `DOC-${selectedYear}${String(selectedMonth).padStart(2, '0')}-${row.doctorId}`;
  const roundedFinal = Number(Number(row.finalAmount || 0).toFixed(2));

  const rowMessage =
    `🧾 فاتورة مستحقات دكتور EG\n\n` +
    `رقم الفاتورة: ${rowInvoiceNumber}\n` +
    `الطبيب: ${row.doctorName}\n` +
    `كود الطبيب: ${row.doctorId}\n` +
    `الفترة: ${monthName} ${selectedYear}\n\n` +
    `إجمالي الحجوزات: ${row.total}\n` +
    `الحجوزات المكتملة: ${row.completed}\n` +
    `الحجوزات المعلقة: ${row.pending}\n` +
    `الحجوزات الغائبة: ${row.absent}\n\n` +
    `إجمالي الكشوفات المكتملة: ${money(row.totalAmount)} ج.م\n` +
    `مستحقات المنصة ${row.commissionPercent}%: ${money(row.platformFee)} ج.م\n` +
    (Number(row.discountAmount) > 0
      ? `خصم الإدارة ${row.discountRate}%: ${money(row.discountAmount)} ج.م\n`
      : '') +
    `✅ صافي المستحق للمنصة: ${money(roundedFinal)} ج.م\n\n` +
    `طرق السداد:\n` +
    `فودافون كاش: 01032368436\n` +
    `إنستاباي: 01225929828\n\n` +
    `برجاء إرسال صورة إيصال التحويل بعد السداد على واتساب: 01147098744`;

  // فتح نافذة واتساب فوراً لتفادي منع النوافذ المنبثقة
  const waWindow = window.open('', '_blank');
  if (waWindow) {
    waWindow.document.write(
      '<div dir="rtl" style="font-family:Arial,sans-serif;text-align:center;padding:50px;">⏳ جاري تجهيز نسخة الفاتورة PDF وفتح واتساب...</div>'
    );
  }

 let messageToSend = rowMessage;
  let wrapper = null;
  let container = null;
  const prevScrollY = window.scrollY;

 try {
    setSendingRowDoctorId(String(row.doctorId));

    waPhone = await resolveFreshDoctorWhatsAppPhone(row.doctorId, doc);
    if (!waPhone) {
      if (waWindow && !waWindow.closed) waWindow.close();
      alert(`لا يوجد رقم واتساب مسجل للطبيب: ${row.doctorName}`);
      return;
    }

    const completedRows = monthlyAppointments
      .filter(
        app =>
          String(app.doctor_id) === String(row.doctorId) &&
          getStatus(app.status).completed
      )
      .sort((a, b) => getAppointmentDate(a) - getAppointmentDate(b));

    const tableRowsHtml =
      completedRows.length === 0
        ? `<tr><td colspan="4" style="padding:14px;text-align:center;color:#64748b;border:1px solid #e2e8f0;">لا توجد كشوفات مكتملة لهذه الفترة.</td></tr>`
        : completedRows
            .map((app, index) => {
              const appDate = getAppointmentDate(app);
              const dateText = appDate
                ? appDate.toLocaleDateString('ar-EG')
                : '—';
              const patientName = app.patient_name || app.name || 'غير مسجل';

              return `
                <tr>
                  <td style="padding:9px;border:1px solid #e2e8f0;text-align:center;">${index + 1}</td>
                  <td style="padding:9px;border:1px solid #e2e8f0;text-align:right;">${escapeInvoiceHtml(patientName)}</td>
                  <td style="padding:9px;border:1px solid #e2e8f0;text-align:center;">${escapeInvoiceHtml(dateText)}</td>
                  <td style="padding:9px;border:1px solid #e2e8f0;text-align:center;">${money(row.fee)} ج.م</td>
                </tr>
              `;
            })
            .join('');

    wrapper = document.createElement('div');
    wrapper.style.position = 'relative';
    wrapper.style.width = '100%';
    wrapper.style.background = '#f8fafc';
    wrapper.style.padding = '16px';
    wrapper.style.boxSizing = 'border-box';
    wrapper.style.zIndex = '99999';

    container = document.createElement('div');
    container.setAttribute('dir', 'rtl');
    container.style.width = '760px';
    container.style.maxWidth = '100%';
    container.style.margin = '0 auto';
    container.style.background = '#ffffff';
    container.style.padding = '28px';
    container.style.color = '#0f172a';
    container.style.fontFamily = 'Tahoma, Arial, sans-serif';
    container.style.boxSizing = 'border-box';

    container.innerHTML = `
      <div style="border-bottom:3px solid #0f766e;padding-bottom:14px;margin-bottom:18px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
        <div>
          <h2 style="margin:0;color:#0f766e;font-size:22px;">فاتورة مستحقات منصة دكتور EG</h2>
          <div style="color:#475569;font-size:13px;margin-top:6px;">الطبيب: <b>${escapeInvoiceHtml(row.doctorName)}</b></div>
          <div style="color:#475569;font-size:13px;margin-top:3px;">كود العيادة: <b>${escapeInvoiceHtml(row.doctorId)}</b></div>
        </div>
        <div style="text-align:left;font-size:13px;color:#334155;line-height:1.8;">
          <div>رقم الفاتورة: <b>${escapeInvoiceHtml(rowInvoiceNumber)}</b></div>
          <div>الفترة: <b>${escapeInvoiceHtml(monthName)} ${escapeInvoiceHtml(selectedYear)}</b></div>
        </div>
      </div>

      <h3 style="margin:0 0 10px;font-size:15px;color:#0f172a;">📋 الكشوفات المكتملة خلال الشهر (${completedRows.length})</h3>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:18px;">
        <thead>
          <tr style="background:#f0fdfa;">
            <th style="padding:10px;border:1px solid #cbd5e1;text-align:center;">#</th>
            <th style="padding:10px;border:1px solid #cbd5e1;text-align:right;">اسم المريض</th>
            <th style="padding:10px;border:1px solid #cbd5e1;text-align:center;">تاريخ الحجز</th>
            <th style="padding:10px;border:1px solid #cbd5e1;text-align:center;">قيمة الكشف</th>
          </tr>
        </thead>
        <tbody>${tableRowsHtml}</tbody>
      </table>

      <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:14px;max-width:380px;margin-right:auto;font-size:14px;line-height:2;">
        <div style="display:flex;justify-content:space-between;"><span>إجمالي الكشوفات المكتملة:</span><b>${money(row.totalAmount)} ج.م</b></div>
        <div style="display:flex;justify-content:space-between;"><span>عمولة المنصة (${row.commissionPercent}%):</span><b>${money(row.platformFee)} ج.م</b></div>
        ${Number(row.discountAmount) > 0 ? `<div style="display:flex;justify-content:space-between;"><span>خصم الإدارة (${row.discountRate}%):</span><b style="color:#dc2626;">- ${money(row.discountAmount)} ج.م</b></div>` : ''}
        <div style="display:flex;justify-content:space-between;border-top:2px solid #0284c7;padding-top:6px;margin-top:6px;color:#0369a1;font-weight:800;">
          <span>صافي مستحقات المنصة:</span>
          <span>${money(roundedFinal)} ج.م</span>
        </div>
      </div>

      <div style="margin-top:18px;border-top:1px solid #e2e8f0;padding-top:12px;font-size:12px;color:#475569;line-height:1.9;">
        <b>طرق السداد:</b><br/>
        فودافون كاش: 01032368436<br/>
        إنستاباي: 01225929828<br/>
        إرسال إيصال التحويل واتساب: 01147098744
      </div>
    `;

   wrapper.appendChild(container);
    document.body.insertBefore(wrapper, document.body.firstChild);
    window.scrollTo(0, 0);

    const html2pdfModule = await import('html2pdf.js');
    const html2pdf = html2pdfModule.default || html2pdfModule;

    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    await new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    );

    const pdfBlob = await html2pdf()
      .set({
        margin: [8, 7, 8, 7],
        filename: `${rowInvoiceNumber}.pdf`,
        image: { type: 'jpeg', quality: 0.95 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          scrollX: 0,
          scrollY: 0
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['css', 'legacy'], avoid: ['tr'] }
      })
      .from(container)
      .outputPdf('blob');

    const formData = new FormData();
    formData.append('file', pdfBlob, `${rowInvoiceNumber}.pdf`);
    formData.append('filename', rowInvoiceNumber);

    const uploadRes = await fetch(
      'https://www.doctoreg.online/backend/api/accounting/invoices/upload-pdf',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminToken}`
        },
        body: formData
      }
    );

    const uploadData = await uploadRes.json();

    if (uploadRes.ok && uploadData?.success && uploadData?.url) {
      messageToSend = `${rowMessage}\n\n📄 رابط تحميل نسخة الفاتورة PDF:\n${uploadData.url}`;
    }
  } catch (error) {
    console.error(`خطأ تجهيز PDF للطبيب ${row.doctorId}:`, error);
  } finally {
    if (wrapper && wrapper.parentNode) {
      wrapper.parentNode.removeChild(wrapper);
    }
    window.scrollTo(0, prevScrollY);
    setSendingRowDoctorId(null);
  }

  const waUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(messageToSend)}`;

  if (waWindow) {
    waWindow.location.href = waUrl;
  } else {
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }
};

// ==========================================
// 🏥 الفاتورة المجمّعة لفروع نفس الطبيب (اختياري)
// ==========================================

const normalizeGroupPhoneKey = (doc) => {
  const cleanDigits = (val) => {
    let d = String(val || '').replace(/\D/g, '');
    if (d.startsWith('0020')) d = d.slice(2);
    if (d.startsWith('20') && d.length >= 12) d = d.slice(2);
    if (d.startsWith('0')) d = d.slice(1);
    return d;
  };
  const personal = cleanDigits(doc?.personal_mobile);
  const clinic = cleanDigits(doc?.mobile);
  const key = personal.length >= 10 ? personal : clinic.length >= 10 ? clinic : '';
  return key ? key.slice(-10) : '';
};

const groupedDoctorBranches = (() => {
  const map = new Map();

  monthlyReportRows.forEach((row) => {
    const key = normalizeGroupPhoneKey(row.doctor);
    if (!key) return;

    if (!map.has(key)) {
      map.set(key, {
        key,
        displayName: row.doctorName,
        displayPhone: row.doctor?.personal_mobile || row.doctor?.mobile || key,
        primaryDoctor: row.doctor,
        rows: []
      });
    }

    map.get(key).rows.push(row);
  });

  return Array.from(map.values())
    .filter((group) => group.rows.length > 1)
    .map((group) => {
      const sortedRows = [...group.rows].sort(
        (a, b) => Number(a.doctorId) - Number(b.doctorId)
      );
      const totals = sortedRows.reduce(
        (acc, r) => ({
          total: acc.total + Number(r.total || 0),
          completed: acc.completed + Number(r.completed || 0),
          pending: acc.pending + Number(r.pending || 0),
          absent: acc.absent + Number(r.absent || 0),
          totalAmount: acc.totalAmount + Number(r.totalAmount || 0),
          platformFee: acc.platformFee + Number(r.platformFee || 0),
          discountAmount: acc.discountAmount + Number(r.discountAmount || 0),
          finalAmount: acc.finalAmount + Number(r.finalAmount || 0)
        }),
        {
          total: 0,
          completed: 0,
          pending: 0,
          absent: 0,
          totalAmount: 0,
          platformFee: 0,
          discountAmount: 0,
          finalAmount: 0
        }
      );

      return {
        ...group,
        rows: sortedRows,
        totals: {
          ...totals,
          finalAmount: Number(totals.finalAmount.toFixed(2))
        }
      };
    });
})();

const buildCombinedInvoicePdf = async (group, mode = 'blob') => {
  const fileCode = `DOC-GRP-${selectedYear}${String(selectedMonth).padStart(2, '0')}-${group.key.slice(-4)}`;
  let wrapper = null;
  let container = null;
  const prevScrollY = window.scrollY;

  try {
    const branchSummaryHtml = group.rows
      .map((r) => {
        const loc = [r.doctor?.city, r.doctor?.area].filter(Boolean).join(' - ') || '—';
        return `
          <tr>
            <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;">${escapeInvoiceHtml(r.doctorId)}</td>
            <td style="padding:8px;border:1px solid #cbd5e1;text-align:right;">
              <b>${escapeInvoiceHtml(r.doctorName)}</b>
              <div style="font-size:11px;color:#64748b;">${escapeInvoiceHtml(loc)}</div>
            </td>
            <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;">${r.completed}</td>
            <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;">${money(r.totalAmount)} ج.م</td>
            <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;">${money(r.platformFee)} ج.م (${r.commissionPercent}%)</td>
            <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;">${Number(r.discountAmount) > 0 ? `${money(r.discountAmount)} ج.م` : '—'}</td>
            <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;font-weight:bold;color:#0f766e;">${money(r.finalAmount)} ج.م</td>
          </tr>
        `;
      })
      .join('');

    const branchIdsSet = new Set(group.rows.map((r) => String(r.doctorId)));
    const branchLabelById = new Map(
      group.rows.map((r) => [
        String(r.doctorId),
        [r.doctor?.area || r.doctor?.city || r.doctorName, `كود ${r.doctorId}`].filter(Boolean).join(' - ')
      ])
    );

    const completedRows = monthlyAppointments
      .filter(
        (app) =>
          branchIdsSet.has(String(app.doctor_id)) &&
          getStatus(app.status).completed
      )
      .sort((a, b) => {
        const diff = Number(a.doctor_id) - Number(b.doctor_id);
        return diff !== 0 ? diff : getAppointmentDate(a) - getAppointmentDate(b);
      });

    const detailsRowsHtml =
      completedRows.length === 0
        ? `<tr><td colspan="5" style="padding:14px;text-align:center;color:#64748b;border:1px solid #e2e8f0;">لا توجد كشوفات مكتملة لهذه الفترة.</td></tr>`
        : completedRows
            .map((app, index) => {
              const appDate = getAppointmentDate(app);
              const dateLabel = Number.isNaN(appDate.getTime())
                ? '—'
                : appDate.toLocaleDateString('ar-EG');
              const branchRow = group.rows.find((r) => String(r.doctorId) === String(app.doctor_id));
              const feeVal = app.price ?? branchRow?.fee ?? 0;

              return `
                <tr>
                  <td style="padding:7px;border:1px solid #e2e8f0;text-align:center;">${index + 1}</td>
                  <td style="padding:7px;border:1px solid #e2e8f0;text-align:right;font-size:11.5px;">${escapeInvoiceHtml(branchLabelById.get(String(app.doctor_id)) || app.doctor_id)}</td>
                  <td style="padding:7px;border:1px solid #e2e8f0;text-align:right;">${escapeInvoiceHtml(app.patient_name || 'غير مسجل')}</td>
                  <td style="padding:7px;border:1px solid #e2e8f0;text-align:center;">${escapeInvoiceHtml(dateLabel)}</td>
                  <td style="padding:7px;border:1px solid #e2e8f0;text-align:center;">${money(feeVal)} ج.م</td>
                </tr>
              `;
            })
            .join('');

    wrapper = document.createElement('div');
    wrapper.style.position = 'relative';
    wrapper.style.width = '100%';
    wrapper.style.background = '#f8fafc';
    wrapper.style.padding = '16px';
    wrapper.style.boxSizing = 'border-box';
    wrapper.style.zIndex = '99999';

    container = document.createElement('div');
    container.setAttribute('dir', 'rtl');
    container.style.width = '760px';
    container.style.maxWidth = '100%';
    container.style.margin = '0 auto';
    container.style.background = '#ffffff';
    container.style.padding = '26px';
    container.style.color = '#0f172a';
    container.style.fontFamily = 'Tahoma, Arial, sans-serif';
    container.style.boxSizing = 'border-box';

    container.innerHTML = `
      <div style="border-bottom:3px solid #0f766e;padding-bottom:14px;margin-bottom:18px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
        <div>
          <h2 style="margin:0;color:#0f766e;font-size:21px;">فاتورة مجمّعة لفروع الطبيب — دكتور EG</h2>
          <div style="color:#475569;font-size:13px;margin-top:6px;">الطبيب: <b>${escapeInvoiceHtml(group.displayName)}</b></div>
          <div style="color:#475569;font-size:12.5px;margin-top:3px;">عدد الفروع: <b>${group.rows.length}</b> | رقم التواصل: <b dir="ltr">${escapeInvoiceHtml(group.displayPhone)}</b></div>
        </div>
        <div style="text-align:left;font-size:12.5px;color:#334155;line-height:1.8;">
          <div>رقم المرجع: <b>${escapeInvoiceHtml(fileCode)}</b></div>
          <div>الفترة: <b>${escapeInvoiceHtml(`${monthName} ${selectedYear}`)}</b></div>
          <div>إجمالي الكشوفات المكتملة: <b>${group.totals.completed}</b></div>
        </div>
      </div>

      <h3 style="margin:0 0 8px;font-size:14.5px;color:#0f172a;">🏥 ملخص المستحقات حسب الفرع</h3>
      <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:18px;">
        <thead>
          <tr style="background:#f0fdfa;">
            <th style="padding:8px;border:1px solid #cbd5e1;text-align:center;">الكود</th>
            <th style="padding:8px;border:1px solid #cbd5e1;text-align:right;">الفرع / المنطقة</th>
            <th style="padding:8px;border:1px solid #cbd5e1;text-align:center;">مكتمل</th>
            <th style="padding:8px;border:1px solid #cbd5e1;text-align:center;">إجمالي الكشوفات</th>
            <th style="padding:8px;border:1px solid #cbd5e1;text-align:center;">العمولة</th>
            <th style="padding:8px;border:1px solid #cbd5e1;text-align:center;">الخصم</th>
            <th style="padding:8px;border:1px solid #cbd5e1;text-align:center;">الصافي</th>
          </tr>
        </thead>
        <tbody>${branchSummaryHtml}</tbody>
      </table>

      <div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:10px;padding:12px 16px;margin-bottom:18px;font-size:13.5px;line-height:2;max-width:390px;margin-right:auto;">
        <div style="display:flex;justify-content:space-between;"><span>إجمالي الكشوفات المكتملة:</span><b>${money(group.totals.totalAmount)} ج.م</b></div>
        <div style="display:flex;justify-content:space-between;"><span>إجمالي مستحقات المنصة:</span><b>${money(group.totals.platformFee)} ج.م</b></div>
        ${Number(group.totals.discountAmount) > 0 ? `<div style="display:flex;justify-content:space-between;"><span>إجمالي الخصومات:</span><b style="color:#dc2626;">- ${money(group.totals.discountAmount)} ج.م</b></div>` : ''}
        <div style="display:flex;justify-content:space-between;border-top:1px solid #5eead4;padding-top:6px;margin-top:4px;font-size:15px;"><span>صافي المستحق المجمّع:</span><b style="color:#0f766e;">${money(group.totals.finalAmount)} ج.م</b></div>
      </div>

      <h3 style="margin:0 0 8px;font-size:14.5px;color:#0f172a;">📋 تفاصيل الحجوزات المكتملة (${completedRows.length})</h3>
      <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:16px;">
        <thead>
          <tr style="background:#f8fafc;">
            <th style="padding:8px;border:1px solid #cbd5e1;text-align:center;">#</th>
            <th style="padding:8px;border:1px solid #cbd5e1;text-align:right;">الفرع</th>
            <th style="padding:8px;border:1px solid #cbd5e1;text-align:right;">اسم المريض</th>
            <th style="padding:8px;border:1px solid #cbd5e1;text-align:center;">تاريخ الحجز</th>
            <th style="padding:8px;border:1px solid #cbd5e1;text-align:center;">قيمة الكشف</th>
          </tr>
        </thead>
        <tbody>${detailsRowsHtml}</tbody>
      </table>

      <div style="margin-top:14px;border-top:1px solid #e2e8f0;padding-top:10px;font-size:12px;color:#475569;line-height:1.9;">
        <b>طرق السداد:</b><br/>
        فودافون كاش: 01032368436<br/>
        إنستاباي: 01225929828<br/>
        إرسال صورة إيصال التحويل على واتساب: 01147098744
      </div>
    `;

    wrapper.appendChild(container);
    document.body.insertBefore(wrapper, document.body.firstChild);
    window.scrollTo(0, 0);

    const html2pdfModule = await import('html2pdf.js');
    const html2pdf = html2pdfModule.default || html2pdfModule;

    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    );

    const worker = html2pdf()
      .set({
        margin: [8, 7, 8, 7],
        filename: `${fileCode}.pdf`,
        image: { type: 'jpeg', quality: 0.96 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['css', 'legacy'], avoid: ['tr'] }
      })
      .from(container);

    if (mode === 'save') {
      await worker.save();
      return { fileCode, pdfBlob: null };
    }

    const pdfBlob = await worker.outputPdf('blob');
    return { fileCode, pdfBlob };
  } finally {
    if (wrapper && wrapper.parentNode) {
      wrapper.parentNode.removeChild(wrapper);
    }
    window.scrollTo(0, prevScrollY);
  }
};

const handleDownloadCombinedPDF = async (group) => {
  try {
    setGeneratingGroupKey(group.key);
    await buildCombinedInvoicePdf(group, 'save');
  } catch (error) {
    console.error('Combined PDF Download Error:', error);
    alert('تعذر تحميل الفاتورة المجمّعة PDF.');
  } finally {
    setGeneratingGroupKey('');
  }
};

const handleSendCombinedWhatsApp = async (group) => {
  const waWindow = window.open('', '_blank');
  if (waWindow) {
    waWindow.document.write(
      '<div dir="rtl" style="font-family:Arial,sans-serif;text-align:center;padding:50px;">⏳ جاري تجهيز الفاتورة المجمّعة PDF وفتح واتساب...</div>'
    );
  }

  let waPhone = '';
  const branchesLines = group.rows
    .map((r) => {
      const loc = [r.doctor?.city, r.doctor?.area].filter(Boolean).join(' - ') || r.doctorName;
      return `• كود ${r.doctorId} (${loc}): ${r.completed} كشف مكتمل — ${money(r.finalAmount)} ج.م`;
    })
    .join('\n');

  const fileCode = `DOC-GRP-${selectedYear}${String(selectedMonth).padStart(2, '0')}-${group.key.slice(-4)}`;

  const baseMessage =
    `🧾 فاتورة مجمّعة لجميع الفروع — دكتور EG\n\n` +
    `رقم المرجع: ${fileCode}\n` +
    `الطبيب: ${group.displayName}\n` +
    `الفترة: ${monthName} ${selectedYear}\n` +
    `عدد الفروع: ${group.rows.length}\n\n` +
    `📌 تفاصيل الفروع:\n${branchesLines}\n\n` +
    `إجمالي الكشوفات المكتملة: ${group.totals.completed} (${money(group.totals.totalAmount)} ج.م)\n` +
    `إجمالي مستحقات المنصة: ${money(group.totals.platformFee)} ج.م\n` +
    (Number(group.totals.discountAmount) > 0
      ? `إجمالي الخصومات: ${money(group.totals.discountAmount)} ج.م\n`
      : '') +
    `✅ صافي المستحق المجمّع: ${money(group.totals.finalAmount)} ج.م\n\n` +
    `طرق السداد:\n` +
    `فودافون كاش: 01032368436\n` +
    `إنستاباي: 01225929828\n\n` +
    `برجاء إرسال صورة إيصال التحويل بعد السداد على واتساب: 01147098744`;

  let messageToSend = baseMessage;

  try {
    setSendingGroupKey(group.key);

    waPhone = await resolveFreshDoctorWhatsAppPhone(
      group.primaryDoctor?.id,
      group.primaryDoctor
    );

    if (!waPhone) {
      if (waWindow && !waWindow.closed) waWindow.close();
      alert(`لا يوجد رقم واتساب مسجل للطبيب: ${group.displayName}`);
      return;
    }

    const { pdfBlob } = await buildCombinedInvoicePdf(group, 'blob');
    if (pdfBlob) {
      const formData = new FormData();
      formData.append('file', pdfBlob, `${fileCode}.pdf`);
      formData.append('filename', fileCode);

      const uploadRes = await fetch(
        'https://www.doctoreg.online/backend/api/accounting/invoices/upload-pdf',
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
          body: formData
        }
      );

      const uploadData = await uploadRes.json();
      if (uploadRes.ok && uploadData?.success && uploadData?.url) {
        messageToSend = `${baseMessage}\n\n📄 رابط تحميل الفاتورة المجمّعة PDF:\n${uploadData.url}`;
      }
    }
  } catch (error) {
    console.error('Combined WhatsApp Error:', error);
  } finally {
    setSendingGroupKey('');
  }

  if (!waPhone) return;

  const waUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(messageToSend)}`;
  if (waWindow) {
    waWindow.location.href = waUrl;
  } else {
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }
};
// ==========================================
// 💸 تسجيل تحويل مالي لفاتورة محددة
// ==========================================

const handleRecordPayment = async () => {
  const selectedInvoice = savedInvoices.find(
    invoice => String(invoice.id) === String(selectedPaymentInvoiceId)
  );

  if (!selectedInvoice) {
    alert('من فضلك اختر الفاتورة التي تريد تسجيل التحويل لها.');
    return;
  }

  const amount = Number(paymentAmount);
  const invoiceTotal = Number(selectedInvoice.invoice_total);

  if (!Number.isFinite(amount) || amount <= 0) {
    alert('من فضلك أدخل مبلغ تحويل صحيح.');
    return;
  }

  if (amount < invoiceTotal) {
    alert(
      `مبلغ التحويل لا يمكن أن يكون أقل من قيمة الفاتورة (${money(invoiceTotal)} ج.م).`
    );
    return;
  }

  if (!paymentDate) {
    alert('من فضلك اختر تاريخ التحويل.');
    return;
  }

  if (!window.confirm(
    `تأكيد تسجيل تحويل بقيمة ${money(amount)} ج.م لهذه الفاتورة؟`
  )) {
    return;
  }

  try {
    setRecordingPayment(true);

    const response = await fetch(
      'https://www.doctoreg.online/backend/api/accounting/payments',
      {
        method: 'POST',
       headers: {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${adminToken}`
},
        body: JSON.stringify({
          invoice_id: Number(selectedInvoice.id),
          amount,
          payment_date: paymentDate,
          reference_number: paymentReference.trim() || null,
          notes: paymentNotes.trim() || null
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || data.message || 'تعذر تسجيل التحويل.'
      );
    }

    alert('✅ تم تسجيل التحويل بنجاح، وأصبحت الفاتورة مدفوعة بالكامل.');

    setSelectedPaymentInvoiceId('');
    setPaymentAmount('');
    setPaymentReference('');
    setPaymentNotes('');

    await fetchSavedInvoices();
    await fetchSavedPayments();
    await fetchDoctorInvoiceHistory();

  } catch (error) {
    console.error('خطأ تسجيل التحويل:', error);
    alert(error.message || 'حدث خطأ أثناء تسجيل التحويل.');
  } finally {
    setRecordingPayment(false);
  }
};

  // ==========================================
  // تنزيل الفاتورة PDF
  // ==========================================

  const downloadInvoicePDF = async () => {
    if (!invoiceRef.current || !currentDoc) return;

    try {
      setDownloading(true);

      const html2pdfModule = await import('html2pdf.js');

      const html2pdf =
        html2pdfModule.default || html2pdfModule;

      // انتظار تحميل الخطوط
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      await html2pdf()
        .set({
          margin: [8, 7, 8, 7],
          filename: `${invoiceNumber}.pdf`,
          image: {
            type: 'jpeg',
            quality: 0.98
          },
          html2canvas: {
            scale: 2,
            useCORS: true,
            backgroundColor: '#ffffff',
            scrollY: 0
          },
          jsPDF: {
            unit: 'mm',
            format: 'a4',
            orientation: 'portrait'
          },
          pagebreak: {
            mode: ['css', 'legacy'],
            avoid: ['tr', '.invoice-summary']
          }
        })
        .from(invoiceRef.current)
        .save();

    } catch (error) {
      console.error('خطأ إنشاء PDF:', error);
      alert('تعذر إنشاء ملف PDF. حاول مرة أخرى.');
    } finally {
      setDownloading(false);
    }
  };

// مفتاح مستقل لكل طبيب ولكل شهر وسنة
const getManualPaymentKey = (doctorId) => {
  return `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${doctorId}`;
};

// ==========================================
// 🟡 علامات المطالبة اليدوية
// ==========================================

const [manualClaimMarks, setManualClaimMarks] = React.useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem('doctoreg_manual_claim_marks') || '{}'
    );
  } catch {
    return {};
  }
});

const toggleManualClaimMark = (doctorId) => {
  const key = getManualPaymentKey(doctorId);

  const nextMarks = {
    ...manualClaimMarks,
    [key]: !manualClaimMarks[key]
  };

  setManualClaimMarks(nextMarks);

  try {
    localStorage.setItem(
      'doctoreg_manual_claim_marks',
      JSON.stringify(nextMarks)
    );
  } catch (error) {
    console.error('تعذر حفظ علامة المطالبة:', error);
    alert('تعذر حفظ علامة المطالبة على هذا المتصفح.');
  }
};

// تغيير العلامة اليدوية وحفظها في المتصفح
const toggleManualPaidMark = (doctorId) => {
  const key = getManualPaymentKey(doctorId);
  const nextMarks = {
    ...manualPaidMarks,
    [key]: !manualPaidMarks[key]
  };

  setManualPaidMarks(nextMarks);

  try {
    localStorage.setItem(
      'doctoreg_manual_paid_marks',
      JSON.stringify(nextMarks)
    );
  } catch (error) {
    console.error('تعذر حفظ علامة السداد:', error);
    alert('تعذر حفظ العلامة على هذا المتصفح.');
  }
};



// ==========================================
// 📄 تنزيل التقرير الشهري الشامل PDF
// ==========================================

const downloadMonthlyReportPDF = async () => {
  if (!monthlyReportRef.current) {
    alert('التقرير غير جاهز للتصدير.');
    return;
  }

  if (monthlyReportRows.length === 0) {
    alert('لا توجد حجوزات خلال الشهر المحدد لإنشاء التقرير.');
    return;
  }

  try {
    setDownloadingMonthlyReport(true);

    const html2pdfModule = await import('html2pdf.js');
    const html2pdf = html2pdfModule.default || html2pdfModule;

    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    await html2pdf()
      .set({
        margin: [8, 7, 8, 7],
        filename: `Monthly-Accounting-${selectedYear}-${String(selectedMonth).padStart(2, '0')}.pdf`,
        image: {
          type: 'jpeg',
          quality: 0.98
        },
        html2canvas: {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          scrollY: 0
        },
        jsPDF: {
          unit: 'mm',
          format: 'a4',
          orientation: 'landscape'
        },
        pagebreak: {
          mode: ['css', 'legacy'],
          avoid: ['tr']
        }
      })
      .from(monthlyReportRef.current)
      .save();

  } catch (error) {
    console.error('خطأ تنزيل التقرير الشهري:', error);
    alert('تعذر إنشاء التقرير PDF.');
  } finally {
    setDownloadingMonthlyReport(false);
  }
};

// ==========================================
// 📊 تصدير التقرير الشهري إلى Excel-compatible CSV
// ==========================================

const downloadMonthlyReportExcel = () => {
  if (monthlyReportRows.length === 0) {
    alert('لا توجد بيانات لتصديرها.');
    return;
  }

  const headers = [
    'كود الطبيب',
    'اسم الطبيب',
    'حالة المطالبة',
    'حالة السداد اليدوية',
    'إجمالي الحجوزات',
    'مكتمل',
    'معلق',
    'غائب',
    'ملغي',
    'سعر الكشف',
    'إجمالي الكشوفات',
    'عمولة المنصة',
    'نسبة الخصم',
    'قيمة الخصم',
    'صافي المستحق'
  ];

  const escapeCSV = (value) => {
    const text = String(value ?? '');
    return `"${text.replace(/"/g, '""')}"`;
  };

  const rows = monthlyReportRows.map(row => {
    const isPaid = !!manualPaidMarks[getManualPaymentKey(row.doctorId)];
    const isClaimed = !!manualClaimMarks[getManualPaymentKey(row.doctorId)];

    return [
  row.doctorId,
  row.doctorName,
  isClaimed ? 'تمت المطالبة يدويًا' : 'لم تتم المطالبة',
  isPaid ? 'تم السداد يدويًا' : 'غير مدفوع',
  row.total,
      row.completed,
      row.pending,
      row.absent,
      row.cancelled,
      row.fee,
      row.totalAmount,
      row.platformFee,
      `${row.discountRate}%`,
      row.discountAmount,
      row.finalAmount
    ];
  });

  const csvContent = [
    headers.map(escapeCSV).join(','),
    ...rows.map(row => row.map(escapeCSV).join(','))
  ].join('\r\n');

  // BOM لضمان ظهور اللغة العربية بصورة صحيحة في Excel
  const blob = new Blob(
    ['\uFEFF' + csvContent],
    { type: 'text/csv;charset=utf-8;' }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download =
    `Monthly-Accounting-${selectedYear}-${String(selectedMonth).padStart(2, '0')}.csv`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};
  // ==========================================
  // إرسال رسالة واتساب
  // ==========================================

const sendWhatsApp = async () => {
    if (!currentDoc) return;

    // فتح نافذة واتساب فوراً لتفادي منع النوافذ المنبثقة
    const waWindow = window.open('', '_blank');
    if (waWindow) {
      waWindow.document.write(
        '<div dir="rtl" style="font-family:Arial,sans-serif;text-align:center;padding:50px;">⏳ جاري تجهيز نسخة الفاتورة PDF وفتح واتساب...</div>'
      );
    }

    let messageToSend = finalMessage;
    let targetWaPhone = whatsappPhone;

    try {
      setSendingWhatsApp(true);

      targetWaPhone = await resolveFreshDoctorWhatsAppPhone(currentDoc.id, currentDoc);
      if (!targetWaPhone) {
        if (waWindow && !waWindow.closed) waWindow.close();
        alert('لا يوجد رقم واتساب مسجل لهذا الطبيب.');
        return;
      }

      if (invoiceRef.current) {
        const html2pdfModule = await import('html2pdf.js');
        const html2pdf = html2pdfModule.default || html2pdfModule;

        if (document.fonts?.ready) {
          await document.fonts.ready;
        }

        const pdfBlob = await html2pdf()
          .set({
            margin: [8, 7, 8, 7],
            filename: `${invoiceNumber}.pdf`,
            image: { type: 'jpeg', quality: 0.95 },
            html2canvas: {
              scale: 2,
              useCORS: true,
              backgroundColor: '#ffffff',
              scrollY: 0
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
            pagebreak: { mode: ['css', 'legacy'], avoid: ['tr', '.invoice-summary'] }
          })
          .from(invoiceRef.current)
          .outputPdf('blob');

        const formData = new FormData();
        formData.append('file', pdfBlob, `${invoiceNumber}.pdf`);
        formData.append('filename', invoiceNumber || `invoice_${currentDoc.id}`);

        const uploadRes = await fetch(
          'https://www.doctoreg.online/backend/api/accounting/invoices/upload-pdf',
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${adminToken}`
            },
            body: formData
          }
        );

        const uploadData = await uploadRes.json();

        if (uploadRes.ok && uploadData?.success && uploadData?.url) {
          messageToSend = `${finalMessage}\n\n📄 رابط تحميل نسخة الفاتورة PDF:\n${uploadData.url}`;
        }
      }
    } catch (error) {
      console.error('خطأ رفع PDF الفاتورة لواتساب:', error);
    } finally {
      setSendingWhatsApp(false);
    }

    const waUrl = `https://wa.me/${targetWaPhone}?text=${encodeURIComponent(messageToSend)}`;
    if (waWindow) {
      waWindow.location.href = waUrl;
    } else {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // ==========================================
  // الواجهة
  // ==========================================

  return (
    <div
      dir="rtl"
      style={{
        padding: '10px',
        color: '#0f172a',
        fontFamily: 'inherit'
      }}
    >

      <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '8px' }}>
        💰 نظام الحسابات والفواتير الشهرية
      </h2>

      <p style={{ color: '#64748b', marginBottom: '22px' }}>
        اختيار الطبيب والفترة المحاسبية وإصدار فاتورة مستحقات المنصة.
      </p>

      {/* ====================================
          فلاتر البحث
      ==================================== */}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '14px',
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '16px',
        padding: '18px',
        marginBottom: '22px'
      }}>

        <div>
          <label style={{ display: 'block', marginBottom: '7px', fontWeight: '700' }}>
            🔎 البحث باسم الطبيب أو كوده
          </label>

          <div style={{
  display: 'flex',
  gap: '8px'
}}>

  <input
    type="text"
    value={doctorSearch}
    onChange={e => setDoctorSearch(e.target.value)}
    onKeyDown={e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleDoctorSearch();
      }
    }}
    placeholder="اكتب اسم الطبيب أو كوده"
    style={{
      ...styles.input,
      flex: 1,
      minWidth: 0
    }}
  />

  <button
    type="button"
    onClick={handleDoctorSearch}
    style={{
      padding: '10px 16px',
      background: '#0284c7',
      color: '#fff',
      border: 'none',
      borderRadius: '10px',
      cursor: 'pointer',
      fontWeight: '800',
      whiteSpace: 'nowrap'
    }}
  >
    🔍 بحث
  </button>

</div>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '7px', fontWeight: '700' }}>
            👨‍⚕️ اختر الطبيب / الفرع
          </label>

          <select
            value={selectedDocId}
            onChange={e => {
              setSelectedDocId(e.target.value);
              setDiscount(0);
            }}
            style={styles.input}
          >
            <option value="">-- اختر الطبيب --</option>

            {currentDoc &&
              !filteredDoctors.some(d => String(d.id) === String(currentDoc.id)) && (
              <option value={currentDoc.id}>
                {currentDoc.name} — كود {currentDoc.id}
              </option>
            )}

            {filteredDoctors.map(d => (
              <option key={d.id} value={d.id}>
                {d.name} — كود {d.id} — {d.area || 'فرع عام'}
              </option>
            ))}

          </select>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '7px', fontWeight: '700' }}>
            📅 الشهر
          </label>

          <select
            value={selectedMonth}
            onChange={e => setSelectedMonth(Number(e.target.value))}
            style={styles.input}
          >
            {months.map((month, index) => (
              <option key={month} value={index + 1}>
                {month}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '7px', fontWeight: '700' }}>
            📆 السنة
          </label>

          <input
            type="number"
            min="2024"
            max={today.getFullYear() + 1}
            value={selectedYear}
            onChange={e => setSelectedYear(Number(e.target.value))}
            style={styles.input}
          />
        </div>

      </div>

{/* =====================================================
    📊 التقرير الشهري الشامل والإصدار الجماعي
===================================================== */}

<div style={{
  ...styles.card,
  marginBottom: '22px',
  border: '1px solid #bae6fd'
}}>

  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
    marginBottom: '18px'
  }}>
    <div>
      <h3 style={{
        margin: '0 0 6px',
        color: '#0369a1',
        fontSize: '20px'
      }}>
        📊 التقرير الشهري الشامل
      </h3>

      <p style={{
        margin: 0,
        color: '#64748b',
        fontSize: '13px'
      }}>
        {monthName} {selectedYear} — جميع العيادات التي لديها حجوزات
      </p>
    </div>
<div style={{
  display: 'flex',
  flexWrap: 'wrap',
  gap: '8px'
}}>

  <button
    type="button"
    onClick={downloadMonthlyReportPDF}
    disabled={downloadingMonthlyReport || monthlyReportRows.length === 0}
    style={{
      padding: '11px 17px',
      background: downloadingMonthlyReport ? '#94a3b8' : '#0284c7',
      color: '#fff',
      border: 'none',
      borderRadius: '9px',
      fontWeight: '800',
      cursor: downloadingMonthlyReport ? 'wait' : 'pointer'
    }}
  >
    {downloadingMonthlyReport
      ? '⏳ جاري إعداد التقرير...'
      : '📄 تحميل PDF'}
  </button>

  <button
    type="button"
    onClick={downloadMonthlyReportExcel}
    disabled={monthlyReportRows.length === 0}
    style={{
      padding: '11px 17px',
      background: '#15803d',
      color: '#fff',
      border: 'none',
      borderRadius: '9px',
      fontWeight: '800',
      cursor: monthlyReportRows.length === 0 ? 'not-allowed' : 'pointer'
    }}
  >
    📊 تحميل Excel
  </button>

</div>
  </div>

  {/* ملخص إجمالي الشهر */}

  <div style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
    gap: '10px',
    marginBottom: '20px'
  }}>

    {[
      ['عدد العيادات', monthlyReportRows.length],
      ['إجمالي الحجوزات', monthlyReportTotals.total],
      ['مكتمل', monthlyReportTotals.completed],
      ['معلق', monthlyReportTotals.pending],
      ['غائب', monthlyReportTotals.absent],
      ['ملغي', monthlyReportTotals.cancelled]
    ].map(([label, value]) => (
      <div key={label} style={{
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '10px',
        padding: '13px',
        textAlign: 'center'
      }}>
        <div style={{
          fontSize: '21px',
          fontWeight: '900',
          color: '#0f172a'
        }}>
          {value}
        </div>

        <div style={{
          fontSize: '12px',
          color: '#64748b',
          marginTop: '4px'
        }}>
          {label}
        </div>
      </div>
    ))}
  </div>

  {/* الملخص المالي */}

  <div style={{
    background: '#f0f9ff',
    border: '1px solid #bae6fd',
    borderRadius: '12px',
    padding: '15px',
    marginBottom: '20px',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '12px'
  }}>
    <div>
      <div style={{ color: '#64748b', fontSize: '12px' }}>
        إجمالي قيمة الكشوفات المكتملة
      </div>
      <strong>{money(monthlyReportTotals.totalAmount)} ج.م</strong>
    </div>

    <div>
      <div style={{ color: '#64748b', fontSize: '12px' }}>
       إجمالي عمولة المنصة حسب التخصص
      </div>
      <strong>{money(monthlyReportTotals.platformFee)} ج.م</strong>
    </div>

    <div>
      <div style={{ color: '#64748b', fontSize: '12px' }}>
        إجمالي الخصومات
      </div>
      <strong style={{ color: '#dc2626' }}>
        {money(monthlyReportTotals.discountAmount)} ج.م
      </strong>
    </div>

    <div>
      <div style={{ color: '#64748b', fontSize: '12px' }}>
        صافي مستحقات المنصة
      </div>
      <strong style={{ color: '#047857', fontSize: '18px' }}>
        {money(monthlyReportTotals.finalAmount)} ج.م
      </strong>
    </div>
  </div>

  {/* إعدادات الإصدار الجماعي */}

  <div style={{
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '15px',
    marginBottom: '18px'
  }}>

    <h4 style={{
      margin: '0 0 12px',
      fontSize: '16px'
    }}>
      🧾 إعداد الفواتير الجماعية
    </h4>

    <div style={{
      display: 'flex',
      alignItems: 'end',
      flexWrap: 'wrap',
      gap: '12px'
    }}>

      <div style={{ flex: '1', minWidth: '180px' }}>
        <label style={{
          display: 'block',
          fontWeight: '700',
          marginBottom: '7px',
          fontSize: '13px'
        }}>
          نسبة الخصم الجماعي
        </label>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <input
            type="number"
            min="0"
            max="100"
            step="0.5"
            value={bulkDiscount}
            onChange={e => applyBulkDiscountToAll(e.target.value)}
            style={{
              ...styles.input,
              maxWidth: '150px'
            }}
          />

          <b>%</b>
        </div>
      </div>

      <button
        type="button"
        onClick={selectAllBulkDoctors}
        style={{
          padding: '11px 15px',
          background: '#0369a1',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          fontWeight: '700',
          cursor: 'pointer'
        }}
      >
        ☑️ تحديد الكل
      </button>

      <button
        type="button"
        onClick={clearBulkDoctors}
        style={{
          padding: '11px 15px',
          background: '#e2e8f0',
          color: '#334155',
          border: 'none',
          borderRadius: '8px',
          fontWeight: '700',
          cursor: 'pointer'
        }}
      >
        إلغاء التحديد
      </button>

    </div>

    <p style={{
      color: '#64748b',
      fontSize: '12px',
      margin: '10px 0 0'
    }}>
      الخصم الافتراضي 0%، ويمكنك تغيير نسبة الخصم لأي عيادة بشكل مستقل من الجدول.
      الخصم يُحسب من عمولة المنصة فقط.
    </p>
  </div>

  {/* التقرير القابل للتصدير */}

  <div
    ref={monthlyReportRef}
    style={{
      background: '#fff',
      padding: '12px',
      color: '#0f172a',
      direction: 'rtl',
      fontFamily: 'Tahoma, Arial, sans-serif'
    }}
  >

    <div style={{
      textAlign: 'center',
      marginBottom: '16px',
      borderBottom: '2px solid #0284c7',
      paddingBottom: '12px'
    }}>
      <h2 style={{
        margin: '0 0 6px',
        color: '#0369a1'
      }}>
        دكتور EG | التقرير المحاسبي الشهري
      </h2>

      <div style={{ fontSize: '14px' }}>
        الفترة: {monthName} {selectedYear}
      </div>
    </div>

    <div style={{ overflowX: 'auto' }}>
      <table style={{
        width: '100%',
        minWidth: '1050px',
        borderCollapse: 'collapse',
        direction: 'rtl'
      }}>
        <thead>
          <tr>
           {[
  'كود العيادة',
  'اسم الطبيب',
  'إجمالي الحجوزات',
  'مكتمل',
  'معلق',
  'غائب',
  'ملغي',
  'سعر الكشف',
  'إجمالي الكشوفات',
  'عمولة المنصة',
  'الخصم',
  'صافي المستحق',
  'حالة المطالبة',
  'حالة السداد'
].map(label => (
              <th key={label} style={styles.th}>
                {label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {monthlyReportRows.length === 0 ? (
            <tr>
              <td
                colSpan={14}
                style={{
                  ...styles.td,
                  textAlign: 'center',
                  padding: '25px'
                }}
              >
                لا توجد حجوزات خلال هذه الفترة.
              </td>
            </tr>
          ) : (
            monthlyReportRows.map(row => (
              <tr key={row.doctorId}>
                <td style={styles.td}>{row.doctorId}</td>
                <td style={styles.td}>{row.doctorName}</td>
                <td style={styles.td}>{row.total}</td>
                <td style={styles.td}>{row.completed}</td>
                <td style={styles.td}>{row.pending}</td>
                <td style={styles.td}>{row.absent}</td>
                <td style={styles.td}>{row.cancelled}</td>
                <td style={styles.td}>{money(row.fee)}</td>
                <td style={styles.td}>{money(row.totalAmount)}</td>
               <td style={styles.td}>
  {row.commissionPercent}% — {money(row.platformFee)}
</td>
                <td style={styles.td}>
                  {row.discountRate}% — {money(row.discountAmount)}
                </td>
                <td style={{
  ...styles.td,
  fontWeight: '800'
}}>
  {money(row.finalAmount)}
</td>

{/* ==========================================
    حالة المطالبة اليدوية
========================================== */}
<td style={{
  ...styles.td,
  textAlign: 'center',
  whiteSpace: 'nowrap'
}}>
  {(() => {
    const claimKey = getManualPaymentKey(row.doctorId);
    const isClaimed = !!manualClaimMarks[claimKey];

    return (
      <button
        type="button"
        onClick={() => toggleManualClaimMark(row.doctorId)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '7px',
          padding: '7px 12px',
          border: 'none',
          borderRadius: '8px',
          background: isClaimed ? '#dcfce7' : '#fef3c7',
          color: isClaimed ? '#15803d' : '#a16207',
          fontWeight: '800',
          cursor: 'pointer',
          minWidth: '125px'
        }}
      >
        <span style={{
          width: '13px',
          height: '13px',
          borderRadius: '3px',
          border: `2px solid ${isClaimed ? '#15803d' : '#a16207'}`,
          background: isClaimed ? '#15803d' : '#fff',
          display: 'inline-block'
        }} />

        {isClaimed ? 'تمت المطالبة' : 'لم تتم المطالبة'}
      </button>
    );
  })()}
</td>

{/* حالة السداد اليدوية */}
<td style={{
  ...styles.td,
  textAlign: 'center',
  whiteSpace: 'nowrap'
}}>
  {(() => {
    const isPaid = !!manualPaidMarks[
      getManualPaymentKey(row.doctorId)
    ];

    return (
      <button
        type="button"
        onClick={() => toggleManualPaidMark(row.doctorId)}
        title="اضغط لتغيير علامة السداد اليدوية"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '7px',
          padding: '7px 12px',
          border: 'none',
          borderRadius: '8px',
          background: isPaid ? '#dcfce7' : '#fee2e2',
          color: isPaid ? '#15803d' : '#b91c1c',
          fontWeight: '800',
          cursor: 'pointer',
          minWidth: '115px'
        }}
      >
        <span style={{
          width: '13px',
          height: '13px',
          borderRadius: '3px',
          border: `2px solid ${isPaid ? '#15803d' : '#b91c1c'}`,
          background: isPaid ? '#15803d' : '#fff',
          display: 'inline-block'
        }} />

        {isPaid ? 'تم السداد' : 'غير مدفوع'}
      </button>
    );
  })()}
</td>
              </tr>
            ))
          )}
        </tbody>

        {monthlyReportRows.length > 0 && (
          <tfoot>
            <tr>
              <td style={styles.td} colSpan={2}>
                <b>الإجمالي</b>
              </td>
              <td style={styles.td}><b>{monthlyReportTotals.total}</b></td>
              <td style={styles.td}><b>{monthlyReportTotals.completed}</b></td>
              <td style={styles.td}><b>{monthlyReportTotals.pending}</b></td>
              <td style={styles.td}><b>{monthlyReportTotals.absent}</b></td>
              <td style={styles.td}><b>{monthlyReportTotals.cancelled}</b></td>
              <td style={styles.td}>—</td>
              <td style={styles.td}><b>{money(monthlyReportTotals.totalAmount)}</b></td>
              <td style={styles.td}><b>{money(monthlyReportTotals.platformFee)}</b></td>
              <td style={styles.td}><b>{money(monthlyReportTotals.discountAmount)}</b></td>
              <td style={styles.td}><b>{money(monthlyReportTotals.finalAmount)}</b></td>
              <td style={styles.td}>—</td>
              <td style={styles.td}>—</td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  </div>

  {/* جدول اختيار العيادات وتعديل الخصم */}

  <h4 style={{
    margin: '22px 0 10px',
    fontSize: '16px'
  }}>
    ☑️ اختيار العيادات وتعديل الخصم قبل الإصدار
  </h4>

  <div style={{ overflowX: 'auto' }}>
    <table style={{
      width: '100%',
      minWidth: '850px',
      borderCollapse: 'collapse',
      direction: 'rtl'
    }}>
      <thead>
        <tr>
          <th style={styles.th}>اختيار</th>
          <th style={styles.th}>كود العيادة</th>
          <th style={styles.th}>الطبيب</th>
          <th style={styles.th}>المكتمل</th>
          <th style={styles.th}>العمولة</th>
          <th style={styles.th}>الخصم %</th>
          <th style={styles.th}>صافي الفاتورة</th>
          <th style={styles.th}>إصدار فردي</th>
          <th style={styles.th}>إرسال</th>
          <th style={styles.th}>حالة السداد</th>
        </tr>
      </thead>

      <tbody>
        {monthlyReportRows.map(row => (
          <tr key={row.doctorId}>
            <td style={styles.td}>
              <input
                type="checkbox"
                checked={selectedBulkDoctors.includes(String(row.doctorId))}
                onChange={() => toggleBulkDoctor(row.doctorId)}
              />
            </td>

            <td style={styles.td}>
              <b>{row.doctorId}</b>
            </td>

            <td style={styles.td}>
              {row.doctorName}
            </td>

            <td style={styles.td}>
              {row.completed}
            </td>

            <td style={styles.td}>
              {money(row.platformFee)} ج.م
            </td>

            <td style={styles.td}>
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={
                  doctorDiscounts[String(row.doctorId)] !== undefined
                    ? doctorDiscounts[String(row.doctorId)]
                    : bulkDiscount
                }
                onChange={e =>
                  updateDoctorDiscount(row.doctorId, e.target.value)
                }
                style={{
                  ...styles.input,
                  width: '85px',
                  padding: '7px'
                }}
              />
            </td>

            <td style={{
              ...styles.td,
              fontWeight: '800',
              color: '#047857'
            }}>
              {money(row.finalAmount)} ج.م
            </td>

            <td style={styles.td}>
              {(() => {
                const isIssued = savedInvoices.some(
                  invoice =>
                    String(invoice.doctor_id) === String(row.doctorId) &&
                    Number(invoice.invoice_year) === Number(selectedYear) &&
                    Number(invoice.invoice_month) === Number(selectedMonth)
                );
                const isIssuingThisRow =
                  String(issuingRowDoctorId) === String(row.doctorId);
                const roundedAmount = Number(
                  Number(row.finalAmount || 0).toFixed(2)
                );
                const canIssue =
                  row.completed > 0 &&
                  roundedAmount > 0 &&
                  !isIssued &&
                  !issuingBulkInvoices &&
                  issuingRowDoctorId === null;

                return (
                  <button
                    type="button"
                    onClick={() => issueSingleRowInvoice(row)}
                    disabled={!canIssue}
                    style={{
                      padding: '7px 12px',
                      border: 'none',
                      borderRadius: '8px',
                      background: isIssued
                        ? '#e2e8f0'
                        : isIssuingThisRow
                        ? '#94a3b8'
                        : canIssue
                        ? '#0f766e'
                        : '#cbd5e1',
                      color: isIssued
                        ? '#475569'
                        : canIssue || isIssuingThisRow
                        ? '#fff'
                        : '#64748b',
                      fontWeight: '800',
                      fontSize: '12px',
                      cursor: isIssuingThisRow
                        ? 'wait'
                        : canIssue
                        ? 'pointer'
                        : 'not-allowed',
                      whiteSpace: 'nowrap',
                      minWidth: '108px'
                    }}
                  >
                    {isIssued
                      ? '✅ صدرت'
                      : isIssuingThisRow
                      ? '⏳ جاري...'
                      : '🧾 إصدار فاتورة'}
                  </button>
                );
              })()}
            </td>

            <td style={styles.td}>
              {(() => {
                const isSendingThisRow =
                  String(sendingRowDoctorId) === String(row.doctorId);
                const roundedAmount = Number(
                  Number(row.finalAmount || 0).toFixed(2)
                );
                const canSend =
                  row.completed > 0 &&
                  roundedAmount > 0 &&
                  sendingRowDoctorId === null;

                return (
                  <button
                    type="button"
                    onClick={() => sendRowWhatsApp(row)}
                    disabled={!canSend}
                    style={{
                      padding: '7px 12px',
                      border: 'none',
                      borderRadius: '8px',
                      background: isSendingThisRow
                        ? '#94a3b8'
                        : canSend
                        ? '#16a34a'
                        : '#cbd5e1',
                      color: canSend || isSendingThisRow ? '#fff' : '#64748b',
                      fontWeight: '800',
                      fontSize: '12px',
                      cursor: isSendingThisRow
                        ? 'wait'
                        : canSend
                        ? 'pointer'
                        : 'not-allowed',
                      whiteSpace: 'nowrap',
                      minWidth: '88px'
                    }}
                  >
                    {isSendingThisRow ? '⏳ جاري...' : '💬 إرسال'}
                  </button>
                );
              })()}
            </td>

            <td style={styles.td}>
              {(() => {
                const isPaid = !!manualPaidMarks[
                  getManualPaymentKey(row.doctorId)
                ];

                return (
                  <button
                    type="button"
                    onClick={() => toggleManualPaidMark(row.doctorId)}
                    title="اضغط لتغيير علامة السداد اليدوية"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '7px',
                      padding: '7px 12px',
                      border: 'none',
                      borderRadius: '8px',
                      background: isPaid ? '#dcfce7' : '#fee2e2',
                      color: isPaid ? '#15803d' : '#b91c1c',
                      fontWeight: '800',
                      cursor: 'pointer',
                      minWidth: '115px'
                    }}
                  >
                    <span style={{
                      width: '13px',
                      height: '13px',
                      borderRadius: '3px',
                      border: `2px solid ${isPaid ? '#15803d' : '#b91c1c'}`,
                      background: isPaid ? '#15803d' : '#fff',
                      display: 'inline-block'
                    }} />

                    {isPaid ? 'تم السداد' : 'غير مدفوع'}
                  </button>
                );
              })()}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>

  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
    marginTop: '18px'
  }}>

    <div style={{
      color: '#475569',
      fontSize: '13px',
      fontWeight: '700'
    }}>
      عدد العيادات المحددة: {selectedBulkDoctors.length}
    </div>

    <button
      type="button"
      onClick={issueBulkInvoices}
      disabled={issuingBulkInvoices || selectedBulkDoctors.length === 0}
      style={{
        padding: '14px 22px',
        background: issuingBulkInvoices ? '#94a3b8' : '#0f766e',
        color: '#fff',
        border: 'none',
        borderRadius: '10px',
        fontWeight: '900',
        fontSize: '15px',
        cursor: issuingBulkInvoices ? 'wait' : 'pointer'
      }}
    >
      {issuingBulkInvoices
        ? '⏳ جاري إصدار الفواتير بالتتابع...'
        : '🧾 إصدار فواتير العيادات المحددة'}
    </button>

  </div>

  {/* نتيجة الإصدار الجماعي */}

  {bulkIssueResults && (
    <div style={{
      marginTop: '18px',
      padding: '15px',
      borderRadius: '10px',
      background: '#f8fafc',
      border: '1px solid #e2e8f0'
    }}>

      <h4 style={{ margin: '0 0 12px' }}>
        📋 نتيجة عملية الإصدار
      </h4>

      <p style={{ color: '#15803d', fontWeight: '700' }}>
        تم الإصدار بنجاح: {bulkIssueResults.success.length}
      </p>

      {bulkIssueResults.success.map(item => (
        <div key={`success-${item.doctorId}`} style={{
          fontSize: '13px',
          marginBottom: '5px'
        }}>
          ✅ {item.doctorName} — كود {item.doctorId} — {money(item.amount)} ج.م
        </div>
      ))}

      <p style={{ color: '#a16207', fontWeight: '700' }}>
        تم التخطي: {bulkIssueResults.skipped.length}
      </p>

      {bulkIssueResults.skipped.map((item, index) => (
        <div key={`skipped-${item.doctorId}-${index}`} style={{
          fontSize: '13px',
          marginBottom: '5px'
        }}>
          ⚠️ {item.doctorName} — كود {item.doctorId}: {item.reason}
        </div>
      ))}

      <p style={{ color: '#dc2626', fontWeight: '700' }}>
        فشل الإصدار: {bulkIssueResults.failed.length}
      </p>

      {bulkIssueResults.failed.map((item, index) => (
        <div key={`failed-${item.doctorId}-${index}`} style={{
          fontSize: '13px',
          marginBottom: '5px'
        }}>
          ❌ {item.doctorName} — كود {item.doctorId}: {item.reason}
        </div>
      ))}

    </div>
  )}

</div>
{/* ====================================
          الفاتورة المجمّعة لفروع الطبيب (اختياري)
      ==================================== */}
      {(() => {
        const normText = (v) =>
          String(v || '')
            .toLowerCase()
            .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
            .replace(/[أإآٱ]/g, 'ا')
            .replace(/ى/g, 'ي')
            .replace(/ة/g, 'ه')
            .trim();

        const q = normText(combinedSearch);
        const searchMatches = !q
          ? []
          : monthlyReportRows.filter((r) => {
              const haystack = [
                r.doctorName,
                r.doctorId,
                r.doctor?.mobile,
                r.doctor?.personal_mobile,
                r.doctor?.city,
                r.doctor?.area
              ]
                .map(normText)
                .join(' ');
              return haystack.includes(q);
            });

        const selectedCustomRows = monthlyReportRows
          .filter((r) => customCombinedIds.includes(String(r.doctorId)))
          .sort((a, b) => Number(a.doctorId) - Number(b.doctorId));

        const customCombinedGroup =
          selectedCustomRows.length > 1
            ? {
                key: `custom-${selectedCustomRows[0].doctorId}`,
                displayName: selectedCustomRows[0].doctorName,
                displayPhone:
                  selectedCustomRows[0].doctor?.personal_mobile ||
                  selectedCustomRows[0].doctor?.mobile ||
                  '',
                primaryDoctor: selectedCustomRows[0].doctor,
                rows: selectedCustomRows,
                totals: (() => {
                  const t = selectedCustomRows.reduce(
                    (acc, r) => ({
                      total: acc.total + Number(r.total || 0),
                      completed: acc.completed + Number(r.completed || 0),
                      pending: acc.pending + Number(r.pending || 0),
                      absent: acc.absent + Number(r.absent || 0),
                      totalAmount: acc.totalAmount + Number(r.totalAmount || 0),
                      platformFee: acc.platformFee + Number(r.platformFee || 0),
                      discountAmount: acc.discountAmount + Number(r.discountAmount || 0),
                      finalAmount: acc.finalAmount + Number(r.finalAmount || 0)
                    }),
                    {
                      total: 0,
                      completed: 0,
                      pending: 0,
                      absent: 0,
                      totalAmount: 0,
                      platformFee: 0,
                      discountAmount: 0,
                      finalAmount: 0
                    }
                  );
                  return { ...t, finalAmount: Number(t.finalAmount.toFixed(2)) };
                })()
              }
            : null;

        const toggleCustomBranch = (idStr) => {
          setCustomCombinedIds((prev) =>
            prev.includes(idStr) ? prev.filter((x) => x !== idStr) : [...prev, idStr]
          );
        };

        return (
          <div
            style={{
              background: '#f0fdfa',
              border: '1px solid #99f6e4',
              borderRadius: '14px',
              padding: '18px',
              marginBottom: '22px'
            }}
          >
            <h3 style={{ margin: '0 0 6px', color: '#0f766e', fontSize: '18px' }}>
              🏥 الفاتورة المجمّعة لفروع نفس الطبيب (اختياري)
            </h3>
            <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#475569' }}>
              ابحث باسم الطبيب واختر فروعه يدوياً لدمجها في فاتورة واحدة لشهر {monthName} {selectedYear} — أو استخدم المجموعات التلقائية بالأسفل. (لا يؤثر على الفواتير الفردية الحالية)
            </p>

            {/* محرك بحث واختيار الفروع يدوياً */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
              <input
                type="text"
                value={combinedSearch}
                onChange={(e) => setCombinedSearch(e.target.value)}
                placeholder="🔍 ابحث باسم الطبيب أو الكود أو رقم الموبايل لعرض فروعه..."
                style={{
                  ...styles.input,
                  flex: 1,
                  minWidth: '240px'
                }}
              />
              {customCombinedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCustomCombinedIds([])}
                  style={{
                    padding: '10px 14px',
                    background: '#fee2e2',
                    color: '#b91c1c',
                    border: 'none',
                    borderRadius: '9px',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  ✖ مسح الاختيار ({customCombinedIds.length})
                </button>
              )}
            </div>

            {q && (
              <div
                style={{
                  background: '#fff',
                  border: '1px solid #cbd5e1',
                  borderRadius: '10px',
                  padding: '10px',
                  marginBottom: '14px'
                }}
              >
                {searchMatches.length === 0 ? (
                  <div style={{ fontSize: '13px', color: '#64748b' }}>
                    لا توجد فروع لها حجوزات في شهر {monthName} {selectedYear} مطابقة للبحث.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: '6px' }}>
                    {searchMatches.map((r) => {
                      const idStr = String(r.doctorId);
                      const checked = customCombinedIds.includes(idStr);
                      const loc = [r.doctor?.city, r.doctor?.area].filter(Boolean).join(' - ') || '—';
                      return (
                        <label
                          key={idStr}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '8px 10px',
                            borderRadius: '8px',
                            background: checked ? '#ecfdf5' : '#f8fafc',
                            border: checked ? '1px solid #10b981' : '1px solid #e2e8f0',
                            cursor: 'pointer',
                            fontSize: '13px'
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCustomBranch(idStr)}
                          />
                          <span style={{ fontWeight: '800', color: '#0f172a' }}>{r.doctorName}</span>
                          <span style={{ color: '#475569' }}>كود {r.doctorId}</span>
                          <span style={{ color: '#64748b' }}>({loc})</span>
                          <span style={{ marginRight: 'auto', fontWeight: '700', color: '#0f766e' }}>
                            {r.completed} كشف — {money(r.finalAmount)} ج.م
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* بطاقة الفاتورة المجمّعة للاختيار اليدوي */}
            {customCombinedGroup && (
              <div
                style={{
                  background: '#fff',
                  border: '2px solid #0f766e',
                  borderRadius: '12px',
                  padding: '14px',
                  marginBottom: '16px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                  <div style={{ fontWeight: '800', color: '#0f766e', fontSize: '15px' }}>
                    ✅ الفروع المختارة يدوياً ({customCombinedGroup.rows.length} فروع) — إجمالي الكشوفات: {customCombinedGroup.totals.completed}
                  </div>
                  <div style={{ fontWeight: '900', color: '#065f46', fontSize: '15px' }}>
                    الصافي المجمّع: {money(customCombinedGroup.totals.finalAmount)} ج.م
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedBulkDoctors((prev) =>
                        Array.from(
                          new Set([...prev, ...customCombinedGroup.rows.map((r) => String(r.doctorId))])
                        )
                      )
                    }
                    style={{
                      padding: '8px 14px',
                      background: '#e2e8f0',
                      color: '#0f172a',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: '700',
                      fontSize: '13px',
                      cursor: 'pointer'
                    }}
                  >
                    ☑️ تحديد الفروع للحفظ في السجل
                  </button>
                  <button
                    type="button"
                    disabled={generatingGroupKey === customCombinedGroup.key || sendingGroupKey === customCombinedGroup.key}
                    onClick={() => handleDownloadCombinedPDF(customCombinedGroup)}
                    style={{
                      padding: '8px 14px',
                      background: generatingGroupKey === customCombinedGroup.key ? '#94a3b8' : '#0284c7',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: '700',
                      fontSize: '13px',
                      cursor: 'pointer'
                    }}
                  >
                    {generatingGroupKey === customCombinedGroup.key ? '⏳ جاري تجهيز PDF...' : '📄 تحميل PDF مجمّع'}
                  </button>
                  <button
                    type="button"
                    disabled={sendingGroupKey === customCombinedGroup.key || generatingGroupKey === customCombinedGroup.key}
                    onClick={() => handleSendCombinedWhatsApp(customCombinedGroup)}
                    style={{
                      padding: '8px 14px',
                      background: sendingGroupKey === customCombinedGroup.key ? '#94a3b8' : '#25D366',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: '700',
                      fontSize: '13px',
                      cursor: 'pointer'
                    }}
                  >
                    {sendingGroupKey === customCombinedGroup.key ? '⏳ جاري الإرسال...' : '💬 إرسال فاتورة مجمّعة واتساب'}
                  </button>
                </div>
              </div>
            )}

            {/* المجموعات التلقائية بنفس رقم الموبايل */}
            {groupedDoctorBranches.length === 0 ? (
              <div
                style={{
                  background: '#fff',
                  border: '1px dashed #94a3b8',
                  borderRadius: '10px',
                  padding: '12px',
                  fontSize: '13px',
                  color: '#475569'
                }}
              >
                ℹ️ لا يوجد تلقائياً أطباء لديهم فرعان أو أكثر بنفس رقم الموبايل وحجوزات في شهر {monthName} {selectedYear}. استخدم محرك البحث بالأعلى لاختيار أي فرعين يدوياً.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '12px' }}>
                {groupedDoctorBranches.map((group) => {
                  const isDownloading = generatingGroupKey === group.key;
                  const isSending = sendingGroupKey === group.key;
                  const branchIds = group.rows.map((r) => String(r.doctorId));

                  return (
                    <div
                      key={group.key}
                      style={{
                        background: '#fff',
                        border: '1px solid #cbd5e1',
                        borderRadius: '12px',
                        padding: '14px'
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '10px',
                          marginBottom: '10px'
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: '800', fontSize: '15px', color: '#0f172a' }}>
                            {group.displayName} ({group.rows.length} فروع)
                          </div>
                          <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>
                            رقم الربط: <span dir="ltr">{group.displayPhone}</span> • إجمالي الكشوفات المكتملة: <b>{group.totals.completed}</b>
                          </div>
                        </div>

                        <div
                          style={{
                            background: '#ecfdf5',
                            color: '#065f46',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            fontWeight: '900',
                            fontSize: '14px'
                          }}
                        >
                          الصافي المجمّع: {money(group.totals.finalAmount)} ج.م
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                        {group.rows.map((r) => {
                          const loc = [r.doctor?.city, r.doctor?.area].filter(Boolean).join(' - ') || 'فرع';
                          return (
                            <span
                              key={r.doctorId}
                              style={{
                                background: '#f8fafc',
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                                padding: '5px 10px',
                                fontSize: '12px',
                                color: '#334155'
                              }}
                            >
                              <b>كود {r.doctorId}</b> ({loc}) — {r.completed} كشف — {money(r.finalAmount)} ج.م
                            </span>
                          );
                        })}
                      </div>

                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedBulkDoctors((prev) =>
                              Array.from(new Set([...prev, ...branchIds]))
                            )
                          }
                          style={{
                            padding: '8px 14px',
                            background: '#e2e8f0',
                            color: '#0f172a',
                            border: 'none',
                            borderRadius: '8px',
                            fontWeight: '700',
                            fontSize: '13px',
                            cursor: 'pointer'
                          }}
                        >
                          ☑️ تحديد الفروع للحفظ في السجل
                        </button>

                        <button
                          type="button"
                          disabled={isDownloading || isSending}
                          onClick={() => handleDownloadCombinedPDF(group)}
                          style={{
                            padding: '8px 14px',
                            background: isDownloading ? '#94a3b8' : '#0284c7',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '8px',
                            fontWeight: '700',
                            fontSize: '13px',
                            cursor: isDownloading ? 'wait' : 'pointer'
                          }}
                        >
                          {isDownloading ? '⏳ جاري تجهيز PDF...' : '📄 تحميل PDF مجمّع'}
                        </button>

                        <button
                          type="button"
                          disabled={isSending || isDownloading}
                          onClick={() => handleSendCombinedWhatsApp(group)}
                          style={{
                            padding: '8px 14px',
                            background: isSending ? '#94a3b8' : '#25D366',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '8px',
                            fontWeight: '700',
                            fontSize: '13px',
                            cursor: isSending ? 'wait' : 'pointer'
                          }}
                        >
                          {isSending ? '⏳ جاري الإرسال...' : '💬 إرسال فاتورة مجمّعة واتساب'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

           {/* ====================================
          سجل الفواتير المحفوظة
      ==================================== */}

      <div style={{
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: '14px',
        padding: '18px',
        marginBottom: '22px'
      }}>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '15px'
        }}>
          <h3 style={{ margin: 0, fontSize: '17px' }}>
            🧾 سجل الفواتير المحفوظة ({savedInvoices.length})
          </h3>

          <button
            type="button"
            onClick={fetchSavedInvoices}
            disabled={loadingInvoices}
            style={{
              padding: '9px 15px',
              background: '#0284c7',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: loadingInvoices ? 'wait' : 'pointer',
              fontWeight: '700'
            }}
          >
            {loadingInvoices ? '⏳ جاري التحديث...' : '🔄 تحديث السجل'}
          </button>
        </div>

        {invoicesError && (
          <p style={{ color: '#dc2626' }}>
            {invoicesError}
          </p>
        )}

        {loadingInvoices ? (
          <p style={{ textAlign: 'center', color: '#64748b' }}>
            جاري تحميل الفواتير...
          </p>
        ) : savedInvoices.length === 0 ? (
          <p style={{
            textAlign: 'center',
            padding: '22px',
            color: '#64748b',
            background: '#f8fafc',
            borderRadius: '10px'
          }}>
            لا توجد فواتير محفوظة لهذه الفترة.
          </p>
        ) : (() => {
          const isInvoiceEffectivelyPaid = (inv) =>
            inv.payment_status === 'paid' ||
            Boolean(manualPaidMarks[getInvoiceManualKey(inv)]);

          const totalCount = savedInvoices.length;
          const unclaimedCount = savedInvoices.filter(inv => inv.is_claimed === false).length;
          const paidCount = savedInvoices.filter(inv => isInvoiceEffectivelyPaid(inv)).length;
          const unpaidCount = totalCount - paidCount;

          const displayedInvoices = savedInvoices.filter(inv => {
            const paid = isInvoiceEffectivelyPaid(inv);
            if (invoiceLogFilter === 'unclaimed') return inv.is_claimed === false;
            if (invoiceLogFilter === 'paid') return paid;
            if (invoiceLogFilter === 'unpaid') return !paid;
            return true;
          });

          const filterButtons = [
            { id: 'all', label: `الكل (${totalCount})`, activeBg: '#0284c7' },
            { id: 'unclaimed', label: `⚠️ لم تتم المطالبة (${unclaimedCount})`, activeBg: '#d97706' },
            { id: 'unpaid', label: `⏳ غير مدفوعة (${unpaidCount})`, activeBg: '#b91c1c' },
            { id: 'paid', label: `✅ مدفوعة (${paidCount})`, activeBg: '#15803d' }
          ];

          return (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                {filterButtons.map(btn => {
                  const active = invoiceLogFilter === btn.id;
                  return (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => setInvoiceLogFilter(btn.id)}
                      style={{
                        padding: '7px 14px',
                        borderRadius: '8px',
                        border: active ? 'none' : '1px solid #cbd5e1',
                        background: active ? btn.activeBg : '#f8fafc',
                        color: active ? '#fff' : '#334155',
                        fontWeight: '800',
                        fontSize: '12.5px',
                        cursor: 'pointer'
                      }}
                    >
                      {btn.label}
                    </button>
                  );
                })}
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  minWidth: '920px',
                  direction: 'rtl'
                }}>
                  <thead>
                    <tr>
                      <th style={styles.th}>رقم الفاتورة</th>
                      <th style={styles.th}>الطبيب</th>
                      <th style={styles.th}>كود الطبيب</th>
                      <th style={styles.th}>الفترة</th>
                      <th style={styles.th}>تاريخ الإصدار</th>
                      <th style={styles.th}>قيمة الفاتورة</th>
                      <th style={styles.th}>المدفوع / المتبقي</th>
                      <th style={styles.th}>حالة المطالبة</th>
                      <th style={styles.th}>حالة السداد</th>
                    </tr>
                  </thead>

                  <tbody>
                    {displayedInvoices.length === 0 ? (
                      <tr>
                        <td colSpan={9} style={{ ...styles.td, padding: '22px', color: '#64748b' }}>
                          لا توجد فواتير مطابقة لهذا التصنيف.
                        </td>
                      </tr>
                    ) : displayedInvoices.map(invoice => {
                      const isDbPaid = invoice.payment_status === 'paid';
                      const manualKey = getInvoiceManualKey(invoice);
                      const isManualPaid = Boolean(manualPaidMarks[manualKey]);
                      const isEffectivelyPaid = isDbPaid || isManualPaid;
                      const isClaimed = invoice.is_claimed !== false;
                      const isUpdatingClaim = updatingClaimId === invoice.id;
                      const paidAmt = Number(invoice.paid_amount || 0);
                      const outAmt = Number(
                        invoice.outstanding_amount ?? invoice.invoice_total
                      );

                      return (
                        <tr key={invoice.id}>
                          <td style={{ ...styles.td, fontWeight: '800' }}>
                            #{invoice.id}
                          </td>

                          <td style={{ ...styles.td, fontWeight: '700' }}>
                            {invoice.doctor_name || '—'}
                          </td>

                          <td style={styles.td}>
                            {invoice.doctor_id}
                          </td>

                          <td style={styles.td}>
                            {months[Number(invoice.invoice_month) - 1] || invoice.invoice_month}
                            {' '}
                            {invoice.invoice_year}
                          </td>

                          <td style={styles.td}>
                            {invoice.issued_at
                              ? new Date(invoice.issued_at).toLocaleDateString('ar-EG')
                              : '—'}
                          </td>

                          <td style={{
                            ...styles.td,
                            fontWeight: '800',
                            color: '#0f172a'
                          }}>
                            {money(invoice.invoice_total)} ج.م
                          </td>

                          <td style={{ ...styles.td, fontSize: '12px', lineHeight: '1.6' }}>
                            <div style={{ color: '#15803d', fontWeight: '700' }}>
                              مدفوع: {money(isEffectivelyPaid && paidAmt === 0 ? invoice.invoice_total : paidAmt)} ج.م
                            </div>
                            {!isEffectivelyPaid && (
                              <div style={{ color: '#b45309', fontWeight: '700' }}>
                                متبقي: {money(outAmt)} ج.م
                              </div>
                            )}
                          </td>

                          <td style={styles.td}>
                            <button
                              type="button"
                              disabled={isUpdatingClaim}
                              onClick={() => toggleInvoiceClaimStatus(invoice)}
                              title="اضغط للتبديل بين تمت المطالبة ولم تتم المطالبة"
                              style={{
                                padding: '6px 11px',
                                borderRadius: '8px',
                                border: 'none',
                                background: isUpdatingClaim
                                  ? '#cbd5e1'
                                  : isClaimed
                                  ? '#dcfce7'
                                  : '#fef3c7',
                                color: isUpdatingClaim
                                  ? '#475569'
                                  : isClaimed
                                  ? '#15803d'
                                  : '#b45309',
                                fontWeight: '800',
                                fontSize: '12px',
                                cursor: isUpdatingClaim ? 'wait' : 'pointer',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              {isUpdatingClaim
                                ? '⏳ جاري الحفظ...'
                                : isClaimed
                                ? '✅ تمت المطالبة'
                                : '⚠️ لم تتم المطالبة'}
                            </button>
                          </td>

                          <td style={styles.td}>
                            {isDbPaid ? (
                              <span style={{
                                display: 'inline-block',
                                padding: '6px 10px',
                                borderRadius: '8px',
                                fontWeight: '800',
                                fontSize: '12px',
                                color: '#15803d',
                                background: '#dcfce7',
                                whiteSpace: 'nowrap'
                              }}>
                                ✅ مدفوعة بالكامل
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  const nextMarks = {
                                    ...manualPaidMarks,
                                    [manualKey]: !manualPaidMarks[manualKey]
                                  };
                                  setManualPaidMarks(nextMarks);
                                  try {
                                    localStorage.setItem(
                                      'doctoreg_manual_paid_marks',
                                      JSON.stringify(nextMarks)
                                    );
                                  } catch (err) {
                                    console.error(err);
                                  }
                                }}
                                title="اضغط لتبديل حالة السداد (متزامنة مع الجدول بالأعلى)"
                                style={{
                                  display: 'inline-block',
                                  padding: '6px 10px',
                                  borderRadius: '8px',
                                  border: 'none',
                                  fontWeight: '800',
                                  fontSize: '12px',
                                  cursor: 'pointer',
                                  whiteSpace: 'nowrap',
                                  color: isManualPaid ? '#15803d' : '#b91c1c',
                                  background: isManualPaid ? '#dcfce7' : '#fee2e2'
                                }}
                              >
                                {isManualPaid ? '✅ تم السداد' : '⏳ غير مدفوعة'}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          );
        })()}
      </div>
      {!selectedDocId && (
        <div style={{
          background: '#fff',
          border: '1px dashed #cbd5e1',
          padding: '35px',
          borderRadius: '14px',
          textAlign: 'center',
          color: '#64748b'
        }}>
          👨‍⚕️ اختر الطبيب أولًا لعرض سجل الحجوزات وإصدار الفاتورة.
        </div>
      )}

      {currentDoc && (
        <>

          {/* ====================================
              الخصم الإداري
          ==================================== */}

          <div style={{
            ...styles.card,
            maxWidth: '420px',
            marginBottom: '20px'
          }}>
            <label style={{
              display: 'block',
              fontWeight: '800',
              marginBottom: '8px'
            }}>
              🎁 نسبة خصم الإدارة من عمولة المنصة
            </label>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input
                type="number"
                value={discount}
                min="0"
                max="100"
                step="0.5"
                onChange={e => setDiscount(e.target.value)}
                style={{ ...styles.input, maxWidth: '170px' }}
              />

              <strong>%</strong>
            </div>

            <p style={{
              fontSize: '12px',
              color: '#64748b',
              marginBottom: 0
            }}>
              يُطبق الخصم على مستحقات المنصة وليس على قيمة الكشف.
              الحد الأقصى 100%.
            </p>
          </div>

          {/* ====================================
              الفاتورة القابلة للتصدير
          ==================================== */}

          <div
            ref={invoiceRef}
            className="doctor-accounting-invoice"
            style={{
              width: '100%',
              boxSizing: 'border-box',
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '15px',
              padding: '22px',
              color: '#0f172a',
              direction: 'rtl',
              fontFamily: 'Tahoma, Arial, sans-serif'
            }}
          >

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '3px solid #0284c7',
              paddingBottom: '14px',
              marginBottom: '18px',
              flexWrap: 'wrap',
              gap: '12px'
            }}>

              <div>
                <h2 style={{
                  color: '#0369a1',
                  margin: '0 0 5px',
                  fontSize: '22px'
                }}>
                  دكتور EG | DOCTOR
                </h2>

                <strong style={{ color: '#334155' }}>
                  فاتورة مستحقات المنصة
                </strong>
              </div>

              <div style={{ fontSize: '12px', color: '#475569' }}>
                <div><b>رقم الفاتورة:</b> {invoiceNumber}</div>
                <div><b>الفترة:</b> {monthName} {selectedYear}</div>
                <div><b>تاريخ الإصدار:</b> {today.toLocaleDateString('ar-EG')}</div>
              </div>

            </div>

            <div style={{
              background: '#f0f9ff',
              borderRadius: '10px',
              padding: '13px',
              marginBottom: '18px',
              lineHeight: '1.9',
              fontSize: '13px'
            }}>
              <div><b>الطبيب:</b> {currentDoc.name}</div>
              <div><b>كود الطبيب:</b> {currentDoc.id}</div>
              <div><b>الفرع:</b> {currentDoc.area || 'غير محدد'}</div>
              <div><b>سعر الكشف المسجل:</b> {money(consultationFee)} ج.م</div>
            </div>

            {/* إحصائيات */}

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: '7px',
              marginBottom: '18px'
            }}>

              {[
                ['إجمالي الحجوزات', doctorAppointments.length],
                ['تم', completedAppointments.length],
                ['معلق', pendingCount],
                ['غائب', absentCount]
              ].map(([label, number]) => (

                <div
                  key={label}
                  style={{
                    padding: '12px 5px',
                    borderRadius: '9px',
                    background: '#f1f5f9',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ fontSize: '19px', fontWeight: '800' }}>
                    {number}
                  </div>
                  <div style={{ fontSize: '10px', color: '#64748b' }}>
                    {label}
                  </div>
                </div>

              ))}
            </div>

            {/* جدول الحجوزات */}

            <h3 style={{
              fontSize: '16px',
              color: '#0f172a',
              marginBottom: '10px'
            }}>
              📋 سجل الحجوزات خلال الشهر
            </h3>

            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                direction: 'rtl'
              }}>
                <thead>
                <tr>
                   <th style={styles.th}>#</th>
                   <th style={styles.th}>اسم المريض</th>
                   <th style={styles.th}>تاريخ الحجز</th>
                   <th style={styles.th}>قيمة الكشف المحتسبة</th>
                   <th style={styles.th} data-html2canvas-ignore="true">تسجيل الحضور</th>
                 </tr>
               </thead>

               <tbody>

                 {doctorAppointments.length === 0 ? (
                   <tr>
                     <td
                       colSpan={5}
                       style={{ ...styles.td, textAlign: 'center', padding: '25px' }}
                     >
                        لا توجد حجوزات لهذا الطبيب خلال الفترة المحددة.
                      </td>
                    </tr>
                  ) : (

                    doctorAppointments.map((app, index) => {
                      const status = getStatus(app.status);
                      const date = getAppointmentDate(app);

                      const patientName =
                        app.patient_name ||
                        app.name ||
                        'غير مسجل';

                      return (
                        <tr key={app.id || index}>
                          <td style={styles.td}>
                            {index + 1}
                          </td>

                          <td style={styles.td}>
                            {patientName}
                          </td>

                          <td style={styles.td}>
                            {date
                              ? date.toLocaleDateString('ar-EG')
                              : '—'}
                          </td>

                         <td style={styles.td}>
                         {status.completed
                           ? `${money(consultationFee)} ج.م`
                           : 'غير محتسب'}
                       </td>
                       <td style={{ ...styles.td, whiteSpace: 'nowrap' }} data-html2canvas-ignore="true">
                         <div style={{ display: 'inline-flex', gap: '5px' }}>
                           <button
                             type="button"
                             disabled={updatingAccountingAppId === app.id || status.completed}
                             onClick={() => handleAccountingAppointmentStatus(app.id, 'completed')}
                             style={{
                               background: status.completed ? '#15803d' : '#dcfce7',
                               color: status.completed ? '#fff' : '#166534',
                               border: '1px solid #86efac',
                               padding: '4px 8px',
                               borderRadius: '6px',
                               fontSize: '11px',
                               fontWeight: 'bold',
                               cursor: status.completed ? 'default' : 'pointer'
                             }}
                           >
                             ✅ حضر
                           </button>
                           <button
                             type="button"
                             disabled={updatingAccountingAppId === app.id || status.label === 'غائب'}
                             onClick={() => handleAccountingAppointmentStatus(app.id, 'absent')}
                             style={{
                               background: status.label === 'غائب' ? '#b91c1c' : '#fee2e2',
                               color: status.label === 'غائب' ? '#fff' : '#b91c1c',
                               border: '1px solid #fca5a5',
                               padding: '4px 8px',
                               borderRadius: '6px',
                               fontSize: '11px',
                               fontWeight: 'bold',
                               cursor: status.label === 'غائب' ? 'default' : 'pointer'
                             }}
                           >
                             ❌ لم يحضر
                           </button>
                         </div>
                       </td>
                     </tr>
                      );
                    })

                  )}

                </tbody>
              </table>
            </div>

            {/* الملخص المالي */}

            <div
              className="invoice-summary"
              style={{
                marginTop: '22px',
                padding: '18px',
                background: '#f8fafc',
                border: '1px solid #cbd5e1',
                borderRadius: '12px',
                maxWidth: '440px',
                marginRight: 'auto',
                lineHeight: '2'
              }}
            >

              <h3 style={{
                margin: '0 0 10px',
                color: '#0369a1'
              }}>
                💰 ملخص الفاتورة
              </h3>

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                <span>إجمالي الكشوفات المكتملة</span>
                <b>{money(totalAmount)} ج.م</b>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                <span>عمولة المنصة ({commissionPercent}%)</span>
                <b>{money(platformFee)} ج.م</b>
              </div>

              {Number(discountAmount) > 0 && (
  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    gap: '12px'
  }}>
    <span>خصم الإدارة ({discountRate}%)</span>
    <b style={{ color: '#dc2626' }}>
      - {money(discountAmount)} ج.م
    </b>
  </div>
)}

              <div style={{
                borderTop: '2px solid #0284c7',
                marginTop: '12px',
                paddingTop: '12px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                color: '#0369a1',
                fontWeight: '800',
                fontSize: '17px'
              }}>
                <span>صافي مستحقات المنصة</span>
                <span>{money(finalAmount)} ج.م</span>
              </div>

            </div>

            <div style={{
              marginTop: '20px',
              borderTop: '1px solid #e2e8f0',
              paddingTop: '12px',
              color: '#475569',
              fontSize: '12px',
              lineHeight: '1.9'
            }}>
              <b>طرق السداد:</b>
              <div>فودافون كاش: 01032368436</div>
              <div>إنستاباي: 01225929828</div>

              <div style={{ marginTop: '9px' }}>
                ملاحظة: تُحتسب عمولة المنصة على الحجوزات المكتملة فقط،
                ولا تدخل الحجوزات المعلقة أو الغائبة أو الملغاة في المبلغ المستحق.
              </div>
            </div>

          </div>

          {/* ====================================
              أزرار الفاتورة
          ==================================== */}

          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            marginTop: '18px'
          }}>

            <button
              type="button"
              onClick={downloadInvoicePDF}
              disabled={downloading}
              style={{
                padding: '14px 24px',
                background: downloading ? '#94a3b8' : '#0284c7',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                cursor: downloading ? 'wait' : 'pointer',
                fontWeight: '800',
                fontSize: '15px'
              }}
            >
              {downloading
                ? '⏳ جاري إعداد PDF...'
                : '📄 تحميل الفاتورة PDF'}
            </button>


<button
  type="button"
  onClick={issueInvoice}
  disabled={issuingInvoice || finalAmount <= 0}
  style={{
    padding: '14px 24px',
    background: issuingInvoice ? '#94a3b8' : '#0f766e',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    cursor: issuingInvoice ? 'wait' : 'pointer',
    fontWeight: '800',
    fontSize: '15px'
  }}
>
  {issuingInvoice
    ? '⏳ جاري حفظ الفاتورة...'
    : '💾 إصدار وحفظ الفاتورة'}
</button>


           <button
              type="button"
              onClick={sendWhatsApp}
              disabled={sendingWhatsApp}
              style={{
                padding: '14px 24px',
                background: sendingWhatsApp ? '#94a3b8' : '#16a34a',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                cursor: sendingWhatsApp ? 'wait' : 'pointer',
                fontWeight: '800',
                fontSize: '15px'
              }}
            >
              {sendingWhatsApp
                ? '⏳ جاري تجهيز PDF وفتح واتساب...'
                : '💬 إرسال الفاتورة PDF + الملخص واتساب'}
            </button>

          </div>

          <p style={{
            fontSize: '12px',
            color: '#64748b',
            marginTop: '12px'
          }}>
            زر واتساب يفتح رسالة جاهزة للطبيب. لإرسال ملف PDF نفسه،
            حمّله أولًا ثم أرفقه داخل محادثة واتساب.
          </p>

        </>
      )}
     {/* ==========================================
    💸 تسجيل التحويلات المالية
========================================== */}

<div
  style={{
    ...styles.card,
    marginTop: '25px',
    border: '1px solid #bae6fd'
  }}
>
  <h3
    style={{
      margin: '0 0 8px',
      color: '#0369a1',
      fontSize: '20px'
    }}
  >
    💸 تسجيل التحويلات المالية
  </h3>

  <p
    style={{
      color: '#64748b',
      fontSize: '13px',
      marginBottom: '20px'
    }}
  >
    اختر فاتورة غير مدفوعة وسجّل بيانات التحويل الخاص بها.
  </p>

  {(() => {
   const unpaidInvoices = doctorInvoiceHistory.filter(
  invoice => invoice.payment_status === 'unpaid'
);

    const selectedInvoice = unpaidInvoices.find(
      invoice => String(invoice.id) === String(selectedPaymentInvoiceId)
    );

    return (
      <>
        <div style={{ marginBottom: '16px' }}>
          <label style={{
            display: 'block',
            fontWeight: '700',
            marginBottom: '7px'
          }}>
            اختر الفاتورة غير المدفوعة
          </label>

          <select
            value={selectedPaymentInvoiceId}
            onChange={e => {
              const invoiceId = e.target.value;
              setSelectedPaymentInvoiceId(invoiceId);

              const invoice = unpaidInvoices.find(
                item => String(item.id) === String(invoiceId)
              );

              setPaymentAmount(
                invoice ? String(invoice.invoice_total) : ''
              );
            }}
            style={styles.input}
          >
            <option value="">-- اختر الفاتورة --</option>

            {unpaidInvoices.map(invoice => (
              <option key={invoice.id} value={invoice.id}>
                {invoice.doctor_name} — فاتورة {invoice.invoice_month}/{invoice.invoice_year}
                — {money(invoice.invoice_total)} ج.م
              </option>
            ))}
          </select>

          {unpaidInvoices.length === 0 && (
            <p style={{
              color: '#b45309',
              fontSize: '13px',
              marginTop: '8px'
            }}>
             لا توجد فواتير غير مدفوعة لهذا الطبيب.
            </p>
          )}
        </div>

        {selectedInvoice && (
          <div style={{
            background: '#f0f9ff',
            border: '1px solid #bae6fd',
            borderRadius: '10px',
            padding: '14px',
            marginBottom: '16px',
            lineHeight: '2'
          }}>
            <div>
              الطبيب: <b>{selectedInvoice.doctor_name}</b>
            </div>

            <div>
              قيمة الفاتورة:
              <b> {money(selectedInvoice.invoice_total)} ج.م</b>
            </div>
          </div>
        )}

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '14px'
        }}>
          <div>
            <label style={{
              display: 'block',
              fontWeight: '700',
              marginBottom: '7px'
            }}>
              مبلغ التحويل بالجنيه
            </label>

            <input
              type="number"
              min={selectedInvoice ? selectedInvoice.invoice_total : '0.01'}
              step="0.01"
              value={paymentAmount}
              onChange={e => setPaymentAmount(e.target.value)}
              placeholder="أدخل المبلغ المحول"
              disabled={!selectedInvoice}
              style={styles.input}
            />
          </div>

          <div>
            <label style={{
              display: 'block',
              fontWeight: '700',
              marginBottom: '7px'
            }}>
              تاريخ التحويل
            </label>

            <input
              type="date"
              value={paymentDate}
              onChange={e => setPaymentDate(e.target.value)}
              style={styles.input}
            />
          </div>

          <div>
            <label style={{
              display: 'block',
              fontWeight: '700',
              marginBottom: '7px'
            }}>
              رقم مرجع التحويل (اختياري)
            </label>

            <input
              type="text"
              value={paymentReference}
              onChange={e => setPaymentReference(e.target.value)}
              placeholder="رقم العملية أو المرجع"
              style={styles.input}
            />
          </div>
        </div>

        <div style={{ marginTop: '14px' }}>
          <label style={{
            display: 'block',
            fontWeight: '700',
            marginBottom: '7px'
          }}>
            ملاحظات (اختياري)
          </label>

          <textarea
            value={paymentNotes}
            onChange={e => setPaymentNotes(e.target.value)}
            placeholder="أي تفاصيل إضافية عن التحويل..."
            rows={3}
            style={{
              ...styles.input,
              resize: 'vertical'
            }}
          />
        </div>

        <button
          type="button"
          onClick={handleRecordPayment}
          disabled={!selectedInvoice || recordingPayment}
          style={{
            width: '100%',
            marginTop: '18px',
            padding: '14px',
            background: recordingPayment ? '#94a3b8' : '#16a34a',
            color: '#fff',
            border: 'none',
            borderRadius: '10px',
            fontWeight: '800',
            fontSize: '15px',
            cursor: recordingPayment ? 'wait' : 'pointer'
          }}
        >
          {recordingPayment
            ? '⏳ جاري تسجيل التحويل...'
            : '✅ حفظ التحويل وتأكيد سداد الفاتورة'}
        </button>
      </>
    );
  })()}
</div>

{/* ==========================================
    📋 سجل التحويلات المالية
========================================== */}

<div
  style={{
    ...styles.card,
    marginTop: '22px'
  }}
>
  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '10px',
    marginBottom: '16px'
  }}>
    <h3 style={{
      margin: 0,
      color: '#0369a1',
      fontSize: '19px'
    }}>
      📋 سجل التحويلات المالية
    </h3>

    <button
      type="button"
      onClick={fetchSavedPayments}
      disabled={loadingPayments}
      style={{
        padding: '9px 15px',
        background: '#0284c7',
        color: '#fff',
        border: 'none',
        borderRadius: '8px',
        cursor: loadingPayments ? 'wait' : 'pointer',
        fontWeight: '700'
      }}
    >
      {loadingPayments ? '⏳ جاري التحديث...' : '🔄 تحديث السجل'}
    </button>
  </div>

  {paymentsError && (
    <p style={{ color: '#dc2626' }}>
      {paymentsError}
    </p>
  )}

  {loadingPayments ? (
    <p style={{
      textAlign: 'center',
      color: '#64748b',
      padding: '20px'
    }}>
      جاري تحميل التحويلات...
    </p>
  ) : savedPayments.length === 0 ? (
    <p style={{
      textAlign: 'center',
      padding: '25px',
      color: '#64748b',
      background: '#f8fafc',
      borderRadius: '10px'
    }}>
      لا توجد تحويلات مسجلة حتى الآن.
    </p>
  ) : (
    <div style={{ overflowX: 'auto' }}>
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        minWidth: '850px',
        direction: 'rtl'
      }}>
        <thead>
          <tr>
            <th style={styles.th}>رقم التحويل</th>
            <th style={styles.th}>الطبيب</th>
            <th style={styles.th}>الفاتورة</th>
            <th style={styles.th}>تاريخ التحويل</th>
            <th style={styles.th}>قيمة الفاتورة</th>
            <th style={styles.th}>المبلغ المحول فعليًا</th>
            <th style={styles.th}>المبلغ المخصص للفاتورة</th>
            <th style={styles.th}>رقم المرجع</th>
            <th style={styles.th}>الحالة</th>
          </tr>
        </thead>

        <tbody>
          {savedPayments.map(payment => {
            const isConfirmed = payment.payment_status === 'confirmed';

            const paymentDate = payment.payment_date
              ? String(payment.payment_date).slice(0, 10)
              : '';

            return (
              <tr key={payment.payment_id}>
                <td style={styles.td}>
                  #{payment.payment_id}
                </td>

                <td style={styles.td}>
                  <b>{payment.doctor_name || '—'}</b>
                  <div style={{
                    fontSize: '11px',
                    color: '#64748b'
                  }}>
                    كود {payment.doctor_id}
                  </div>
                </td>

                <td style={styles.td}>
                  #{payment.invoice_id}
                  <div style={{
                    fontSize: '11px',
                    color: '#64748b'
                  }}>
                    {payment.invoice_month}/{payment.invoice_year}
                  </div>
                </td>

                <td style={styles.td}>
                  {paymentDate || '—'}
                </td>

                <td style={styles.td}>
                  {money(payment.invoice_total)} ج.م
                </td>

                <td style={{
                  ...styles.td,
                  fontWeight: '800',
                  color: '#15803d'
                }}>
                  {money(payment.actual_transfer_amount)} ج.م
                </td>

                <td style={styles.td}>
                  {money(payment.allocated_amount)} ج.م
                </td>

                <td style={styles.td}>
                  {payment.reference_number || '—'}
                </td>

                <td style={styles.td}>
                  <span style={{
                    display: 'inline-block',
                    padding: '5px 9px',
                    borderRadius: '7px',
                    fontWeight: '800',
                    color: isConfirmed ? '#15803d' : '#b91c1c',
                    background: isConfirmed ? '#dcfce7' : '#fee2e2'
                  }}>
                    {isConfirmed ? 'مؤكد' : 'معكوس'}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  )}

  <p style={{
    fontSize: '12px',
    color: '#64748b',
    marginTop: '12px'
  }}>
    المبلغ المحول فعليًا يعرض قيمة التحويل المسجلة، بينما المبلغ المخصص
    يعرض قيمة السداد المرتبطة بالفاتورة.
  </p>
</div>


{/* ==========================================
    📋 سجل جميع فواتير الطبيب
========================================== */}

<div
  style={{
    ...styles.card,
    marginTop: '22px'
  }}
>
  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '10px',
    marginBottom: '16px'
  }}>
    <h3 style={{
      margin: 0,
      color: '#0369a1',
      fontSize: '19px'
    }}>
      📋 سجل فواتير الطبيب
    </h3>

    <button
      type="button"
      onClick={fetchDoctorInvoiceHistory}
      disabled={!selectedDocId || loadingDoctorHistory}
      style={{
        padding: '9px 15px',
        background: '#0284c7',
        color: '#fff',
        border: 'none',
        borderRadius: '8px',
        cursor: loadingDoctorHistory ? 'wait' : 'pointer',
        fontWeight: '700',
        opacity: !selectedDocId || loadingDoctorHistory ? 0.6 : 1
      }}
    >
      {loadingDoctorHistory ? '⏳ جاري التحديث...' : '🔄 تحديث السجل'}
    </button>
  </div>

  {!selectedDocId ? (
    <p style={{
      textAlign: 'center',
      padding: '25px',
      color: '#64748b'
    }}>
      اختر طبيبًا لعرض جميع فواتيره.
    </p>
  ) : loadingDoctorHistory ? (
    <p style={{
      textAlign: 'center',
      padding: '20px',
      color: '#64748b'
    }}>
      جاري تحميل فواتير الطبيب...
    </p>
  ) : doctorHistoryError ? (
    <p style={{
      color: '#dc2626',
      textAlign: 'center',
      padding: '20px'
    }}>
      {doctorHistoryError}
    </p>
  ) : doctorInvoiceHistory.length === 0 ? (
    <p style={{
      textAlign: 'center',
      padding: '25px',
      color: '#64748b',
      background: '#f8fafc',
      borderRadius: '10px'
    }}>
      لا توجد فواتير صادرة لهذا الطبيب حتى الآن.
    </p>
  ) : (
    <div style={{ overflowX: 'auto' }}>
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        minWidth: '750px',
        direction: 'rtl'
      }}>
        <thead>
          <tr>
            <th style={styles.th}>رقم الفاتورة</th>
            <th style={styles.th}>الشهر</th>
            <th style={styles.th}>السنة</th>
            <th style={styles.th}>قيمة الفاتورة</th>
            <th style={styles.th}>تاريخ الإصدار</th>
            <th style={styles.th}>حالة الفاتورة</th>
          </tr>
        </thead>

        <tbody>
          {doctorInvoiceHistory.map(invoice => {
            const monthNames = [
              'يناير', 'فبراير', 'مارس', 'أبريل',
              'مايو', 'يونيو', 'يوليو', 'أغسطس',
              'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
            ];

            const isPaid = invoice.payment_status === 'paid';
            const isVoid = invoice.payment_status === 'void';

            return (
              <tr key={invoice.id}>
                <td style={styles.td}>
                  #{invoice.id}
                </td>

                <td style={styles.td}>
                  {monthNames[invoice.invoice_month - 1] || '—'}
                </td>

                <td style={styles.td}>
                  {invoice.invoice_year}
                </td>

                <td style={{
                  ...styles.td,
                  fontWeight: '800'
                }}>
                  {money(invoice.invoice_total)} ج.م
                </td>

                <td style={styles.td}>
                  {invoice.issued_at
                    ? new Date(invoice.issued_at).toLocaleDateString('ar-EG')
                    : '—'}
                </td>

                <td style={styles.td}>
                  <span style={{
                    display: 'inline-block',
                    padding: '5px 9px',
                    borderRadius: '7px',
                    fontWeight: '800',
                    fontSize: '11px',
                    color: isPaid
                      ? '#15803d'
                      : isVoid
                        ? '#475569'
                        : '#b91c1c',
                    background: isPaid
                      ? '#dcfce7'
                      : isVoid
                        ? '#e2e8f0'
                        : '#fee2e2'
                  }}>
                    {isPaid
                      ? 'مدفوعة بالكامل'
                      : isVoid
                        ? 'ملغاة'
                        : 'غير مدفوعة'}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  )}

  <p style={{
    fontSize: '12px',
    color: '#64748b',
    marginTop: '12px'
  }}>
    إجمالي عدد الفواتير: {doctorInvoiceHistory.length}
  </p>
</div>

    </div>
  );
}


// -// --- 5. المكون الرئيسي (App) ---
function App() {
    const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false); 
  const [adminToken, setAdminToken] = useState(null);
const [adminPassword, setAdminPassword] = useState('');
const [adminLoginError, setAdminLoginError] = useState('');
  const [activePage, setActivePage] = useState('home'); 
  const [currentUser, setCurrentUser] = useState(null); 
  const [showLoginModal, setShowLoginModal] = useState(false); 
  const [loginId, setLoginId] = useState(''); 
  const [selectedDoctorId, setSelectedDoctorId] = useState(null);

// 📋 حالات سجل حجوزات المريض
  const [showPatientHistoryModal, setShowPatientHistoryModal] = useState(false);
  const [patientAppointments, setPatientAppointments] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);


const loginAdmin = async () => {
  try {
    setAdminLoginError('');

    const response = await fetch(
      'https://www.doctoreg.online/backend/api/admin/login',
      {
        method: 'POST',
       headers: {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${adminToken}`
},
        body: JSON.stringify({
          password: adminPassword
        })
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      setAdminLoginError('كلمة المرور غير صحيحة');
      return;
    }

    setAdminToken(data.token);
    setIsAdmin(true);
    setCurrentUser({ name: 'Admin', role: 'admin' });
    setAdminPassword('');
    setShowLoginModal(false);
    navigate('/admin');

  } catch (error) {
    setAdminLoginError('تعذر الاتصال بالسيرفر');
  }
};


  // دالة جلب حجوزات المريض برقم هاتفه من السيرفر
 // دالة جلب حجوزات المريض المحدثة (تفتح فوراً وتبحث عن الرقم بذكاء)
  const fetchPatientHistory = async () => {
    // 🌟 1. فتح المودال فوراً بدون أي تأخير ليشاهد المريض النافذة
    setShowPatientHistoryModal(true);
    setLoadingHistory(true);

    // 🌟 2. استخراج رقم الموبايل إما من currentUser أو من localStorage مباشرة
    let patientMobile = currentUser?.mobile;
    if (!patientMobile) {
      try {
        const savedUserStr = localStorage.getItem('saved_user');
        if (savedUserStr) {
          const parsed = JSON.parse(savedUserStr);
          patientMobile = parsed?.mobile;
        }
      } catch (e) {
        console.error(e);
      }
    }

    // إذا لم نجد الرقم، نطلب منه إدخاله في النافذة بدلاً من تجاهل الضغطة
    if (!patientMobile) {
      setLoadingHistory(false);
      return;
    }

    try {
      const res = await fetch(`https://www.doctoreg.online/backend/api/patient-appointments/${encodeURIComponent(patientMobile.trim())}`);
      const data = await res.json();
      setPatientAppointments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("خطأ في جلب حجوزات المريض:", err);
    } finally {
      setLoadingHistory(false);
    }
  };



const fetchData = async () => {
    try {
        // جلب قائمة الأطباء دون استخدام الكاش
        const resDocs = await fetch(
            'https://www.doctoreg.online/backend/doctors',
            {
                cache: 'no-store'
            }
        );

        console.log("حالة طلب الأطباء:", resDocs.status);

        if (!resDocs.ok) {
            throw new Error('فشل تحميل قائمة الأطباء');
        }

        const doctorsData = await resDocs.json();

        console.log("عدد الأطباء من السيرفر:", doctorsData.length);
        console.log("بيانات أول طبيب:", doctorsData[0]);

        setDoctors(doctorsData);

        // تحميل الحجوزات فقط داخل الإدارة والحسابات
        const currentPath = window.location.pathname;

        if (currentPath === '/admin' || currentPath === '/accounting') {
            const resApps = await fetch(
                'https://www.doctoreg.online/backend/appointments',
                {
                    cache: 'no-store',
                    headers: {
                        Authorization: `Bearer ${adminToken}`
                    }
                }
            );

            if (!resApps.ok) {
                throw new Error('فشل تحميل الحجوزات');
            }

            setAppointments(await resApps.json());
        }

    } catch (e) {
        console.error("Error fetching data", e);
    }
};


       
// 🎫 حالة تذكرة الحجز العامة
  const [activeTicket, setActiveTicket] = useState(null);

  useEffect(() => {
    const updateTicketFromStorage = () => {
      const savedTicket = sessionStorage.getItem('active_ticket');
      if (savedTicket) {
        try {
          setActiveTicket(JSON.parse(savedTicket));
        } catch (e) {
          console.error(e);
        }
      } else {
        setActiveTicket(null);
      }
    };

    // قراءة أولية عند فتح الصفحة
    updateTicketFromStorage();

    // 🌟 الاستماع الفوري عند ضغط زر الحجز في SearchPage أو DirectBooking
    window.addEventListener('storage_ticket', updateTicketFromStorage);
    window.addEventListener('storage', updateTicketFromStorage);

    return () => {
      window.removeEventListener('storage_ticket', updateTicketFromStorage);
      window.removeEventListener('storage', updateTicketFromStorage);
    };
  }, []);

useEffect(() => {

  onMessageListener().then((payload) => {

    const title =
      payload.notification?.title ||
      payload.data?.notif_title ||
      'إشعار جديد';

    const body =
      payload.notification?.body ||
      payload.data?.notif_body ||
      '';

    const address =
      payload.data?.address ||
      '';

    setActiveNotification({
      title,
      body,
      address
    });

  }).catch((err) => console.log('failed: ', err));

}, []);
useEffect(() => {
    const savedUser = localStorage.getItem('saved_user');

    if (savedUser) {
        try {
            const user = JSON.parse(savedUser);
            setCurrentUser(user);

           if (user.role === 'doctor') {
                const currentPath = window.location.pathname;
                if (
                    currentPath !== '/notification' &&
                    !currentPath.startsWith('/dr/') &&
                    !currentPath.startsWith('/d/')
                ) {
                    navigate('/dashboard');
                }
            }else if (user.role === 'admin') {
                setIsAdmin(true);

                if (window.location.pathname !== '/notification') {
                    navigate('/admin');
                }
            }
        } catch (err) {
            console.error('خطأ في قراءة بيانات المستخدم المحفوظة:', err);
            localStorage.removeItem('saved_user');
        }
    }
}, []);

// عندما يضغط المريض على زر تفعيل الإشعارات أو زر تسجيل الدخول:
const handleEnableNotifications = async () => {
    try {
        const token = await requestForToken(); // دالة طلب التوكن من فايربيز
        
        if (token) {
            const savedUser = localStorage.getItem('saved_user');
            if (savedUser) {
                const user = JSON.parse(savedUser);
                if (user?.role === 'patient' && user?.mobile) {
                    // إرسال التوكن للسيرفر وحفظه في جدول patients
                    await savePatientFCMToken(user.mobile, token);
                    alert("✅ تم تفعيل الإشعارات بنجاح!");
                }
            }
        } else {
            alert("⚠️ يرجى السماح بالإشعارات من إعدادات المتصفح.");
        }
    } catch (error) {
        console.error("خطأ في تفعيل الإشعارات:", error);
    }
};

const savePatientFCMToken = async (mobileNumber, token) => {
  try {
    const response = await fetch('https://www.doctoreg.online/backend/api/update-patient-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mobile: mobileNumber,
        fcm_token: token
      })
    });

    const data = await response.json();
    if (response.ok) {
      console.log("✅ تم حفظ توكن إشعارات المريض بنجاح:", data);
    } else {
      console.error("❌ فشل حفظ توكن المريض:", data);
    }
  } catch (error) {
    console.error("❌ خطأ أثناء إرسال توكن المريض للسيرفر:", error);
  }
};

// داخل دالة المكون الرئيسي App:
// داخل دالة المكون الرئيسي App:
const [activeNotification, setActiveNotification] = useState(null);
const location = useLocation();

// تحميل البيانات فقط في الصفحات التي تحتاجها
useEffect(() => {
    const path = location.pathname;

    const needsData =
        path === '/admin' ||
        path === '/accounting' ||
        path === '/search' ||
        path.startsWith('/search/') ||
        path === '/doctors' ||
        path.startsWith('/doctors/');

    if (needsData) {
        fetchData();
    }

}, [location.pathname]);

useEffect(() => {
const initializeWebNotifications = async () => {
    const token = await requestForToken();

    if (!token) {
      console.log("⚠️ لم يتم الحصول على Web FCM Token.");
      return;
    }

    const savedUser = localStorage.getItem('saved_user');

    if (!savedUser) {
      console.log("ℹ️ لا يوجد مستخدم مسجل دخول حاليًا.");
      return;
    }

    try {
      const user = JSON.parse(savedUser);

      // 1. إذا كان المستخدم طبيباً (الكود القديم الخاص بك)
      if (user?.role === 'doctor' && user?.id) {
        console.log("🔔 تم العثور على طبيب مسجل دخول، سيتم حفظ التوكن في السيرفر.");
        await saveWebFCMToken(user, token);
      }

      // ==========================================
      // 🩺 2. [إضافة جديدة]: إذا كان المستخدم مريضاً وله رقم موبايل مخزن
      // ==========================================
      if (user?.role === 'patient' && user?.mobile) {
        console.log("🔔 تم العثور على مريض مسجل دخول، سيتم حفظ توكن الإشعارات له.");
        await savePatientFCMToken(user.mobile, token);
      }

    } catch (error) {
      console.error("❌ خطأ في قراءة بيانات المستخدم المحفوظة:", error);
    }
  };

  initializeWebNotifications();
}, []);

useEffect(() => {
  const params = new URLSearchParams(window.location.search);

  const notifTitle = params.get('notif_title');
  const notifBody = params.get('notif_body');

  if (!notifTitle && !notifBody) {
    return;
  }

  // إذا كنا بالفعل داخل صفحة الإشعار فلا نعرض الـ Popup
  if (window.location.pathname === '/notification') {
    return;
  }

  const title = notifTitle || 'إشعار جديد';
  const body = notifBody || '';

  // حفظ آخر إشعار محلياً كنسخة احتياطية
  localStorage.setItem(
    'last_notification',
    JSON.stringify({
      title,
      body,
      created_at: new Date().toISOString()
    })
  );

  // إذا كانت الصفحة تم فتحها بسبب Refresh
  // ننقل المستخدم مباشرة إلى صفحة الإشعار
  const navigationEntry = performance.getEntriesByType('navigation')[0];
  const isReload = navigationEntry?.type === 'reload';

  if (isReload) {
    navigate(
      `/notification?notif_title=${encodeURIComponent(title)}&notif_body=${encodeURIComponent(body)}`
    );

    return;
  }

  // أول وصول للإشعار → Popup
  setActiveNotification({
    title,
    body
  });
}, [location.search, navigate]);

useEffect(() => {
    const path = window.location.pathname;
    
    if (path.includes('/dr/')) {
        const idFromUrl = path.split('/dr/')[1];
        
        setSelectedDoctorId(idFromUrl); 
        navigate(`/dr/${idFromUrl}`); 
        
        
    }
}, []);
  const navBtnStyle = {
    background: 'none', border: 'none', color: '#fff', cursor: 'pointer',
    fontWeight: 'bold', fontSize: '16px', padding: '10px 15px', borderRadius: '8px',
    transition: '0.3s'
  };
const saveWebFCMToken = async (user, token) => {
  if (!user || user.role !== 'doctor' || !user.id || !token) {
    console.log(
      "⚠️ لا يمكن حفظ Web FCM Token: بيانات الطبيب أو التوكن ناقصة"
    );
    return;
  }

  try {
    const response = await fetch(
      'https://www.doctoreg.online/backend/api/save-token',
      {
        method: 'POST',
       headers: {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${adminToken}`
},
        body: JSON.stringify({
          doctorId: user.id,
          fcmToken: token
        })
      }
    );



    const data = await response.json();

    if (response.ok) {
      console.log(
        "✅ تم حفظ Web FCM Token للطبيب بنجاح:",
        data
      );
    } else {
      console.error(
        "❌ فشل حفظ Web FCM Token:",
        data
      );
    }

  } catch (error) {
    console.error(
      "❌ خطأ أثناء إرسال Web FCM Token للسيرفر:",
      error
    );
  }
};

const handleLogout = async () => {
  if (adminToken) {
    try {
      await fetch(
        'https://www.doctoreg.online/backend/api/admin/logout',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${adminToken}`
          }
        }
      );
    } catch (error) {
      console.error('خطأ أثناء تسجيل خروج الأدمن:', error);
    }
  }

  setAdminToken(null);
  setIsAdmin(false);
  setCurrentUser(null);

  localStorage.removeItem('saved_user');
  localStorage.removeItem('saved_doctor_id');

  navigate('/');
};

  return (
    
    <div style={{ direction: 'rtl', fontFamily: 'Arial, sans-serif', backgroundColor: '#f4f7f6', minHeight: '100vh' }}>
      
      {/* 1. شريط التنقل العلوي (النافبار) */}
      <nav
  style={{
    padding: '6px 15px',
    background: '#2c3e50',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
    flexWrap: 'wrap',
    gap: '6px'
  }}
>

        {/* --- مكان اللوجو الجديد --- */}
{/* ==========================================
    الصف الأول: اللوجو + حساب المستخدم
========================================== */}

<div
  style={{
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexShrink: 0
  }}
>

  {/* --- اللوجو --- */}

  <div
    onClick={() => navigate('/')}
    style={{
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      height: '100%'
    }}
  >
    <img
  src="/logo105.webp"
  alt="دكتور EG"
  width="60"
  height="60"
  style={{
    height: '60px',
    maxHeight: '100%',
    width: 'auto',
    objectFit: 'contain',
    paddingRight: '5px'
  }}

      onError={(e) => {
        e.target.src = "/logo.webp";
      }}
    />
  </div>


  {/* ==========================================
      حساب المستخدم
      يظهر بجوار اللوجو وليس مع أزرار الهيدر
  ========================================== */}

  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '7px',
      flexShrink: 0
    }}
  >

    {!currentUser ? (

      /* 🔐 لم يتم تسجيل الدخول */

      <button
        onClick={() => setShowLoginModal(true)}
        style={{
          ...navBtnStyle,
          background: '#27ae60',
          fontSize: '13px',
          padding: '7px 11px',
          whiteSpace: 'nowrap'
        }}
      >
        🔐 دخول
      </button>

    ) : (

      /* 👤 مستخدم مسجل الدخول */

      <>

        {/* اسم المستخدم */}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            color: '#fff',
            whiteSpace: 'nowrap'
          }}
        >

          <span
            style={{
              fontSize: '17px'
            }}
          >
            👤
          </span>

          <span
            style={{
              fontSize: '12px',
              fontWeight: 'bold',
              maxWidth: '95px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}
          >
            {isAdmin
              ? 'الأدمن'
              : currentUser?.name || 'المستخدم'}
          </span>

        </div>


        {/* خروج */}

        <button
          onClick={handleLogout}
          style={{
            ...navBtnStyle,
            backgroundColor: '#e74c3c',
            fontSize: '12px',
            padding: '7px 10px',
            whiteSpace: 'nowrap'
          }}
        >
          خروج
        </button>

      </>

    )}

  </div>

</div>

        {/* --- حاوية الزراير --- */}
      {/* ==========================================
    حاوية أزرار التنقل
    منفصلة عن حساب المستخدم
========================================== */}

<div
  style={{
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    flex: 1,
    minWidth: 0
  }}
>
      {currentUser?.role !== 'doctor' && (
  <Link
    to="/"
    style={{
      ...navBtnStyle,
      backgroundColor: '#1d4ed8',
      color: '#ffffff',
      textDecoration: 'none',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px'
    }}
  >
    🏠 الرئيسية
  </Link>
)}

  {/* 🩺 زر الاستشارات الطبية (احكي لنا عن أعراضك) */}
        <Link 
          to="/symptoms" 
          style={{
            ...navBtnStyle, 
            backgroundColor: window.location.pathname === '/symptoms' ? '#075985' : '#86198f',
            color: '#ffffff',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}
          title="اطرح استفسارك الطبي وسنوجهك للتخصص المناسب"
        >
          <span>🩺</span>
          <span>استشارات طبية</span>
        </Link>

{/* 📋 زر سجل الحجوزات يظهر للمريض المسجل فقط */}
{currentUser?.role === 'patient' && currentUser?.mobile && (
  <button 
    onClick={fetchPatientHistory} 
    style={{
      ...navBtnStyle, 
      backgroundColor: '#047857',
      display: 'flex', 
      alignItems: 'center', 
      gap: '6px',
      boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
    }}
  >
    <span>📋</span>
    <span>سجل الحجوزات</span>
  </button>
)}

{(currentUser?.role !== 'admin' && currentUser?.role !== 'patient') && (
  <Link
    to="/join"
    style={{
      ...navBtnStyle,
      backgroundColor: '#059669',
      color: '#ffffff',
      textDecoration: 'none',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px'
    }}
  >
    👨‍⚕️ انضمام طبيب
  </Link>
)}
        {isAdmin && (
          <>
            <button onClick={() => navigate('/admin')} style={{...navBtnStyle, backgroundColor: activePage === 'admin' ? '#9a3412' : 'transparent'}}>⚙️ الإدارة</button>
            <button onClick={() => navigate('/accounting')} style={{...navBtnStyle, backgroundColor: activePage === 'accounting' ? '#9a3412' : 'transparent'}}>💰 الحسابات</button>
          </>
        )}
           {currentUser?.role === 'doctor' && (
  <button 
    onClick={() => navigate('/dashboard')}
    style={{...navBtnStyle, backgroundColor: activePage === 'doctor_dashboard' ? '#2ecc71' : 'transparent', color: '#fff'}}
  >
    📊 لوحة التحكم
  </button>
)}
       
</div>
      </nav>

      {/* 2. نافذة تسجيل الدخول (Login Modal) */}
      {showLoginModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 3000 }}>
            <div style={{ backgroundColor: '#fff', padding: '30px', borderRadius: '15px', width: '350px', direction: 'rtl', boxShadow: '0 5px 25px rgba(0,0,0,0.2)' }}>
                <h3 style={{ textAlign: 'center', color: '#2c3e50' }}>تسجيل الدخول</h3>
                
                <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
    <button onClick={() => setCurrentUser({role: 'patient'})} style={{flex:1, padding: '10px', cursor:'pointer', borderRadius: '8px', border: currentUser?.role === 'patient' ? '2px solid #3498db' : '1px solid #ddd'}}>أنا مريض</button>
   <button 
  onClick={() => {
    const savedId = localStorage.getItem('saved_doctor_id') || '';
    setCurrentUser({
      role: 'doctor_check',
      tempId: savedId 
    });
  }} 
  style={{
    flex:1, 
    padding: '10px', 
    cursor:'pointer', 
    borderRadius: '8px', 
    border: currentUser?.role === 'doctor_check' ? '2px solid #3498db' : '1px solid #ddd'
  }}
>
  أنا طبيب
</button>
 <button onClick={() => setCurrentUser({role: 'admin_check'})} style={{flex:1, padding: '10px', cursor:'pointer', borderRadius: '8px', border: currentUser?.role === 'admin_check' ? '2px solid #3498db' : '1px solid #ddd'}}>أنا أدمن</button>
</div>
{currentUser?.role === 'patient' && (
    <div style={{ display: 'grid', gap: '10px' }}>
        <input 
            placeholder="الاسم" 
            style={inputStyle} 
            onChange={(e) => setCurrentUser({...currentUser, name: e.target.value})} 
        />
        <input 
            placeholder="الموبايل" 
            style={inputStyle} 
            onChange={(e) => setCurrentUser({...currentUser, mobile: e.target.value})} 
        />
        <button 
            onClick={() => { 
                localStorage.setItem('saved_user', JSON.stringify(currentUser));
                setShowLoginModal(false); 
                console.log("تم حفظ بيانات الدخول بنجاح");
            }} 
            style={{ 
                background: '#15803d', 
                color: '#fff', 
                border: 'none', 
                padding: '12px', 
                borderRadius: '8px', 
                cursor: 'pointer',
                fontWeight: 'bold'
            }}
        >
            دخول وحجز
        </button>
    </div>
)}
                    
            
{currentUser?.role === 'admin_check' && (
  <div style={{ display: 'grid', gap: '10px' }}>
    <input
      type="password"
      placeholder="كلمة سر الأدمن"
      style={inputStyle}
      value={adminPassword}
      onChange={(e) => setAdminPassword(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          loginAdmin();
        }
      }}
    />

    <button
      onClick={loginAdmin}
      style={{
        background: '#3498db',
        color: '#fff',
        border: 'none',
        padding: '12px',
        borderRadius: '8px',
        cursor: 'pointer',
        fontWeight: 'bold'
      }}
    >
      دخول لوحة الإدارة
    </button>

    {adminLoginError && (
      <p style={{ color: 'red', textAlign: 'center' }}>
        {adminLoginError}
      </p>
    )}
  </div>
)}

              {currentUser?.role === 'doctor_check' && (() => {
    const cleanInputDigits = (v) =>
        String(v || '')
            .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF\u00A0]/g, '')
            .trim()
            .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
            .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06F0));

    const handleDoctorLoginSubmit = async () => {
        const cleanId = cleanInputDigits(currentUser?.tempId).replace(/\D/g, '');
        let cleanMobile = cleanInputDigits(currentUser?.tempMobile).replace(/\D/g, '');
        if (cleanMobile.startsWith('0020')) cleanMobile = '0' + cleanMobile.slice(4);
        else if (cleanMobile.startsWith('20') && cleanMobile.length >= 12) cleanMobile = '0' + cleanMobile.slice(2);
        else if (cleanMobile.length === 10 && cleanMobile.startsWith('1')) cleanMobile = '0' + cleanMobile;
        const cleanPassword = cleanInputDigits(currentUser?.tempPassword).trim();

        try {
            const res = await fetch('https://www.doctoreg.online/backend/api/doctor/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: cleanId,
                    mobile: cleanMobile,
                    password: cleanPassword
                })
            });

            const data = await res.json();

            if (res.ok && data.success && data.doctor) {
                const doctorData = { ...data.doctor, role: 'doctor', token: data.token || '' };

                localStorage.setItem('saved_doctor_id', data.doctor.id);
                localStorage.setItem('saved_user', JSON.stringify(doctorData));

                setCurrentUser(doctorData);

                const savedWebFcmToken = localStorage.getItem('web_fcm_token');
                if (savedWebFcmToken) {
                    saveWebFCMToken(doctorData, savedWebFcmToken);
                }

                navigate('/dashboard');
                setShowLoginModal(false);
            } else {
                alert(data?.message || "عذراً، تأكد من (الكود) أو (رقم الموبايل) أو (كلمة المرور)، أو أن الحساب لم يفعل بعد.");
            }
        } catch (err) {
            console.error("خطأ تسجيل دخول الطبيب:", err);
            alert("⚠️ تعذر الاتصال بالسيرفر، يرجى المحاولة مرة أخرى.");
        }
    };

    const handleEnterKey = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleDoctorLoginSubmit();
        }
    };

    return (
        <div style={{ display: 'grid', gap: '10px' }}>
            <input
                placeholder="كود الدكتور (ID)"
                inputMode="numeric"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                style={{...inputStyle, backgroundColor: '#fff9e6'}}
                value={currentUser.tempId || ''}
                onChange={(e) => setCurrentUser({...currentUser, tempId: e.target.value})}
                onKeyDown={handleEnterKey}
            />
            <input
                placeholder="رقم الموبايل المسجل"
                inputMode="tel"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                style={inputStyle}
                value={currentUser.tempMobile || ''}
                onChange={(e) => setCurrentUser({...currentUser, tempMobile: e.target.value})}
                onKeyDown={handleEnterKey}
            />
            <div style={{ position: 'relative' }}>
                <input
                    type={currentUser.showPass ? 'text' : 'password'}
                    placeholder="كلمة المرور"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    style={{...inputStyle, paddingLeft: '42px'}}
                    value={currentUser.tempPassword || ''}
                    onChange={(e) => setCurrentUser({...currentUser, tempPassword: e.target.value})}
                    onKeyDown={handleEnterKey}
                />
                <button
                    type="button"
                    onClick={() => setCurrentUser({...currentUser, showPass: !currentUser.showPass})}
                    style={{
                        position: 'absolute',
                        left: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '16px',
                        padding: 0
                    }}
                    title={currentUser.showPass ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                >
                    {currentUser.showPass ? '🙈' : '👁️'}
                </button>
            </div>
            <button
                onClick={handleDoctorLoginSubmit}
                style={{
                    background: '#3498db',
                    color: '#fff',
                    border: 'none',
                    padding: '12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    marginTop: '5px'
                }}
            >
                دخول لوحة التحكم
            </button>
        </div>
    );
})()}
               <button 
  onClick={() => { 
    setShowLoginModal(false); 
    if (!currentUser?.id && !isAdmin) {
      setCurrentUser(null); 
    }
  }} 
  style={{ width: '100%', marginTop: '15px', background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', fontSize: '14px' }}
>
  إلغاء وإغلاق
</button></div>
        </div>
      )}

      {/* 🌟 نافذة عرض تفاصيل الإشعار بالكامل عند الضغط عليه */}
      {activeNotification && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(5px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
          direction: 'rtl',
          fontFamily: 'Cairo, sans-serif',
          padding: '20px'
        }}>
          <div style={{
            background: '#fff',
            borderRadius: '24px',
            padding: '30px',
            maxWidth: '500px',
            width: '100%',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            textAlign: 'center',
            animation: 'fadeIn 0.3s ease'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              background: '#e0f2fe',
              color: '#0284c7',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px auto',
              fontSize: '28px'
            }}>
              🔔
            </div>

            <h3 style={{
              fontSize: '20px',
              color: '#0f172a',
              margin: '0 0 14px 0',
              fontWeight: '800'
            }}>
              {activeNotification.title}
            </h3>

            <div style={{
              background: '#f8fafc',
              padding: '16px',
              borderRadius: '14px',
              color: '#334155',
              fontSize: '15.5px',
              lineHeight: '1.8',
              whiteSpace: 'pre-wrap',
              textAlign: 'right',
              marginBottom: '24px',
              border: '1px solid #e2e8f0',
              maxHeight: '300px',
              overflowY: 'auto'
            }}>
              {activeNotification.body}
            </div>
           
           <button
  onClick={() => {
    const title = activeNotification?.title || 'إشعار جديد';
    const body = activeNotification?.body || '';
    
    // 🌟 جلب عنوان العيادة من التذكرة النشطة إذا كان الحجز جديداً
 const clinicAddress = activeNotification?.address || '';

    navigate(
      `/notification?notif_title=${encodeURIComponent(title)}&notif_body=${encodeURIComponent(body)}${clinicAddress ? `&address=${encodeURIComponent(clinicAddress)}` : ''}`
    );

    setActiveNotification(null);
  }}
  style={{
    width: '100%',
    padding: '12px',
    background: '#0284c7',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)'
  }}
>
  فتح الإشعار وقراءة التفاصيل
</button>
          </div>
        </div>
      )}

      {/* ✅✅ هنا مكانه الصحيح تماماً (مستقل بذاته وخارج الإشعار) ✅✅ */}
      {showPatientHistoryModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(5px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999999,
          direction: 'rtl',
          fontFamily: 'Cairo, sans-serif',
          padding: '15px'
        }}>
          <div style={{
            background: '#fff',
            borderRadius: '24px',
            padding: '25px',
            maxWidth: '750px',
            width: '100%',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
          }}>
            {/* رأس النافذة */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #f1f5f9', paddingBottom: '15px', marginBottom: '15px' }}>
              <div>
                <h3 style={{ margin: '0 0 5px 0', fontSize: '20px', color: '#0f172a', fontWeight: '800' }}>
                  📋 سجل حجوزاتك السابقة
                </h3>
                <span style={{ fontSize: '13px', color: '#64748b' }}>
                  المريض: {currentUser?.name} ({currentUser?.mobile})
                </span>
              </div>
              <button 
                onClick={() => setShowPatientHistoryModal(false)}
                style={{ background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '50%', width: '36px', height: '36px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {/* محتوى الجدول */}
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {loadingHistory ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                  <div style={{ fontSize: '30px', marginBottom: '10px' }}>⏳</div>
                  جاري تحميل سجل حجوزاتك...
                </div>
              ) : patientAppointments.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                  <div style={{ fontSize: '40px', marginBottom: '10px' }}>🩺</div>
                  لا توجد حجوزات مسجلة بهذا الرقم حتى الآن.
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
                  <thead style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                    <tr>
                      <th style={{ padding: '12px 14px', color: '#475569', fontSize: '14px' }}>الطبيب</th>
                      <th style={{ padding: '12px 14px', color: '#475569', fontSize: '14px' }}>تاريخ الموعد</th>
                      <th style={{ padding: '12px 14px', color: '#475569', fontSize: '14px' }}>سعر الكشف</th>
                      <th style={{ padding: '12px 14px', color: '#475569', fontSize: '14px', textAlign: 'center' }}>حالة الحضور</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patientAppointments.map(app => {
                      let statusText = '⏳ قيد الانتظار';
                      let statusBg = '#fef3c7';
                      let statusColor = '#92400e';

                      if (app.status === 'completed' || app.status === 'attended') {
                        statusText = '✅ تم الحضور';
                        statusBg = '#dcfce7';
                        statusColor = '#166534';
                      } else if (app.status === 'cancelled' || app.status === 'absent') {
                        statusText = '❌ غياب / ملغي';
                        statusBg = '#fee2e2';
                        statusColor = '#991b1b';
                      }

                      return (
                        <tr key={app.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '12px 14px', fontWeight: 'bold', color: '#0f172a' }}>
                            د. {app.doctor_name || 'غير محدد'}
                          </td>
                          <td style={{ padding: '12px 14px', color: '#334155' }}>
                            {app.booking_date || app.appointment_date 
                              ? new Date(app.booking_date || app.appointment_date).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })
                              : 'غير محدد'}
                            {app.appointment_time ? (
                              <div style={{ fontSize: '12px', color: '#2563eb', fontWeight: 'bold', marginTop: '3px' }}>
                                ⏰ {app.appointment_time}
                              </div>
                            ) : null}
                          </td>
                          <td style={{ padding: '12px 14px', color: '#0369a1', fontWeight: 'bold' }}>
                            {app.price ? `${app.price} ج.م` : 'غير محدد'}
                          </td>
                          <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                            <span style={{
                              display: 'inline-block',
                              padding: '5px 12px',
                              borderRadius: '20px',
                              fontSize: '12.5px',
                              fontWeight: 'bold',
                              backgroundColor: statusBg,
                              color: statusColor
                            }}>
                              {statusText}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* زر الإغلاق السفلي */}
            <button
              onClick={() => setShowPatientHistoryModal(false)}
              style={{
                marginTop: '15px',
                padding: '12px',
                background: '#0284c7',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                fontSize: '15px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
 {/* 🌟 تذكرة الحجز الرسمية العامة - تظل عائمة فوق أي صفحة حتى يغلقها المستخدم */}
      {activeTicket && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.8)',
          backdropFilter: 'blur(5px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999999, // أعلى من أي صفحة وأعلى من النافبار
          padding: '16px',
          direction: 'rtl',
          fontFamily: 'Cairo, sans-serif'
        }}>
          <div style={{
            backgroundColor: '#fff',
            borderRadius: '24px',
            maxWidth: '440px',
            width: '100%',
            padding: '28px',
            boxShadow: '0 25px 50px rgba(0,0,0,0.3)',
            border: '2px solid #e2e8f0',
            textAlign: 'right'
          }}>
            <div style={{ textAlign: 'center', paddingBottom: '16px', borderBottom: '2px dashed #cbd5e1', marginBottom: '16px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: '#ecfdf5',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 8px auto',
                border: '1.5px solid #a7f3d0',
                fontSize: '22px',
                fontWeight: 'bold'
              }}>
                ✓
              </div>
              <h2 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: 900, color: '#0f172a' }}>
                تم تأكيد حجز موعدك بنجاح!
              </h2>
              <span style={{ fontSize: '12px', color: '#64748b' }}>
                تذكرة إلكترونية رسمية معتمدة من العيادة
              </span>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: '13px' }}>
                <span style={{ color: '#64748b' }}>اسم المريض:</span>
                <span style={{ fontWeight: 700, color: '#0f172a' }}>{activeTicket.patientName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: '13px' }}>
                <span style={{ color: '#64748b' }}>الدكتور المعالج:</span>
                <span style={{ fontWeight: 700, color: '#0f172a' }}>د. {activeTicket.doctorName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: '13px' }}>
                <span style={{ color: '#64748b' }}>التخصص:</span>
                <span style={{ fontWeight: 700, color: '#0f172a' }}>{activeTicket.specialty || 'استشاري متخصص'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: '13px' }}>
                <span style={{ color: '#64748b' }}>الموعد المحدد:</span>
                <span style={{ fontWeight: 700, color: '#2563eb' }}>{activeTicket.slot}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: 'none', fontSize: '13px' }}>
                <span style={{ color: '#64748b' }}>عنوان العيادة بالتفصيل:</span>
                <span style={{ maxWidth: '240px', textAlign: 'right', fontWeight: 800, color: '#0f172a' }}>
                  📍 {activeTicket.address || 'العنوان مسجل بالعيادة'}
                </span>
              </div>
            </div>

            <div style={{
              background: '#fffbeb',
              borderRight: '4px solid #f59e0b',
              borderRadius: '10px',
              padding: '12px',
              margin: '16px 0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <span style={{ fontSize: '11px', color: '#92400e', display: 'block', fontWeight: 600 }}>قيمة الكشف:</span>
                <strong style={{ fontSize: '18px', color: '#78350f' }}>{activeTicket.fee} ج.م</strong>
              </div>
              <span style={{ fontSize: '11px', color: '#b45309' }}>تدفع عند الدخول للعيادة</span>
            </div>

            <div style={{
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              borderRadius: '12px',
              padding: '10px',
              fontSize: '12px',
              color: '#166534',
              fontWeight: 700,
              textAlign: 'center',
              marginBottom: '16px'
            }}>
              📸 احفظ لقطة شاشة (Screenshot) للتذكرة لإظهارها بالعيادة
            </div>

            {activeTicket.doctorMobile && (
              <button 
                onClick={() => {
                  const message = 
                    `تأكيد حجز موعد كشف رسمي من دكتور EG:\n` +
                    `👤 المريض: ${activeTicket.patientName}\n` +
                    `👨‍⚕️ الدكتور: د. ${activeTicket.doctorName}\n` +
                    `📅 الموعد: ${activeTicket.slot}\n` +
                    `📍 العنوان: ${activeTicket.address || ''}\n` +
                    `📱 هاتف المريض: ${activeTicket.patientMobile}\n` +
                    `🏥 كود الحجز: DOC-${Math.floor(100000 + Math.random() * 900000)}`;
                  const whatsappUrl = `https://wa.me/2${activeTicket.doctorMobile}?text=${encodeURIComponent(message)}`;
                  window.open(whatsappUrl, '_blank');
                }} 
                style={{ 
                  width: '100%', 
                  padding: '12px', 
                  background: '#25D366', 
                  color: '#fff', 
                  border: 'none', 
                  borderRadius: '12px', 
                  cursor: 'pointer', 
                  fontWeight: 'bold', 
                  marginBottom: '10px', 
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <span>💬 إرسال التذكرة لواتساب العيادة فوراً</span>
              </button>
            )}

            {/* زر الإغلاق النهائي: يغلق التذكرة ليكتشف المستخدم الصفحة التي خلفها */}
            <button 
              onClick={() => {
                sessionStorage.removeItem('active_ticket');
                setActiveTicket(null);
              }} 
              style={{ 
                width: '100%', 
                padding: '12px', 
                background: '#f1f5f9', 
                color: '#334155', 
                border: '1px solid #cbd5e1', 
                borderRadius: '12px', 
                cursor: 'pointer', 
                fontWeight: 700, 
                fontSize: '13px' 
              }}
            >
              تم الحفظ، إغلاق النافذة
            </button>
          </div>
        </div>
      )}
      {/* 3. منطقة عرض المحتوى */}
     <main>
  <Suspense fallback={
    <div style={{ textAlign: 'center', padding: '50px' }}>
      جاري تحميل الصفحة...
    </div>
  }>
    <Routes>
            {/* الصفحة الرئيسية الجديدة */}
            <Route path="/" element={<HomePage />} />

            {/* صفحة البحث الجديدة */}
            <Route 
                path="/search" 
                element={
                    <SearchPage 
                        doctors={doctors} 
                        fetchData={fetchData} 
                        currentUser={currentUser} 
                        openLogin={() => setShowLoginModal(true)} 
                    />
                } 
            />

             {/* 🌟 رابط المشاركة فائق الاختصار للتعليقات والسوشيال ميديا */}
<Route path="/d/:slugOrId" element={<DirectBooking />} />

{/* روت صفحة الدكتور الأساسية برابط الـ SEO */}
<Route path="/dr/:slugOrId/:seoSlug?" element={<DirectBooking />} />
<Route path="/dr/:slugOrId" element={<DirectBooking />} />

           <Route path="/d/ayman" element={<AymanProfile />} />
<Route path="/ayman" element={<AymanProfile />} />
<Route path="/dr/دكتور-ايمن-عجيب-استشاري-مخ-وأعصاب-وعمود-فقري" element={<AymanProfile />} />
            {/* 2. الروت القديم: لا نحذفه، بل يوجه المتصفح تلقائياً للرابط الجديد */}
<Route 
  path="/dr_ayman_aguib" 
  element={<Navigate to="/dr/دكتور-ايمن-عجيب-استشاري-مخ-وأعصاب-وعمود-فقري" replace />} 
/>

            {/* الرابط الجديد الاحترافي لصفحة د. أيمن عجيب */}
<Route path="/dr/دكتور-ايمن-عجيب-استشاري-مخ-وأعصاب-وعمود-فقري" element={<AymanProfile />} />

{/* الرابط القديم لضمان استمرار عمله */}
<Route path="/dr_ayman_aguib" element={<AymanProfile />} />

              {/* هذا هو السطر الذي ينقصك */}
              <Route path="/service/:serviceId" element={<ServiceDetails />} />
              {/* 🔔 صفحة تفاصيل الإشعار */}
             <Route path="/notification" element={<NotificationPage />} />

            {/* صفحة انضمام طبيب */}
            <Route path="/join" element={<DoctorRegister />} />

            {/* لوحة تحكم الأطباء */}
           <Route
  path="/dashboard"
  element={
    <DoctorDashboard
      doctorId={currentUser?.id}
      onSwitchBranch={(nextDoctorData) => setCurrentUser(nextDoctorData)}
    />
  }
/>

            {/* صفحة الحجز المباشر (الديناميكية) */}
            <Route path="/dr/:doctorCode" element={<DirectBooking />} />

            {/* صفحة الإدارة (AdminPage) */}
            <Route path="/admin" element={
                <AdminPage 
                    doctors={doctors} 
                    appointments={appointments} 
                    fetchData={fetchData} 
                    adminToken={adminToken}
                />
            } />
            {/* مسارات البحث والصفحات النظيفة المتوافقة مع Google SEO */}
 
<Route path="/search/:specialtyParam/:cityParam/:areaParam" element={<SearchPage doctors={doctors} fetchData={fetchData} currentUser={currentUser} openLogin={() => setShowLoginModal(true)} />} />
<Route path="/search/:specialtyParam/:cityParam" element={<SearchPage doctors={doctors} fetchData={fetchData} currentUser={currentUser} openLogin={() => setShowLoginModal(true)} />} />
<Route path="/search/:specialtyParam" element={<SearchPage doctors={doctors} fetchData={fetchData} currentUser={currentUser} openLogin={() => setShowLoginModal(true)} />} />
<Route path="/medical-articles" element={<MedicalArticles />} />
<Route path="/medical-articles/:slug" element={<MedicalArticleDetails />} />
<Route path="/doctors/:specialtyParam/:cityParam/:areaParam" element={<SearchPage doctors={doctors} fetchData={fetchData} currentUser={currentUser} openLogin={() => setShowLoginModal(true)} />} />
<Route path="/doctors/:specialtyParam/:cityParam" element={<SearchPage doctors={doctors} fetchData={fetchData} currentUser={currentUser} openLogin={() => setShowLoginModal(true)} />} />
<Route path="/doctors/:specialtyParam" element={<SearchPage doctors={doctors} fetchData={fetchData} currentUser={currentUser} openLogin={() => setShowLoginModal(true)} />} />
<Route path="/doctors" element={<SearchPage doctors={doctors} fetchData={fetchData} currentUser={currentUser} openLogin={() => setShowLoginModal(true)} />} />
<Route
  path="/conditions/pediatric-hydrocephalus"
  element={<PediatricHydrocephalus />}
/>

 <Route
  path="/symptoms"
  element={<SymptomsPage />}
/>
 
{/* رابط الاستشارات الطبية */}
<Route path="/free-consultations" element={<QandA />} />
<Route path="/about" element={<AboutPage />} />
<Route path="/contact" element={<ContactPage />} />
<Route path="/privacy-policy" element={<PrivacyPolicyPage />} />

            {/* صفحة الحسابات (AccountingPage) */}
            <Route path="/accounting" element={
                <AccountingPage 
                 doctors={doctors} 
                 appointments={appointments} 
                 adminToken={adminToken}
                 fetchData={fetchData}
             />
            } />
           </Routes>
  </Suspense>
</main>
    </div>
  );
}
export default App;