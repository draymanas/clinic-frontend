// SearchPage.js - متوافق مع الروابط النظيفة الصديقة لمحركات البحث (SEO Clean URLs)
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';

const medicalSpecialties = [
  "الكل", "أسنان", "أطفال وحديثي الولادة", "أنف وأذن وحنجرة", "باطنة", "تغذية علاجية",
  "جراحة أطفال", "جراحة أوعية دموية", "جراحة أورام", "جراحة تجميل", "جراحة سمنة ونحافة",
  "عظام", "جراحة قلب وصدر", "جراحة مخ وأعصاب", "جراحة مسالك بولية", "جلدية",
  "جهاز هضمي وكبد", "حساسية ومناعة", "رمد", "روماتيزم", "ذكورة وعقم", "علاج طبيعي", "غدد صماء وسكري",
  "جراحة عامه","امراض دم","قلب وأوعية دموية", "مخ وأعصاب", "نسا وتوليد", "تخاطب", "كلى", "جراحة عمود فقري", "صدر", "نفسي أطفال", "نفسي"
];

const egyptLocations = {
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
], "الإسكندرية": ["سموحة", "سيدي جابر", "محرم بك", "المنتزه", "لوران", "سيدي بشر", "العصافرة", "ميامي", "العجمي", "الدخيلة", "الورديان"],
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


const inputStyle = { padding: '12px', borderRadius: '8px', border: '1px solid #ddd', width: '100%', boxSizing: 'border-box' };

// 🖼️ الصورة الافتراضية الموحدة للطبيب
// ضع الملف doctor-avatar.webp داخل: public/images/
const FALLBACK_DOCTOR_IMAGE = '/doctor-avatar.webp';

const getDoctorImage = (doc) => {
    const url = doc?.image_url?.trim();

    // لا توجد صورة
    if (!url) {
        return FALLBACK_DOCTOR_IMAGE;
    }

    // 🚫 صور Supabase القديمة: لا نحاول تحميلها نهائياً
    if (/supabase\.co/i.test(url)) {
        return FALLBACK_DOCTOR_IMAGE;
    }

    // ✅ Cloudinary أو أي رابط صورة خارجي صالح
    return url;
};

const getNextDateForDay = (dayName) => {
    const days = { 'الأحد': 0, 'الاثنين': 1, 'الثلاثاء': 2, 'الأربعاء': 3, 'الخميس': 4, 'الجمعة': 5, 'السبت': 6 };
    const cleanDayName = dayName ? dayName.replace('،', '').trim() : 'الأحد';
    const targetDay = days[cleanDayName] !== undefined ? days[cleanDayName] : 0;
    const now = new Date();
    const currentDayOfWeek = now.getDay();

    let diff = targetDay - currentDayOfWeek;
    if (diff < 0) {
        diff += 7;
    }

    const resultDate = new Date(now);
    resultDate.setDate(now.getDate() + diff);
    
    return resultDate.toISOString().split('T')[0];
};

// دوال الذكاء الاصطناعي لحساب المواعيد كل 15 دقيقة
const parseTimeToMinutes = (timeStr) => {
    if (!timeStr) return null;
    const isPM = /مساء|م|عصرا|ليلا|pm/i.test(timeStr);
    const isAM = /صباحا|ص|am/i.test(timeStr);
    
    const match = timeStr.match(/(\d{1,2})(?::(\d{2}))?/);
    if (!match) return null;
    
    let hours = parseInt(match[1], 10);
    const minutes = match[2] ? parseInt(match[2], 10) : 0;
    
    if (isPM && hours < 12) hours += 12;
    if (isAM && hours === 12) hours = 0;
    
    return hours * 60 + minutes;
};

const formatMinutesToTime = (totalMinutes) => {
    let hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const period = hours >= 12 ? 'مساءً' : 'صباحاً';
    
    if (hours > 12) hours -= 12;
    if (hours === 0) hours = 12;
    
    const formattedMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
    return `${hours}:${formattedMinutes} ${period}`;
};

const generate15MinSlots = (availabilitySlot) => {
    if (!availabilitySlot) return [];
    const clean = availabilitySlot.replace(/[()]/g, '');
    const parts = clean.split(/إلى|الي|-|حتى|to/i);
    let startMin = null;
    let endMin = null;
    if (parts.length >= 2) {
        startMin = parseTimeToMinutes(parts[0]);
        endMin = parseTimeToMinutes(parts[1]);
    }
    if (startMin === null || endMin === null || endMin <= startMin) {
        startMin = 17 * 60; 
        endMin = 19 * 60;   
    }
    const slots = [];
    for (let current = startMin; current < endMin; current += 15) {
        slots.push(formatMinutesToTime(current));
    }
    return slots;
};

const getBookedSlotsForDoctor = (doctorId, date) => {
    try {
        const stored = localStorage.getItem(`booked_slots_${doctorId}_${date}`);
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
};

const saveBookedSlotForDoctor = (doctorId, date, timeSlot) => {
    try {
        const current = getBookedSlotsForDoctor(doctorId, date);
        if (!current.includes(timeSlot)) {
            current.push(timeSlot);
            localStorage.setItem(`booked_slots_${doctorId}_${date}`, JSON.stringify(current));
        }
    } catch (e) {
        console.warn('Could not save booked slot', e);
    }
};



// رابط الطبيب SEO
const getDoctorUrl = (doc) => {
    if (!doc || !doc.id) return '/search';
    const titlePart = doc.title ? `${doc.title} ` : '';
    const rawText = `دكتور ${doc.name} ${titlePart}${doc.specialty || ''}`.trim();
    const cleanSlug = rawText
        .replace(/[\/\#\?\&\\\:\*\"\'\<\>\|\(\)\,\.]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
        
    return `/dr/${doc.id}-${encodeURIComponent(cleanSlug)}`;
};

const getAlternativeDoctorsUrl = (doc) => {
    const specSlug = slugifyArabic(doc?.specialty);
    const citySlug = slugifyArabic(doc?.city);
    const areaSlug = slugifyArabic(doc?.area);
    if (!specSlug) return '/search';
    if (citySlug && areaSlug) {
        return `/doctors/${encodeURIComponent(specSlug)}/${encodeURIComponent(citySlug)}/${encodeURIComponent(areaSlug)}`;
    }
    if (citySlug) {
        return `/doctors/${encodeURIComponent(specSlug)}/${encodeURIComponent(citySlug)}`;
    }
    return `/doctors/${encodeURIComponent(specSlug)}`;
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

const matchesArabicName = (name, query) => {
    const cleanQuery = normalizeArabicText(query).replace(/^(دكتور|د\.?)\s+/, '');
    if (!cleanQuery) return true;
    const cleanName = normalizeArabicText(name);
    return cleanQuery.split(' ').filter(Boolean).every(word => cleanName.includes(word));
};
// التحقق من التخصص الأساسي أو الإضافي للطبيب
const matchesDoctorSpecialty = (doctor, specialty) => {
    return (
        specialty === 'الكل' ||
        doctor?.specialty === specialty ||
        doctor?.additional_specialty === specialty
    );
};

// 🌟 دوال تحويل النصوص لروابط عربية نظيفة (Clean SEO Slugs)
const slugifyArabic = (text) => {
    if (!text || text === 'الكل') return '';
    return text
        .trim()
        .replace(/[\/\#\?\&\\\:\*\"\'\<\>\|\(\)\,\.]/g, '')
        .replace(/\s+/g, '-');
};

const deslugifyArabic = (slug) => {
    if (!slug || slug === 'الكل') return 'الكل';
    try {
        const decoded = decodeURIComponent(slug).trim();
        return decoded.replace(/-/g, ' ');
    } catch {
        return slug.replace(/-/g, ' ');
    }
};

export function SearchPage(props) {
    const { doctors = [], fetchData, currentUser, openLogin } = props || {};
    const location = useLocation();
    const navigate = useNavigate();
    const routeParams = useParams();
     
// 🌟 حالات نظام التقييم الحقيقي
    const [ratingDoc, setRatingDoc] = useState(null);
    const [selectedStars, setSelectedStars] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [reviewerName, setReviewerName] = useState('');
    const [submittingRating, setSubmittingRating] = useState(false);
    // استخراج الفلاتر من مسار الرابط النظيف أولاً، أو من الـ Query Parameters كخطة بديلة
    const query = new URLSearchParams(location.search);
    const paramSpecialty = deslugifyArabic(routeParams.specialtyParam);
    const paramCity = deslugifyArabic(routeParams.cityParam);
    const paramArea = deslugifyArabic(routeParams.areaParam);

    const [searchTerm, setSearchTerm] = useState(query.get('name') || '');
    const [fSpecialty, setFSpecialty] = useState(
        paramSpecialty !== 'الكل' ? paramSpecialty : (query.get('specialty') || 'الكل')
    );
    const [fCity, setFCity] = useState(
        paramCity !== 'الكل' ? paramCity : (query.get('city') || 'الكل')
    );
    const [fArea, setFArea] = useState(
        paramArea !== 'الكل' ? paramArea : (query.get('area') || 'الكل')
    );

    const handleSendRating = async () => {
        if (!ratingDoc) return;
        setSubmittingRating(true);
        try {
            const res = await fetch('https://clinic-api-ig3d.onrender.com/api/rate-doctor', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    doctor_id: ratingDoc.id,
                    rating: selectedStars,
                    comment: reviewComment,
                    patient_name: reviewerName || currentUser?.name || 'مريض دكتور EG'
                })
            });
            const data = await res.json();
           if (res.ok) {
                setLocalDoctors(prev =>
                    prev.map(d =>
                        d.id === ratingDoc.id
                            ? {
                                ...d,
                                rating: data.rating ?? d.rating,
                                rating_count: data.rating_count ?? ((Number(d.rating_count) || 0) + 1)
                            }
                            : d
                    )
                );
                alert(`✅ تم تسجيل تقييمك بنجاح! التقييم الجديد: ${data.rating} ⭐`);
                if (typeof fetchData === 'function') fetchData();
                setRatingDoc(null);
                setReviewComment('');
            } else {
                alert(`⚠️ ${data.error || 'حدث خطأ أثناء التقييم'}`);
            }
        } catch (e) {
            alert('❌ فشل الاتصال بالسيرفر، حاول مرة أخرى');
        } finally {
            setSubmittingRating(false);
        }
    };


    const [selectedDoc, setSelectedDoc] = useState(null);
    const [selectedDay, setSelectedDay] = useState('');
    const [selectedTime, setSelectedTime] = useState('');
    const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
    const [bookedSlotsList, setBookedSlotsList] = useState([]);
    const [selectedSlot, setSelectedSlot] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showTicket, setShowTicket] = useState(false);
    const [patientData, setPatientData] = useState({ name: '', mobile: '' });
    const [bookingErrors, setBookingErrors] = useState({});
    const [submittingBooking, setSubmittingBooking] = useState(false);

    const normalizeBookingDigits = (val) =>
        String(val || '')
            .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
            .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0));

    const validateBookingFields = ({ day, time, name, mobile }) => {
        const errors = {};

        if (!day) {
            errors.day = 'من فضلك اختر يوم الكشف المناسب أولاً';
        }
        if (!time) {
            errors.time = 'من فضلك اختر موعد وساعة الكشف المناسبة من المواعيد المتاحة';
        }

        const cleanName = String(name || '').replace(/\s+/g, ' ').trim();
        const extractLetters = (w) =>
            w.replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[^a-zA-Z\u0621-\u064A]/g, '');

        if (!cleanName) {
            errors.name = 'اسم المريض مطلوب لإتمام الحجز (اكتب الاسم ثنائياً على الأقل)';
        } else if (/[0-9\u0660-\u0669\u06F0-\u06F9]/.test(cleanName)) {
            errors.name = 'اسم غير صالح: يجب أن يحتوي الاسم على حروف فقط بدون أرقام';
        } else {
            const nameParts = cleanName.split(' ').filter(Boolean);
            if (nameParts.length < 2) {
                errors.name = 'اكتب الاسم ثنائياً على الأقل (الاسم الأول + اسم الأب، مثال: أحمد محمد)';
           } else if (nameParts.some((part) => extractLetters(part).length < 2)) {
                errors.name = 'اسم غير صالح: كل اسم يجب أن يتكون من حرفين على الأقل';
            }
        }

        const cleanMobile = normalizeBookingDigits(mobile).replace(/[\s\-()]/g, '');
        if (!cleanMobile) {
            errors.mobile = 'رقم الموبايل مطلوب للتواصل وتأكيد الحجز (11 رقم)';
        } else if (/[^0-9]/.test(cleanMobile)) {
            errors.mobile = 'رقم موبايل غير صالح: أدخل أرقاماً فقط بدون حروف أو رموز';
        } else if (cleanMobile.length < 11) {
            errors.mobile = `رقم الموبايل ناقص (${cleanMobile.length} أرقام فقط) — يجب أن يتكون من 11 رقم`;
        } else if (cleanMobile.length > 11) {
            errors.mobile = `رقم الموبايل زائد (${cleanMobile.length} رقم) — يجب أن يتكون من 11 رقم فقط`;
        } else if (!/^01[0125]\d{8}$/.test(cleanMobile)) {
            errors.mobile = 'رقم الموبايل غير صحيح — يجب أن يبدأ بـ 010 أو 011 أو 012 أو 015';
        }

        return {
            isValid: Object.keys(errors).length === 0,
            errors,
            cleanName,
            cleanMobile
        };
    };

    const doctorsListRef = useRef(null);
    const handleSearchPageKeyDown = (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();

        doctorsListRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
};

    // تحديث قائمة المواعيد المتاحة كل 15 دقيقة فور اختيار اليوم
    useEffect(() => {
        if (selectedDoc && selectedDay) {
            const dayName = selectedDay.split(' ')[0];
            const actualDate = getNextDateForDay(dayName);
            const allSlots = generate15MinSlots(selectedDay);
            const booked = getBookedSlotsForDoctor(selectedDoc.id, actualDate);
            
            setBookedSlotsList(booked);
            const freeSlots = allSlots.filter(slot => !booked.includes(slot));
            setAvailableTimeSlots(freeSlots);
            setSelectedTime('');
        } else {
            setAvailableTimeSlots([]);
            setBookedSlotsList([]);
            setSelectedTime('');
        }
    }, [selectedDoc, selectedDay]);

    const handleOpenBooking = (doc) => {
        if (doc?.is_suspended) {
            alert('لا يمكن الحجز لهذا الدكتور من خلال الموقع الان');
            return;
        }
        setSelectedDoc(doc);
        const slots = doc.availability ? doc.availability.split(' - ').map(s => s.trim()).filter(Boolean) : [];
        if (slots.length > 0) {
            setSelectedDay(slots[0]);
        } else {
            setSelectedDay('الأحد (5:00 مساءً إلى 7:00 مساءً)');
        }
        setSelectedTime('');
        setPatientData({ name: '', mobile: '' });
        setBookingErrors({});
        setShowModal(true);
    };

    // مزامنة الـ States مع الرابط عند التنقل
    useEffect(() => {
        const newQuery = new URLSearchParams(location.search);
        const sParam = deslugifyArabic(routeParams.specialtyParam);
        const cParam = deslugifyArabic(routeParams.cityParam);
        const aParam = deslugifyArabic(routeParams.areaParam);

        setSearchTerm(newQuery.get('name') || '');
        setFSpecialty(sParam !== 'الكل' ? sParam : (newQuery.get('specialty') || 'الكل'));
        setFCity(cParam !== 'الكل' ? cParam : (newQuery.get('city') || 'الكل'));
        setFArea(aParam !== 'الكل' ? aParam : (newQuery.get('area') || 'الكل'));
    }, [location.pathname, location.search, routeParams.specialtyParam, routeParams.cityParam, routeParams.areaParam]);

    const [localDoctors, setLocalDoctors] = useState([]);
  useEffect(() => {
    let cancelled = false;

    const loadDoctorsForSearchPage = async () => {
        try {
            const response = await fetch(
                'https://clinic-api-ig3d.onrender.com/doctors',
                { cache: 'no-store' }
            );

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();

            if (!cancelled && Array.isArray(data)) {
                setLocalDoctors(data);
            }
        } catch (err) {
            console.error('خطأ تحميل أطباء صفحة البحث:', err);
        }
    };

    loadDoctorsForSearchPage();

    return () => {
        cancelled = true;
    };
}, []);

   const activeList = localDoctors.length > 0
    ? localDoctors
    : (doctors || []);
    const filteredDoctors = activeList
        .filter(d => 
            (d.is_active !== false) &&
            matchesDoctorSpecialty(d, fSpecialty) &&
            (fCity === 'الكل' || d.city === fCity) &&
            (fArea === 'الكل' || d.area === fArea) &&
            matchesArabicName(d.name, searchTerm)
        )
        .sort((a, b) => {
            const orderA = a.sort_order ?? 999;
            const orderB = b.sort_order ?? 999;
            if (orderA !== orderB) return orderA - orderB;
            return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
        });

// ==================================================
// روابط SEO الداخلية للمحافظات والمناطق الفعلية
// ==================================================

const availableCitiesForSpecialty = fSpecialty !== 'الكل'
    ? [...new Set(
        activeList
            .filter(d =>
                d.is_active !== false &&
                matchesDoctorSpecialty(d, fSpecialty) &&
                d.city
            )
            .map(d => d.city)
      )]
    : [];

const availableAreasForSpecialtyAndCity =
    fSpecialty !== 'الكل' && fCity !== 'الكل'
        ? [...new Set(
            activeList
                .filter(d =>
                    d.is_active !== false &&
                    matchesDoctorSpecialty(d, fSpecialty) &&
                    d.city === fCity &&
                    d.area
                )
                .map(d => d.area)
          )]
        : [];

// ==========================================
// بيانات محلية لصفحات التخصص + المحافظة + المنطقة
// ==========================================

const localAreaDoctors =
    fSpecialty !== 'الكل' &&
    fCity !== 'الكل' &&
    fArea !== 'الكل'
        ? activeList.filter(d =>
            d.is_active !== false &&
            matchesDoctorSpecialty(d, fSpecialty) &&
            d.city === fCity &&
            d.area === fArea
        )
        : [];

const localClinicAddresses = [
    ...new Set(
        localAreaDoctors
            .map(d => d.address?.trim())
            .filter(Boolean)
    )
].slice(0, 5);

  const handleConfirm = async () => {
        const validation = validateBookingFields({
            day: selectedDay,
            time: selectedTime,
            name: patientData.name,
            mobile: patientData.mobile
        });

        if (!validation.isValid) {
            setBookingErrors(validation.errors);
            return;
        }

        setBookingErrors({});
        const { cleanName, cleanMobile } = validation;
        setPatientData({ name: cleanName, mobile: cleanMobile });

        const dayName = selectedDay.split(' ')[0]; 
        const actualDate = getNextDateForDay(dayName); 
        const fullAppointment = `${dayName} (${actualDate}) | الساعة: ${selectedTime}`;

        saveBookedSlotForDoctor(selectedDoc.id, actualDate, selectedTime);

        // 🌟 1. جلب توكن إشعارات المريض من المتصفح
        const patientFcmToken = localStorage.getItem('web_fcm_token');
        console.log('📱 FCM Token المرسل من صفحة البحث:', patientFcmToken ? 'موجود ✅' : 'غير موجود ❌');

        // 🌟 2. تجهيز بيانات الحجز وتضمين الـ fcm_token
        const bookingData = {
            doctor_id: selectedDoc.id,
            doctor_name: selectedDoc.name,
            patient_name: cleanName,
            mobile: cleanMobile,
            appointment_date: actualDate,
            appointment_time: selectedTime,
            price: selectedDoc.fee,
            status: 'pending',
            fcm_token: patientFcmToken || null // 👈 هذا السطر هو الذي يشغل الإشعار فوراً للمريض
        };

        // 🌟 3. حفظ المريض في المتصفح لربط حجزه بـ "سجل الحجوزات السابقة"
        try {
            const currentSavedUser = localStorage.getItem('saved_user');
            if (!currentSavedUser) {
                localStorage.setItem('saved_user', JSON.stringify({
                    name: cleanName,
                    mobile: cleanMobile,
                    role: 'patient'
                }));
            }
        } catch (e) {
            console.warn(e);
        }

        let serverRejected = false;
        setSubmittingBooking(true);
        try {
            const res = await fetch('https://clinic-api-ig3d.onrender.com/book-appointment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bookingData),
            });

            if (res.status === 400 || res.status === 403) {
                serverRejected = true;
                const errData = await res.json().catch(() => ({}));
                setBookingErrors({
                    server: errData.error || 'تعذر إتمام الحجز، يرجى مراجعة البيانات المدخلة.'
                });
            } else if (typeof fetchData === 'function') {
                fetchData();
            }
        } catch (error) {
            console.error("Error during booking:", error);
        } finally {
            setSubmittingBooking(false);
            if (!serverRejected) {
                setSelectedSlot(fullAppointment);
                setShowModal(false);

                // 🌟 حفظ التذكرة العامة وإطلاق حدث ظهورها فوق كل الصفحات
                const ticketObj = {
                    patientName: cleanName,
                    patientMobile: cleanMobile,
                    doctorName: selectedDoc.name,
                    specialty: selectedDoc.specialty || 'استشاري متخصص',
                    slot: fullAppointment,
                    address: selectedDoc.address || '',
                    fee: selectedDoc.fee,
                    doctorMobile: selectedDoc.mobile || ''
                };
                sessionStorage.setItem('active_ticket', JSON.stringify(ticketObj));
                window.dispatchEvent(new Event('storage_ticket'));
            }
        }
    };

    
 

// ==================================================
// Breadcrumb Schema - Structured Data for Google
// ==================================================

const breadcrumbItems = [
    {
        "@type": "ListItem",
        position: 1,
        name: "الرئيسية",
        item: "https://www.doctoreg.online/"
    },
    {
        "@type": "ListItem",
        position: 2,
        name: "دليل الأطباء",
        item: "https://www.doctoreg.online/search"
    }
];

if (fSpecialty !== 'الكل') {
    breadcrumbItems.push({
        "@type": "ListItem",
        position: breadcrumbItems.length + 1,
        name: `أطباء ${fSpecialty}`,
        item: `https://www.doctoreg.online/doctors/${encodeURIComponent(
            slugifyArabic(fSpecialty)
        )}`
    });
}

if (fSpecialty !== 'الكل' && fCity !== 'الكل') {
    breadcrumbItems.push({
        "@type": "ListItem",
        position: breadcrumbItems.length + 1,
        name: `${fSpecialty} في ${fCity}`,
        item: `https://www.doctoreg.online/doctors/${encodeURIComponent(
            slugifyArabic(fSpecialty)
        )}/${encodeURIComponent(
            slugifyArabic(fCity)
        )}`
    });
}

if (
    fSpecialty !== 'الكل' &&
    fCity !== 'الكل' &&
    fArea !== 'الكل'
) {
    breadcrumbItems.push({
        "@type": "ListItem",
        position: breadcrumbItems.length + 1,
        name: `${fSpecialty} في ${fArea}`,
        item: `https://www.doctoreg.online/doctors/${encodeURIComponent(
            slugifyArabic(fSpecialty)
        )}/${encodeURIComponent(
            slugifyArabic(fCity)
        )}/${encodeURIComponent(
            slugifyArabic(fArea)
        )}`
    });
}

// ==========================================
// محتوى تعريفي متخصص لصفحات SEO
// ==========================================
const spineConditions = [
    'الانزلاق الغضروفي القطني وآلام أسفل الظهر.',
    'الانزلاق الغضروفي العنقي وآلام الرقبة والذراعين.',
    'التزحزح الفقاري وعدم ثبات الفقرات.',
    'اختناق جذور الأعصاب الطرفية والشوكية.',
    'ضغط واختناق الحبل الشوكي (اعتلال النخاع الشوكي).',
    'ضيق القناة العصبية بالعمود الفقري.',
    'عرق النسا وآلام الأعصاب الممتدة للساق.',
    'اعوجاج العمود الفقري (الجنف).'
];
const specialtyGuides = {
    'مخ وأعصاب': {
        title: 'متى تحتاج إلى زيارة دكتور مخ وأعصاب؟',
        intro: 'يهتم تخصص المخ والأعصاب بتقييم وتشخيص وعلاج أمراض الجهاز العصبي، بما يشمل المخ والحبل الشوكي والأعصاب الطرفية.',
        topics: [
            'الصداع النصفي والصداع المتكرر.',
            'الصرع والتشنجات واضطرابات الوعي.',
            'التنميل وضعف الأطراف والتهاب الأعصاب الطرفية.',
            'الدوخة واضطرابات الاتزان والحركة.',
            'اضطرابات الذاكرة وبعض الأمراض العصبية المزمنة.'
        ],
        advice: 'عند اختيار طبيب مخ وأعصاب، راجع خبرته في المشكلة الصحية التي تعاني منها، ومؤهلاته، ومكان العيادة، ومواعيد الكشف المتاحة.'
    },

    'باطنة': {
        title: 'متى تحتاج إلى زيارة دكتور باطنة؟',
        intro: 'يهتم تخصص الأمراض الباطنية بتقييم وتشخيص ومتابعة مجموعة واسعة من الأمراض التي تصيب أجهزة الجسم الداخلية.',
        topics: [
            'مرض السكري ومتابعة مستوى السكر في الدم.',
            'ارتفاع ضغط الدم وبعض عوامل الخطورة الصحية.',
            'اضطرابات الجهاز الهضمي والكبد.',
            'الحمى والإرهاق المستمر والأعراض العامة غير المفسرة.',
            'المتابعة الدورية للأمراض المزمنة.'
        ],
        advice: 'يمكنك المقارنة بين أطباء الباطنة حسب الخبرة والمجالات الطبية التي يتابعونها، بالإضافة إلى موقع العيادة وأسعار الكشف.'
    },

    'عظام': {
        title: 'متى تحتاج إلى زيارة دكتور عظام؟',
        intro: 'يتخصص أطباء العظام في تقييم وعلاج مشكلات العظام والمفاصل والأربطة والعضلات والإصابات المرتبطة بالجهاز الحركي.',
        topics: [
            'آلام الركبة والخشونة ومشكلات المفاصل.',
            'الكسور وإصابات العظام.',
            'إصابات الملاعب والأربطة والأوتار.',
            'آلام الكتف والحوض والمفاصل.',
            'بعض مشكلات العمود الفقري التي تتطلب تقييمًا متخصصًا.'
        ],
        advice: 'عند البحث عن طبيب عظام، تأكد من ملاءمة تخصصه الدقيق لحالتك، سواء كانت إصابات ملاعب أو مفاصل أو كسورًا أو مشكلات بالعمود الفقري.'
    },

    // ==========================================
// المجموعة الأولى - تخصصات طبية إضافية
// ==========================================

'أسنان': {
    title: 'متى تحتاج إلى زيارة دكتور أسنان؟',
    intro: 'يهتم أطباء الأسنان بصحة الأسنان واللثة والفم، وتشخيص وعلاج التسوس والالتهابات ومشكلات الإطباق، بالإضافة إلى تقديم الخدمات الوقائية والتجميلية وفقًا لحالة المريض.',
    topics: [
        'تسوس الأسنان وآلام الأسنان والتهابات العصب.',
        'التهابات اللثة ونزيف اللثة وأمراض الأنسجة الداعمة للأسنان.',
        'خلع الأسنان وعلاج ضروس العقل.',
        'تركيبات الأسنان والتعويض عن الأسنان المفقودة.',
        'تقويم الأسنان ومشكلات انتظام الأسنان والإطباق.',
        'زراعة الأسنان وتجميل الأسنان عند ملاءمة الحالة.'
    ],
    advice: 'عند البحث عن أفضل دكتور أسنان مناسب لحالتك، راجع مجال خبرته؛ فهناك أطباء متخصصون في علاج الجذور أو التقويم أو الزراعة أو جراحات الفم. وتعرف على خطة العلاج والتكلفة المتوقعة قبل بدء الإجراءات.'
},

'جلدية': {
    title: 'متى تحتاج إلى زيارة دكتور جلدية؟',
    intro: 'يتخصص أطباء الجلدية في تشخيص وعلاج أمراض الجلد والشعر والأظافر، كما يقدم بعضهم خدمات الأمراض الجلدية التجميلية والإجراءات المرتبطة بها.',
    topics: [
        'حب الشباب وآثاره وبعض أنواع الندبات.',
        'الأكزيما والتهاب الجلد والحساسية الجلدية.',
        'الصدفية والأمراض الجلدية المزمنة.',
        'تساقط الشعر والثعلبة واضطرابات فروة الرأس.',
        'الفطريات والالتهابات الجلدية.',
        'تقييم الشامات والتغيرات غير المعتادة في الجلد.',
        'بعض الإجراءات التجميلية والليزر حسب خبرة الطبيب.'
    ],
    advice: 'عند اختيار دكتور جلدية، حدد هل تحتاج إلى علاج مرض جلدي، أو مشكلة في الشعر، أو إجراء تجميلي. راجع خبرة الطبيب في الخدمة المطلوبة، واسأل عن النتائج المتوقعة والمخاطر المحتملة.'
},

'رمد': {
    title: 'متى تحتاج إلى زيارة دكتور عيون ورمد؟',
    intro: 'يهتم تخصص طب وجراحة العيون بتقييم قوة الإبصار وتشخيص وعلاج أمراض العين والجفون والشبكية والقرنية والعصب البصري، وقد يشمل العلاج الدوائي أو الجراحي بحسب الحالة.',
    topics: [
        'ضعف الإبصار ومشكلات النظارات والعدسات.',
        'التهابات العين والحساسية وجفاف العين.',
        'المياه البيضاء (إعتام عدسة العين).',
        'المياه الزرقاء (الجلوكوما) وارتفاع ضغط العين.',
        'أمراض الشبكية المرتبطة بالسكري وغيرها.',
        'مشكلات القرنية وتصحيح الإبصار.',
        'الحول ومشكلات الإبصار لدى الأطفال.'
    ],
    advice: 'عند البحث عن أفضل دكتور رمد مناسب لحالتك، راجع التخصص الدقيق للطبيب؛ مثل الشبكية أو القرنية أو الجلوكوما أو عيون الأطفال. وفقدان النظر المفاجئ أو ألم العين الشديد يستلزم تقييمًا طبيًا عاجلًا.'
},

'أنف وأذن وحنجرة': {
    title: 'متى تحتاج إلى زيارة دكتور أنف وأذن وحنجرة؟',
    intro: 'يتعامل أطباء الأنف والأذن والحنجرة مع أمراض الأذن والسمع والأنف والجيوب الأنفية والحلق والحنجرة، وبعض اضطرابات التوازن والتنفس المرتبطة بهذه الأعضاء.',
    topics: [
        'التهابات الأذن وآلام الأذن وضعف السمع.',
        'التهابات الجيوب الأنفية وانسداد الأنف.',
        'حساسية الأنف واللحميات الأنفية.',
        'التهابات اللوزتين والحلق المتكررة.',
        'بحة الصوت وبعض اضطرابات الأحبال الصوتية.',
        'الدوار المرتبط باضطرابات الأذن الداخلية.',
        'الشخير وانسداد مجرى التنفس العلوي وبعض اضطرابات النوم.'
    ],
    advice: 'عند اختيار دكتور أنف وأذن وحنجرة، راجع خبرته في المشكلة الأساسية، سواء كانت السمع أو الجيوب الأنفية أو الحنجرة أو الجراحات بالمنظار. فقدان السمع المفاجئ يستلزم تقييمًا عاجلًا.'
},

'نسا وتوليد': {
    title: 'متى تحتاجين إلى زيارة دكتور نسا وتوليد؟',
    intro: 'يهتم تخصص النساء والتوليد بصحة الجهاز التناسلي للمرأة، ومتابعة الحمل والولادة، وتشخيص وعلاج الاضطرابات النسائية، بالإضافة إلى بعض مشكلات الخصوبة وتنظيم الأسرة.',
    topics: [
        'متابعة الحمل والفحوصات الدورية أثناء الحمل.',
        'متابعة صحة الأم والجنين والاستعداد للولادة.',
        'اضطرابات الدورة الشهرية والنزيف غير المنتظم.',
        'تكيس المبايض وبعض الاضطرابات الهرمونية النسائية.',
        'الأورام الليفية ومشكلات الرحم والمبيضين.',
        'تقييم تأخر الحمل وبعض مشكلات الخصوبة.',
        'تنظيم الأسرة ووسائل منع الحمل المناسبة.'
    ],
    advice: 'عند اختيار دكتور نسا وتوليد، راجعي خبرته في الخدمة المطلوبة، مثل متابعة الحمل أو الحمل عالي الخطورة أو علاج تأخر الإنجاب أو جراحات النساء. النزيف الشديد أو الألم الحاد أو الأعراض المقلقة أثناء الحمل تستدعي تقييمًا عاجلًا.'
},

'قلب وأوعية دموية': {
    title: 'متى تحتاج إلى زيارة دكتور قلب وأوعية دموية؟',
    intro: 'يهتم أطباء القلب والأوعية الدموية بتشخيص ومتابعة أمراض القلب والدورة الدموية، وتقييم عوامل الخطورة التي قد تؤثر في صحة القلب والشرايين.',
    topics: [
        'آلام الصدر عند الاشتباه في أسباب قلبية.',
        'خفقان القلب واضطرابات ضربات القلب.',
        'ارتفاع ضغط الدم وعوامل خطورة أمراض القلب.',
        'قصور عضلة القلب وبعض أمراض صمامات القلب.',
        'أمراض الشرايين التاجية ومتابعة المرضى بعد القسطرة.',
        'بعض عيوب القلب الخلقية ومتابعتها.',
        'الفحوصات القلبية مثل رسم القلب والموجات الصوتية وفقًا للحاجة.'
    ],
    advice: 'عند البحث عن أفضل دكتور قلب مناسب لحالتك، راجع خبرته في نوع المشكلة، مثل اضطرابات النبض أو أمراض الشرايين أو صمامات القلب. ألم الصدر الشديد أو المصحوب بضيق التنفس أو التعرق أو الإغماء يحتاج إلى تقييم طارئ.'
},

    'أطفال وحديثي الولادة': {
        title: 'متى تحتاج إلى زيارة دكتور أطفال وحديثي الولادة؟',
        intro: 'يهتم أطباء الأطفال بمتابعة صحة الطفل منذ الولادة، وتقييم نموه وتطوره، وتشخيص وعلاج الأمراض الشائعة خلال مراحل الطفولة.',
        topics: [
            'متابعة نمو الطفل ووزنه وطوله.',
            'الفحوصات الدورية لحديثي الولادة.',
            'متابعة التطعيمات والإرشاد بشأنها.',
            'الحمى والعدوى والأعراض الشائعة لدى الأطفال.',
            'مشكلات التغذية والنمو والتطور.'
        ],
        advice: 'عند اختيار طبيب أطفال، راجع خبرته في الفئة العمرية لطفلك، وموقع العيادة، والمواعيد المتاحة، وإمكانية المتابعة الدورية.'
    },
    
    // ==========================================
    // المجموعة الثانية - تخصصات جراحية وطبية
    // ==========================================

    'جراحة عامه': {
        title: 'متى تحتاج إلى زيارة دكتور جراحة عامة؟',
        intro: 'يهتم تخصص الجراحة العامة بتقييم وعلاج مجموعة من الحالات التي قد تحتاج إلى تدخل جراحي، خاصة أمراض البطن والجهاز الهضمي والفتوق وبعض مشكلات الجلد والأنسجة الرخوة.',
        topics: [
            'الفتق الإربي والفتق السري وفتق جدار البطن.',
            'التهاب الزائدة الدودية وبعض حالات آلام البطن الحادة.',
            'حصوات المرارة والتهاباتها والحالات التي تحتاج إلى استئصال المرارة.',
            'البواسير والشرخ الشرجي والناسور الشرجي.',
            'الأكياس الدهنية وبعض أورام الجلد والأنسجة الرخوة.',
            'بعض أمراض الثدي التي تحتاج إلى تقييم جراحي.',
            'الجراحة بالمنظار لبعض الحالات المناسبة.'
        ],
        advice: 'عند البحث عن أفضل دكتور جراحة عامة مناسب لحالتك، راجع خبرته في نوع الجراحة المطلوبة وإمكانية إجرائها بالمنظار عند ملاءمتها. بعض الحالات مثل ألم البطن الشديد المفاجئ تستلزم تقييمًا عاجلًا.'
    },

    'جراحة مخ وأعصاب': {
        title: 'متى تحتاج إلى زيارة دكتور جراحة مخ وأعصاب؟',
        intro: 'تختص جراحة المخ والأعصاب بتقييم وعلاج الأمراض التي قد تحتاج إلى تدخل جراحي في المخ والحبل الشوكي والأعصاب الطرفية، بالإضافة إلى بعض أمراض العمود الفقري.',
        topics: [
            'أورام المخ والحبل الشوكي والحالات التي تحتاج إلى تقييم جراحي.',
            'بعض حالات النزيف داخل الجمجمة وإصابات الرأس.',
            'استسقاء المخ واضطرابات السائل النخاعي التي تستدعي تدخلًا جراحيًا.',
            'الانزلاق الغضروفي العنقي والقطني المصحوب بضغط عصبي.',
            'ضيق القناة العصبية وضغط الحبل الشوكي.',
            'بعض إصابات وأورام الأعصاب الطرفية.',
            'بعض حالات ألم العصب الخامس المقاوم للعلاج الدوائي.'
        ],
        advice: 'عند اختيار جراح مخ وأعصاب، راجع خبرته في نوع المشكلة المطلوبة، سواء كانت جراحة بالمخ أو العمود الفقري أو الأعصاب الطرفية. ولا تحتاج جميع هذه الحالات إلى الجراحة؛ فالقرار يعتمد على التشخيص والفحص ونتائج الأشعة.'
    },

    'جراحة عمود فقري': {
        title: 'متى تحتاج إلى زيارة دكتور جراحة عمود فقري؟',
        intro: 'يهتم تخصص جراحة العمود الفقري بتقييم وعلاج أمراض الفقرات والغضاريف والأربطة والأعصاب الشوكية والحبل الشوكي، خاصة الحالات التي لا تستجيب للعلاج التحفظي أو يصاحبها ضغط عصبي مهم.',
        topics: [
            'الانزلاق الغضروفي القطني وآلام الظهر المصحوبة بضغط على الأعصاب.',
            'الانزلاق الغضروفي العنقي وآلام الرقبة والذراعين.',
            'التزحزح الفقاري وعدم ثبات الفقرات.',
            'ضيق القناة العصبية القطنية والعنقية.',
            'ضغط الحبل الشوكي واعتلال النخاع الشوكي.',
            'عرق النسا وبعض حالات اختناق جذور الأعصاب.',
            'اعوجاج العمود الفقري والتشوهات الفقرية.',
            'بعض كسور وأورام والتهابات العمود الفقري.'
        ],
        advice: 'عند البحث عن أفضل جراح عمود فقري مناسب لحالتك، راجع خبرته في نوع المرض والإجراءات العلاجية المتاحة. قد يشمل العلاج الأدوية والتأهيل أو التدخلات الجراحية عند الحاجة. أما الضعف العصبي المتزايد أو اضطراب التحكم في البول أو البراز مع أعراض ضغط الأعصاب فقد يستدعي تقييمًا طارئًا.'
    },

    // ==========================================
    // المجموعة الثالثة - تخصصات طبية وتأهيلية
    // ==========================================

    'غدد صماء وسكري': {
        title: 'متى تحتاج إلى زيارة دكتور غدد صماء وسكري؟',
        intro: 'يهتم تخصص الغدد الصماء والسكري بتشخيص وعلاج الاضطرابات الهرمونية التي تؤثر في عمليات التمثيل الغذائي والنمو ووظائف أعضاء الجسم، بالإضافة إلى متابعة مرض السكري ومضاعفاته.',
        topics: [
            'مرض السكري من النوع الأول والنوع الثاني.',
            'اضطرابات الغدة الدرقية وزيادة أو نقص نشاطها.',
            'اضطرابات الغدة النخامية والغدة الكظرية.',
            'اضطرابات الكالسيوم والغدد جار الدرقية.',
            'السمنة وبعض اضطرابات التمثيل الغذائي المرتبطة بالهرمونات.',
            'اضطرابات النمو والبلوغ الناتجة عن أسباب هرمونية.',
            'متابعة بعض مضاعفات مرض السكري بالتعاون مع التخصصات الأخرى.'
        ],
        advice: 'عند البحث عن أفضل دكتور غدد صماء وسكري مناسب لحالتك، راجع خبرته في المرض المطلوب متابعته، سواء كان السكري أو اضطرابات الغدة الدرقية أو غيرها من المشكلات الهرمونية، وتعرف على إمكانيات المتابعة الدورية.'
    },

    'كلى': {
        title: 'متى تحتاج إلى زيارة دكتور أمراض كلى؟',
        intro: 'يهتم أطباء الكلى بتشخيص ومتابعة الأمراض التي تؤثر في وظائف الكليتين وتوازن السوائل والأملاح بالجسم، بالإضافة إلى متابعة مرضى القصور الكلوي المزمن وبعض الحالات التي تحتاج إلى الغسيل الكلوي.',
        topics: [
            'القصور الكلوي المزمن ومتابعة وظائف الكلى.',
            'القصور الكلوي الحاد وتقييم أسبابه.',
            'وجود بروتين أو دم في البول نتيجة بعض أمراض الكلى.',
            'التهابات الكبيبات الكلوية والمتلازمة النفروزية.',
            'اضطرابات الأملاح والسوائل المرتبطة بوظائف الكلى.',
            'ارتفاع ضغط الدم المصاحب لأمراض الكلى.',
            'متابعة مرضى الغسيل الكلوي والتخطيط للعلاج المناسب.'
        ],
        advice: 'عند اختيار دكتور أمراض كلى، راجع خبرته في نوع المشكلة، مثل القصور الكلوي أو أمراض الكبيبات أو متابعة الغسيل الكلوي. الانخفاض الشديد المفاجئ في كمية البول أو الأعراض الحادة المصاحبة لاضطراب وظائف الكلى تستلزم تقييمًا عاجلًا.'
    },

    'روماتيزم': {
        title: 'متى تحتاج إلى زيارة دكتور روماتيزم؟',
        intro: 'يهتم تخصص الروماتيزم بتشخيص وعلاج الأمراض الالتهابية والمناعية التي تؤثر في المفاصل والعضلات والأنسجة الضامة، وقد تمتد تأثيراتها إلى أعضاء أخرى في الجسم.',
        topics: [
            'الروماتويد والتهاب المفاصل الروماتويدي.',
            'الذئبة الحمراء وبعض أمراض المناعة الذاتية.',
            'التهاب الفقار اللاصق وأمراض المفاصل الالتهابية.',
            'التهاب المفاصل الصدفي.',
            'النقرس وبعض أمراض ترسب البلورات في المفاصل.',
            'تصلب الجلد وبعض أمراض الأنسجة الضامة.',
            'آلام المفاصل المصحوبة بتورم أو تيبس صباحي مستمر.'
        ],
        advice: 'عند البحث عن أفضل دكتور روماتيزم مناسب لحالتك، راجع خبرته في الأمراض المناعية والالتهابية، ومدى توفر المتابعة المنتظمة، خصوصًا إذا كانت الحالة تحتاج إلى أدوية تؤثر في نشاط الجهاز المناعي.'
    },

    'علاج طبيعي': {
        title: 'متى تحتاج إلى زيارة أخصائي أو طبيب علاج طبيعي وتأهيل؟',
        intro: 'يهدف العلاج الطبيعي والتأهيل إلى تحسين الحركة والقدرة الوظيفية وتقليل الألم واستعادة النشاط بعد الإصابات أو العمليات أو بعض الأمراض العصبية والعضلية، باستخدام برامج علاجية مناسبة للحالة.',
        topics: [
            'تأهيل المرضى بعد بعض جراحات العظام والعمود الفقري.',
            'تأهيل إصابات الملاعب والعضلات والأربطة.',
            'برامج تحسين الحركة بعد الجلطات الدماغية.',
            'تأهيل بعض حالات آلام الرقبة وأسفل الظهر.',
            'تحسين الاتزان والمشي لدى بعض المرضى.',
            'تأهيل محدودية حركة المفاصل والتيبس.',
            'برامج تقوية العضلات واستعادة الوظائف الحركية.'
        ],
        advice: 'عند اختيار مقدم خدمة العلاج الطبيعي، راجع مؤهلاته وخبرته في نوع الإصابة أو المرض، وتأكد من وجود تقييم مناسب قبل بدء البرنامج. بعض حالات ضعف الأطراف أو ضغط الحبل الشوكي تحتاج إلى تقييم طبي متخصص قبل إجراء تمارين أو تدخلات تأهيلية.'
    },

    'تغذية علاجية': {
        title: 'متى تحتاج إلى زيارة أخصائي تغذية علاجية؟',
        intro: 'تهتم التغذية العلاجية بتقييم الاحتياجات الغذائية ووضع خطط تغذية مناسبة للحالة الصحية والعمر والنشاط البدني، سواء بهدف تحسين الوزن أو دعم علاج بعض الأمراض المزمنة.',
        topics: [
            'برامج إنقاص الوزن وزيادته بصورة صحية.',
            'التغذية المناسبة لمرضى السكري.',
            'تنظيم الغذاء في حالات ارتفاع ضغط الدم واضطرابات الدهون.',
            'التغذية في بعض أمراض الكلى والكبد تحت إشراف مناسب.',
            'تقييم نقص التغذية وبعض حالات نقص العناصر الغذائية.',
            'التغذية أثناء الحمل والرضاعة عند الحاجة.',
            'التغذية الرياضية وفقًا للاحتياجات الفردية.'
        ],
        advice: 'عند البحث عن أفضل أخصائي تغذية علاجية مناسب لحالتك، راجع مؤهلاته وخبرته في هدفك الصحي. يجب أن تراعي الخطة الغذائية الأمراض المصاحبة والأدوية والتحاليل والاحتياجات الفردية، بدل الاعتماد على أنظمة موحدة للجميع.'
    },

    'نفسي': {
        title: 'متى تحتاج إلى زيارة دكتور نفسي؟',
        intro: 'يهتم تخصص الطب النفسي بتقييم وتشخيص وعلاج الاضطرابات النفسية والسلوكية، وقد يشمل العلاج جلسات نفسية أو أدوية أو الجمع بينهما بحسب التشخيص واحتياجات المريض.',
        topics: [
            'الاكتئاب واضطرابات المزاج.',
            'اضطرابات القلق ونوبات الهلع.',
            'الوسواس القهري.',
            'اضطرابات النوم المرتبطة بحالات نفسية.',
            'اضطراب ثنائي القطب.',
            'بعض اضطرابات الانتباه والسلوك.',
            'الفصام والاضطرابات الذهانية الأخرى.'
        ],
        advice: 'عند اختيار دكتور نفسي، راجع خبرته في المشكلة المطلوبة، ومدى ملاءمة طريقة المتابعة والعلاج لحالتك. وجود أفكار انتحارية مصحوبة بخطر وشيك أو أعراض نفسية حادة تهدد سلامة الشخص يستلزم تدخلًا عاجلًا.'
    },

    'تخاطب': {
        title: 'متى تحتاج إلى زيارة أخصائي تخاطب؟',
        intro: 'يهتم تخصص التخاطب بتقييم وتأهيل اضطرابات النطق واللغة والتواصل والصوت، لدى الأطفال والبالغين، وقد يشمل العمل ضمن فريق طبي وتأهيلي بحسب سبب المشكلة.',
        topics: [
            'تأخر الكلام واللغة لدى الأطفال.',
            'اضطرابات نطق الحروف ومخارج الأصوات.',
            'التلعثم واضطرابات الطلاقة الكلامية.',
            'اضطرابات التواصل المصاحبة لبعض اضطرابات النمو.',
            'صعوبات اللغة والتواصل بعد بعض إصابات المخ والجلطات.',
            'اضطرابات الصوت التي تحتاج إلى تأهيل متخصص.',
            'تقييم بعض صعوبات البلع وتأهيلها لدى المتخصصين المؤهلين.'
        ],
        advice: 'عند اختيار أخصائي تخاطب، راجع مؤهلاته وخبرته في نوع الاضطراب والفئة العمرية. وفي حالات تأخر الكلام عند الأطفال، قد يلزم تقييم السمع والنمو والتواصل قبل تحديد البرنامج التأهيلي المناسب.'
    },

    // ==========================================
    // المجموعة الرابعة - باقي تخصصات دكتور EG
    // ==========================================

    'جراحة أطفال': {
        title: 'متى يحتاج الطفل إلى زيارة دكتور جراحة أطفال؟',
        intro: 'يهتم تخصص جراحة الأطفال بتشخيص وعلاج الحالات الجراحية لدى الأطفال وحديثي الولادة، بما يشمل بعض العيوب الخلقية وأمراض البطن والفتوق وغيرها من الحالات التي تحتاج إلى تقييم جراحي متخصص.',
        topics: [
            'الفتق الإربي والسري لدى الأطفال.',
            'الخصية المعلقة وبعض التشوهات الخلقية.',
            'التهاب الزائدة الدودية والحالات الجراحية الحادة بالبطن.',
            'بعض عيوب الجهاز الهضمي الخلقية عند حديثي الولادة.',
            'بعض حالات انسداد الأمعاء عند الأطفال.',
            'الأكياس والتورمات التي تحتاج إلى تقييم جراحي.',
            'بعض جراحات الأطفال بالمنظار عند ملاءمة الحالة.'
        ],
        advice: 'عند البحث عن أفضل دكتور جراحة أطفال مناسب لطفلك، راجع خبرة الجراح في عمر الطفل ونوع العملية المطلوبة. ألم البطن الشديد أو القيء الأخضر لدى حديثي الولادة من العلامات التي تستدعي تقييمًا عاجلًا.'
    },

    'جراحة أوعية دموية': {
        title: 'متى تحتاج إلى زيارة دكتور جراحة أوعية دموية؟',
        intro: 'يهتم تخصص جراحة الأوعية الدموية بتشخيص وعلاج أمراض الشرايين والأوردة واضطرابات الدورة الدموية الطرفية، باستخدام العلاج الدوائي أو القسطرة أو الجراحة وفقًا لطبيعة الحالة.',
        topics: [
            'دوالي الساقين والقصور الوريدي المزمن.',
            'ضيق وانسداد شرايين الأطراف.',
            'ضعف الدورة الدموية الطرفية لدى بعض مرضى السكري.',
            'تمدد الشرايين وبعض أمراض الشريان الأورطي.',
            'بعض حالات الجلطات الوريدية ومضاعفاتها.',
            'القرح الناتجة عن اضطرابات الدورة الدموية.',
            'تجهيز الوصلات الشريانية الوريدية لمرضى الغسيل الكلوي.'
        ],
        advice: 'عند اختيار أفضل دكتور جراحة أوعية دموية مناسب لحالتك، راجع خبرته في أمراض الشرايين أو الأوردة أو القسطرة الطرفية. الألم المفاجئ الشديد بالطرف مع برودته أو شحوبه قد يشير إلى نقص حاد بالتروية ويحتاج إلى تقييم طارئ.'
    },

    'جراحة أورام': {
        title: 'متى تحتاج إلى زيارة دكتور جراحة أورام؟',
        intro: 'يتخصص جراح الأورام في تقييم الأورام التي قد تستدعي الاستئصال الجراحي، والمشاركة في وضع خطة العلاج ضمن فريق متعدد التخصصات، بحسب نوع الورم ومرحلته ومكانه.',
        topics: [
            'التقييم الجراحي لبعض أورام الثدي.',
            'بعض أورام القولون والمستقيم والجهاز الهضمي.',
            'أورام الغدة الدرقية التي تحتاج إلى تدخل جراحي.',
            'بعض أورام الجلد والأنسجة الرخوة.',
            'تقييم الكتل والأورام التي تحتاج إلى أخذ عينة.',
            'التخطيط للجراحة ضمن العلاج المتكامل للأورام.',
            'متابعة بعض الحالات بعد استئصال الأورام.'
        ],
        advice: 'عند البحث عن أفضل دكتور جراحة أورام مناسب لحالتك، راجع خبرته في نوع الورم ومكانه، ومدى التنسيق مع أطباء الأورام والعلاج الإشعاعي والأشعة التشخيصية. ليست كل الأورام بحاجة إلى الاستئصال الجراحي.'
    },

    'جراحة تجميل': {
        title: 'متى تحتاج إلى زيارة دكتور جراحة تجميل؟',
        intro: 'يشمل تخصص جراحة التجميل والإصلاح علاج بعض العيوب الخلقية وآثار الإصابات والحروق والتشوهات، إلى جانب الإجراءات التجميلية التي تهدف إلى تعديل الشكل وفقًا للتقييم الطبي.',
        topics: [
            'إصلاح بعض التشوهات الخلقية.',
            'علاج بعض آثار الحروق والندبات.',
            'إعادة البناء بعد الإصابات أو بعض العمليات.',
            'جراحات تجميل الأنف في الحالات المناسبة.',
            'بعض جراحات الجفون والوجه.',
            'جراحات تنسيق القوام وشد الجلد.',
            'تقييم بعض الكتل الجلدية والأنسجة الرخوة.'
        ],
        advice: 'عند اختيار دكتور جراحة تجميل، راجع مؤهلاته وخبرته في العملية المطلوبة، وناقش النتائج الواقعية والمخاطر وفترة التعافي. من المهم التمييز بين الجراحة الإصلاحية والجراحة التجميلية الاختيارية.'
    },

    'جراحة سمنة ونحافة': {
        title: 'متى تحتاج إلى زيارة دكتور جراحة سمنة ونحافة؟',
        intro: 'يهتم تخصص جراحة السمنة بتقييم المرضى الذين يعانون من السمنة ومضاعفاتها، وتحديد مدى ملاءمة التدخلات الجراحية بعد دراسة الحالة الصحية ومحاولات العلاج غير الجراحي.',
        topics: [
            'تقييم السمنة الشديدة والمضاعفات المصاحبة لها.',
            'تكميم المعدة للحالات المناسبة.',
            'تحويل مسار المعدة وبعض العمليات المشابهة.',
            'تقييم مخاطر وفوائد جراحات السمنة.',
            'المتابعة الغذائية بعد جراحات السمنة.',
            'تقييم نقص الفيتامينات والعناصر الغذائية بعد العمليات.',
            'متابعة استعادة الوزن أو المضاعفات بعد بعض جراحات السمنة.'
        ],
        advice: 'عند البحث عن أفضل دكتور جراحة سمنة ونحافة مناسب لحالتك، راجع خبرته في نوع العملية وبرنامج المتابعة طويلة المدى. الجراحة ليست مناسبة للجميع، ويعتمد القرار على مؤشر كتلة الجسم والأمراض المصاحبة والتقييم الطبي.'
    },

    'جراحة قلب وصدر': {
        title: 'متى تحتاج إلى زيارة دكتور جراحة قلب وصدر؟',
        intro: 'يتعامل تخصص جراحة القلب والصدر مع الحالات التي قد تحتاج إلى عمليات جراحية في القلب أو الرئتين أو أعضاء وتجويف الصدر، ويختلف عن تخصص أمراض القلب أو الأمراض الصدرية غير الجراحية.',
        topics: [
            'بعض حالات ضيق الشرايين التاجية التي تحتاج إلى جراحة.',
            'بعض أمراض صمامات القلب التي تحتاج إلى إصلاح أو استبدال.',
            'بعض عيوب القلب الخلقية التي تستدعي الجراحة.',
            'التقييم الجراحي لبعض أورام الرئة.',
            'بعض حالات الاسترواح الصدري المتكرر.',
            'بعض أمراض الغشاء البلوري التي تحتاج إلى تدخل.',
            'إصابات وتشوهات جدار الصدر في الحالات المناسبة.'
        ],
        advice: 'عند اختيار أفضل دكتور جراحة قلب وصدر مناسب لحالتك، راجع خبرته في نوع العملية المطلوبة، وهل تتعلق بجراحة القلب أم الرئتين أم جدار الصدر، وتأكد من توفر تجهيزات المستشفى والرعاية اللازمة.'
    },

    'حساسية ومناعة': {
        title: 'متى تحتاج إلى زيارة دكتور حساسية ومناعة؟',
        intro: 'يهتم تخصص الحساسية والمناعة بتقييم أمراض الحساسية وبعض اضطرابات الجهاز المناعي، وتحديد المحفزات المحتملة ووضع خطط لتخفيف الأعراض والوقاية من النوبات.',
        topics: [
            'حساسية الأنف والتهاب الأنف التحسسي.',
            'الربو التحسسي وبعض حالات حساسية الصدر.',
            'حساسية الطعام والأدوية عند الاشتباه بها.',
            'الأرتيكاريا المزمنة والتورم التحسسي.',
            'بعض حالات الإكزيما المرتبطة بالحساسية.',
            'الاشتباه في بعض حالات نقص المناعة.',
            'اختبارات الحساسية والعلاج المناعي للحالات المناسبة.'
        ],
        advice: 'عند اختيار دكتور حساسية ومناعة، راجع خبرته في نوع الأعراض والفحوصات المطلوبة. الحساسية الشديدة المصحوبة بصعوبة التنفس أو تورم اللسان أو هبوط الدورة الدموية حالة طارئة.'
    },

    'ذكورة وعقم': {
        title: 'متى تحتاج إلى زيارة دكتور ذكورة وعقم؟',
        intro: 'يهتم تخصص أمراض الذكورة وعقم الرجال بتقييم اضطرابات الصحة الإنجابية والوظائف الجنسية لدى الرجال، وتشخيص الأسباب المحتملة وتأثيرها على الخصوبة.',
        topics: [
            'تأخر الإنجاب المرتبط بعوامل ذكورية.',
            'اضطرابات تحليل السائل المنوي.',
            'دوالي الخصية وتقييم تأثيرها على الخصوبة.',
            'اضطرابات الانتصاب وبعض مشكلات الوظيفة الجنسية.',
            'بعض اضطرابات الهرمونات الذكرية.',
            'تقييم بعض مشكلات الخصية والجهاز التناسلي الذكري.',
            'متابعة خيارات علاج العقم بالتعاون مع التخصصات المعنية.'
        ],
        advice: 'عند البحث عن أفضل دكتور ذكورة وعقم مناسب لحالتك، راجع خبرته في المشكلة المطلوبة، مثل تأخر الإنجاب أو الاضطرابات الهرمونية أو الجراحات ذات الصلة. تقييم تأخر الإنجاب قد يحتاج إلى فحص الزوجين معًا.'
    },

    'امراض دم': {
        title: 'متى تحتاج إلى زيارة دكتور أمراض دم؟',
        intro: 'يهتم تخصص أمراض الدم بتشخيص وعلاج اضطرابات خلايا الدم والهيموجلوبين والصفائح الدموية والتجلط، إضافة إلى بعض أمراض نخاع العظام وأورام الدم.',
        topics: [
            'فقر الدم بأنواعه وتحديد أسبابه.',
            'اضطرابات عدد كرات الدم البيضاء.',
            'نقص الصفائح الدموية أو ارتفاعها.',
            'اضطرابات النزيف والتجلط.',
            'أنيميا البحر المتوسط والأنيميا المنجلية.',
            'بعض أمراض نخاع العظام.',
            'أورام الدم مثل اللوكيميا والليمفوما بالتعاون مع التخصصات المعنية.'
        ],
        advice: 'عند اختيار دكتور أمراض دم، راجع خبرته في طبيعة المشكلة، سواء كانت أنيميا أو اضطراب تجلط أو مرضًا بنخاع العظام. النزيف الشديد أو الأعراض الحادة المصحوبة بفقر دم شديد تستدعي تقييمًا عاجلًا.'
    },

    'نفسي أطفال': {
        title: 'متى يحتاج الطفل إلى زيارة دكتور نفسي أطفال؟',
        intro: 'يهتم الطب النفسي للأطفال والمراهقين بتقييم الاضطرابات النفسية والسلوكية والانفعالية خلال مراحل النمو، ووضع خطط علاج مناسبة للطفل والأسرة حسب طبيعة الحالة.',
        topics: [
            'اضطراب فرط الحركة وتشتت الانتباه.',
            'القلق والمخاوف المفرطة لدى الأطفال.',
            'الاكتئاب واضطرابات المزاج في الطفولة والمراهقة.',
            'بعض الاضطرابات السلوكية والانفعالية.',
            'اضطرابات التواصل والتفاعل الاجتماعي التي تستدعي تقييمًا متعدد التخصصات.',
            'بعض مشكلات النوم المرتبطة بالحالة النفسية.',
            'المشكلات النفسية الناتجة عن الضغوط أو الأحداث الصادمة.'
        ],
        advice: 'عند اختيار أفضل دكتور نفسي أطفال مناسب لطفلك، راجع خبرته في المرحلة العمرية ونوع المشكلة، ومدى إشراك الأسرة والمدرسة عند الحاجة. التقييم قد يتطلب التعاون مع أطباء الأطفال والتخاطب والتخصصات الأخرى.'
    },

    'جراحة مسالك بولية': {
        title: 'متى تحتاج إلى زيارة دكتور جراحة مسالك بولية؟',
        intro: 'يهتم تخصص جراحة المسالك البولية بتشخيص وعلاج أمراض الكلى والحالبين والمثانة ومجرى البول، وكذلك بعض أمراض الجهاز التناسلي الذكري، باستخدام العلاج الدوائي أو الإجراءات الجراحية حسب الحالة.',
        topics: [
            'حصوات الكلى والحالب والمثانة.',
            'تضخم البروستاتا الحميد واضطرابات التبول.',
            'ضيق مجرى البول وبعض حالات احتباس البول.',
            'أورام الكلى والمثانة والبروستاتا التي تتطلب تقييمًا متخصصًا.',
            'بعض التشوهات الخلقية في الجهاز البولي.',
            'دوالي الخصية والقيلة المائية وبعض مشكلات الخصيتين.',
            'المناظير والإجراءات الجراحية للمسالك البولية.'
        ],
        advice: 'عند اختيار دكتور مسالك بولية، راجع خبرته في المشكلة الأساسية، مثل الحصوات أو البروستاتا أو الأورام أو جراحات المناظير. احتباس البول الحاد أو ألم الخصية المفاجئ يحتاج إلى تقييم طبي عاجل.'
    },

    'جهاز هضمي وكبد': {
        title: 'متى تحتاج إلى زيارة دكتور جهاز هضمي وكبد؟',
        intro: 'يتخصص أطباء الجهاز الهضمي والكبد في تشخيص وعلاج أمراض المريء والمعدة والأمعاء والقولون والكبد والبنكرياس والقنوات المرارية، ومتابعة بعض الحالات المزمنة المرتبطة بها.',
        topics: [
            'ارتجاع المريء والحموضة المتكررة.',
            'التهابات المعدة والقرحة الهضمية.',
            'القولون العصبي وبعض أمراض الأمعاء الالتهابية.',
            'التهاب الكبد الفيروسي وأمراض الكبد المزمنة.',
            'دهون الكبد وتليف الكبد ومضاعفاته.',
            'اضطرابات وظائف الكبد وبعض أمراض البنكرياس.',
            'مناظير المعدة والقولون عند وجود داعٍ طبي.'
        ],
        advice: 'عند البحث عن أفضل دكتور جهاز هضمي وكبد مناسب لحالتك، راجع خبرته في أمراض الكبد أو الأمعاء أو المناظير حسب احتياجك. القيء الدموي أو البراز الأسود المصحوب بأعراض مقلقة أو ألم البطن الشديد يحتاج إلى تقييم عاجل.'
    },

    'صدر': {
        title: 'متى تحتاج إلى زيارة دكتور أمراض صدرية؟',
        intro: 'يهتم تخصص الأمراض الصدرية بتشخيص وعلاج الأمراض التي تؤثر في الرئتين والشعب الهوائية ووظائف التنفس، بالإضافة إلى متابعة بعض اضطرابات التنفس أثناء النوم.',
        topics: [
            'الربو الشعبي والحساسية الصدرية.',
            'الانسداد الرئوي المزمن المرتبط بالتدخين أو عوامل أخرى.',
            'الالتهاب الرئوي وبعض التهابات الجهاز التنفسي السفلي.',
            'السعال المزمن وضيق التنفس المتكرر.',
            'أمراض الرئة الخلالية والتليف الرئوي.',
            'الانصباب البلوري وبعض أمراض الغشاء البلوري.',
            'انقطاع النفس الانسدادي أثناء النوم وبعض اضطرابات التنفس.'
        ],
        advice: 'عند اختيار دكتور صدر، راجع خبرته في المرض الذي تعاني منه، مثل الربو أو أمراض الرئة المزمنة أو اضطرابات النوم التنفسية. ضيق التنفس الشديد أو المفاجئ يستلزم تقييمًا طبيًا طارئًا.'
    },

};


// ==========================================
// قائمة الأطباء الخاصة بصفحات SEO
// لا تتأثر بالبحث المؤقت عن اسم الطبيب
// ==========================================

const seoDoctors = activeList
    .filter(d =>
        d.is_active !== false &&
        matchesDoctorSpecialty(d, fSpecialty) &&
        (fCity === 'الكل' || d.city === fCity) &&
        (fArea === 'الكل' || d.area === fArea)
    )
   .sort((a, b) => {
        const orderA = a.sort_order ?? 999;
        const orderB = b.sort_order ?? 999;

        if (orderA !== orderB) return orderA - orderB;

        const featDiff = (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
        if (featDiff !== 0) return featDiff;

        return (Number(b.rating) || 0) - (Number(a.rating) || 0);
    });

// ==========================================
// حساب العدد وأقل سعر كشف وتوحيد نصوص SEO مع السيرفر
// ==========================================

const docCount = seoDoctors.length;
const doctorFees = seoDoctors
    .map(d => Number(d.fee))
    .filter(f => Number.isFinite(f) && f > 0);
const minFee = doctorFees.length > 0 ? Math.min(...doctorFees) : null;
const minFeePhrase = minFee ? ` (الكشف يبدأ من ${minFee} ج.م)` : '';

const hasSeoFilter =
    fSpecialty !== 'الكل' ||
    fCity !== 'الكل' ||
    fArea !== 'الكل';

const seoH1Title =
    fSpecialty !== 'الكل' && fCity !== 'الكل' && fArea !== 'الكل'
        ? (docCount > 0
            ? `أفضل ${docCount} دكتور ${fSpecialty} في ${fArea}، ${fCity}`
            : `دكتور ${fSpecialty} في ${fArea}، ${fCity}`)
        : fSpecialty !== 'الكل' && fCity !== 'الكل'
            ? (docCount > 0
                ? `أفضل ${docCount} دكتور ${fSpecialty} في ${fCity}`
                : `أفضل أطباء ${fSpecialty} في ${fCity}`)
            : fSpecialty !== 'الكل'
                ? (docCount > 0
                    ? `أفضل ${docCount} دكتور ${fSpecialty} في مصر`
                    : `أفضل أطباء ${fSpecialty} في مصر`)
                : fCity !== 'الكل'
                    ? (docCount > 0
                        ? `أفضل ${docCount} أطباء وعيادات ${fCity}`
                        : `أطباء وعيادات ${fCity}`)
                    : 'دليل أطباء وعيادات مصر';

const seoTitle =
    fSpecialty !== 'الكل' && fCity !== 'الكل' && fArea !== 'الكل'
        ? `${seoH1Title} - احجز أونلاين | دكتور EG`
        : fSpecialty !== 'الكل' && fCity !== 'الكل'
            ? `${seoH1Title} - احجز أونلاين | دكتور EG`
            : fSpecialty !== 'الكل'
                ? `${seoH1Title} - دليل وحجز أونلاين | دكتور EG`
                : fCity !== 'الكل'
                    ? `${seoH1Title} - احجز أونلاين | دكتور EG`
                    : 'دليل الأطباء في مصر - احجز أونلاين | دكتور EG';

const seoDescription =
    fSpecialty !== 'الكل' && fCity !== 'الكل' && fArea !== 'الكل'
        ? (docCount > 0
            ? `احجز الآن مع أفضل ${docCount} دكتور ${fSpecialty} في ${fArea} (${fCity})${minFeePhrase}. قارن عناوين العيادات وتقييمات المرضى والمواعيد المتاحة واحجز مجاناً عبر دكتور EG.`
            : `ابحث واحجز مع دكتور ${fSpecialty} في ${fArea} (${fCity})${minFeePhrase}. قارن عناوين العيادات وتقييمات المرضى والمواعيد المتاحة واحجز مجاناً عبر دكتور EG.`)
        : fSpecialty !== 'الكل' && fCity !== 'الكل'
            ? (docCount > 0
                ? `دليل أفضل ${docCount} دكتور ${fSpecialty} في ${fCity}${minFeePhrase}. اطلع على بيانات العيادات وأسعار الكشف والتقييمات واحجز موعدك أونلاين مجاناً عبر دكتور EG.`
                : `دليل أطباء ${fSpecialty} في ${fCity}${minFeePhrase}. اطلع على بيانات العيادات وأسعار الكشف والتقييمات واحجز موعدك أونلاين مجاناً عبر دكتور EG.`)
            : fSpecialty !== 'الكل'
                ? (docCount > 0
                    ? `ابحث واحجز مع أفضل ${docCount} دكتور ${fSpecialty} في مصر${minFeePhrase}. تصفح العيادات في القاهرة والجيزة والإسكندرية وجميع المحافظات واحجز فوراً عبر دكتور EG.`
                    : `ابحث واحجز مع أفضل أطباء ${fSpecialty} في مصر${minFeePhrase}. تصفح العيادات في القاهرة والجيزة والإسكندرية وجميع المحافظات واحجز فوراً عبر دكتور EG.`)
                : fCity !== 'الكل'
                    ? `تصفح دليل الأطباء في ${fCity} بمختلف التخصصات الطبية${minFeePhrase}. تعرف على بيانات العيادات وأسعار الكشف والتقييمات واحجز موعدك أونلاين مجاناً عبر دكتور EG.`
                    : 'ابحث عن أفضل الأطباء في مختلف التخصصات والمحافظات في مصر، قارن أسعار الكشف وتقييمات المرضى واحجز موعدك أونلاين مجاناً عبر دكتور EG.';

let seoCanonicalPath = '/search';

if (fSpecialty !== 'الكل') {
    seoCanonicalPath =
        `/doctors/${encodeURIComponent(slugifyArabic(fSpecialty))}`;

    if (fCity !== 'الكل') {
        seoCanonicalPath +=
            `/${encodeURIComponent(slugifyArabic(fCity))}`;

        if (fArea !== 'الكل') {
            seoCanonicalPath +=
                `/${encodeURIComponent(slugifyArabic(fArea))}`;
        }
    }
}

const seoCanonicalUrl =
    `https://www.doctoreg.online${seoCanonicalPath}`;

// ==========================================
// ItemList Schema (Physician - Top 20)
// ==========================================

const doctorListSchema =
    hasSeoFilter && seoDoctors.length > 0
        ? {
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": seoH1Title,
            "numberOfItems": seoDoctors.length,
            "itemListElement": seoDoctors.slice(0, 20).map((doc, index) => {
                const rawImg = doc.image_url?.trim();
                const safeImg = rawImg && !/supabase\.co/i.test(rawImg)
                    ? rawImg
                    : 'https://www.doctoreg.online/doctor-avatar.webp';

                const physicianObj = {
                    "@type": "Physician",
                    "name": `دكتور ${doc.name}`,
                    "url": `https://www.doctoreg.online${getDoctorUrl(doc)}`,
                    "medicalSpecialty": doc.specialty || (fSpecialty !== 'الكل' ? fSpecialty : 'الطب البشري'),
                    "image": safeImg,
                    "address": {
                        "@type": "PostalAddress",
                        "streetAddress": doc.address || doc.area || doc.city || 'مصر',
                        "addressLocality": doc.area || doc.city || '',
                        "addressRegion": doc.city || '',
                        "addressCountry": "EG"
                    }
                };

                if (Number(doc.fee) > 0) {
                    physicianObj.priceRange = `${doc.fee} EGP`;
                }

                if (Number(doc.rating_count) > 0 && Number(doc.rating) > 0) {
                    physicianObj.aggregateRating = {
                        "@type": "AggregateRating",
                        "ratingValue": Number(Number(doc.rating).toFixed(1)),
                        "reviewCount": Number(doc.rating_count),
                        "bestRating": 5,
                        "worstRating": 1
                    };
                }

                return {
                    "@type": "ListItem",
                    "position": index + 1,
                    "item": physicianObj
                };
            })
        }
        : null;

const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems
};

// ==========================================
// FAQPage Schema + عناصر الأسئلة الشائعة الموحدة
// ==========================================

const faqLocationLabel =
    fArea !== 'الكل' && fCity !== 'الكل'
        ? ` في ${fArea} (${fCity})`
        : fCity !== 'الكل'
            ? ` في ${fCity}`
            : ' في مصر';

const faqItems = fSpecialty !== 'الكل'
    ? [
        {
            question: `كم سعر الكشف عند دكتور ${fSpecialty}${faqLocationLabel}؟`,
            answer: minFee
                ? `يبدأ سعر الكشف عند أطباء ${fSpecialty}${faqLocationLabel} من ${minFee} ج.م، ويمكنك مقارنة سعر الكشف ومواعيد كل طبيب داخل هذه الصفحة قبل الحجز مجاناً عبر دكتور EG.`
                : `يمكنك مراجعة سعر الكشف المسجل في بطاقة كل طبيب أو ملفه الشخصي للتأكد من التكلفة الدقيقة قبل إتمام الحجز عبر دكتور EG.`
        },
        {
            question: `كيف أجد أفضل دكتور ${fSpecialty}${faqLocationLabel}؟`,
            answer: docCount > 0
                ? `تضم هذه الصفحة ${docCount} طبيب في تخصص ${fSpecialty}${faqLocationLabel}. يمكنك تصفح القائمة ومراجعة التقييمات وعنوان العيادة ومواعيد الكشف ثم الحجز أونلاين فوراً.`
                : `يمكنك تصفح قائمة أطباء ${fSpecialty}${faqLocationLabel} ومراجعة بيانات العيادات والتقييمات والمواعيد المتاحة واختيار الطبيب المناسب.`
        },
        {
            question: `هل الحجز مع دكتور ${fSpecialty} عبر دكتور EG مجاني ومباشر؟`,
            answer: `نعم، الحجز عبر دكتور EG مجاني بالكامل بدون أي رسوم إضافية؛ اختر الطبيب واليوم والساعة المناسبة ليصلك تأكيد الموعد وعنوان العيادة فوراً.`
        },
        {
            question: `ما الذي يجب مراجعته قبل اختيار دكتور ${fSpecialty}؟`,
            answer: `راجع خبرة الطبيب ومؤهلاته العلمية وتقييمات المرضى السابقين وموقع العيادة وسعر الكشف والمواعيد المتاحة لاختيار الأنسب لحالتك.`
        }
    ]
    : [];

const faqSchema = faqItems.length > 0
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": faqItems.map(item => ({
            "@type": "Question",
            "name": item.question,
            "acceptedAnswer": {
                "@type": "Answer",
                "text": item.answer
            }
        }))
    }
    : null;

useEffect(() => {
    if (activeList.length === 0 && fSpecialty !== 'الكل') return;

    document.title = seoTitle;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', seoDescription);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', seoCanonicalUrl);
}, [seoTitle, seoDescription, seoCanonicalUrl, activeList.length, fSpecialty]);

return (
        <main role="main" style={{ backgroundColor: '#f0f4f8', minHeight: '100vh', direction: 'rtl', padding: '20px' }}>

<Helmet>
    <title>{seoTitle}</title>
    <meta name="description" content={seoDescription} />
    <link rel="canonical" href={seoCanonicalUrl} />

    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="دكتور EG" />
    <meta property="og:title" content={seoTitle} />
    <meta property="og:description" content={seoDescription} />
    <meta property="og:url" content={seoCanonicalUrl} />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={seoTitle} />
    <meta name="twitter:description" content={seoDescription} />

    <script type="application/ld+json">
        {JSON.stringify(breadcrumbSchema)}
    </script>

    {doctorListSchema && (
        <script type="application/ld+json">
            {JSON.stringify(doctorListSchema)}
        </script>
    )}

    {faqSchema && (
        <script type="application/ld+json">
            {JSON.stringify(faqSchema)}
        </script>
    )}
</Helmet>


            {/* مسار التصفح (Breadcrumb) والترويسة الصديقة لمحركات البحث (H1 SEO) */}
            <div style={{ maxWidth: '1200px', margin: '0 auto 20px', padding: '0 8px' }}>
             <nav
    aria-label="مسار التصفح"
    style={{
        fontSize: '13px',
        color: '#64748b',
        marginBottom: '8px',
        display: 'flex',
        gap: '6px',
        alignItems: 'center',
        flexWrap: 'wrap'
    }}
>
    {/* الرئيسية */}
    <Link
        to="/"
        style={{ color: '#2563eb', textDecoration: 'none' }}
    >
        الرئيسية
    </Link>

    <span aria-hidden="true">/</span>

    {/* دليل الأطباء */}
    <Link
        to="/search"
        style={{ color: '#2563eb', textDecoration: 'none' }}
    >
        دليل الأطباء
    </Link>

    {/* التخصص */}
    {fSpecialty !== 'الكل' && (
        <>
            <span aria-hidden="true">/</span>

            <Link
                to={`/doctors/${encodeURIComponent(slugifyArabic(fSpecialty))}`}
                style={{
                    color: fCity === 'الكل' ? '#0f172a' : '#2563eb',
                    textDecoration: 'none',
                    fontWeight: fCity === 'الكل' ? 'bold' : 'normal'
                }}
            >
                أطباء {fSpecialty}
            </Link>
        </>
    )}

    {/* المحافظة */}
    {fSpecialty !== 'الكل' && fCity !== 'الكل' && (
        <>
            <span aria-hidden="true">/</span>

            <Link
                to={`/doctors/${encodeURIComponent(slugifyArabic(fSpecialty))}/${encodeURIComponent(slugifyArabic(fCity))}`}
                style={{
                    color: fArea === 'الكل' ? '#0f172a' : '#2563eb',
                    textDecoration: 'none',
                    fontWeight: fArea === 'الكل' ? 'bold' : 'normal'
                }}
            >
                {fSpecialty} في {fCity}
            </Link>
        </>
    )}

    {/* المنطقة الحالية */}
    {fSpecialty !== 'الكل' && fCity !== 'الكل' && fArea !== 'الكل' && (
        <>
            <span aria-hidden="true">/</span>

            <span
                aria-current="page"
                style={{
                    color: '#0f172a',
                    fontWeight: 'bold'
                }}
            >
                {fSpecialty} في {fArea}
            </span>
        </>
    )}
</nav>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                   
<h1 style={{
    fontSize: '24px',
    fontWeight: '800',
    color: '#0f172a',
    margin: 0
}}>
    {seoH1Title}
</h1>

                    <span style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', padding: '4px 12px', borderRadius: '12px', fontSize: '13px', fontWeight: '700' }}>
                        {filteredDoctors.length} {filteredDoctors.length === 1 ? 'طبيب متاح' : 'أطباء متاحين للحجز الفوري'}
                    </span>
                </div>
            </div>
         

{/* ==================================================
    روابط داخلية SEO للمحافظات والمناطق
================================================== */}

{fSpecialty !== 'الكل' && (
    <section
        aria-label={`روابط أطباء ${fSpecialty}`}
        style={{
            maxWidth: '1200px',
            margin: '0 auto 24px',
            padding: '18px',
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '16px'
        }}
    >

        {/* في صفحة التخصص العامة: نظهر المحافظات الفعلية */}
        {fCity === 'الكل' && availableCitiesForSpecialty.length > 0 && (
            <>
                <h2
                    style={{
                        fontSize: '18px',
                        color: '#0f172a',
                        margin: '0 0 14px',
                        fontWeight: '800'
                    }}
                >
                    اختر المحافظة لعرض أطباء {fSpecialty}
                </h2>

                <div
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '10px'
                    }}
                >
                    {availableCitiesForSpecialty.map(city => (
                        <Link
                            key={city}
                            to={`/doctors/${encodeURIComponent(slugifyArabic(fSpecialty))}/${encodeURIComponent(slugifyArabic(city))}`}
                            style={{
                                display: 'inline-block',
                                padding: '9px 14px',
                                background: '#eff6ff',
                                color: '#1d4ed8',
                                border: '1px solid #bfdbfe',
                                borderRadius: '10px',
                                textDecoration: 'none',
                                fontSize: '14px',
                                fontWeight: '700'
                            }}
                        >
                            أطباء {fSpecialty} في {city}
                        </Link>
                    ))}
                </div>
            </>
        )}


        {/* في صفحة التخصص + المحافظة: نظهر المناطق الفعلية */}
        {fCity !== 'الكل' &&
         fArea === 'الكل' &&
         availableAreasForSpecialtyAndCity.length > 0 && (
            <>
                <h2
                    style={{
                        fontSize: '18px',
                        color: '#0f172a',
                        margin: '0 0 14px',
                        fontWeight: '800'
                    }}
                >
                    اختر المنطقة لعرض أطباء {fSpecialty} في {fCity}
                </h2>

                <div
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '10px'
                    }}
                >
                    {availableAreasForSpecialtyAndCity.map(area => (
                        <Link
                            key={area}
                            to={`/doctors/${encodeURIComponent(slugifyArabic(fSpecialty))}/${encodeURIComponent(slugifyArabic(fCity))}/${encodeURIComponent(slugifyArabic(area))}`}
                            style={{
                                display: 'inline-block',
                                padding: '9px 14px',
                                background: '#f0fdf4',
                                color: '#166534',
                                border: '1px solid #bbf7d0',
                                borderRadius: '10px',
                                textDecoration: 'none',
                                fontSize: '14px',
                                fontWeight: '700'
                            }}
                        >
                            أطباء {fSpecialty} في {area}
                        </Link>
                    ))}
                </div>
            </>
        )}

    </section>
)}

            {/* شريط البحث المطور - متوافق بالكامل مع معايير الـ Accessibility Tree */}
            <div 
                role="search"
                aria-label="نموذج البحث عن الأطباء"
                style={{ 
                    background: '#fff', 
                    borderRadius: '15px', 
                    marginBottom: '40px', 
                    boxShadow: '0 15px 40px rgba(0,0,0,0.12)', 
                    display: 'flex', 
                    flexWrap: 'wrap', 
                    alignItems: 'stretch', 
                    border: '1px solid #ddd',
                    overflow: 'hidden', 
                    direction: 'rtl',
                    maxWidth: '1200px',
                    margin: '0 auto 40px'
                }}
            >
              <div
    style={{
        flex: '1 1 250px',
        minWidth: '200px',
        padding: '10px 15px',
        display: 'flex',
        flexDirection: 'column',
        borderLeft: '1px solid #eee'
    }}
>
    <label
        id="specialty-label"
        htmlFor="specialty-select"
        style={{
            fontSize: '18px',
            color: '#0a0101',
            marginRight: '10px'
        }}
    >
        التخصص
    </label>

    <div style={{ display: 'flex', alignItems: 'center' }}>
        <span
            aria-hidden="true"
            style={{ fontSize: '24px', marginLeft: '5px' }}
        >
            🩺
        </span>

        <select
            id="specialty-select"
            name="specialty"
            aria-labelledby="specialty-label"
            value={fSpecialty}
            onChange={e => setFSpecialty(e.target.value)}
            onKeyDown={handleSearchPageKeyDown}
            style={{
                border: 'none',
                width: '100%',
                fontSize: '16px',
                fontWeight: 'bold',
                outline: 'none',
                cursor: 'pointer',
                background: 'transparent'
            }}
        >
            <option value="الكل">كل التخصصات</option>

            {medicalSpecialties.map(s => (
                <option key={s} value={s}>
                    {s}
                </option>
            ))}
        </select>
    </div>
</div>

                {/* 2. قائمة المحافظة */}
                <div style={{ flex: '1 1 250px', minWidth: '200px', padding: '10px 15px', display: 'flex', flexDirection: 'column', borderLeft: '1px solid #eee' }}>
                    <label htmlFor="city-select" style={{ fontSize: '20px', color: '#030101', marginRight: '10px' }}>المحافظة</label>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <span aria-hidden="true" style={{ fontSize: '24px', marginLeft: '5px' }}>📍</span>
                        <select 
                            id="city-select"
                            name="city"
                            aria-label="اختر المحافظة"
                            value={fCity}
                            onChange={e => { setFCity(e.target.value); setFArea("الكل"); }} 
                            onKeyDown={handleSearchPageKeyDown}
                            style={{ border: 'none', width: '100%', fontSize: '16px', fontWeight: 'bold', outline: 'none', cursor: 'pointer', background: 'transparent' }}
                        >
                            <option value="الكل">كل المحافظات</option>
                            {Object.keys(egyptLocations).map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                    </div>
                </div>

                {/* 3. قائمة المنطقة */}
                <div style={{ 
                    flex: '1 1 250px', 
                    minWidth: '200px',
                    padding: '10px 15px', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    borderLeft: '1px solid #eee',
                    opacity: fCity === 'الكل' ? 0.6 : 1,
                    transition: '0.3s'
                }}>
                    <label htmlFor="area-select" style={{ fontSize: '20px', color: '#0a0202', marginRight: '10px' }}>المنطقة</label>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <span aria-hidden="true" style={{ fontSize: '24px', marginLeft: '5px' }}>🏘️</span>
                        <select 
                            id="area-select"
                            name="area"
                            aria-label="اختر المنطقة أو الحي"
                            disabled={fCity === 'الكل'}
                            value={fArea} 
                            onChange={(e) => setFArea(e.target.value)} 
                            onKeyDown={handleSearchPageKeyDown}
                            style={{ 
                                border: 'none', 
                                width: '100%', 
                                fontSize: '20px', 
                                fontWeight: 'bold', 
                                outline: 'none', 
                                cursor: fCity === 'الكل' ? 'not-allowed' : 'pointer', 
                                background: 'transparent' 
                            }}
                        >
                            <option value="الكل">اختيار المنطقة</option>
                            {fCity !== 'الكل' && egyptLocations[fCity]?.map(area => (
                                <option key={area} value={area}>{area}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* 4. حقل البحث باسم الطبيب */}
                <div style={{ flex: '1 1 250px', minWidth: '200px', padding: '10px 15px', display: 'flex', flexDirection: 'column' }}>
                    <label htmlFor="doctor-search-input" style={{ fontSize: '20px', color: '#070101', marginRight: '10px' }}>اسم الدكتور</label>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <span aria-hidden="true" style={{ fontSize: '24px', marginLeft: '5px' }}>🔍</span>
                        <input
    id="doctor-search-input"
    name="doctorName"
    aria-label="ابحث باسم الدكتور"
    placeholder="الدكتور"
    value={searchTerm}
    onChange={e => setSearchTerm(e.target.value)}
    onKeyDown={handleSearchPageKeyDown}
    style={{
        border: 'none',
        width: '100%',
        outline: 'none',
        fontSize: '20px',
        fontWeight: 'bold'
    }}
/>
                    </div>
                </div>
            </div>



            {/* لا تنس إغلاق الوسم في نهاية الملف باستبدال </div> الأخير بـ </main> */}

            {/* قائمة الأطباء (البطاقات) */}
         {/* قائمة الأطباء (البطاقات المتجاوبة مع الموبايل والكمبيوتر) */}
            <div ref={doctorsListRef} style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
                gap: '20px',
                justifyContent: 'center', 
                padding: '10px 4px',
                maxWidth: '1200px',
                margin: '0 auto'
            }}>
                {filteredDoctors.length > 0 ? (
                    filteredDoctors.map(doc => (
                       <Link
    key={doc.id}
    to={getDoctorUrl(doc)}
    title={`عرض صفحة دكتور ${doc.name} ومواعيد الحجز`}
    aria-label={`عرض صفحة دكتور ${doc.name} - ${doc.specialty || ''}`}
                           style={{
                            textDecoration: 'none',
color: 'inherit',
                                position: 'relative',
                                backgroundColor: '#9ed0fc',
                                padding: '22px 18px',
                                borderRadius: '24px',
                                width: '100%', // 🌟 يملأ عرض الشاشة بالكامل على الموبايل
                                maxWidth: '100%',
                                textAlign: 'center',
                                border: '1.5px solid #bae6fd',
                                boxShadow: '0 10px 25px rgba(15, 23, 42, 0.06)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                cursor: 'pointer',
                                transition: 'all 0.25s ease',
                                boxSizing: 'border-box'
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.transform = 'translateY(-5px)';
                                e.currentTarget.style.boxShadow = '0 18px 35px rgba(15, 23, 42, 0.12)';
                                e.currentTarget.style.borderColor = '#3b82f6';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 10px 25px rgba(15, 23, 42, 0.06)';
                                e.currentTarget.style.borderColor = '#bae6fd';
                            }}
                        > 
                            {doc.featured && (
                                <div style={{
                                    position: 'absolute', top: '15px', left: '15px', 
                                    background: 'linear-gradient(45deg, #f59e0b, #d97706)', 
                                    color: '#fff', padding: '4px 14px', borderRadius: '10px', 
                                    fontWeight: 'bold', fontSize: '13px',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                                    zIndex: 10
                                }}>
                                    مُمَيز ★
                                </div>
                            )}

                           <img 
    src={getDoctorImage(doc)}
    alt={`دكتور ${doc.name} - حجز أطباء - دكتور EG`}
    loading="lazy"
    onError={(e) => {
        // إذا كانت صورة Cloudinary أو أي صورة خارجية لا تعمل
        // ننتقل تلقائياً للصورة الافتراضية المحلية
        e.currentTarget.onerror = null;
        e.currentTarget.src = FALLBACK_DOCTOR_IMAGE;
    }}
    style={{
        width: '105px',
        height: '105px',
        borderRadius: '20px',
        marginBottom: '15px',
        objectFit: 'cover',
        border: '3px solid #f1f5f9',
        boxShadow: '0 4px 10px rgba(0,0,0,0.06)'
    }}
/>
                            
                            <h3 style={{ fontSize: '20px', fontWeight: '800', margin: '4px 0', color: '#0f172a' }}>
                                دكتور / {doc.name}
                            </h3>
                            
                           <div style={{
    fontSize: '15px',
    color: '#151516',
    fontWeight: '700',
    margin: '2px 0 10px 0',
    lineHeight: '1.7'
}}>
    <div>
        {doc.title ? `${doc.title} ` : ''}{doc.specialty}
    </div>

    {doc.additional_specialty &&
        doc.additional_specialty !== doc.specialty && (
            <div style={{
                fontSize: '13px',
                color: '#1d4ed8',
                fontWeight: '600',
                marginTop: '3px'
            }}>
                التخصص الإضافي: {doc.additional_specialty}
            </div>
        )
    }
</div>

                            {doc.bio ? (() => {
                                const BioSection = () => {
                                    const [isExpanded, setIsExpanded] = useState(false);
                                    const truncatedStyle = {
                                        fontSize: '13px', color: '#0b0b0c', fontStyle: 'normal', lineHeight: '1.6em', margin: '5px 0',
                                        display: '-webkit-box', WebkitLineClamp: isExpanded ? 'unset' : '2', 
                                        WebkitBoxDirection: 'vertical', overflow: 'hidden', textOverflow: 'ellipsis',
                                        maxHeight: isExpanded ? 'none' : '3.2em', 
                                    };
                                    return (
                                        <div style={{ width: '100%', minHeight: '65px' }}>
                                            <p style={truncatedStyle}>"{doc.bio}"</p>
                                            {doc.bio.length > 50 && (
                                                <span
    role="button"
    tabIndex={0}
    onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsExpanded(!isExpanded);
    }}
    onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            setIsExpanded(!isExpanded);
        }
    }}
    style={{
        color: '#2563eb',
        cursor: 'pointer',
        fontSize: '12px',
        fontWeight: 'bold',
        display: 'block',
        margin: '0 auto'
    }}
>
    {isExpanded ? 'عرض أقل' : '... المزيد'}
</span>
                                            )}
                                        </div>
                                    );
                                };
                                return <BioSection />;
                            })() : <div style={{ height: '65px' }}></div>}

                            <p style={{ color: '#0e131a', fontWeight: '800', fontSize: '14px', margin: '10px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
    {/* أيقونة موقع عصرية واضحة وبحجم مخصص */}
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f10707" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
        <circle cx="12" cy="10" r="3"></circle>
    </svg>
    
    <span>{doc.city} - {doc.area}</span>
                                {doc.address && (
                                    <span style={{ color: '#0f0f0f', fontSize: '12px', marginRight: '6px' }}>
                                        ({doc.address.split(' ').filter(Boolean).slice(0, 3).join(' ')}...)
                                    </span>
                                )}
                            </p>

                            <div style={{
                                backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', 
                                borderRadius: '12px', padding: '6px 16px', margin: '6px 0',
                                display: 'inline-block', color: '#080c16', fontWeight: '800', fontSize: '14px'
                            }}>
                                قيمة الكشف: <span style={{ color: '#059669' }}>{doc.fee || '0'} ج.م</span>
                            </div>

                           {/* 🌟 الجديد: تقييم حقيقي مربوط بالسيرفر مع زر التقييم */}
<div style={{ 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: '8px', 
    margin: '6px 0 14px 0', 
    flexWrap: 'wrap' 
}}>
    <span style={{ color: '#f59e0b', fontSize: '15px', fontWeight: 'bold' }}>
        {'★'.repeat(Math.round(doc.rating || 5))}
        {'☆'.repeat(5 - Math.round(doc.rating || 5))}
    </span>

    <span style={{ color: '#0f172a', fontSize: '13px', fontWeight: '800' }}>
        ({doc.rating ? parseFloat(doc.rating).toFixed(1) : '5.0'})
    </span>

    <span style={{ color: '#64748b', fontSize: '12px' }}>
        [{doc.rating_count || 0} تقييم]
    </span>

    <button
        type="button"
        onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setRatingDoc(doc);
            setSelectedStars(5);
            setReviewComment('');
            setReviewerName(currentUser?.name || '');
        }}
        style={{
            background: '#e0f2fe',
            color: '#0369a1',
            border: 'none',
            borderRadius: '8px',
            padding: '4px 9px',
            fontSize: '11.5px',
            fontWeight: 'bold',
            cursor: 'pointer'
        }}
        title="اضغط لتقييم الطبيب وكتابة رأيك"
    >
        ✍️ قيّم
    </button>
</div>

                           {doc.is_suspended ? (
                                <div style={{ width: '100%' }}>
                                    <div style={{
                                        background: '#fffbeb',
                                        color: '#92400e',
                                        border: '1px solid #fde68a',
                                        borderRadius: '10px',
                                        padding: '8px 10px',
                                        fontSize: '12.5px',
                                        fontWeight: '800',
                                        marginBottom: '8px'
                                    }}>
                                        لا يمكن الحجز لهذا الدكتور من خلال الموقع الان
                                    </div>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            navigate(getAlternativeDoctorsUrl(doc));
                                        }}
                                        style={{
                                            background: '#2563eb',
                                            color: '#fff',
                                            border: 'none',
                                            padding: '10px 14px',
                                            borderRadius: '12px',
                                            width: '100%',
                                            fontWeight: '800',
                                            fontSize: '13px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {`عرض أطباء آخرين في تخصص ${doc.specialty}${doc.city && doc.area ? ` في ${doc.area}، ${doc.city}` : doc.city ? ` في ${doc.city}` : ''}`}
                                    </button>
                                </div>
                            ) : (
                                <button 
                                    type="button"
                                   type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleOpenBooking(doc);
                                }} 
                                    style={{ 
                                        background: '#0f172a', 
                                        color: '#fff', 
                                        border: 'none', 
                                        padding: '12px 18px', 
                                        borderRadius: '12px', 
                                        width: '100%', 
                                        fontWeight: '800', 
                                        fontSize: '14px',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.15)'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.background = '#1e293b'}
                                    onMouseOut={(e) => e.currentTarget.style.background = '#0f172a'}
                                >
                                   ⚡ حجز فوري مباشر
                                </button>
                            )}
                        </Link>
                    ))
                ) : (
                    <p style={{ fontSize: '18px', color: '#64748b', marginTop: '50px' }}>لا توجد نتائج مطابقة لبحثك.</p>
                )}
            </div>
            {/* 🌟 مكون اقتراح أطباء آخرين في نفس التخصص عند البحث باسم طبيب */}
            {searchTerm.trim() && filteredDoctors.length > 0 && (() => {
                const targetSpecialty = filteredDoctors[0]?.specialty;
                if (!targetSpecialty || !slugifyArabic(targetSpecialty)) return null;

                const sameSpecialtyDoctors = activeList.filter(d =>
                    d.is_active !== false &&
                    matchesDoctorSpecialty(d, targetSpecialty)
                );
                const otherDoctorsCount = sameSpecialtyDoctors.filter(
                    d => !filteredDoctors.some(fd => String(fd.id) === String(d.id))
                ).length;

                if (otherDoctorsCount === 0) return null;

                const targetCity = filteredDoctors[0]?.city || '';
                const sameCityCount = targetCity
                    ? sameSpecialtyDoctors.filter(
                        d => d.city === targetCity && !filteredDoctors.some(fd => String(fd.id) === String(d.id))
                      ).length
                    : 0;

                return (
                    <section
                        aria-label={`أطباء آخرون في تخصص ${targetSpecialty}`}
                        style={{
                            maxWidth: '1200px',
                            margin: '24px auto 10px',
                            padding: '22px 20px',
                            background: 'linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%)',
                            border: '1px solid #bfdbfe',
                            borderRadius: '20px',
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '16px',
                            boxShadow: '0 4px 14px rgba(37, 99, 235, 0.08)'
                        }}
                    >
                        <div style={{ flex: '1 1 260px', textAlign: 'right' }}>
                            <h3 style={{ margin: '0 0 6px', fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>
                                🩺 هل تبحث عن خيارات أخرى في تخصص {targetSpecialty}؟
                            </h3>
                            <p style={{ margin: 0, fontSize: '14px', color: '#475569', lineHeight: '1.7' }}>
                                يتوفر {otherDoctorsCount} طبيب آخر في نفس التخصص يمكنك مقارنة أسعار الكشف والمواعيد المتاحة معهم.
                            </p>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                            {sameCityCount > 0 && slugifyArabic(targetCity) && (
                                <Link
                                    to={`/doctors/${encodeURIComponent(slugifyArabic(targetSpecialty))}/${encodeURIComponent(slugifyArabic(targetCity))}`}
                                    onClick={() => {
                                        setSearchTerm('');
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    style={{
                                        background: '#ffffff',
                                        color: '#1d4ed8',
                                        border: '1.5px solid #2563eb',
                                        padding: '12px 18px',
                                        borderRadius: '12px',
                                        fontWeight: '800',
                                        fontSize: '14px',
                                        textDecoration: 'none',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px'
                                    }}
                                >
                                    <span>📍 أطباء {targetSpecialty} في {targetCity}</span>
                                </Link>
                            )}

                            <Link
                                to={`/doctors/${encodeURIComponent(slugifyArabic(targetSpecialty))}`}
                                onClick={() => {
                                    setSearchTerm('');
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                style={{
                                    background: '#1d4ed8',
                                    color: '#ffffff',
                                    border: 'none',
                                    padding: '12px 22px',
                                    borderRadius: '12px',
                                    fontWeight: '800',
                                    fontSize: '14px',
                                    textDecoration: 'none',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    boxShadow: '0 4px 12px rgba(29, 78, 216, 0.25)'
                                }}
                            >
                                <span>عرض كل أطباء {targetSpecialty} ({sameSpecialtyDoctors.length}) ←</span>
                            </Link>
                        </div>
                    </section>
                );
            })()}
            {/* نافذة الحجز السريعة التفاعلية */}
            {showModal && selectedDoc && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100, padding: '16px' }}>
                    <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '20px', width: '420px', maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 40px rgba(0,0,0,0.25)', border: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px', marginBottom: '14px' }}>
                            <div>
                                <h3 style={{ margin: '0 0 4px 0', fontSize: '17px', fontWeight: '800', color: '#0f172a' }}>حجز موعد مع د. {selectedDoc.name}</h3>
                                <span style={{ fontSize: '12px', color: '#059669', fontWeight: '700' }}>قيمة الكشف: {selectedDoc.fee} ج.م (تدفع بالعيادة)</span>
                            </div>
                            <button 
                                onClick={() => setShowModal(false)}
                                style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#94a3b8', padding: '4px' }}
                            >
                                ✕
                            </button>
                        </div>
                        
                      {/* 1. اختيار اليوم */}
<div style={{ marginBottom: '14px' }}>
    <label htmlFor="day-select" style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: bookingErrors.day ? '#dc2626' : '#334155', marginBottom: '6px' }}>
        📅 1. اختر يوم الكشف المتاح: <span style={{ color: '#dc2626', fontWeight: 900 }}>*</span>
    </label>
    <select 
        id="day-select"
        onChange={e => {
            setSelectedDay(e.target.value);
            setBookingErrors(prev => ({ ...prev, day: '', time: '', server: '' }));
        }} 
        value={selectedDay} 
        style={{
            ...inputStyle,
            background: bookingErrors.day ? '#fef2f2' : '#f8fafc',
            border: bookingErrors.day ? '2px solid #dc2626' : inputStyle.border,
            fontWeight: '600',
            fontSize: '13px'
        }}
    >
        <option value="">-- اضغط لاختيار اليوم المناسب --</option>
        {selectedDoc.availability ? selectedDoc.availability.split(' - ').map(slot => (
            <option key={slot} value={slot}>
                {slot.split(' ')[0]} ({getNextDateForDay(slot.split(' ')[0])}) | {slot}
            </option>
        )) : <option value="الأحد (5:00 مساءً إلى 7:00 مساءً)">الأحد (5:00 مساءً إلى 7:00 مساءً)</option>}
    </select>
    {bookingErrors.day && (
        <div style={{ color: '#dc2626', fontSize: '12px', fontWeight: 700, marginTop: '5px' }}>
            ⚠️ {bookingErrors.day}
        </div>
    )}
</div>

                        {/* 2. تقسيم أوتوماتيكي للساعات كل 15 دقيقة */}
                        {selectedDay && (
                            <div style={{
                                marginBottom: '16px',
                                background: bookingErrors.time ? '#fef2f2' : '#f8fafc',
                                padding: '14px',
                                borderRadius: '14px',
                                border: bookingErrors.time ? '2px solid #dc2626' : '1px solid #e2e8f0'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                    <label style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a' }}>
                                        ⏰ 2. اختر وقت الكشف (كل 15 دقيقة): <span style={{ color: '#dc2626', fontWeight: 900 }}>*</span>
                                    </label>
                                    {availableTimeSlots.length > 0 && (
                                        <span style={{ fontSize: '11px', color: '#059669', background: '#ecfdf5', padding: '2px 8px', borderRadius: '10px', fontWeight: 'bold' }}>
                                            {availableTimeSlots.length} موعد متاح
                                        </span>
                                    )}
                                </div>

                                {availableTimeSlots.length > 0 ? (
                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(3, 1fr)',
                                        gap: '8px',
                                        maxHeight: '160px',
                                        overflowY: 'auto',
                                        padding: '2px'
                                    }}>
                                        {availableTimeSlots.map((timeStr) => {
                                            const isSelected = selectedTime === timeStr;
                                            return (
                                                <button
                                                    key={timeStr}
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedTime(timeStr);
                                                        setBookingErrors(prev => ({ ...prev, time: '', server: '' }));
                                                    }}
                                                    style={{
                                                        padding: '10px 4px',
                                                        borderRadius: '10px',
                                                        border: isSelected ? '2px solid #059669' : '1px solid #cbd5e1',
                                                        background: isSelected ? '#059669' : '#ffffff',
                                                        color: isSelected ? '#ffffff' : '#1e293b',
                                                        fontWeight: isSelected ? '800' : '600',
                                                        fontSize: '12px',
                                                        cursor: 'pointer',
                                                        transition: 'all 0.15s ease',
                                                        textAlign: 'center',
                                                        boxShadow: isSelected ? '0 2px 8px rgba(5, 150, 105, 0.3)' : 'none'
                                                    }}
                                                >
                                                    {isSelected ? '✓ ' : ''}{timeStr}
                                                </button>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div style={{ textAlign: 'center', padding: '14px', background: '#fef2f2', borderRadius: '10px', border: '1px solid #fecaca' }}>
                                        <span style={{ fontSize: '12px', color: '#dc2626', fontWeight: 'bold' }}>
                                            ⚠️ عذراً، جميع مواعيد هذا اليوم محجوزة بالكامل! يرجى اختيار يوم آخر.
                                        </span>
                                    </div>
                                )}

                                {bookingErrors.time && (
                                    <div style={{ color: '#dc2626', fontSize: '12px', fontWeight: 700, marginTop: '8px' }}>
                                        ⚠️ {bookingErrors.time}
                                    </div>
                                )}
                                
                                {bookedSlotsList.length > 0 && (
                                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '8px', textAlign: 'center' }}>
                                        🔒 المواعيد المحجوزة مسبقاً تم استبعادها تلقائياً.
                                    </div>
                                )}
                            </div>
                        )}
                        
                        {/* 3. اسم المريض */}
                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: bookingErrors.name ? '#dc2626' : '#334155', marginBottom: '6px' }}>
                                👤 3. اسم المريض (ثنائي على الأقل): <span style={{ color: '#dc2626', fontWeight: 900 }}>*</span>
                            </label>
                            <input 
                                placeholder="مثال: أحمد محمد علي (اسمين على الأقل)" 
                                value={patientData.name}
                                onChange={e => {
                                    setPatientData({...patientData, name: e.target.value});
                                    if (bookingErrors.name || bookingErrors.server) {
                                        setBookingErrors(prev => ({ ...prev, name: '', server: '' }));
                                    }
                                }} 
                                style={{
                                    ...inputStyle,
                                    border: bookingErrors.name ? '2px solid #dc2626' : inputStyle.border,
                                    background: bookingErrors.name ? '#fef2f2' : '#ffffff'
                                }} 
                            />
                            {bookingErrors.name && (
                                <div style={{ color: '#dc2626', fontSize: '12px', fontWeight: 700, marginTop: '5px' }}>
                                    ⚠️ {bookingErrors.name}
                                </div>
                            )}
                        </div>
                        
                        {/* 4. رقم الموبايل */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: bookingErrors.mobile ? '#dc2626' : '#334155', marginBottom: '6px' }}>
                                📱 4. رقم الموبايل (11 رقم لتأكيد الحجز): <span style={{ color: '#dc2626', fontWeight: 900 }}>*</span>
                            </label>
                            <input 
                                type="tel"
                                inputMode="numeric"
                                maxLength={14}
                                placeholder="مثال: 01012345678" 
                                dir="ltr"
                                value={patientData.mobile}
                                onChange={e => {
                                    setPatientData({...patientData, mobile: e.target.value});
                                    if (bookingErrors.mobile || bookingErrors.server) {
                                        setBookingErrors(prev => ({ ...prev, mobile: '', server: '' }));
                                    }
                                }} 
                                style={{
                                    ...inputStyle,
                                    border: bookingErrors.mobile ? '2px solid #dc2626' : inputStyle.border,
                                    background: bookingErrors.mobile ? '#fef2f2' : '#ffffff'
                                }} 
                            />
                            {bookingErrors.mobile && (
                                <div style={{ color: '#dc2626', fontSize: '12px', fontWeight: 700, marginTop: '5px' }}>
                                    ⚠️ {bookingErrors.mobile}
                                </div>
                            )}
                        </div>

                        {bookingErrors.server && (
                            <div style={{
                                background: '#fef2f2',
                                border: '1.5px solid #dc2626',
                                color: '#b91c1c',
                                padding: '10px 12px',
                                borderRadius: '10px',
                                fontSize: '12.5px',
                                fontWeight: 700,
                                marginBottom: '12px'
                            }}>
                                ⚠️ {bookingErrors.server}
                            </div>
                        )}
                        
                        <button 
                            onClick={handleConfirm}
                            disabled={submittingBooking}
                            style={{ 
                                width: '100%', 
                                padding: '14px', 
                                background: submittingBooking ? '#64748b' : '#059669', 
                                color: '#fff', 
                                border: 'none', 
                                borderRadius: '12px', 
                                fontWeight: '800', 
                                fontSize: '15px', 
                                cursor: submittingBooking ? 'not-allowed' : 'pointer',
                                boxShadow: '0 4px 12px rgba(5, 150, 105, 0.25)',
                                transition: 'all 0.2s'
                            }}
                        >
                            {submittingBooking ? 'جاري تأكيد الموعد...' : 'تأكيد الحجز النهائي ✓'}
                        </button>
                        
                        <button onClick={() => { setShowModal(false); setBookingErrors({}); }} style={{ width: '100%', marginTop: '10px', color: '#64748b', border:'none', background:'none', cursor:'pointer', fontSize:'13px' }}>  إلغاء والعودة
                        </button>
                    </div>
                </div>
            )}
            {/* 🌟 مودال تقييم الطبيب */}
{ratingDoc && (
    <div
        onClick={() => setRatingDoc(null)}
        style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1200,
            padding: '16px',
            boxSizing: 'border-box'
        }}
    >
        <div
            onClick={(e) => e.stopPropagation()}
            style={{
                backgroundColor: '#fff',
                width: '420px',
                maxWidth: '100%',
                borderRadius: '20px',
                padding: '24px',
                boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
                direction: 'rtl'
            }}
        >

            {/* عنوان المودال */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid #e2e8f0',
                    paddingBottom: '12px',
                    marginBottom: '18px'
                }}
            >
                <div>
                    <h3
                        style={{
                            margin: 0,
                            fontSize: '19px',
                            fontWeight: '800',
                            color: '#0f172a'
                        }}
                    >
                        ⭐ تقييم الطبيب
                    </h3>

                    <p
                        style={{
                            margin: '5px 0 0',
                            fontSize: '13px',
                            color: '#64748b'
                        }}
                    >
                        د. {ratingDoc.name}
                    </p>
                </div>

                <button
                    onClick={() => setRatingDoc(null)}
                    style={{
                        background: 'none',
                        border: 'none',
                        fontSize: '22px',
                        cursor: 'pointer',
                        color: '#94a3b8'
                    }}
                >
                    ✕
                </button>
            </div>

            {/* اختيار النجوم */}
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>

                <p
                    style={{
                        marginBottom: '10px',
                        fontSize: '14px',
                        fontWeight: '700',
                        color: '#334155'
                    }}
                >
                    كيف تقيّم تجربتك مع الطبيب؟
                </p>

                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'center',
                        direction: 'ltr',
                        gap: '5px'
                    }}
                >
                    {[1, 2, 3, 4, 5].map(star => (
                        <button
                            key={star}
                            type="button"
                            onClick={() => setSelectedStars(star)}
                            style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '36px',
                                padding: '2px',
                                color: star <= selectedStars
                                    ? '#f59e0b'
                                    : '#cbd5e1',
                                transition: 'transform 0.15s'
                            }}
                            title={`${star} نجوم`}
                        >
                            ★
                        </button>
                    ))}
                </div>

                <div
                    style={{
                        marginTop: '4px',
                        fontSize: '13px',
                        fontWeight: '700',
                        color: '#f59e0b'
                    }}
                >
                    {selectedStars} من 5 نجوم
                </div>
            </div>

            {/* اسم المريض */}
            <div style={{ marginBottom: '14px' }}>
                <label
                    style={{
                        display: 'block',
                        marginBottom: '6px',
                        fontSize: '13px',
                        fontWeight: '700',
                        color: '#334155'
                    }}
                >
                    👤 اسمك
                </label>

                <input
                    type="text"
                    placeholder="اكتب اسمك"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '11px',
                        border: '1px solid #cbd5e1',
                        borderRadius: '10px',
                        boxSizing: 'border-box',
                        fontSize: '14px',
                        outline: 'none'
                    }}
                />
            </div>

            {/* التعليق */}
            <div style={{ marginBottom: '18px' }}>
                <label
                    style={{
                        display: 'block',
                        marginBottom: '6px',
                        fontSize: '13px',
                        fontWeight: '700',
                        color: '#334155'
                    }}
                >
                    💬 اكتب رأيك
                </label>

                <textarea
                    placeholder="اكتب تجربتك مع الطبيب..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={4}
                    style={{
                        width: '100%',
                        padding: '11px',
                        border: '1px solid #cbd5e1',
                        borderRadius: '10px',
                        boxSizing: 'border-box',
                        fontSize: '14px',
                        resize: 'vertical',
                        outline: 'none',
                        fontFamily: 'inherit'
                    }}
                />
            </div>

            {/* إرسال التقييم */}
            <button
                type="button"
                onClick={handleSendRating}
                disabled={submittingRating}
                style={{
                    width: '100%',
                    padding: '13px',
                    background: submittingRating ? '#94a3b8' : '#2563eb',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    fontWeight: '800',
                    fontSize: '15px',
                    cursor: submittingRating ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)'
                }}
            >
                {submittingRating ? '⏳ جارٍ إرسال التقييم...' : '⭐ إرسال التقييم'}
            </button>

            {/* إلغاء */}
            <button
                type="button"
                onClick={() => setRatingDoc(null)}
                style={{
                    width: '100%',
                    marginTop: '10px',
                    padding: '10px',
                    color: '#64748b',
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    fontSize: '13px'
                }}
            >
                إلغاء
            </button>

        </div>
    </div>
)}

 
{/* ==========================================
    دليل محلي لأطباء التخصص في المنطقة
    يظهر أسفل قائمة الأطباء
========================================== */}

{fSpecialty !== 'الكل' &&
 fCity !== 'الكل' &&
 fArea !== 'الكل' &&
 localAreaDoctors.length > 0 && (

    <section
        aria-label={`دليل أطباء ${fSpecialty} في ${fArea}`}
        style={{
            maxWidth: '1200px',
            margin: '20px auto',
            padding: '22px',
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '14px',
            lineHeight: '1.9',
            color: '#334155',
            boxSizing: 'border-box'
        }}
    >
        <h2 style={{
            fontSize: '22px',
            color: '#0f172a',
            fontWeight: '800',
            margin: '0 0 14px'
        }}>
            دليل أطباء {fSpecialty} في {fArea} - {fCity}
        </h2>

        <p style={{ margin: '0 0 14px' }}>
    تضم دكتور EG حاليًا
    {' '}{localAreaDoctors.length}{' '}
    {localAreaDoctors.length === 1
        ? 'طبيبًا واحدًا مسجلًا'
        : 'من الأطباء المسجلين'}
    {' '}في تخصص {fSpecialty}
    {' '}بمنطقة {fArea} في محافظة {fCity}.

    يمكنك تصفح ملفات الأطباء الموجودين في هذه الصفحة
    للتعرف على عناوين العيادات وأسعار الكشف
    والمواعيد المتاحة، واختيار الطبيب المناسب.
</p>


        <h3 style={{
            fontSize: '18px',
            color: '#1d4ed8',
            margin: '18px 0 10px'
        }}>
            الأطباء المسجلون في تخصص {fSpecialty} بمنطقة {fArea}
        </h3>

        <ul style={{
            paddingRight: '24px',
            margin: '0 0 18px',
            display: 'grid',
            gap: '8px'
        }}>
            {localAreaDoctors.map(doc => (
                <li key={doc.id}>
                    <Link
                        to={getDoctorUrl(doc)}
                        title={`عرض صفحة دكتور ${doc.name} في ${fArea}`}
                        style={{
                            color: '#1d4ed8',
                            fontWeight: '700',
                            textDecoration: 'none'
                        }}
                    >
                        دكتور {doc.name} - {doc.specialty}
                    </Link>

                  <span style={{
    color: '#64748b',
    fontSize: '14px'
}}>
    {' '}({fArea})
</span>
                </li>
            ))}
        </ul>


        {localClinicAddresses.length > 0 && (
            <>
                <h3 style={{
                    fontSize: '18px',
                    color: '#1d4ed8',
                    margin: '15px 0 10px'
                }}>
                    أماكن عيادات {fSpecialty} في {fArea}
                </h3>

                <p style={{ margin: '0 0 10px' }}>
                    من عناوين العيادات المسجلة على الموقع
                    في هذه المنطقة:
                </p>

                <ul style={{
                    paddingRight: '25px',
                    margin: '0 0 16px'
                }}>
                    {localClinicAddresses.map((address, index) => (
    <li key={index}>
        {address
            ? `${address.trim().split(/\s+/).slice(0, 2).join(' ')} ...`
            : 'العنوان التفصيلي متاح بعد إتمام الحجز'}
    </li>
))}
                </ul>
            </>
        )}

        <h3 style={{
            fontSize: '18px',
            color: '#1d4ed8',
            margin: '15px 0 10px'
        }}>
            كيف تختار أفضل دكتور {fSpecialty} في {fArea}؟
        </h3>

        <p style={{ margin: 0 }}>
            عند المقارنة بين الأطباء، يمكنك مراجعة
            المؤهلات والخبرة المتاحة في الملف الشخصي،
            وموقع العيادة وسعر الكشف والمواعيد المناسبة لك.
            اختيار الطبيب يعتمد على طبيعة الحالة
            والخبرة المطلوبة وليس على الموقع أو السعر فقط.
        </p>
    </section>
)}


{/* ==========================================
    معلومات طبية متخصصة لتحسين محتوى الصفحات
    تظهر أسفل قائمة الأطباء
========================================== */}

{fCity === 'الكل' && specialtyGuides[fSpecialty] && (
    <section
        aria-label={`معلومات عن تخصص ${fSpecialty}`}
        style={{
            maxWidth: '1200px',
            margin: '0 auto 20px',
            padding: '22px',
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '14px',
            lineHeight: '1.9',
            color: '#334155',
            boxSizing: 'border-box'
        }}
    >
        <div
            style={{
                display: 'grid',
                gridTemplateColumns:
                    'repeat(auto-fit, minmax(min(100%, 330px), 1fr))',
                gap: '28px',
                alignItems: 'start'
            }}
        >
            {/* العمود الأول: معلومات التخصص */}
            <div>
                <h2
                    style={{
                        color: '#0f172a',
                        fontSize: '22px',
                        fontWeight: '800',
                        margin: '0 0 12px'
                    }}
                >
                    {specialtyGuides[fSpecialty].title}
                </h2>

                <p style={{ margin: '0 0 15px' }}>
                    {specialtyGuides[fSpecialty].intro}
                </p>

                <h3
                    style={{
                        color: '#1d4ed8',
                        fontSize: '18px',
                        margin: '0 0 10px'
                    }}
                >
                    أبرز الحالات التي يتعامل معها التخصص
                </h3>

                <ul
                    style={{
                        paddingRight: '25px',
                        margin: '0 0 18px'
                    }}
                >
                    {specialtyGuides[fSpecialty].topics.map(
                        (topic, index) => (
                            <li key={index}>{topic}</li>
                        )
                    )}
                </ul>

                <h3
                    style={{
                        color: '#1d4ed8',
                        fontSize: '18px',
                        margin: '0 0 10px'
                    }}
                >
                    كيف تختار الطبيب المناسب؟
                </h3>

                <p style={{ margin: 0 }}>
                    {specialtyGuides[fSpecialty].advice}
                </p>
            </div>

            {/* العمود الثاني: أمراض العمود الفقري */}
            {fSpecialty === 'مخ وأعصاب' && (
                <div
                    style={{
                        background: '#f8fafc',
                        padding: '18px',
                        borderRadius: '14px',
                        border: '1px solid #dbeafe',
                        boxSizing: 'border-box'
                    }}
                >
                    <h2
                        style={{
                            color: '#0f172a',
                            fontSize: '21px',
                            fontWeight: '800',
                            margin: '0 0 12px'
                        }}
                    >
                        أمراض العمود الفقري والأعصاب
                    </h2>

                    <p style={{ margin: '0 0 12px' }}>
                        تشمل مشكلات العمود الفقري التي قد تحتاج
                        إلى تقييم لدى طبيب أو جراح متخصص
                        في العمود الفقري ما يلي:
                    </p>

                    <ul
                        style={{
                            paddingRight: '25px',
                            margin: '0 0 15px'
                        }}
                    >
                        {spineConditions.map((condition, index) => (
                            <li key={index}>{condition}</li>
                        ))}
                    </ul>

                    <h3
                        style={{
                            color: '#1d4ed8',
                            fontSize: '18px',
                            margin: '0 0 10px'
                        }}
                    >
                        طرق علاج أمراض العمود الفقري
                    </h3>

                    <p style={{ margin: 0, color: '#475569' }}>
                        يعتمد اختيار العلاج المناسب على
                        التشخيص والفحص الإكلينيكي ونتائج
                        الأشعة، وقد يشمل العلاج الدوائي
                        والعلاج الطبيعي أو التدخلات غير الجراحية،
                        وفي بعض الحالات التدخل الجراحي
                        عند وجود داعٍ طبي.
                    </p>
                </div>
            )}
        </div>
    </section>
)}

{/* ==================================================
    وصف SEO ديناميكي لصفحات دليل الأطباء
================================================== */}

{/* ==================================================
    محتوى SEO مخصص لصفحات التخصصات والمحافظات والمناطق
================================================== */}

{fSpecialty !== 'الكل' && (
    <section
        aria-label={`دليل أطباء ${fSpecialty}`}
        style={{
            maxWidth: '1200px',
            margin: '0 auto 24px',
            padding: '22px',
            background: '#ffffff',
            borderRadius: '14px',
            border: '1px solid #e2e8f0',
            color: '#475569',
            lineHeight: '1.9',
            fontSize: '15px',
            boxSizing: 'border-box'
        }}
    >
        <h2 style={{
            fontSize: '21px',
            fontWeight: '800',
            color: '#0f172a',
            margin: '0 0 12px'
        }}>
            {fArea !== 'الكل'
                ? `دليل دكاترة ${fSpecialty} في ${fArea}، ${fCity}`
                : fCity !== 'الكل'
                    ? `البحث عن دكتور ${fSpecialty} في ${fCity}`
                    : `دليل أطباء ${fSpecialty} في مصر`}
        </h2>

        {fCity === 'الكل' && (
            <p style={{ margin: '0 0 14px' }}>
                إذا كنت تبحث عن دكتور {fSpecialty} في مصر،
                يمكنك استخدام دليل دكتور EG للوصول إلى الأطباء
                المسجلين في مختلف المحافظات. اختر المحافظة التي
                تناسبك، ثم حدد المنطقة للاطلاع على الأطباء
                وبيانات العيادات ومعلومات الحجز المتاحة.
            </p>
        )}

        {fCity !== 'الكل' && fArea === 'الكل' && (
            <p style={{ margin: '0 0 14px' }}>
                هل تبحث عن دكتور {fSpecialty} في {fCity}؟
                تساعدك دكتور EG في استعراض الأطباء المسجلين
                في المحافظة، والتعرف على بيانات كل طبيب ومكان
                العيادة وسعر الكشف والمواعيد المتاحة.
                ويمكنك تضييق نطاق البحث باختيار المنطقة
                الأقرب إليك داخل {fCity}.
            </p>
        )}

        {fCity !== 'الكل' && fArea !== 'الكل' && (
            <p style={{ margin: '0 0 14px' }}>
                للوصول إلى دكتور {fSpecialty} في {fArea}،
                {fCity}، تصفح ملفات الأطباء الظاهرة في نتائج
                البحث. ستجد بيانات العيادات ومواقعها وأسعار
                الكشف والمواعيد المتاحة وفقًا للمعلومات
                المسجلة لدى كل طبيب. ويمكنك فتح الملف الشخصي
                للطبيب لمعرفة التفاصيل قبل الحجز.
            </p>
        )}

        {specialtyGuides[fSpecialty] && (
            <>
                <h3 style={{
                    fontSize: '18px',
                    color: '#1d4ed8',
                    margin: '18px 0 8px'
                }}>
                    ما الحالات التي يعالجها تخصص {fSpecialty}؟
                </h3>

                <p style={{ margin: '0 0 10px' }}>
                    {specialtyGuides[fSpecialty].intro}
                </p>

                <ul style={{
                    paddingRight: '24px',
                    margin: '0 0 14px'
                }}>
                    {specialtyGuides[fSpecialty].topics.map(
                        (topic, index) => (
                            <li key={index}>{topic}</li>
                        )
                    )}
                </ul>
            </>
        )}

        <h3 style={{
            fontSize: '18px',
            color: '#1d4ed8',
            margin: '18px 0 8px'
        }}>
            كيف تختار دكتور {fSpecialty} المناسب؟
        </h3>

        <p style={{ margin: '0 0 16px' }}>
            عند المقارنة بين أطباء {fSpecialty}،
            راجع المؤهلات والخبرة والتخصص الدقيق للطبيب،
            وتأكد من ملاءمة الخدمات التي يقدمها لاحتياجاتك.
            كما يمكنك مقارنة موقع العيادة وسعر الكشف
            والمواعيد المتاحة قبل اتخاذ قرار الحجز.
        </p>

        <h3 style={{
            fontSize: '18px',
            color: '#1d4ed8',
            margin: '18px 0 10px'
        }}>
            أسئلة شائعة عن أطباء {fSpecialty}
            {fCity !== 'الكل' ? ` في ${fCity}` : ' في مصر'}
            {fArea !== 'الكل' ? ` - ${fArea}` : ''}
        </h3>
<div style={{
            display: 'grid',
            gap: '10px'
        }}>
            {faqItems.map((item, idx) => (
                <details
                    key={idx}
                    style={{
                        padding: '12px 14px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '10px',
                        background: '#f8fafc'
                    }}
                >
                    <summary style={{
                        cursor: 'pointer',
                        fontWeight: '700',
                        color: '#0f172a'
                    }}>
                        {item.question}
                    </summary>

                    <p style={{ margin: '10px 0 0' }}>
                        {item.answer}
                    </p>
                </details>
            ))}
        </div>

        <p style={{
            margin: '16px 0 0',
            fontSize: '13px',
            color: '#64748b'
        }}>
            تعتمد بيانات الأطباء وأسعار الكشف ومواعيد العيادات
            على المعلومات المسجلة في ملفاتهم على دكتور EG،
            لذلك يُنصح بمراجعة ملف الطبيب قبل الحجز.
        </p>

    </section>
)}


        </main>
    );
}

export default SearchPage;