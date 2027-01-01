import React, { useState, useEffect } from 'react';
const specialties = [
  "الكل", "أسنان", "أطفال وحديثي الولادة", "أنف وأذن وحنجرة", "باطنة", "تغذية علاجية",
  "جراحة أطفال", "جراحة أوعية دموية", "جراحة أورام", "جراحة تجميل", "جراحة سمنة ونحافة",
  "عظام", "جراحة قلب وصدر", "جراحة مخ وأعصاب", "جراحة مسالك بولية", "جلدية",
  "جهاز هضمي وكبد", "حساسية ومناعة", "رمد", "روماتيزم", "ذكورة وعقم", "علاج طبيعي", "غدد صماء وسكري",
  "جراحة عامه","امراض دم","قلب وأوعية دموية", "مخ وأعصاب", "نسا وتوليد", "تخاطب", "كلى", "جراحة عمود فقري", "صدر", "نفسي أطفال", "نفسي"
];
// 1. القوائم الموحدة للعناوين والمواعيد
const titles = ["أخصائي", "استشاري", "أستاذ دكتور"];
const weekDays = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
const hoursArr = Array.from({ length: 12 }, (_, i) => i + 1);
const minsArr = ["00", "30"];
const periodsArr = ["صباحاً", "مساءً"];
// --- 1. الثوابت العامة ---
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
const daysOfWeek = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

const parseDoctorAvailability = (rawAvailability) => {
    const initialAvailability = {};

    weekDays.forEach(day => {
        initialAvailability[day] = {
            startH: '',
            startM: '00',
            startP: 'مساءً',
            endH: '',
            endM: '00',
            endP: 'مساءً'
        };
    });

    if (!rawAvailability) return initialAvailability;

    // محاولة قراءة البيانات إذا كانت محفوظة بصيغة JSON
    try {
        const parsed = typeof rawAvailability === 'string'
            ? JSON.parse(rawAvailability)
            : rawAvailability;

        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            weekDays.forEach(day => {
                const d = parsed[day];
                if (!d) return;

                initialAvailability[day] = {
                    startH: String(d.startH ?? d.from ?? ''),
                    startM: String(d.startM ?? '00'),
                    startP: d.startP ?? d.fromP ?? 'مساءً',
                    endH: String(d.endH ?? d.to ?? ''),
                    endM: String(d.endM ?? '00'),
                    endP: d.endP ?? d.toP ?? 'مساءً'
                };
            });

            return initialAvailability;
        }
    } catch (error) {
        // إذا لم تكن البيانات JSON، سنحاول قراءة صيغة النص القديمة
    }

    // قراءة صيغة المواعيد النصية المحفوظة في قاعدة البيانات
    const availabilityText = String(rawAvailability);

    weekDays.forEach(day => {
        const escapedDay = day.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        const pattern = new RegExp(
            `${escapedDay}\\s*\\(\\s*(\\d{1,2}):(\\d{2})\\s*(صباحاً|مساءً)\\s*إلى\\s*(\\d{1,2}):(\\d{2})\\s*(صباحاً|مساءً)\\s*\\)`
        );

        const match = availabilityText.match(pattern);

        if (match) {
            initialAvailability[day] = {
                startH: match[1],
                startM: match[2],
                startP: match[3],
                endH: match[4],
                endM: match[5],
                endP: match[6]
            };
        }
    });

    return initialAvailability;
};

const DoctorDashboard = ({ doctorId, onSwitchBranch }) => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [showInvoices, setShowInvoices] = useState(false);
  const [invoices, setInvoices] = useState([]);
  const [loadingInvoices, setLoadingInvoices] = useState(false);
  const [invoicesError, setInvoicesError] = useState('');
  const [selectedPayInvoice, setSelectedPayInvoice] = useState(null);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState(null);

  const escapeHtml = (value) =>
    String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const downloadDoctorInvoicePDF = async (inv) => {
    const token = getDoctorToken();
    if (!token) {
      alert('يرجى تسجيل الخروج وإعادة تسجيل الدخول لتحميل الفاتورة.');
      return;
    }

let wrapper = null;
    let container = null;
    const prevScrollY = window.scrollY;

    try {
      setDownloadingInvoiceId(inv.id);

      const response = await fetch(
        `https://www.doctoreg.online/backend/api/doctor/invoices/${inv.id}/details`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store'
        }
      );

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data?.error || 'تعذر جلب تفاصيل الفاتورة');
      }

      const invoice = data.invoice || inv;
      const doc = data.doctor || doctorData;
      const apps = Array.isArray(data.appointments) ? data.appointments : [];
      const monthLabel = `${arabicMonths[Number(invoice.invoice_month)] || invoice.invoice_month} ${invoice.invoice_year}`;
      const fileCode = `DOC-${invoice.invoice_year}${String(invoice.invoice_month).padStart(2, '0')}-${invoice.doctor_id}`;
      const statusLabel = invoice.payment_status === 'paid' ? 'مدفوعة' : 'غير مدفوعة';

      const rowsHtml = apps.length === 0
        ? `<tr><td colspan="4" style="padding:14px;text-align:center;color:#64748b;border:1px solid #e2e8f0;">لا توجد كشوفات مكتملة مسجلة لهذه الفترة.</td></tr>`
        : apps.map((app, index) => {
            const appDate = app.booking_date
              ? new Date(app.booking_date).toLocaleDateString('ar-EG')
              : '—';
            const feeVal = app.price ?? doc?.fee ?? 0;
            return `
              <tr>
                <td style="padding:9px;border:1px solid #e2e8f0;text-align:center;">${index + 1}</td>
                <td style="padding:9px;border:1px solid #e2e8f0;text-align:right;">${escapeHtml(app.patient_name || 'غير مسجل')}</td>
                <td style="padding:9px;border:1px solid #e2e8f0;text-align:center;">${escapeHtml(appDate)}</td>
                <td style="padding:9px;border:1px solid #e2e8f0;text-align:center;">${formatMoney(feeVal)} ج.م</td>
              </tr>
            `;
          }).join('');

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
            <div style="color:#475569;font-size:13px;margin-top:6px;">الطبيب: <b>${escapeHtml(doc?.name || '')}</b></div>
            <div style="color:#475569;font-size:13px;margin-top:3px;">كود العيادة: <b>${escapeHtml(invoice.doctor_id)}</b>${doc?.specialty ? ` | التخصص: ${escapeHtml(doc.specialty)}` : ''}</div>
          </div>
          <div style="text-align:left;font-size:13px;color:#334155;line-height:1.8;">
            <div>رقم الفاتورة: <b>#${escapeHtml(invoice.id)}</b></div>
            <div>الفترة: <b>${escapeHtml(monthLabel)}</b></div>
            <div>الحالة: <b style="color:${invoice.payment_status === 'paid' ? '#15803d' : '#b91c1c'};">${statusLabel}</b></div>
          </div>
        </div>

        <h3 style="margin:0 0 10px;font-size:15px;color:#0f172a;">📋 الكشوفات المكتملة خلال الشهر (${apps.length})</h3>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:18px;">
          <thead>
            <tr style="background:#f0fdfa;">
              <th style="padding:10px;border:1px solid #cbd5e1;text-align:center;">#</th>
              <th style="padding:10px;border:1px solid #cbd5e1;text-align:right;">اسم المريض</th>
              <th style="padding:10px;border:1px solid #cbd5e1;text-align:center;">تاريخ الحجز</th>
              <th style="padding:10px;border:1px solid #cbd5e1;text-align:center;">قيمة الكشف</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>

        <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:14px;max-width:360px;margin-right:auto;font-size:14px;line-height:2;">
          <div style="display:flex;justify-content:space-between;"><span>إجمالي الفاتورة:</span><b>${formatMoney(invoice.invoice_total)} ج.م</b></div>
          ${Number(invoice.paid_amount) > 0 ? `<div style="display:flex;justify-content:space-between;"><span>المدفوع:</span><b style="color:#15803d;">${formatMoney(invoice.paid_amount)} ج.م</b></div>` : ''}
          ${Number(invoice.outstanding_amount) > 0 && invoice.payment_status !== 'paid' ? `<div style="display:flex;justify-content:space-between;border-top:1px solid #cbd5e1;padding-top:6px;margin-top:6px;"><span>المتبقي للسداد:</span><b style="color:#0369a1;">${formatMoney(invoice.outstanding_amount)} ج.م</b></div>` : ''}
        </div>

        ${invoice.notes ? `<div style="margin-top:12px;font-size:12px;color:#475569;"><b>تفاصيل:</b> ${escapeHtml(invoice.notes)}</div>` : ''}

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

      await html2pdf()
        .set({
          margin: [8, 7, 8, 7],
          filename: `${fileCode}.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0 },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak: { mode: ['css', 'legacy'], avoid: ['tr'] }
        })
        .from(container)
        .save();
    } catch (error) {
      console.error('Doctor PDF Download Error:', error);
      alert(error.message || 'تعذر تحميل الفاتورة PDF، حاول مرة أخرى.');
    } finally {
      if (wrapper && wrapper.parentNode) {
        wrapper.parentNode.removeChild(wrapper);
      }
      window.scrollTo(0, prevScrollY);
      setDownloadingInvoiceId(null);
    }
  };

  const arabicMonths = [
    '', 'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  const formatMoney = (value) =>
    Number(value || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  const getDoctorToken = () => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('saved_user') || 'null');
      return savedUser?.token || '';
    } catch {
      return '';
    }
  };

  const fetchDoctorInvoices = async () => {
    const token = getDoctorToken();

    if (!token) {
      setInvoices([]);
      setInvoicesError('يرجى تسجيل الخروج وإعادة تسجيل الدخول لعرض الفواتير.');
      return;
    }

    try {
      setLoadingInvoices(true);
      setInvoicesError('');

      const response = await fetch(
        'https://www.doctoreg.online/backend/api/doctor/invoices',
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          cache: 'no-store'
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        setInvoices([]);
        setInvoicesError('انتهت جلسة الدخول، يرجى إعادة تسجيل الدخول لعرض الفواتير.');
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data?.error || 'تعذر تحميل الفواتير');
      }

      setInvoices(Array.isArray(data.invoices) ? data.invoices : []);
    } catch (error) {
      console.error('Fetch Doctor Invoices Error:', error);
      setInvoicesError(error.message || 'حدث خطأ أثناء تحميل الفواتير.');
    } finally {
      setLoadingInvoices(false);
    }
  };
  // الحالة الخاصة ببيانات الدكتور
  const [doctorData, setDoctorData] = useState({
  name: '', 
  specialty: '', 
  fee: '',           // سعر الكشف
  booking_phone: '',   // رقم الحجز
  personal_phone: '',  // الرقم الشخصي
  governorate: '', 
  city: '', 
  detailedAddress: ''
});

  const [availability, setAvailability] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);

const [branches, setBranches] = useState([]);
  const [switchingBranchId, setSwitchingBranchId] = useState(null);

  const fetchDoctorBranches = async () => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('saved_user') || 'null');
      const token = savedUser?.token || '';
      if (!token) return;

      const res = await fetch('https://www.doctoreg.online/backend/api/doctor/branches', {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store'
      });
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.branches)) {
        setBranches(data.branches);
      } else {
        setBranches([]);
      }
    } catch (err) {
      console.error('Fetch Branches Error:', err);
    }
  };

  const handleSwitchBranch = async (targetBranchId) => {
    if (!targetBranchId || Number(targetBranchId) === Number(doctorId) || switchingBranchId) return;

    try {
      setSwitchingBranchId(targetBranchId);
      const savedUser = JSON.parse(localStorage.getItem('saved_user') || 'null');
      const token = savedUser?.token || '';

      const res = await fetch('https://www.doctoreg.online/backend/api/doctor/switch-branch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ branchId: Number(targetBranchId) })
      });

      const data = await res.json();
      if (!res.ok || !data.success || !data.doctor) {
        alert(data?.message || 'تعذر الانتقال إلى هذا الفرع');
        return;
      }

      const nextUser = {
        ...data.doctor,
        role: 'doctor',
        token: data.token || ''
      };

      localStorage.setItem('saved_doctor_id', String(data.doctor.id));
      localStorage.setItem('saved_user', JSON.stringify(nextUser));

      if (Array.isArray(data.branches)) {
        setBranches(data.branches);
      }

      setInvoices([]);
      setSelectedPayInvoice(null);
      setInvoicesError('');
      setShowInvoices(false);
      setIsEditingProfile(false);

      if (typeof onSwitchBranch === 'function') {
        setLoading(true);
        onSwitchBranch(nextUser);
      } else {
        window.location.reload();
      }
    } catch (err) {
      console.error('Switch Branch Error:', err);
      alert('❌ حدث خطأ أثناء الانتقال للفرع');
    } finally {
      setSwitchingBranchId(null);
    }
  };

  // دالة جلب البيانات (الحجوزات + بيانات البروفايل)
const fetchDoctorData = async () => {
    try {
      // جلب الحجوزات
      const resApps = await fetch(`https://www.doctoreg.online/backend/doctor-appointments/${doctorId}`);
      const dataApps = await resApps.json();
      setAppointments(Array.isArray(dataApps) ? dataApps : []);

      // جلب بيانات الدكتور لملء الفورم بدون كاش
      const resDoc = await fetch(`https://www.doctoreg.online/backend/doctors`, {
        cache: 'no-store'
      });
      const allDoctors = await resDoc.json();
      const currentDoc = Array.isArray(allDoctors)
        ? allDoctors.find(d => d.id === parseInt(doctorId, 10))
        : null;

      if (currentDoc) {
        const hasValidCity = Boolean(currentDoc.city && egyptLocations[currentDoc.city]);

        setDoctorData({
          ...currentDoc,
          governorate: hasValidCity ? currentDoc.city : '',
          city: currentDoc.area || '',
          detailedAddress: currentDoc.address || '',
          additional_specialty: currentDoc.additional_specialty || ''
        });

        setAvailability(parseDoctorAvailability(currentDoc.availability));
      }
      setLoading(false);
    } catch (e) {
      console.error("Fetch Error:", e);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (doctorId) {
      fetchDoctorData();
      fetchDoctorBranches();
    } else {
      setLoading(false);
    }
  }, [doctorId]);

  // دالة تحديث حالة الحجز (حضر / غاب) - كودك القديم
  const updateStatus = async (appId, newStatus) => {
    const message = newStatus === 'completed' ? 'تأكيد حضور المريض؟' : 'تأكيد الإبلاغ عن غياب المريض؟';
    if (window.confirm(message)) {
      try {
        const response = await fetch(`https://www.doctoreg.online/backend/update-appointment-status/${appId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus })
        });
        if (response.ok) fetchDoctorData();
      } catch (error) { console.error("Update Status Error:", error); }
    }
  };
// السطر 118: تغيير الاسم من updateDay لـ handleTimeChange
 const handleTimeChange = (day, field, value) => {
    setAvailability(prev => ({
      ...prev,
      [day]: {
        ...(prev[day] || { startH: '', startM: '00', startP: 'مساءً', endH: '', endM: '00', endP: 'مساءً' }),
        [field]: value
      }
    }));
  };
const handleUpdateProfile = async (e) => {
    e.preventDefault();

    const formData = new FormData();

    // =========================================================
    // 1. تجميع المواعيد في سطر واحد
    // =========================================================
    const availabilityString = weekDays
        .map(day => {
            const d = availability[day];

            if (d?.startH && d?.endH) {
                return `${day} (${d.startH}:${d.startM || '00'} ${d.startP || 'مساءً'} إلى ${d.endH}:${d.endM || '00'} ${d.endP || 'مساءً'})`;
            }

            return null;
        })
        .filter(Boolean)
        .join(' - ');


    // =========================================================
    // 2. دالة لإضافة الحقل فقط إذا كانت له قيمة حقيقية
    //
    // إذا كان الحقل فارغًا أو undefined:
    // لا نرسله للسيرفر
    // وبالتالي السيرفر يحتفظ بالقيمة القديمة
    // =========================================================
    const appendIfValue = (fieldName, value) => {

        if (
            value !== undefined &&
            value !== null &&
            String(value).trim() !== ''
        ) {
            formData.append(fieldName, String(value));
        }
    };


    // =========================================================
    // 3. البيانات الأساسية
    // =========================================================

    appendIfValue('name', doctorData.name);

    appendIfValue('mobile', doctorData.mobile);

    appendIfValue('specialty', doctorData.specialty);
     
    formData.append(
    'additional_specialty',
    doctorData.additional_specialty || ''
);
    // سعر الكشف
    // يمكن أن يكون 500 أو ٥٠٠
    // والـBackend سيقوم بتحويله إلى رقم
    appendIfValue('fee', doctorData.fee);

    appendIfValue('availability', availabilityString);

    appendIfValue('address', doctorData.detailedAddress);

    appendIfValue('personal_mobile', doctorData.personal_mobile);

    appendIfValue('title', doctorData.title);

    appendIfValue('city', doctorData.governorate);

    appendIfValue('area', doctorData.city);

    appendIfValue('bio', doctorData.bio);


    // =========================================================
    // 4. كلمة المرور
    //
    // لا نرسل كلمة المرور القديمة مرة أخرى.
    // نرسل فقط كلمة المرور الجديدة إذا الطبيب كتبها.
    // =========================================================

    if (
        doctorData.newPassword &&
        String(doctorData.newPassword).trim() !== ''
    ) {
        formData.append(
            'password',
            String(doctorData.newPassword).trim()
        );
    }


    // =========================================================
    // 5. الصورة
    //
    // إذا الطبيب اختار صورة جديدة فقط يتم إرسالها.
    // إذا لم يختر صورة -> لا يتم إرسال image
    // وبالتالي السيرفر يحافظ على الصورة القديمة.
    // =========================================================

    if (selectedFile) {
        formData.append('image', selectedFile);
    }


    // =========================================================
    // 6. إرسال البيانات للسيرفر
    // =========================================================

    try {

        const response = await fetch(
            `https://www.doctoreg.online/backend/api/update-doctor/${doctorId}`,
            {
                method: 'PUT',
                body: formData,
            }
        );


        // =====================================================
        // 7. التعامل مع نتيجة السيرفر
        // =====================================================

        if (response.ok) {

            const result = await response.json();

            console.log(
                "✅ تم تحديث بيانات الطبيب:",
                result.doctor
            );

            alert("✅ تم تحديث البيانات بنجاح!");

            // إغلاق وضع التعديل
            setIsEditingProfile(false);

            // إعادة تحميل بيانات الطبيب من قاعدة البيانات
            fetchDoctorData();

        } else {

            let errorMessage = "فشل التحديث";

            try {
                const errorData = await response.json();

                if (errorData?.error) {
                    errorMessage = errorData.error;
                }

            } catch (err) {
                // تجاهل خطأ قراءة رسالة السيرفر
            }

            alert(`❌ ${errorMessage}`);
        }


    } catch (error) {

        console.error(
            "❌ خطأ الاتصال بالسيرفر:",
            error
        );

        alert("⚠️ حدث خطأ أثناء الاتصال بالسيرفر");
    }
};

  if (loading) return <div style={{textAlign:'center', padding:'50px'}}>جاري التحميل...</div>;
if (!doctorId) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', direction: 'rtl' }}>
        <h3>⚠️ يرجى تسجيل الدخول كطبيب أولاً لعرض لوحة التحكم</h3>
      </div>
    );
  }
  return (
    <div style={{ padding: '20px', direction: 'rtl', fontFamily: 'Arial, sans-serif' }}>
      
     {/* هيدر الصفحة */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
        <h2 style={{ color: '#2d6a4f', margin: 0 }}>لوحة تحكم الطبيب</h2>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => {
              if (showInvoices) {
                setShowInvoices(false);
              } else {
                setIsEditingProfile(false);
                setShowInvoices(true);
                fetchDoctorInvoices();
              }
            }}
            style={{ backgroundColor: showInvoices ? '#6c757d' : '#0f766e', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            {showInvoices ? 'العودة لجدول الحجوزات' : '🧾 الفواتير'}
          </button>

          <button 
            type="button"
            onClick={() => {
              setShowInvoices(false);
              setIsEditingProfile(!isEditingProfile);
            }}
            style={{ backgroundColor: isEditingProfile ? '#6c757d' : '#2d6a4f', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            {isEditingProfile ? 'العودة لجدول الحجوزات' : '⚙️ تعديل ملفي الشخصي'}
          </button>
        </div>
      </div>

      {branches.length > 1 && (
        <div
          style={{
            backgroundColor: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '14px',
            padding: '14px 16px',
            marginBottom: '20px'
          }}
        >
          <div style={{ fontWeight: 'bold', color: '#166534', marginBottom: '4px', fontSize: '15px' }}>
            🏥 التنقل بين فروعك ({branches.length} فروع)
          </div>
          <div style={{ fontSize: '12.5px', color: '#475569', marginBottom: '12px' }}>
            اضغط على أي فرع لعرض حجوزاته وفواتيره مباشرة بدون تسجيل خروج:
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {branches.map((branch) => {
              const isCurrent = Number(branch.id) === Number(doctorId);
              const isSwitching = Number(switchingBranchId) === Number(branch.id);
              const locationLabel =
                [branch.city, branch.area].filter(Boolean).join(' - ') ||
                branch.address ||
                'فرع مسجل';

              return (
                <button
                  key={branch.id}
                  type="button"
                  disabled={isCurrent || Boolean(switchingBranchId)}
                  onClick={() => handleSwitchBranch(branch.id)}
                  style={{
                    textAlign: 'right',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: isCurrent ? '2px solid #2d6a4f' : '1px solid #cbd5e1',
                    backgroundColor: isCurrent ? '#2d6a4f' : '#fff',
                    color: isCurrent ? '#fff' : '#0f172a',
                    cursor: isCurrent ? 'default' : switchingBranchId ? 'wait' : 'pointer',
                    minWidth: '175px',
                    boxShadow: isCurrent ? '0 3px 10px rgba(45,106,79,0.2)' : '0 1px 4px rgba(0,0,0,0.04)'
                  }}
                >
                  <div style={{ fontWeight: 'bold', fontSize: '13.5px', marginBottom: '3px' }}>
                    {isCurrent ? '✅ ' : '📍 '}
                    {locationLabel}
                  </div>
                  <div style={{ fontSize: '12px', opacity: isCurrent ? 0.92 : 0.75 }}>
                    {branch.name} • كود: {branch.id}
                  </div>
                  {isSwitching && (
                    <div style={{ fontSize: '11.5px', marginTop: '4px', fontWeight: 'bold' }}>
                      ⏳ جاري التبديل...
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      { showInvoices ? (
        <div style={{ backgroundColor: '#fff', borderRadius: '14px', padding: '20px', boxShadow: '0 4px 15px rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
            <div>
              <h3 style={{ margin: 0, color: '#0f766e' }}>🧾 سجل الفواتير (آخر 6 فواتير)</h3>
              <p style={{ margin: '5px 0 0', fontSize: '13px', color: '#64748b' }}>
                الفواتير مرتبة من الأحدث بالأعلى إلى الأقدم بالأسفل
              </p>
            </div>
            <button
              type="button"
              onClick={fetchDoctorInvoices}
              disabled={loadingInvoices}
              style={{ backgroundColor: '#e2e8f0', color: '#0f172a', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: loadingInvoices ? 'wait' : 'pointer', fontWeight: 'bold' }}
            >
              {loadingInvoices ? 'جاري التحديث...' : '🔄 تحديث'}
            </button>
          </div>

          {loadingInvoices ? (
            <div style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>جاري تحميل الفواتير...</div>
          ) : invoicesError ? (
            <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '10px', fontWeight: 'bold' }}>
              {invoicesError}
            </div>
          ) : invoices.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '35px', color: '#64748b', backgroundColor: '#f8fafc', borderRadius: '10px' }}>
              لا توجد فواتير صادرة حالياً.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', minWidth: '600px', borderCollapse: 'collapse', backgroundColor: '#fff' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f0fdfa' }}>
                    <th style={paddingStyle}>رقم الفاتورة</th>
                    <th style={paddingStyle}>شهر الفاتورة</th>
                    <th style={paddingStyle}>مبلغ الفاتورة</th>
                    <th style={paddingStyle}>الفاتورة PDF</th>
                    <th style={paddingStyle}>الدفع</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => {
                    const isPaid = inv.payment_status === 'paid';
                    const monthLabel = `${arabicMonths[Number(inv.invoice_month)] || inv.invoice_month} ${inv.invoice_year}`;
                    const paidAmount = Number(inv.paid_amount || 0);
                    const outstanding = Number(inv.outstanding_amount || 0);

                    return (
                      <tr key={inv.id} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ ...paddingStyle, fontWeight: 'bold', color: '#0f172a' }}>
                          #{inv.id}
                        </td>
                        <td style={{ ...paddingStyle, fontWeight: 'bold', color: '#334155' }}>
                          {monthLabel}
                        </td>
                        <td style={{ ...paddingStyle, fontWeight: 'bold', color: '#047857' }}>
                          {formatMoney(inv.invoice_total)} ج.م
                          {!isPaid && paidAmount > 0 && (
                            <div style={{ fontSize: '12px', color: '#b45309', marginTop: '4px' }}>
                              المتبقي: {formatMoney(outstanding)} ج.م
                            </div>
                          )}
                        </td>
                        <td style={paddingStyle}>
                          <button
                            type="button"
                            onClick={() => downloadDoctorInvoicePDF(inv)}
                            disabled={downloadingInvoiceId === inv.id}
                            style={{
                              backgroundColor: downloadingInvoiceId === inv.id ? '#94a3b8' : '#0284c7',
                              color: '#fff',
                              border: 'none',
                              padding: '8px 14px',
                              borderRadius: '8px',
                              cursor: downloadingInvoiceId === inv.id ? 'wait' : 'pointer',
                              fontWeight: 'bold',
                              fontSize: '12px',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {downloadingInvoiceId === inv.id ? '⏳ جاري التحميل...' : '📄 تحميل PDF'}
                          </button>
                        </td>
                        <td style={paddingStyle}>
                          {isPaid ? (
                            <span style={{ display: 'inline-block', padding: '7px 14px', borderRadius: '8px', backgroundColor: '#dcfce7', color: '#15803d', fontWeight: 'bold', fontSize: '13px' }}>
                              ✅ مدفوعة
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setSelectedPayInvoice(inv)}
                              style={{ backgroundColor: '#1a73e8', color: '#fff', border: 'none', padding: '9px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}
                            >
                              💳 دفع الآن
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
        
      ) : !isEditingProfile ? (
        <>
          {/* --- كارت رابط الحجز المباشر --- */}
          <div style={{ 
            backgroundColor: '#e3f2fd', 
            padding: '20px', 
            borderRadius: '15px', 
            border: '2px dashed #1a73e8',
            marginBottom: '25px',
            textAlign: 'right',
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
          }}>
            <h3 style={{ color: '#1a73e8', marginTop: 0, marginBottom: '10px' }}>🔗 رابط الحجز المباشر الخاص بك</h3>
            <p style={{ fontSize: '14px', color: '#666', marginBottom: '15px' }}>
              انسخ هذا الرابط وأرسله لمرضاك على واتساب للحجز عندك مباشرة:
            </p>
            
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input 
                readOnly 
                value={`${window.location.origin}/dr/${doctorId}`} 
                style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #bbdefb', direction: 'ltr', fontWeight: 'bold', color: '#1a73e8' }}
              />
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/dr/${doctorId}`);
                  alert("✅ تم نسخ رابط الحجز بنجاح!");
                }}
                style={{ background: '#1a73e8', color: '#fff', border: 'none', padding: '12px 25px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                نسخ الرابط
              </button>
            </div>
          </div>

          {/* --- جدول الحجوزات --- */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
              <thead>
                <tr style={{ backgroundColor: '#f1fcf9' }}>
                  <th style={paddingStyle}>اسم المريض</th>
                  <th style={paddingStyle}>الموبايل</th>
                  <th style={paddingStyle}>التاريخ</th>
                  <th style={paddingStyle}>سعر الكشف</th>
                  <th style={paddingStyle}>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((app) => (
                  <tr key={app.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={paddingStyle}>{app.patient_name}</td>
                    <td style={paddingStyle}>{app.mobile}</td>
                   <td style={paddingStyle}>
                      {app.booking_date ? new Date(app.booking_date).toLocaleDateString('ar-EG') : 'غير محدد'}
                      {app.appointment_time ? (
                        <div style={{ fontSize: '12px', color: '#1a73e8', fontWeight: 'bold', marginTop: '4px' }}>
                          ⏰ {app.appointment_time}
                        </div>
                      ) : null}
                    </td>
                    <td style={paddingStyle}>{app.price} ج.م</td>
                    <td style={paddingStyle}>
                      {app.status === 'pending' ? (
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <button onClick={() => updateStatus(app.id, 'completed')} style={btnSuccess}>تأكيد حضور</button>
                          <button onClick={() => updateStatus(app.id, 'absent')} style={btnDanger}>إبلاغ غياب</button>
                        </div>
                      ) : (
                        <span style={{ color: app.status === 'completed' ? '#28a745' : '#dc3545', fontWeight: 'bold' }}>
                          {app.status === 'completed' ? '✅ تم الحضور' : '❌ غائب'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </> /* <-- هذه القفلة كانت ناقصة عندك */
      ) : (
        <form onSubmit={handleUpdateProfile} style={formStyle}>
          <h3 style={{textAlign:'center', color:'#2d6a4f'}}>تحديث بيانات العيادة</h3>
          
          <div style={sectionBox}>
            <label>👤 الاسم الظاهر:</label>
            <input type="text" value={doctorData.name} onChange={(e)=>setDoctorData({...doctorData, name: e.target.value})} style={inputStyle} />
          </div>

          <div style={sectionBox}>
    <label>🎓 التخصص الأساسي:</label>
   <select
        value={doctorData.specialty || ''}
        onChange={(e) => setDoctorData({
            ...doctorData,
            specialty: e.target.value,
            additional_specialty:
                e.target.value === doctorData.additional_specialty
                    ? ''
                    : doctorData.additional_specialty
        })}
        style={inputStyle}
    >
        <option value="">اختر التخصص الأساسي</option>
        {specialties.filter(spec => spec !== "الكل").map(spec => (
            <option key={spec} value={spec}>{spec}</option>
        ))}
    </select>
</div>

<div style={sectionBox}>
    <label>➕ التخصص الإضافي (اختياري):</label>
    <select
        value={doctorData.additional_specialty || ''}
        onChange={(e) => setDoctorData({
            ...doctorData,
            additional_specialty: e.target.value
        })}
        style={inputStyle}
    >
        <option value="">بدون تخصص إضافي</option>
        {specialties
            .filter(spec =>
                spec !== "الكل" &&
                spec !== doctorData.specialty
            )
            .map(spec => (
                <option key={spec} value={spec}>{spec}</option>
            ))}
    </select>
    <small style={{color: '#666'}}>
        يمكنك اختيار تخصص إضافي واحد فقط أو تركه فارغًا.
    </small>
</div>

          <div style={sectionBox}>
            <label>🏅 الدرجة الوظيفية:</label>
            <select value={doctorData.title || ""} onChange={(e) => setDoctorData({...doctorData, title: e.target.value})} style={inputStyle}>
              <option value="">اختر الدرجة الوظيفية</option>
              {titles.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          {/* حقل النبذة التعريفية */}
<div style={sectionBox}>
  <label>📝 نبذة عن الدكتور (الخبرات والشهادات):</label>
  <textarea 
    value={doctorData.bio || ""} 
    onChange={(e)=>setDoctorData({...doctorData, bio: e.target.value})} 
    style={{...inputStyle, height: '100px', resize: 'none'}} 
    placeholder="اكتب تفاصيل تخصصك وخبراتك هنا..."
  />
</div>

{/* حقل تغيير الباسورد */}
<div style={sectionBox}>
  <label>🔐 تغيير كلمة المرور (سيبها فاضية لو مش عايز تغيرها):</label>
  <input 
    type="password" 
    placeholder="كلمة مرور جديدة" 
    onChange={(e)=>setDoctorData({...doctorData, newPassword: e.target.value})} 
    style={inputStyle} 
  />
</div>

<div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '15px' }}>
  {/* سعر الكشف */}
  <div style={{ flex: 1, minWidth: '150px', ...sectionBox }}>
    <label>💰 سعر الكشف:</label>
    <input 
      type="number" 
      value={doctorData.fee || ""} 
      onChange={(e)=>setDoctorData({...doctorData, fee: e.target.value})} 
      style={inputStyle} 
    />
  </div>

  {/* رقم الحجز (العيادة) -> بيروح لحقل mobile في سوبابيز */}
  <div style={{ flex: 1, minWidth: '150px', ...sectionBox }}>
    <label>📞 رقم الحجز:</label>
    <input 
      type="text" 
      value={doctorData.mobile || ""} 
      onChange={(e)=>setDoctorData({...doctorData, mobile: e.target.value})} 
      style={inputStyle} 
    />
  </div>

  {/* الموبايل الشخصي -> بيروح لحقل personal_mobile في سوبابيز */}
  <div style={{ flex: 1, minWidth: '150px', ...sectionBox }}>
    <label>📱 الموبايل الشخصي:</label>
    <input 
      type="text" 
      value={doctorData.personal_mobile || ""} 
      onChange={(e)=>setDoctorData({...doctorData, personal_mobile: e.target.value})} 
      style={inputStyle} 
    />
  </div>
</div>

          <div style={sectionBox}>
            <label>📍 العنوان:</label>
            <select value={doctorData.governorate} onChange={(e)=>setDoctorData({...doctorData, governorate: e.target.value, city: ''})} style={inputStyle}>
              <option value="">اختر المحافظة</option>
              {Object.keys(egyptLocations).map(gov => <option key={gov} value={gov}>{gov}</option>)}
            </select>
            <select value={doctorData.city} onChange={(e)=>setDoctorData({...doctorData, city: e.target.value})} style={inputStyle} disabled={!doctorData.governorate}>
              <option value="">اختر المدينة</option>
              {doctorData.governorate && egyptLocations[doctorData.governorate]?.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="text" placeholder="العنوان التفصيلي" value={doctorData.detailedAddress} onChange={(e)=>setDoctorData({...doctorData, detailedAddress: e.target.value})} style={inputStyle} />
          </div>

          <div style={{...sectionBox, marginTop: '15px', border: '1px dashed #2d6a4f'}}>
            <label>🖼️ تحديث الصورة الشخصية:</label>
            <input type="file" accept="image/*" onChange={(e) => setSelectedFile(e.target.files[0])} style={{...inputStyle, border: 'none'}} />
          </div>

          <div style={{ ...sectionBox, backgroundColor: '#f9f9f9', padding: '15px' }}>
            <h3 style={{ fontSize: '16px', color: '#007bff' }}>📅 تحديث مواعيد العيادة:</h3>
           {weekDays.map((day) => (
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
            value={availability[day]?.startH || ''}
        >
            <option value="">ساعة</option>
            {hoursArr.map(h => (
                <option key={h} value={h}>{h}</option>
            ))}
        </select>

        {/* دقائق البداية */}
        <select
            onChange={(e) => handleTimeChange(day, 'startM', e.target.value)}
            value={availability[day]?.startM ?? '00'}
        >
            {minsArr.map(m => (
                <option key={m} value={m}>{m}</option>
            ))}
        </select>

        {/* الفترة الصباحية أو المسائية للبداية */}
        <select
            onChange={(e) => handleTimeChange(day, 'startP', e.target.value)}
            value={availability[day]?.startP || 'مساءً'}
        >
            {periodsArr.map(p => (
                <option key={p} value={p}>{p}</option>
            ))}
        </select>

        <span>إلى</span>

        {/* ساعة النهاية */}
        <select
            onChange={(e) => handleTimeChange(day, 'endH', e.target.value)}
            value={availability[day]?.endH || ''}
        >
            <option value="">ساعة</option>
            {hoursArr.map(h => (
                <option key={h} value={h}>{h}</option>
            ))}
        </select>

        {/* دقائق النهاية */}
        <select
            onChange={(e) => handleTimeChange(day, 'endM', e.target.value)}
            value={availability[day]?.endM ?? '00'}
        >
            {minsArr.map(m => (
                <option key={m} value={m}>{m}</option>
            ))}
        </select>

        {/* الفترة الصباحية أو المسائية للنهاية */}
        <select
            onChange={(e) => handleTimeChange(day, 'endP', e.target.value)}
            value={availability[day]?.endP || 'مساءً'}
        >
            {periodsArr.map(p => (
                <option key={p} value={p}>{p}</option>
            ))}
        </select>
    </div>
))}
          </div>
          
        <button type="submit" style={saveBtn}>💾 حفظ التغييرات النهائية</button>
        </form>
      )}

      {/* نافذة خيارات الدفع */}
      {selectedPayInvoice && (
        <div
          onClick={() => setSelectedPayInvoice(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 9999
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#fff',
              borderRadius: '16px',
              padding: '24px',
              width: '100%',
              maxWidth: '440px',
              direction: 'rtl',
              boxShadow: '0 20px 50px rgba(0,0,0,0.2)'
            }}
          >
            <h3 style={{ margin: '0 0 12px', color: '#0f766e', textAlign: 'center' }}>
              💳 سداد الفاتورة #{selectedPayInvoice.id}
            </h3>

            <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '12px', marginBottom: '16px', fontSize: '14px', lineHeight: '1.9' }}>
              <div><b>الشهر:</b> {arabicMonths[Number(selectedPayInvoice.invoice_month)] || selectedPayInvoice.invoice_month} {selectedPayInvoice.invoice_year}</div>
              <div>
                <b>المبلغ المطلوب:</b>{' '}
                <span style={{ color: '#047857', fontWeight: 'bold' }}>
                  {formatMoney(
                    Number(selectedPayInvoice.outstanding_amount) > 0
                      ? selectedPayInvoice.outstanding_amount
                      : selectedPayInvoice.invoice_total
                  )} ج.م
                </span>
              </div>
            </div>

            {/* إنستاباي */}
            <div style={{ backgroundColor: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: '10px', padding: '12px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
              <div>
                <div style={{ fontWeight: 'bold', color: '#5b21b6', marginBottom: '4px' }}>⚡ إنستاباي (InstaPay)</div>
                <div style={{ direction: 'ltr', textAlign: 'right', fontWeight: 'bold', fontSize: '16px', color: '#1e293b' }}>01225929828</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText('01225929828');
                  alert('✅ تم نسخ رقم إنستاباي: 01225929828');
                }}
                style={{ backgroundColor: '#6d28d9', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', whiteSpace: 'nowrap' }}
              >
                نسخ الرقم
              </button>
            </div>

            {/* فودافون كاش */}
            <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', padding: '12px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
              <div>
                <div style={{ fontWeight: 'bold', color: '#b91c1c', marginBottom: '4px' }}>📱 فودافون كاش (Vodafone Cash)</div>
                <div style={{ direction: 'ltr', textAlign: 'right', fontWeight: 'bold', fontSize: '16px', color: '#1e293b' }}>01032368436</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText('01032368436');
                  alert('✅ تم نسخ رقم فودافون كاش: 01032368436');
                }}
                style={{ backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', whiteSpace: 'nowrap' }}
              >
                نسخ الرقم
              </button>
            </div>

           <p style={{ fontSize: '13px', color: '#475569', textAlign: 'center', margin: '0 0 14px', lineHeight: '1.7' }}>
              برجاء إرسال صورة إيصال التحويل عبر واتساب بعد السداد لتأكيد الفاتورة وتحديث حالتها إلى مدفوعة.
            </p>

            {(() => {
              const amountToPay = formatMoney(
                Number(selectedPayInvoice.outstanding_amount) > 0
                  ? selectedPayInvoice.outstanding_amount
                  : selectedPayInvoice.invoice_total
              );
              const invMonth = `${arabicMonths[Number(selectedPayInvoice.invoice_month)] || selectedPayInvoice.invoice_month} ${selectedPayInvoice.invoice_year}`;
              const waText =
                `السلام عليكم، تم تحويل قيمة فاتورة منصة دكتور EG.\n` +
                `الطبيب: ${doctorData.name || ''}\n` +
                `كود العيادة: ${doctorId}\n` +
                `رقم الفاتورة: #${selectedPayInvoice.id}\n` +
                `الشهر: ${invMonth}\n` +
                `المبلغ: ${amountToPay} ج.م\n` +
                `سأرفق صورة إيصال التحويل الآن.`;

              return (
                <a
                  href={`https://wa.me/201147098744?text=${encodeURIComponent(waText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: '12px',
                    marginBottom: '10px',
                    backgroundColor: '#16a34a',
                    color: '#fff',
                    textAlign: 'center',
                    textDecoration: 'none',
                    borderRadius: '8px',
                    fontWeight: 'bold',
                    boxSizing: 'border-box'
                  }}
                >
                  📲 إرسال إيصال الدفع عبر واتساب (01147098744)
                </a>
              );
            })()}

            <button
              type="button"
              onClick={() => setSelectedPayInvoice(null)}
              style={{ width: '100%', padding: '11px', backgroundColor: '#e2e8f0', color: '#0f172a', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// --- من هنا تبدأ الستايلات (تأكد إنها خارج القوس اللي فوق) ---
const paddingStyle = { padding: '15px', textAlign: 'center' };
const btnSuccess = { backgroundColor: '#28a745', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' };
const btnDanger = { backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' };
const formStyle = { maxWidth: '700px', margin: '0 auto', background: '#fff', padding: '20px', borderRadius: '12px', boxShadow:'0 4px 15px rgba(0,0,0,0.1)' };
const sectionBox = { background: '#f8f9fa', padding: '15px', borderRadius: '8px', marginBottom: '15px', border: '1px solid #eee' };
const inputStyle = { width: '100%', padding: '10px', marginTop: '5px', marginBottom: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' };
const saveBtn = { width: '100%', padding: '15px', background: '#28a745', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', fontWeight:'bold' };

export default DoctorDashboard;