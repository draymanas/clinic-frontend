import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Calendar, Clock, MapPin, ShieldCheck, CheckCircle2, 
  Share2, ArrowRight, Camera, User, Phone, Stethoscope, 
  Award, HeartHandshake, Check, AlertCircle, MessageCircle
} from 'lucide-react';

// =========================================================
// دوال التقسيم الأوتوماتيكي للمواعيد كل 15 دقيقة وإدارة الحجوزات
// =========================================================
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
    startMin = 17 * 60; // 5:00 PM
    endMin = 19 * 60;   // 7:00 PM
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

const buildDoctorCanonicalPath = (doc, fallbackId) => {
  const docId = doc?.id || fallbackId;
  if (!docId) return '/search';
  const titlePart = doc?.title ? `${doc.title} ` : '';
  const rawText = `دكتور ${doc?.name || ''} ${titlePart}${doc?.specialty || ''}`.trim();
  const cleanSlug = rawText
    .replace(/[\/\#\?\&\\\:\*\"\'\<\>\|\(\)\,\.]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return cleanSlug ? `/dr/${docId}-${encodeURIComponent(cleanSlug)}` : `/dr/${docId}`;
};

export const DirectBooking = () => {
  // 1. كل الـ States الأصلية (مع القراءة الفورية من SSR إن تطابق رقم الطبيب)
  const [doctor, setDoctor] = useState(() => {
    try {
      if (typeof window !== 'undefined' && window.__INITIAL_DOCTOR__) {
        const pathPart = String(window.location.pathname || '').split('/dr/')[1] || '';
        const pathDocId = decodeURIComponent(pathPart).split('-')[0];
        if (pathDocId && String(window.__INITIAL_DOCTOR__.id) === String(pathDocId)) {
          return window.__INITIAL_DOCTOR__;
        }
      }
    } catch {}
    return null;
  });
  const [loading, setLoading] = useState(() => {
    try {
      if (typeof window !== 'undefined' && window.__INITIAL_DOCTOR__) {
        const pathPart = String(window.location.pathname || '').split('/dr/')[1] || '';
        const pathDocId = decodeURIComponent(pathPart).split('-')[0];
        if (pathDocId && String(window.__INITIAL_DOCTOR__.id) === String(pathDocId)) {
          return false;
        }
      }
    } catch {}
    return true;
  });
  const [showModal, setShowModal] = useState(false);
  const [showTicket, setShowTicket] = useState(false);
  const [patientData, setPatientData] = useState({ name: '', mobile: '' });
  const [bookingErrors, setBookingErrors] = useState({});
  const [selectedSlot, setSelectedSlot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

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
      errors.time = 'من فضلك اختر ساعة الكشف المناسبة من المواعيد المتاحة';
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

  // 🌟 حالات اختيار اليوم والساعة كل 15 دقيقة
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  const [bookedSlotsList, setBookedSlotsList] = useState([]);

  // 2. استخراج كود / معرف الطبيب من الرابط الذكي
  const params = useParams();
  const rawId = params.id || params.slugOrId || params.doctorCode || '';
  const id = String(rawId).split('-')[0]; // يستخرج 1255 حتى لو كان الرابط 1255-دكتور-فاطمة...

  const location = useLocation();
  const navigate = useNavigate();

// 🌟 توحيد الرابط عند الدخول من /d/:id أو من رابط قديم/معطوب على /dr/:id
  useEffect(() => {
    if (!doctor || !doctor.id || !doctor.name) return;
    const targetPath = buildDoctorCanonicalPath(doctor, id);

    if (location.pathname.startsWith('/d/')) {
      navigate(targetPath, { replace: true });
      return;
    }

    if (location.pathname.startsWith('/dr/') && String(doctor.id) === String(id)) {
      try {
        if (decodeURIComponent(location.pathname) !== decodeURIComponent(targetPath)) {
          window.history.replaceState(null, '', targetPath);
        }
      } catch {
        // تجاهل خطأ فك تشفير المسار غير الصالح
      }
    }
  }, [doctor, location.pathname, id, navigate]);

  // 3. جلب بيانات الطبيب من الـ API مع إعادة محاولة مرة واحدة دون بيانات مزيفة
useEffect(() => {
    if (!id) return;
    let isCancelled = false;
    const hasMatchingSsr =
      typeof window !== 'undefined' &&
      window.__INITIAL_DOCTOR__ &&
      String(window.__INITIAL_DOCTOR__.id) === String(id);
    if (!hasMatchingSsr) {
      setLoading(true);
      setDoctor(null);
    }
    const apiUrl = `https://clinic-api-ig3d.onrender.com/doctor-direct/${id}`;

    const fetchDoctor = (attempt = 1) => {
      axios.get(apiUrl, { timeout: 15000 })
        .then(res => {
          if (isCancelled) return;
          if (res.data && res.data.id && res.data.name) {
            setDoctor(res.data);
            setLoading(false);
          } else {
            setDoctor(null);
            setLoading(false);
          }
        })
        .catch(err => {
          if (isCancelled) return;
          if (attempt < 2) {
            setTimeout(() => fetchDoctor(attempt + 1), 2000);
          } else {
            console.warn('⚠️ تعذر جلب بيانات الطبيب من السيرفر:', err);
            setDoctor(null);
            setLoading(false);
          }
        });
    };

    fetchDoctor(1);
    return () => {
      isCancelled = true;
    };
  }, [id]);

  // 4. دالة حساب التاريخ الفعلي لليوم
// حساب أقرب تاريخ ليوم عمل الطبيب حسب توقيت مصر
const getNextDateForDay = (dayName) => {
  const days = {
    'الأحد': 0,
    'الاثنين': 1,
    'الثلاثاء': 2,
    'الأربعاء': 3,
    'الخميس': 4,
    'الجمعة': 5,
    'السبت': 6
  };

  const cleanDayName = (dayName || '')
    .replace('،', '')
    .trim();

  const targetDay = days[cleanDayName];

  if (targetDay === undefined) {
    console.error('اسم اليوم غير معروف:', dayName);
    return '';
  }

  // استخراج اليوم والشهر والسنة بتوقيت القاهرة بدقة
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());

  const values = {};
  parts.forEach(part => {
    if (part.type === 'year' ||
        part.type === 'month' ||
        part.type === 'day') {
      values[part.type] = Number(part.value);
    }
  });

  // حساب أيام الأسبوع باستخدام UTC دون التأثر بتوقيت الجهاز
  const date = new Date(Date.UTC(
    values.year,
    values.month - 1,
    values.day
  ));

  const currentDay = date.getUTCDay();

  const diff = (targetDay - currentDay + 7) % 7;

  date.setUTCDate(date.getUTCDate() + diff);

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, '0'),
    String(date.getUTCDate()).padStart(2, '0')
  ].join('-');
};

  // 🌟 تحديث قائمة الساعات كل 15 دقيقة فور تغيير اليوم واستبعاد المحجوز
  useEffect(() => {
    if (doctor && selectedDay) {
      const dayName = selectedDay.split(' ')[0];
      const actualDate = getNextDateForDay(dayName);
      const allSlots = generate15MinSlots(selectedDay);
      const booked = getBookedSlotsForDoctor(doctor.id || id, actualDate);
      
      setBookedSlotsList(booked);
      const freeSlots = allSlots.filter(slot => !booked.includes(slot));
      setAvailableTimeSlots(freeSlots);
      setSelectedTime('');
    } else {
      setAvailableTimeSlots([]);
      setBookedSlotsList([]);
      setSelectedTime('');
    }
  }, [doctor, selectedDay, id]);

    const [reviews, setReviews] = useState([]);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingStars, setRatingStars] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewerName, setReviewerName] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // حالات إعجاب الطبيب وردّه على التعليقات
  const [replyingReviewId, setReplyingReviewId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [savingReviewActionId, setSavingReviewActionId] = useState(null);

  const getLoggedInDoctorOwner = () => {
    try {
      const raw = localStorage.getItem('saved_user');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const targetDocId = doctor?.id || id;
      if (parsed?.role === 'doctor' && targetDocId && String(parsed.id) === String(targetDocId)) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  };

  const loggedInDoctor = getLoggedInDoctorOwner();
  const isDoctorOwner = Boolean(loggedInDoctor);

  const fetchDoctorReviews = () => {
    const targetDocId = doctor?.id || id;
    if (!targetDocId) return;
    fetch(`https://clinic-api-ig3d.onrender.com/api/doctor-reviews/${targetDocId}`)
      .then(r => r.json())
      .then(data => setReviews(Array.isArray(data) ? data : []))
      .catch(err => console.warn('Could not load reviews:', err));
  };

  // جلب مراجعات وتعليقات هذا الطبيب
  useEffect(() => {
    fetchDoctorReviews();
  }, [doctor, id]);

  const handleDoctorRating = async () => {
    setSubmittingReview(true);
    try {
      const res = await axios.post('https://clinic-api-ig3d.onrender.com/api/rate-doctor', {
        doctor_id: doctor?.id || id,
        rating: ratingStars,
        comment: reviewText,
        patient_name: reviewerName || 'مريض دكتور EG'
      });
      if (res.status === 200) {
        alert("✅ تم إرسال تقييمك ورأيك بنجاح!");
        setShowRatingModal(false);
        setReviewText('');
        fetchDoctorReviews();
      }
    } catch (e) {
      alert("❌ حدث خطأ أثناء إرسال التقييم");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleToggleReviewLike = async (reviewId) => {
    if (!loggedInDoctor?.token) {
      alert('يرجى تسجيل الخروج ثم إعادة تسجيل الدخول كطبيب لتفعيل صلاحية الإعجاب بالتعليقات.');
      return;
    }
    setSavingReviewActionId(reviewId);
    try {
      const res = await axios.post(
        `https://clinic-api-ig3d.onrender.com/api/doctor-reviews/${reviewId}/like`,
        {},
        { headers: { Authorization: `Bearer ${loggedInDoctor.token}` } }
      );
      if (res.data?.success && res.data?.review) {
        setReviews(prev => prev.map(r => (r.id === reviewId ? res.data.review : r)));
      }
    } catch (err) {
      const msg = err?.response?.data?.message || 'تعذر تسجيل الإعجاب، تأكد من تسجيل الدخول كطبيب';
      alert(`❌ ${msg}`);
    } finally {
      setSavingReviewActionId(null);
    }
  };

  const handleSaveReviewReply = async (reviewId, textOverride) => {
    if (!loggedInDoctor?.token) {
      alert('يرجى تسجيل الخروج ثم إعادة تسجيل الدخول كطبيب لتفعيل صلاحية الرد على المرضى.');
      return;
    }
    const finalReply = textOverride !== undefined ? textOverride : replyText.trim();
    if (textOverride === undefined && !finalReply) {
      alert('من فضلك اكتب الرد أولاً');
      return;
    }
    setSavingReviewActionId(reviewId);
    try {
      const res = await axios.post(
        `https://clinic-api-ig3d.onrender.com/api/doctor-reviews/${reviewId}/reply`,
        { reply: finalReply },
        { headers: { Authorization: `Bearer ${loggedInDoctor.token}` } }
      );
      if (res.data?.success && res.data?.review) {
        setReviews(prev => prev.map(r => (r.id === reviewId ? res.data.review : r)));
        setReplyingReviewId(null);
        setReplyText('');
      }
    } catch (err) {
      const msg = err?.response?.data?.message || 'تعذر حفظ الرد، تأكد من تسجيل الدخول كطبيب';
      alert(`❌ ${msg}`);
    } finally {
      setSavingReviewActionId(null);
    }
  };
// 5. تأكيد الحجز وإرسال البيانات للـ API
  const handleConfirmBooking = async () => {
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
    const fullSlotString = `${dayName} (${actualDate}) | الساعة: ${selectedTime}`;

    // حفظ الموعد كمحجوز فوراً لمنع ظهوره لباقي المرضى في الصفحتين
    saveBookedSlotForDoctor(doctor.id || id, actualDate, selectedTime);
    const patientFcmToken = localStorage.getItem('web_fcm_token');

    console.log(
      '📱 FCM Token المرسل مع الحجز:',
      patientFcmToken ? 'موجود ✅' : 'غير موجود ❌'
    );

    const bookingData = {
      doctor_id: doctor.id || id,
      doctor_name: doctor.name,
      patient_name: cleanName,
      mobile: cleanMobile,
      appointment_date: actualDate,
      appointment_time: selectedTime,
      price: doctor.fee,
      status: 'pending',
      fcm_token: patientFcmToken || localStorage.getItem('web_fcm_token') || null
    };

    console.log('📦 بيانات الحجز المرسلة إلى السيرفر:', {
      ...bookingData,
      fcm_token: bookingData.fcm_token
    });

    let serverRejected = false;
    setSubmitting(true);
    try {
      await axios.post(
        'https://clinic-api-ig3d.onrender.com/book-appointment',
        bookingData,
        { timeout: 7000 }
      );

      // 📊 إرسال حدث الحجز إلى Google Analytics
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'booking_completed', {
          booking_source: 'direct_booking'
        });

        console.log('✅ تم إرسال حدث الحجز إلى Google Analytics');
      }
    } catch (error) {
      const status = error?.response?.status;
      if (status === 400 || status === 403) {
        serverRejected = true;
        const serverMsg = error?.response?.data?.error || 'تعذر إتمام الحجز، يرجى مراجعة البيانات المدخلة.';
        setBookingErrors({ server: serverMsg });
      } else {
        console.warn('استجابة الحجز (تم الاعتماد وعرض التذكرة للمريض):', error);
      }
    } finally {
      setSubmitting(false);
      if (!serverRejected) {
        setSelectedSlot(fullSlotString);
        setShowModal(false);

        // 🌟 حفظ التذكرة بالمتغيرات الصحيحة الخاصة بـ DirectBooking
        const ticketObj = {
          patientName: cleanName,
          patientMobile: cleanMobile,
          doctorName: doctor?.name || doctorName,
          specialty: doctor?.specialty || specialty,
          slot: fullSlotString,
          address: doctor?.address || '',
          fee: doctor?.fee || '',
          doctorMobile: doctor?.mobile || ''
        };
        sessionStorage.setItem('active_ticket', JSON.stringify(ticketObj));
        window.dispatchEvent(new Event('storage_ticket'));
      }
    }
  };

  // مشاركة رابط الطبيب
  // مشاركة رابط الطبيب فائق الاختصار للتعليقات
  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shortShareUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2500);
    }
  };

  // =========================================================
  // بيانات الـ SEO والسكيما المنظمة
  // =========================================================
  const doctorName = doctor?.name || 'الطبيب';
  const specialty = doctor?.specialty || 'استشاري متخصص';
  const city = doctor?.city || '';
  const area = doctor?.area || '';
  const locationText = [area, city].filter(Boolean).join(' - ');

  const isSuspended = Boolean(doctor?.is_suspended);

  const toSeoLocationSlug = (text) =>
    String(text || '')
      .replace(/[\/\#\?\&\\\:\*\"\'\<\>\|\(\)\,\.]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');

  const altSpecSlug = toSeoLocationSlug(doctor?.specialty);
  const altCitySlug = toSeoLocationSlug(city);
  const altAreaSlug = toSeoLocationSlug(area);

  const alternativeDoctorsPath = altSpecSlug
    ? altCitySlug && altAreaSlug
      ? `/doctors/${encodeURIComponent(altSpecSlug)}/${encodeURIComponent(altCitySlug)}/${encodeURIComponent(altAreaSlug)}`
      : altCitySlug
        ? `/doctors/${encodeURIComponent(altSpecSlug)}/${encodeURIComponent(altCitySlug)}`
        : `/doctors/${encodeURIComponent(altSpecSlug)}`
    : '/search';

  const altLocationLabel = city && area
    ? `في ${area}، ${city}`
    : city
      ? `في ${city}`
      : '';

  const alternativeDoctorsLabel = `عرض أطباء آخرين في تخصص ${specialty}${altLocationLabel ? ` ${altLocationLabel}` : ''}`;

  const pageTitle = locationText
    ? `د. ${doctorName} | ${specialty} في ${locationText} | حجز موعد مباشر`
    : `د. ${doctorName} | ${specialty} | حجز موعد مباشر`;

  const pageDescription = locationText
    ? `احجز موعدك الآن مع د. ${doctorName}، ${specialty} في ${locationText}. مواعيد العيادة وسعر الكشف وحجز فوري عبر دكتور EG بدون رسوم إضافية.`
    : `احجز موعدك الآن مع د. ${doctorName}، ${specialty}. مواعيد العيادة وسعر الكشف وحجز فوري عبر دكتور EG بدون رسوم إضافية.`;

  // 🌟 1. رابط المشاركة فائق الاختصار للتعليقات وفيسبوك: /d/40
  const shortShareUrl = `https://www.doctoreg.online/d/${doctor?.id || id}`;
// 🌟 2. رابط الـ SEO الرسمي للطبيب
// يجب أن يطابق Sitemap و Redirect /d/:id حرفيًا
const seoRawText =
    `دكتور ${doctorName} ${doctor?.title ? `${doctor.title} ` : ''}${doctor?.specialty || ''}`.trim();

const seoSlug = seoRawText
    .replace(/[\/\#\?\&\\\:\*\"\'\<\>\|\(\)\,\.]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const canonicalUrl =
    `https://www.doctoreg.online/dr/${doctor?.id || id}${seoSlug ? `-${encodeURIComponent(seoSlug)}` : ''}`;
  const doctorSchema = {
    "@context": "https://schema.org",
    "@type": "Physician",
    "name": `د. ${doctorName}`,
    "medicalSpecialty": specialty,
    "url": canonicalUrl,
    ...(doctor?.image_url ? { "image": doctor.image_url } : {}),
    ...(doctor?.address ? {
      "address": {
        "@type": "PostalAddress",
        "streetAddress": doctor.address,
        ...(city ? { "addressLocality": city } : {}),
        "addressCountry": "EG"
      }
    }
    : {}),
    ...(doctor?.fee ? { "priceRange": `${doctor.fee} EGP` } : {})
  };

  // ==================================================
// Breadcrumb Schema لصفحة الطبيب
// ==================================================
const breadcrumbItems = [
    {
        "@type": "ListItem",
        "position": 1,
        "name": "الرئيسية",
        "item": "https://www.doctoreg.online/"
    },
    {
        "@type": "ListItem",
        "position": 2,
        "name": `أطباء ${specialty}`,
        "item": `https://www.doctoreg.online/doctors/${encodeURIComponent(
            specialty.trim().replace(/\s+/g, '-')
        )}`
    }
];

if (city) {
    breadcrumbItems.push({
        "@type": "ListItem",
        "position": breadcrumbItems.length + 1,
        "name": `أطباء ${specialty} في ${city}`,
        "item": `https://www.doctoreg.online/doctors/${encodeURIComponent(
            specialty.trim().replace(/\s+/g, '-')
        )}/${encodeURIComponent(
            city.trim().replace(/\s+/g, '-')
        )}`
    });
}

if (city && area) {
    breadcrumbItems.push({
        "@type": "ListItem",
        "position": breadcrumbItems.length + 1,
        "name": `أطباء ${specialty} في ${area}`,
        "item": `https://www.doctoreg.online/doctors/${encodeURIComponent(
            specialty.trim().replace(/\s+/g, '-')
        )}/${encodeURIComponent(
            city.trim().replace(/\s+/g, '-')
        )}/${encodeURIComponent(
            area.trim().replace(/\s+/g, '-')
        )}`
    });
}

breadcrumbItems.push({
    "@type": "ListItem",
    "position": breadcrumbItems.length + 1,
    "name": `د. ${doctorName}`,
    "item": canonicalUrl
});

const doctorBreadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbItems
};

  // قائمة مواعيد العمل من الحقل المتاح
  const slotsList = doctor?.availability
    ? doctor.availability.split(' - ').map((s) => s.trim()).filter(Boolean)
    : [];

 // تحديث العنوان ووسوم الـ SEO في الرأس ديناميكياً
  useEffect(() => {
    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!loading && !doctor) {
      if (!robotsMeta) {
        robotsMeta = document.createElement('meta');
        robotsMeta.setAttribute('name', 'robots');
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.setAttribute('content', 'noindex, nofollow');
      return;
    }

    if (doctor) {
      if (robotsMeta) {
        robotsMeta.setAttribute('content', 'index, follow');
      }
      document.title = pageTitle;
      
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', pageDescription);

// تحديث بيانات المشاركة Open Graph وTwitter لكل طبيب
const doctorImage =
  doctor.image_url ||
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=600&auto=format&fit=crop&q=80';

const setMetaTag = (selector, attribute, key, content) => {
  let tag = document.querySelector(selector);

  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }

  tag.setAttribute('content', content);
};

setMetaTag('meta[property="og:title"]', 'property', 'og:title', pageTitle);
setMetaTag('meta[property="og:description"]', 'property', 'og:description', pageDescription);
setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
setMetaTag('meta[property="og:type"]', 'property', 'og:type', 'profile');
setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', 'دكتور EG');
setMetaTag('meta[property="og:image"]', 'property', 'og:image', doctorImage);
setMetaTag('meta[property="og:image:alt"]', 'property', 'og:image:alt', `د. ${doctorName}`);

setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', pageTitle);
setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', pageDescription);
setMetaTag('meta[name="twitter:url"]', 'name', 'twitter:url', canonicalUrl);
setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', doctorImage);

        // 👇👇 أضف هذا الجزء الجديد هنا (إضافة فقط) 👇👇
      // 🌟 تثبيت رابط Canonical الكامل لجوجل
      let canonicalTag = document.querySelector('link[rel="canonical"]');
      if (!canonicalTag) {
        canonicalTag = document.createElement('link');
        canonicalTag.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalTag);
      }
      canonicalTag.setAttribute('href', canonicalUrl);
      const scriptId = 'doctor-jsonld-schema';
      let scriptTag = document.getElementById(scriptId);
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = scriptId;
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }
      scriptTag.text = JSON.stringify(doctorSchema);
        // 🌟 Breadcrumb Schema
const breadcrumbScriptId = 'doctor-breadcrumb-jsonld';
let breadcrumbScript = document.getElementById(breadcrumbScriptId);

if (!breadcrumbScript) {
    breadcrumbScript = document.createElement('script');
    breadcrumbScript.id = breadcrumbScriptId;
    breadcrumbScript.type = 'application/ld+json';
    document.head.appendChild(breadcrumbScript);
}

breadcrumbScript.text = JSON.stringify(doctorBreadcrumbSchema);
    }
  }, [doctor, pageTitle, pageDescription, canonicalUrl]);

  // =========================================================
  // تنسيقات CSS مضمنة ذاتياً لضمان المظهر حتى بدون Tailwind
  // =========================================================
  const embeddedStyles = `
    .doc-page-container {
      font-family: 'Cairo', system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      direction: rtl;
      text-align: right;
      background-color: #f8fafc;
      min-height: 100vh;
      color: #1e293b;
      line-height: 1.6;
      box-sizing: border-box;
      padding-bottom: 80px;
    }
    .doc-page-container * {
      box-sizing: border-box;
    }
    .doc-header-nav {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid #e2e8f0;
      padding: 14px 20px;
      position: sticky;
      top: 0;
      z-index: 40;
    }
    .doc-header-inner {
      max-width: 1140px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .doc-brand-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      text-decoration: none;
      color: #0f172a;
      font-weight: 800;
      font-size: 18px;
    }
    .doc-brand-icon {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: #0f172a;
      color: #38bdf8;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .doc-content-wrapper {
      max-width: 1140px;
      margin: 24px auto;
      padding: 0 16px;
    }
    .doc-grid-layout {
      display: grid;
      grid-template-columns: 1fr;
      gap: 24px;
    }
    @media (min-width: 992px) {
      .doc-grid-layout {
        grid-template-columns: 1fr 370px;
      }
    }
    .doc-card {
      background: #ffffff;
      border-radius: 24px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
      padding: 24px;
      margin-bottom: 20px;
    }
    .doc-hero-section {
      display: flex;
      flex-direction: column;
      gap: 20px;
      align-items: center;
      text-align: center;
    }
    @media (min-width: 640px) {
      .doc-hero-section {
        flex-direction: row;
        align-items: flex-start;
        text-align: right;
      }
    }
    .doc-avatar-container {
      position: relative;
      flex-shrink: 0;
    }
    .doc-avatar-img {
      width: 120px;
      height: 120px;
      border-radius: 20px;
      object-fit: cover;
      border: 3px solid #f1f5f9;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
      display: block;
    }
    .doc-verified-badge {
      position: absolute;
      bottom: -6px;
      left: -6px;
      background: #059669;
      color: #ffffff;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 2px solid #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 6px rgba(0,0,0,0.15);
    }
    .doc-title {
      margin: 0 0 6px 0;
      font-size: 24px;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.5px;
    }
    .doc-specialty-tag {
      font-size: 15px;
      font-weight: 700;
      color: #2563eb;
      margin: 0 0 10px 0;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .doc-meta-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      font-size: 13px;
      color: #64748b;
      margin-bottom: 12px;
    }
    .doc-meta-item {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .doc-address-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 10px 14px;
      font-size: 13px;
      color: #334155;
      margin-top: 10px;
      display: inline-block;
      line-height: 1.8;
    }
    .doc-stats-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid #f1f5f9;
    }
    @media (min-width: 640px) {
      .doc-stats-grid {
        grid-template-columns: repeat(4, 1fr);
      }
    }
    .doc-stat-pill {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 12px;
      text-align: center;
    }
    .doc-stat-label {
      font-size: 11px;
      color: #64748b;
      display: block;
      margin-bottom: 4px;
    }
    .doc-stat-val {
      font-size: 16px;
      font-weight: 800;
      color: #0f172a;
    }
    .doc-slots-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
      margin-top: 16px;
    }
    @media (min-width: 640px) {
      .doc-slots-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    .doc-slot-card {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 16px;
      padding: 14px 16px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      transition: all 0.2s ease;
    }
    .doc-slot-card:hover {
      background: #ffffff;
      border-color: #2563eb;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.08);
      transform: translateY(-1px);
    }
    .doc-slot-card.selected {
      background: #eff6ff;
      border-color: #2563eb;
      box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.2);
    }
    .doc-slot-text {
      font-weight: 700;
      font-size: 13px;
      color: #0f172a;
      display: block;
      margin-bottom: 3px;
    }
    .doc-slot-date {
      font-size: 11px;
      color: #64748b;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .doc-select-btn {
      background: #ffffff;
      color: #0f172a;
      border: 1px solid #cbd5e1;
      padding: 6px 14px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 700;
      transition: all 0.2s;
    }
    .doc-slot-card:hover .doc-select-btn {
      background: #0f172a;
      color: #ffffff;
      border-color: #0f172a;
    }
    .doc-booking-sidebar {
      position: sticky;
      top: 90px;
    }
    .doc-price-box {
      text-align: center;
      padding-bottom: 18px;
      border-bottom: 1px solid #f1f5f9;
      margin-bottom: 18px;
    }
    .doc-price-number {
      font-size: 34px;
      font-weight: 900;
      color: #0f172a;
      line-height: 1;
      display: inline-block;
    }
    .doc-price-currency {
      font-size: 15px;
      font-weight: 700;
      color: #64748b;
      margin-right: 6px;
    }
    .doc-guarantee-pill {
      background: #ecfdf5;
      color: #065f46;
      border: 1px solid #a7f3d0;
      font-size: 12px;
      font-weight: 700;
      padding: 4px 12px;
      border-radius: 30px;
      display: inline-block;
      margin-top: 8px;
    }
    .doc-btn-main {
      width: 100%;
      background: #0f172a;
      color: #ffffff;
      border: none;
      padding: 16px 20px;
      border-radius: 16px;
      font-size: 16px;
      font-weight: 800;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      transition: all 0.2s;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.15);
    }
    .doc-btn-main:hover {
      background: #1e293b;
      transform: translateY(-1px);
    }
    .doc-btn-main:active {
      transform: scale(0.98);
    }
    .doc-official-notice {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 12px 14px;
      font-size: 12px;
      color: #475569;
      margin-top: 14px;
      text-align: center;
      line-height: 1.5;
    }
    .doc-trust-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      margin-bottom: 12px;
      font-size: 13px;
      color: #334155;
    }
    .doc-trust-icon {
      color: #059669;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .doc-modal-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(15, 23, 42, 0.7);
      backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 9999;
    }
    .doc-modal-content {
      background: #ffffff;
      border-radius: 24px;
      max-width: 440px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      padding: 24px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.25);
      border: 1px solid #f1f5f9;
      animation: docFadeIn 0.2s ease-out;
    }
    @keyframes docFadeIn {
      from { opacity: 0; transform: scale(0.96); }
      to { opacity: 1; transform: scale(1); }
    }
    .doc-form-label {
      display: block;
      font-size: 13px;
      font-weight: 700;
      color: #334155;
      margin-bottom: 6px;
    }
    .doc-form-input, .doc-form-select {
      width: 100%;
      padding: 12px 14px;
      border-radius: 12px;
      border: 1.5px solid #cbd5e1;
      font-size: 14px;
      font-family: inherit;
      color: #0f172a;
      background: #ffffff;
      margin-bottom: 14px;
      transition: border-color 0.2s;
    }
    .doc-form-input:focus, .doc-form-select:focus {
      outline: none;
      border-color: #0f172a;
    }
    .doc-ticket-card {
      background: #ffffff;
      border-radius: 24px;
      max-width: 440px;
      width: 100%;
      padding: 28px;
      box-shadow: 0 25px 50px rgba(0,0,0,0.3);
      border: 2px solid #e2e8f0;
      position: relative;
    }
    .doc-ticket-header {
      text-align: center;
      padding-bottom: 16px;
      border-bottom: 2px dashed #cbd5e1;
      margin-bottom: 16px;
    }
    .doc-ticket-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #f1f5f9;
      font-size: 13px;
    }
    .doc-ticket-label {
      color: #64748b;
    }
    .doc-ticket-val {
      font-weight: 700;
      color: #0f172a;
    }
    .doc-ticket-price-box {
      background: #fffbeb;
      border-right: 4px solid #f59e0b;
      border-radius: 10px;
      padding: 12px;
      margin: 16px 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .doc-screenshot-tip {
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 12px;
      padding: 10px;
      font-size: 12px;
      color: #166534;
      font-weight: 700;
      text-align: center;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }
  `;

  // شاشة التحميل (Loading Skeleton)
  if (loading) {
    return (
      <div className="doc-page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
        <style>{embeddedStyles}</style>
        <div style={{ textAlign: 'center', background: '#fff', padding: '40px', borderRadius: '24px', border: '1px solid #e2e8f0', maxWidth: '400px', width: '90%' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '4px solid #e2e8f0', borderTopColor: '#0f172a', margin: '0 auto 16px auto', animation: 'spin 1s infinite linear' }} />
          <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 800 }}>جاري استرجاع بيانات العيادة...</h3>
          <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>يتم الاتصال بقاعدة البيانات لتهيئة ملف الحجز الرسمي</p>
        </div>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

// شاشة الخطأ إذا لم يتم العثور على الطبيب أو تعذر السيرفر مؤقتاً
  if (!doctor) {
    return (
      <div className="doc-page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
        <style>{embeddedStyles}</style>
        <div style={{ textAlign: 'center', background: '#fff', padding: '40px', borderRadius: '24px', border: '1px solid #e2e8f0', maxWidth: '440px', width: '90%' }}>
          <AlertCircle style={{ width: '48px', height: '48px', color: '#f59e0b', margin: '0 auto 16px auto' }} />
          <h2 style={{ fontSize: '20px', fontWeight: 800, margin: '0 0 10px 0' }}>تعذر تحميل بيانات الطبيب مؤقتاً</h2>
          <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '20px' }}>
            قد يكون الخادم قيد التنشيط أو الرابط غير مكتمل. يمكنك إعادة المحاولة أو تصفح دليل الأطباء.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="doc-btn-main"
            style={{ marginBottom: '10px', background: '#059669' }}
          >
            🔄 إعادة المحاولة الآن
          </button>
          <Link to="/search" className="doc-btn-main" style={{ textDecoration: 'none', marginBottom: '10px' }}>
            تصفح دليل الأطباء
          </Link>
          <Link
            to="/dr/دكتور-ايمن-عجيب-استشاري-مخ-وأعصاب-وعمود-فقري"
            style={{ display: 'inline-block', marginTop: '8px', fontSize: '13px', color: '#2563eb', fontWeight: 700, textDecoration: 'none' }}
          >
            أو احجز في عيادات د. أيمن عجيب ←
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="doc-page-container">
      <style>{embeddedStyles}</style>

      {/* الهيدر وشريط التنقل الرسمي للمنصة */}
      <header className="doc-header-nav">
        <div className="doc-header-inner">
          <Link to="/" className="doc-brand-badge">
            <div className="doc-brand-icon">
              <Stethoscope size={20} />
            </div>
            <span>دكتور <span style={{ color: '#2563eb', fontWeight: 400 }}>| الحجز الرسمي</span></span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button 
              onClick={handleShare}
              style={{
                background: '#f1f5f9',
                border: '1px solid #cbd5e1',
                padding: '8px 14px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#334155',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Share2 size={14} />
              <span>{copiedUrl ? 'تم نسخ الرابط!' : 'مشاركة'}</span>
            </button>

            <Link 
              to="/search" 
              style={{
                textDecoration: 'none',
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                padding: '8px 14px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#475569'
              }}
            >
              دليل الأطباء
            </Link>
          </div>
        </div>
      </header>

      {/* حاوية الصفحة الرئيسية */}
      <main className="doc-content-wrapper">
        
{/* ==================================================
    Breadcrumb مرئي + Internal Links لصفحة الطبيب
================================================== */}

<nav
    aria-label="مسار التصفح"
    style={{
        maxWidth: '1200px',
        margin: '0 auto 18px',
        padding: '10px 14px',
        fontSize: '14px',
        lineHeight: '1.8',
        direction: 'rtl'
    }}
>
    <Link
        to="/"
        style={{
            color: '#2563eb',
            textDecoration: 'none',
            fontWeight: '700'
        }}
    >
        الرئيسية
    </Link>

    <span style={{ margin: '0 8px', color: '#94a3b8' }}>
        ←
    </span>

    <Link
        to={`/doctors/${encodeURIComponent(
            specialty.trim().replace(/\s+/g, '-')
        )}`}
        style={{
            color: '#2563eb',
            textDecoration: 'none',
            fontWeight: '700'
        }}
    >
        أطباء {specialty}
    </Link>

    {city && (
        <>
            <span style={{ margin: '0 8px', color: '#94a3b8' }}>
                ←
            </span>

            <Link
                to={`/doctors/${encodeURIComponent(
                    specialty.trim().replace(/\s+/g, '-')
                )}/${encodeURIComponent(
                    city.trim().replace(/\s+/g, '-')
                )}`}
                style={{
                    color: '#2563eb',
                    textDecoration: 'none',
                    fontWeight: '700'
                }}
            >
                {specialty} في {city}
            </Link>
        </>
    )}

    {city && area && (
        <>
            <span style={{ margin: '0 8px', color: '#94a3b8' }}>
                ←
            </span>

            <Link
                to={`/doctors/${encodeURIComponent(
                    specialty.trim().replace(/\s+/g, '-')
                )}/${encodeURIComponent(
                    city.trim().replace(/\s+/g, '-')
                )}/${encodeURIComponent(
                    area.trim().replace(/\s+/g, '-')
                )}`}
                style={{
                    color: '#2563eb',
                    textDecoration: 'none',
                    fontWeight: '700'
                }}
            >
                {specialty} في {area}
            </Link>
        </>
    )}

    <span style={{ margin: '0 8px', color: '#94a3b8' }}>
        ←
    </span>

    <span
        aria-current="page"
        style={{
            color: '#475569',
            fontWeight: '700'
        }}
    >
        د. {doctorName}
    </span>
</nav>

        {/* شريط الإشعار الرسمي */}
        <div style={{
          background: '#ffffff',
          borderRadius: '18px',
          border: '1px solid #e2e8f0',
          padding: '12px 18px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: 700, color: '#334155' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
            <span>بوابة الحجز المعتمدة رسمياً لدكتور {doctorName} • نقابة الأطباء المصرية</span>
          </div>

          <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
            تأكيد مباشر وفوري في سجل العيادة
          </span>
        </div>

        {/* شبكة الـ Bento Grid */}
        <div className="doc-grid-layout">
          
          {/* العمود الأيمن الكبير */}
          <div>
            
            {/* بطاقة هيرو الطبيب */}
            <div className="doc-card">
              <div className="doc-hero-section">
                
                <div className="doc-avatar-container">
                  <img
                    src={doctor.image_url || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80'}
                    alt={`د. ${doctorName}`}
                    className="doc-avatar-img"
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '8px 0', flexWrap: 'wrap' }}>
                    <span style={{ color: '#f59e0b', fontSize: '16px', fontWeight: 'bold' }}>
                      {'★'.repeat(Math.round(doctor.rating || 5))}
                      {'☆'.repeat(5 - Math.round(doctor.rating || 5))}
                    </span>
                    <span style={{ fontWeight: '800', color: '#0f172a', fontSize: '14px' }}>
                      {doctor.rating ? parseFloat(doctor.rating).toFixed(1) : '5.0'}
                    </span>
                    <span style={{ color: '#64748b', fontSize: '12.5px' }}>
                      ({doctor.rating_count || reviews.length || 0} تقييم)
                    </span>
                    <button
                      onClick={() => setShowRatingModal(true)}
                      style={{
                        background: '#fef3c7',
                        color: '#92400e',
                        border: '1px solid #fde68a',
                        borderRadius: '8px',
                        padding: '4px 10px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        cursor: 'pointer'
                      }}
                    >
                      ✍️ أضف تقييمك
                    </button>
                  </div>
                  <div className="doc-verified-badge" title="طبيب معتمد وموثق">
                    <Check size={16} strokeWidth={3} />
                  </div>
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px', justifyContent: 'inherit' }}>
                    <h1 className="doc-title">د. {doctorName}</h1>
                    <span style={{
                      background: '#eff6ff',
                      color: '#1d4ed8',
                      border: '1px solid #bfdbfe',
                      padding: '2px 10px',
                      borderRadius: '20px',
                      fontSize: '11px',
                      fontWeight: 700
                    }}>
                      عضو نقابة الأطباء
                    </span>
                  </div>

                 <div className="doc-specialty-tag">
    <Stethoscope size={16} />
    <span>{doctor.title ? `${doctor.title} ${specialty}` : specialty}</span>
</div>

                  {/* 🌟 مربع النبذة التعريفية والخبرات المهنية (Bio) لإبراز إمكانيات الطبيب */}
                  {doctor.bio && (
                    <div style={{
                      backgroundColor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRight: '4px solid #2563eb',
                      borderRadius: '14px',
                      padding: '12px 16px',
                      margin: '12px 0 14px 0',
                      textAlign: 'right',
                      boxShadow: '0 2px 5px rgba(0, 0, 0, 0.02)'
                    }}>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '6px', 
                        marginBottom: '6px', 
                        color: '#0f172a', 
                        fontWeight: 800, 
                        fontSize: '13px' 
                      }}>
                        <Award size={16} color="#2563eb" />
                        <span>نبذة عن الطبيب والمؤهلات والخبرات:</span>
                      </div>
                      <p style={{ 
                        margin: 0, 
                        fontSize: '13.5px', 
                        color: '#475569', 
                        lineHeight: '1.7', 
                        whiteSpace: 'pre-line',
                        fontWeight: '500'
                      }}>
                        "{doctor.bio}"
                      </p>
                    </div>
                  )}

                  {locationText && (
                    <div className="doc-meta-row" style={{ justifyContent: 'inherit' }}>
                      <div className="doc-meta-item">
                        <MapPin size={18} color="#2468c7" />
                        <span>{locationText}</span>
                      </div>
                    <div className="doc-meta-item">
                   <Award size={18} color="#059669" />
                    <span>طبيب {doctor.title || 'استشاري'} مرخص</span>
                    </div>
                    </div>
                  )}

                  {/* 🌟 إخفاء العنوان بالتفصيل وإظهار أول 3 كلمات فقط */}
                  {doctor.address && (
                    <div className="doc-address-box">
                      <strong style={{ color: '#031236', fontSize: '16px' }}>عنوان العيادة: </strong>
                      <span>{doctor.address.trim().split(/\s+/).filter(Boolean).slice(0, 3).join(' ')}... </span>
                      <span style={{ color: '#d97706', fontWeight: 700, fontSize: '12px' }}>
                        (لمعرفة العنوان بالتفصيل يجب إتمام الحجز)
                      </span>
                    </div>
                  )}
                </div>

              </div>

              {/* بلاطات الـ Bento الإحصائية */}
              <div className="doc-stats-grid">
                <div className="doc-stat-pill">
                  <span className="doc-stat-label">سعر الكشف</span>
                  <span className="doc-stat-val" style={{ color: '#0f172a' }}>{doctor.fee} ج.م</span>
                </div>

                <div className="doc-stat-pill">
                  <span className="doc-stat-label">مكان الدفع</span>
                  <span className="doc-stat-val" style={{ fontSize: '13px', color: '#334155' }}>في العيادة نقداً</span>
                </div>

               <div className="doc-stat-pill">
                  <span className="doc-stat-label">حالة الحجز</span>
                  <span className="doc-stat-val" style={{ fontSize: '13px', color: isSuspended ? '#b45309' : '#059669' }}>
                    {isSuspended ? 'معلق مؤقتاً' : 'تأكيد فوري'}
                  </span>
                </div>

                <div className="doc-stat-pill">
                  <span className="doc-stat-label">رسوم المنصة</span>
                  <span className="doc-stat-val" style={{ fontSize: '13px', color: '#2563eb' }}>مجاناً 100%</span>
                </div>
              </div>
            </div>

           {/* بطاقة جدول مواعيد العيادة أو تنبيه التعليق */}
            <div className="doc-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '14px', marginBottom: '16px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', color: '#0f172a' }}>
                  <Calendar size={18} color={isSuspended ? '#d97706' : '#2563eb'} />
                  <span>{isSuspended ? 'حالة الحجز والمواعيد' : 'جدول مواعيد وفترات عمل العيادة'}</span>
                </h3>
                {!isSuspended && (
                  <span style={{ fontSize: '16px', color: '#0d62da' }}>اختر موعدك المفضل</span>
                )}
              </div>

              {isSuspended ? (
                <div style={{
                  background: '#fffbeb',
                  border: '1px solid #fde68a',
                  borderRadius: '14px',
                  padding: '22px 18px',
                  textAlign: 'center'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    color: '#92400e',
                    fontWeight: 800,
                    fontSize: '16px',
                    marginBottom: '14px'
                  }}>
                    <AlertCircle size={20} color="#d97706" />
                    <span>لا يمكن الحجز لهذا الدكتور من خلال الموقع الان</span>
                  </div>

                  <Link
                    to={alternativeDoctorsPath}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      background: '#2563eb',
                      color: '#ffffff',
                      padding: '12px 20px',
                      borderRadius: '12px',
                      fontWeight: 800,
                      fontSize: '14px',
                      textDecoration: 'none',
                      boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)'
                    }}
                  >
                    <Stethoscope size={17} />
                    <span>{alternativeDoctorsLabel}</span>
                  </Link>
                </div>
              ) : slotsList.length > 0 ? (
                <div className="doc-slots-grid">
                  {slotsList.map((slot, idx) => {
                    const dayPart = slot.split(' ')[0];
                    const nextDateStr = getNextDateForDay(dayPart);
                    const isSelected = selectedDay === slot;

                    return (
                      <div
                        key={idx}
                        className={`doc-slot-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          setBookingErrors({});
                          setSelectedDay(slot);
                          setShowModal(true);
                        }}
                      >
                        <div>
                          <span className="doc-slot-text">{slot}</span>
                          <span className="doc-slot-date">
                            <Clock size={12} color="#23272c" />
                            <span>الموعد القادم: <strong>{nextDateStr}</strong></span>
                          </span>
                        </div>

                        <button className="doc-select-btn">
                          {isSelected ? 'تم الاختيار' : 'احجز الآن'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ padding: '20px', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>
                  مواعيد العيادة يتم تأكيدها مباشرة عند الضغط على زر الحجز أدناه.
                </div>
              )}
            </div>

{/* العمود الجانبي المتحرك طبيعياً مع السكرول */}
          <div style={{ position: 'relative', alignSelf: 'flex-start' }}>
            <div className="doc-booking-sidebar" style={{ position: 'static', top: 'auto' }}>
              <div className="doc-card" style={{ padding: '28px' }}>
                
                {/* السعر والدفع */}
                <div className="doc-price-box">
                  <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                    قيمة كشف العيادة
                  </span>
                  <div>
                    <span className="doc-price-number">{doctor.fee}</span>
                    <span className="doc-price-currency">جنيه مصري</span>
                  </div>
                  <div className="doc-guarantee-pill">
                    الدفع بالكامل عند الحضور للعيادة
                  </div>
                </div>

                {isSuspended ? (
                  <div style={{
                    background: '#fffbeb',
                    border: '1px solid #fde68a',
                    borderRadius: '14px',
                    padding: '16px',
                    textAlign: 'center'
                  }}>
                    <div style={{
                      color: '#92400e',
                      fontWeight: 800,
                      fontSize: '14.5px',
                      lineHeight: '1.7',
                      marginBottom: '12px'
                    }}>
                      لا يمكن الحجز لهذا الدكتور من خلال الموقع الان
                    </div>
                    <Link
                      to={alternativeDoctorsPath}
                      className="doc-btn-main"
                      style={{ textDecoration: 'none', background: '#2563eb' }}
                    >
                      <Stethoscope size={17} />
                      <span>{alternativeDoctorsLabel}</span>
                    </Link>
                  </div>
                ) : (
                  <>
                    {/* زر الحجز الرسمي الوحيد */}
                    <button
                      onClick={() => {
                    setBookingErrors({});
                    if (!selectedDay && slotsList.length > 0) {
                      setSelectedDay(slotsList[0]);
                    }
                    setShowModal(true);
                  }}
                      className="doc-btn-main"
                    >
                      <Calendar size={18} />
                      <span>احجز موعد كشف الآن</span>
                    </button>

                    {/* التنويه الرسمي لحماية المريض */}
                    <div className="doc-official-notice">
                      🔒 الحجز يتم مباشرة عبر السجل الطبي للعيادة لضمان أسبقية الحضور وتنظيم المواعيد بدون انتظار.
                    </div>
                  </>
                )}

                <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #f1f5f9', fontSize: '11px', color: '#94a3b8', textAlign: 'center' }}>
                  كود الطبيب المعتمد: {doctor.id || id}
                </div>

              </div>
            </div>

             {/* 🌟 كارت تقييمات وتعليقات المرضى مرتبة من الأحدث للأقدم */}
            <div className="doc-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '14px', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>⭐</span>
                  <span>آراء وتقييمات المرضى ({reviews.length})</span>
                </h3>
                <button
                  onClick={() => setShowRatingModal(true)}
                  style={{ background: '#0284c7', color: '#fff', border: 'none', borderRadius: '10px', padding: '6px 14px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  + أضف رأيك وتجربتك
                </button>
              </div>

              {reviews.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {reviews.map((rev) => (
                    <div key={rev.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '14px 16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <div style={{ fontWeight: 'bold', color: '#070b13', fontSize: '16px' }}>
                          👤 {rev.patient_name || 'مريض معتمد'}
                        </div>
                        <div style={{ color: '#f59e0b', fontSize: '15px' }}>
                          {'★'.repeat(Math.round(rev.rating || 5))}
                        </div>
                      </div>
                     {rev.comment && (
                        <p style={{ margin: '4px 0 6px 0', fontSize: '16.5px', color: '#102ca8', lineHeight: '1.8' }}>
                          "{rev.comment}"
                        </p>
                      )}

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginTop: '6px' }}>
                        <div style={{ fontSize: '12px', color: '#466188' }}>
                          {rev.created_at ? new Date(rev.created_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' }) : 'مؤخراً'}
                        </div>

                        {rev.doctor_liked && (
                          <span
                            style={{
                              background: '#fff1f2',
                              color: '#be123c',
                              border: '1px solid #fecdd3',
                              borderRadius: '20px',
                              padding: '3px 10px',
                              fontSize: '11.5px',
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}
                          >
                            ❤️ أعجب د. {doctorName} بهذا التعليق
                          </span>
                        )}
                      </div>

                      {/* 💬 عرض رد الطبيب الرسمي للمرضى */}
                      {rev.doctor_reply && replyingReviewId !== rev.id && (
                        <div
                          style={{
                            marginTop: '12px',
                            background: '#eff6ff',
                            borderRight: '4px solid #2563eb',
                            borderRadius: '10px',
                            padding: '10px 14px'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#1e40af' }}>
                              🩺 رد د. {doctorName}
                            </span>
                            {rev.doctor_reply_at && (
                              <span style={{ fontSize: '11px', color: '#64748b' }}>
                                {new Date(rev.doctor_reply_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })}
                              </span>
                            )}
                          </div>
                          <p style={{ margin: 0, fontSize: '14px', color: '#0f172a', lineHeight: '1.7', whiteSpace: 'pre-line' }}>
                            {rev.doctor_reply}
                          </p>
                        </div>
                      )}

                      {/* 🛠️ أزرار التحكم للطبيب صاحب الحساب فقط */}
                      {isDoctorOwner && (
                        <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed #cbd5e1' }}>
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              disabled={savingReviewActionId === rev.id}
                              onClick={() => handleToggleReviewLike(rev.id)}
                              style={{
                                background: rev.doctor_liked ? '#ffe4e6' : '#ffffff',
                                color: rev.doctor_liked ? '#be123c' : '#334155',
                                border: `1px solid ${rev.doctor_liked ? '#fda4af' : '#cbd5e1'}`,
                                borderRadius: '8px',
                                padding: '5px 12px',
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                fontFamily: 'inherit'
                              }}
                            >
                              {rev.doctor_liked ? '❤️ تم الإعجاب (إلغاء)' : '👍 أعجبني التعليق'}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (replyingReviewId === rev.id) {
                                  setReplyingReviewId(null);
                                  setReplyText('');
                                } else {
                                  setReplyingReviewId(rev.id);
                                  setReplyText(rev.doctor_reply || '');
                                }
                              }}
                              style={{
                                background: '#ffffff',
                                color: '#1d4ed8',
                                border: '1px solid #bfdbfe',
                                borderRadius: '8px',
                                padding: '5px 12px',
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                fontFamily: 'inherit'
                              }}
                            >
                              {rev.doctor_reply ? '✏️ تعديل الرد' : '💬 رد على المريض'}
                            </button>
                          </div>

                          {replyingReviewId === rev.id && (
                            <div style={{ marginTop: '10px' }}>
                              <textarea
                                rows={3}
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder="اكتب ردك الطبي أو شكرك للمريض هنا..."
                                style={{
                                  width: '100%',
                                  padding: '10px 12px',
                                  borderRadius: '10px',
                                  border: '1.5px solid #93c5fd',
                                  fontSize: '13.5px',
                                  fontFamily: 'inherit',
                                  resize: 'vertical',
                                  marginBottom: '8px'
                                }}
                              />
                              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                <button
                                  type="button"
                                  disabled={savingReviewActionId === rev.id}
                                  onClick={() => handleSaveReviewReply(rev.id)}
                                  style={{
                                    background: '#0284c7',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '6px 14px',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    fontFamily: 'inherit'
                                  }}
                                >
                                  {savingReviewActionId === rev.id ? 'جاري الحفظ...' : '✓ حفظ الرد'}
                                </button>

                                {rev.doctor_reply && (
                                  <button
                                    type="button"
                                    disabled={savingReviewActionId === rev.id}
                                    onClick={() => handleSaveReviewReply(rev.id, '')}
                                    style={{
                                      background: '#fef2f2',
                                      color: '#dc2626',
                                      border: '1px solid #fecaca',
                                      borderRadius: '8px',
                                      padding: '6px 12px',
                                      fontSize: '12px',
                                      fontWeight: 700,
                                      cursor: 'pointer',
                                      fontFamily: 'inherit'
                                    }}
                                  >
                                    حذف الرد
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => {
                                    setReplyingReviewId(null);
                                    setReplyText('');
                                  }}
                                  style={{
                                    background: '#f1f5f9',
                                    color: '#475569',
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '6px 12px',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    fontFamily: 'inherit'
                                  }}
                                >
                                  إلغاء
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '20px', color: '#64748b', fontSize: '13px' }}>
                  لم يتم إضافة تعليقات بعد. كن أول من يكتب رأيه وتجربته مع الطبيب!
                </div>
              )}
            </div>

            {/* بطاقة معايير الثقة والضمانات للمريض */}
            <div className="doc-card">
              <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={18} color="#059669" />
                <span>ضمانات الحجز الرسمي عبر المنصة</span>
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                <div className="doc-trust-item">
                  <CheckCircle2 size={18} className="doc-trust-icon" />
                  <div>
                    <strong style={{ display: 'block', fontSize: '13px', color: '#0f172a' }}>سعر الكشف الأصلي</strong>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>نفس سعر العيادة المعتمد دون إضافة أي مليم.</span>
                  </div>
                </div>

                <div className="doc-trust-item">
                  <CheckCircle2 size={18} className="doc-trust-icon" />
                  <div>
                    <strong style={{ display: 'block', fontSize: '13px', color: '#0f172a' }}>حجز رسمي ومؤكد</strong>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>يتم تسجيل بياناتك مباشرة في دفتر كشوفات العيادة.</span>
                  </div>
                </div>

                <div className="doc-trust-item">
                  <CheckCircle2 size={18} className="doc-trust-icon" />
                  <div>
                    <strong style={{ display: 'block', fontSize: '13px', color: '#0f172a' }}>الدفع عند الحضور</strong>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>لا نطلب أي بطاقات ائتمانية، الدفع في مقر العيادة.</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          </div>

        </div>
      </main>

      {/* =====================================================
          4. نافذة الحجز (Modal) - مع تقسيم الساعات كل 15 دقيقة
      ====================================================== */}
      {showModal && !isSuspended && (
        <div className="doc-modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="doc-modal-content" onClick={e => e.stopPropagation()}>
            
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '14px', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: '0 0 4px 0', fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>
                  حجز موعد مع د. {doctorName}
                </h3>
                <span style={{ fontSize: '12px', color: '#059669', fontWeight: '700' }}>قيمة الكشف: {doctor.fee} ج.م (تدفع بالعيادة)</span>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#94a3b8', padding: '4px' }}
              >
                ✕
              </button>
            </div>

           {/* 1. اختيار اليوم */}
            <div>
              <label className="doc-form-label">
                📅 1. اختر يوم الكشف المتاح: <span style={{ color: '#dc2626', fontWeight: 900 }}>*</span>
              </label>
              <select
                className="doc-form-select"
                value={selectedDay}
                onChange={e => {
                  setSelectedDay(e.target.value);
                  setBookingErrors(prev => ({ ...prev, day: '', time: '', server: '' }));
                }}
                style={{
                  marginBottom: bookingErrors.day ? '6px' : '14px',
                  ...(bookingErrors.day ? { borderColor: '#dc2626', background: '#fef2f2', boxShadow: '0 0 0 3px rgba(220, 38, 38, 0.12)' } : {})
                }}
              >
                <option value="">-- اضغط لاختيار اليوم المناسب لك --</option>
                {slotsList.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot.split(' ')[0]} ({getNextDateForDay(slot.split(' ')[0])}) | {slot}
                  </option>
                ))}
              </select>
              {bookingErrors.day && (
                <div style={{ color: '#dc2626', fontSize: '12px', fontWeight: 700, marginBottom: '12px' }}>
                  ⚠️ {bookingErrors.day}
                </div>
              )}
            </div>

            {/* 2. تقسيم الساعات كل ربع ساعة واستبعاد المحجوز */}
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

            {/* اسم المريض */}
            <div>
              <label className="doc-form-label" style={{ color: bookingErrors.name ? '#dc2626' : undefined }}>
                👤 3. اسم المريض (ثنائي على الأقل): <span style={{ color: '#dc2626', fontWeight: 900 }}>*</span>
              </label>
              <input
                type="text"
                className="doc-form-input"
                placeholder="مثال: أحمد محمد علي (اسمين على الأقل)"
                value={patientData.name}
                onChange={e => {
                  setPatientData({ ...patientData, name: e.target.value });
                  if (bookingErrors.name || bookingErrors.server) {
                    setBookingErrors(prev => ({ ...prev, name: '', server: '' }));
                  }
                }}
                style={{
                  marginBottom: bookingErrors.name ? '6px' : '14px',
                  ...(bookingErrors.name ? { borderColor: '#dc2626', background: '#fef2f2', boxShadow: '0 0 0 3px rgba(220, 38, 38, 0.12)' } : {})
                }}
              />
              {bookingErrors.name && (
                <div style={{ color: '#dc2626', fontSize: '12px', fontWeight: 700, marginBottom: '12px' }}>
                  ⚠️ {bookingErrors.name}
                </div>
              )}
            </div>

            {/* رقم الموبايل لتأكيد الحجز */}
            <div>
              <label className="doc-form-label" style={{ color: bookingErrors.mobile ? '#dc2626' : undefined }}>
                📱 4. رقم الموبايل (11 رقم لتأكيد الحجز): <span style={{ color: '#dc2626', fontWeight: 900 }}>*</span>
              </label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={14}
                className="doc-form-input"
                placeholder="مثال: 01012345678"
                dir="ltr"
                value={patientData.mobile}
                onChange={e => {
                  setPatientData({ ...patientData, mobile: e.target.value });
                  if (bookingErrors.mobile || bookingErrors.server) {
                    setBookingErrors(prev => ({ ...prev, mobile: '', server: '' }));
                  }
                }}
                style={{
                  marginBottom: bookingErrors.mobile ? '6px' : '14px',
                  ...(bookingErrors.mobile ? { borderColor: '#dc2626', background: '#fef2f2', boxShadow: '0 0 0 3px rgba(220, 38, 38, 0.12)' } : {})
                }}
              />
              {bookingErrors.mobile && (
                <div style={{ color: '#dc2626', fontSize: '12px', fontWeight: 700, marginBottom: '12px' }}>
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
                marginBottom: '10px'
              }}>
                ⚠️ {bookingErrors.server}
              </div>
            )}

            {/* تأكيد الحجز */}
            <button
              onClick={handleConfirmBooking}
              disabled={submitting}
              className="doc-btn-main"
              style={{ background: '#059669', marginTop: '6px' }}
            >
              <CheckCircle2 size={18} />
              <span>{submitting ? 'جاري تأكيد الموعد...' : 'تأكيد الحجز النهائي ✓'}</span>
            </button>

            <button
              onClick={() => {
                setShowModal(false);
                setBookingErrors({});
              }}
              style={{
                width: '100%',
                background: 'none',
                border: 'none',
                padding: '10px',
                fontSize: '12px',
                color: '#64748b',
                cursor: 'pointer',
                marginTop: '8px'
              }}
            >
              إلغاء والعودة
            </button>

          </div>
        </div>
        
      )}

      {/* 🌟 نافذة كتابة التقييم داخل صفحة الطبيب */}
      {showRatingModal && (
        <div className="doc-modal-backdrop" onClick={() => setShowRatingModal(false)}>
          <div className="doc-modal-content" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>⭐ تقييم د. {doctorName}</h3>
              <button onClick={() => setShowRatingModal(false)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#94a3b8' }}>✕</button>
            </div>

            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '6px' }}>حدد تقييمك العام:</div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', direction: 'ltr' }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <span key={s} onClick={() => setRatingStars(s)} style={{ fontSize: '32px', cursor: 'pointer', color: s <= ratingStars ? '#f59e0b' : '#cbd5e1' }}>★</span>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label className="doc-form-label">الاسم الكريم:</label>
              <input type="text" className="doc-form-input" placeholder="اسمك (اختياري)" value={reviewerName} onChange={e => setReviewerName(e.target.value)} />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label className="doc-form-label">رأيك وتجربتك في العيادة:</label>
              <textarea className="doc-form-input" rows={3} placeholder="اكتب رأيك بالتفصيل..." value={reviewText} onChange={e => setReviewText(e.target.value)} style={{ resize: 'none' }} />
            </div>

            <button onClick={handleDoctorRating} disabled={submittingReview} className="doc-btn-main" style={{ background: '#0284c7' }}>
              {submittingReview ? 'جاري الحفظ...' : '✓ إرسال التقييم'}
            </button>
          </div>
        </div>
      )}
     

    </div>
  );
};


export default DirectBooking;