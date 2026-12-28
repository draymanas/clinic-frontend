// HomePage.js
import React, { useState, useRef, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import AdSenseUnit from './AdSenseUnit';
// الثوابت اللي كانت في الـ App.js، ممكن تجيبها من ملف منفصل (constants.js مثلاً)
// أو تنسخها هنا مؤقتًا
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
    // ... باقي المحافظات
};
const allGovernorates = Object.keys(egyptLocations);
const medicalSpecialties = [
  "الكل", "أسنان", "أطفال وحديثي الولادة", "أنف وأذن وحنجرة", "باطنة", "تغذية علاجية",
  "جراحة أطفال", "جراحة أوعية دموية", "جراحة أورام", "جراحة تجميل", "جراحة سمنة ونحافة",
  "عظام", "جراحة قلب وصدر", "جراحة مخ وأعصاب", "جراحة مسالك بولية", "جلدية",
  "جهاز هضمي وكبد", "حساسية ومناعة", "رمد", "روماتيزم", "ذكورة وعقم", "علاج طبيعي", "غدد صماء وسكري",
  "جراحة عامه","امراض دم","قلب وأوعية دموية", "مخ وأعصاب", "نسا وتوليد", "تخاطب", "كلى", "جراحة عمود فقري", "صدر", "نفسي أطفال", "نفسي"
];

// البيانات الخاصة بالتخصصات مع الأيقونات والعدادات
const specialtiesData = [
    { name: 'أسنان', icon: '🦷', count: 1830 },
    { name: 'باطنة', icon: '🩺', count: 1150 },
    { name: 'عظام', icon: '🦴', count: 887 },
    { name: 'نسا وتوليد', icon: '🤰', count: 1026 },
    { name: 'جلدية', icon: '🧴', count: 578 },
    { name: 'مخ وأعصاب', icon: '🧠', count: 548 },
    { name: 'قلب وأوعية دموية', icon: '❤️', count: 517 },
    { name: 'أنف وأذن وحنجرة', icon: '👂', count: 486 },
    { name: 'جراحة مسالك بولية', icon: '🩻', count: 428 },
    { name: 'غدد صماء وسكري', icon: '🧪', count: 372 },
    { name: 'صدر', icon: '🫁', count: 341 },
    { name: 'رمد', icon: '👁️', count: 342 },
    { name: 'جراحة أورام', icon: '🎗️', count: 289 },
    { name: 'جراحة عمود فقري', icon: '🦴', count: 268 },
    { name: 'أطفال وحديثي الولادة', icon: '👶', count: 711 },
    { name: 'جراحة عامه', icon: '🫀', count: 910 },
    { name: 'علاج طبيعي', icon: '🏃', count: 546 },
    { name: 'نفسي', icon: '🧠', count: 1018 },
    { name: 'روماتيزم', icon: '🛡️', count: 315 },
    { name: 'امراض دم', icon: '🩸', count: 205 },
    { name: 'حساسية ومناعة', icon: '🌿', count: 276 },
    { name: 'علاج الألم', icon: '💉', count: 174 },
    { name: 'أشعة', icon: '🩻', count: 245 },
    { name: 'تحاليل', icon: '🧫', count: 190 },
    { name: 'جراحة قلب وصدر', icon: '❤️‍🩹', count: 120 },
    { name: 'جراحة تجميل', icon: '✨', count: 340 },
    { name: 'تخاطب', icon: '🗣️', count: 122 },
    { name: 'ذكورة وعقم', icon: '👨', count: 175 },
    { name: 'جراحة مخ وأعصاب', icon: '🧠', count: 211 },
    { name: 'جراحة أوعية دموية', icon: '🫀', count: 136 },
    { name: 'جهاز هضمي وكبد', icon: '🫀', count: 166 },
    { name: 'كلى', icon: '🩺', count: 241 },
    { name: 'جراحة أطفال', icon: '👦', count: 132 },
    { name: 'نفسي أطفال', icon: '🧒', count: 155 },
    { name: 'جراحة سمنة ونحافة', icon: '🚭', count: 76 },
    { name: 'تغذية علاجية', icon: '🍎', count: 267 }
];

const homePageStyles = `
    * {
        box-sizing: border-box;
    }

    .doctor-home {
        background: #f0f4f8;
        min-height: 100vh;
        direction: rtl;
        overflow-x: hidden;
    }

    .doctor-header {
        text-align: center;
        padding: 30px 20px 20px;
        background: #fff;
    }

    .doctor-logo-title {
        font-size: clamp(42px, 6vw, 72px);
        font-weight: 900;
        margin: 0;
        color: #1a73e8;
        line-height: 1.15;
    }

    .doctor-logo-title span {
        color: #2c3e50;
        font-weight: 300;
    }

    .doctor-subtitle {
        color: #64748b;
        font-size: clamp(17px, 2vw, 21px);
        margin: 10px 0 0;
        font-weight: 600;
    }

    /* =========================
       HERO
    ========================= */

    .doctor-hero {
        position: relative;
        width: calc(100% - 40px);
        max-width: 1450px;
        margin: 20px auto 30px;
        overflow: hidden;
        border-radius: 26px;
        background: #eaf5fc;
        box-shadow: 0 12px 35px rgba(0, 70, 120, 0.12);
    }


.doctor-hero picture {
    display: block;
    width: 100%;
}

.doctor-hero-image {
    display: block;
    width: 100%;
    height: auto;
    aspect-ratio: 2046 / 768;
    object-fit: cover;
}

@media (max-width: 767px) {
    .doctor-hero-image {
        aspect-ratio: 769 / 289;
        object-fit: cover;
    }
}

    .doctor-hero-content {
        position: absolute;
        top: 50%;
        left: 5%;
        transform: translateY(-50%);
        width: min(44%, 570px);
        direction: rtl;
        text-align: right;
    }

    .doctor-hero-badge {
        display: inline-block;
        background: rgba(255,255,255,0.92);
        color: #0369a1;
        border-radius: 50px;
        padding: 8px 16px;
        font-size: 15px;
        font-weight: 800;
        margin-bottom: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.06);
    }

    .doctor-hero-title {
        margin: 0 0 12px;
        color: #0f172a;
        font-size: clamp(28px, 3.2vw, 48px);
        line-height: 1.25;
        font-weight: 900;
    }

    .doctor-hero-description {
        margin: 0 0 20px;
        color: #334155;
        font-size: clamp(16px, 1.7vw, 21px);
        line-height: 1.8;
        font-weight: 600;
    }

    .doctor-hero-button {
        border: none;
        background: #1a73e8;
        color: #fff;
        padding: 14px 28px;
        border-radius: 13px;
        font-size: 18px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 7px 18px rgba(26,115,232,0.25);
        transition: 0.2s ease;
    }

    .doctor-hero-button:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 22px rgba(26,115,232,0.30);
    }

    /* =========================
       BENEFITS
    ========================= */

    .doctor-benefits {
        max-width: 1200px;
        margin: 0 auto 35px;
        padding: 0 20px;
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 18px;
    }

    .doctor-benefit-card {
        background: #1bf1e0;
        border-radius: 18px;
        height: 160px;
        min-height: 160px;
        padding: 20px;
        text-align: center;
        box-shadow: 0 6px 20px rgba(0,0,0,0.06);
        border: 1px solid #e2e8f0;
    }

    .doctor-benefit-icon {
        font-size: 32px;
        margin-bottom: 8px;
    }

   .doctor-benefit-title {
        margin: 0 0 6px;
        color: #0f172a;
        font-size: 23px !important; /* تم زيادة حجم الخط هنا ليكون واضحاً وكبيراً */
        font-weight: 800;
        text-decoration: none !important; /* لإلغاء أي خط تحت النص */
    }

    .doctor-benefit-text {
        margin: 0;
        color: #64748b;
        font-size: 14px;
        line-height: 1.7;
    }

    /* ==============================
       زر الدكتور أيمن عجيب
    ============================== */

    .doctor-ayman-card {
        padding: 0;
        overflow: hidden;
        border: none;
        background: transparent;
        box-shadow: none;
    }

    .doctor-ayman-button {
        width: 100%;
        min-height: 116px;
        padding: 18px 22px;
        border-radius: 18px;
        background: linear-gradient(135deg, #1a73e8 0%, #1769d1 100%);
        color: #fff;
        text-decoration: none;

        display: flex;
        align-items: center;
        justify-content: center;
        gap: 13px;

        position: relative;
        overflow: hidden;

        box-shadow:
            0 8px 22px rgba(26, 115, 232, 0.22),
            inset 0 1px 0 rgba(255, 255, 255, 0.18);

        border: 1px solid rgba(255, 255, 255, 0.15);

        transition:
            transform 0.25s ease,
            box-shadow 0.25s ease,
            background 0.25s ease;
    }

    .doctor-ayman-button::before {
        content: "";
        position: absolute;
        top: 0;
        left: -100%;
        width: 60%;
        height: 100%;

        background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.14),
            transparent
        );

        transform: skewX(-20deg);
        transition: left 0.6s ease;
    }

    .doctor-ayman-button:hover {
        transform: translateY(-3px);

        background: linear-gradient(
            135deg,
            #1769d1 0%,
            #155db8 100%
        );

        box-shadow:
            0 12px 28px rgba(26, 115, 232, 0.32),
            inset 0 1px 0 rgba(255, 255, 255, 0.2);
    }

    .doctor-ayman-button:hover::before {
        left: 140%;
    }

    .doctor-ayman-button:active {
        transform: translateY(-1px);
    }

    .doctor-ayman-button-icon {
        width: 42px;
        height: 42px;

        flex: 0 0 42px;

        display: flex;
        align-items: center;
        justify-content: center;

        background: rgba(255, 255, 255, 0.15);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 12px;

        font-size: 22px;

        box-shadow:
            0 4px 10px rgba(0, 0, 0, 0.08);
    }

    .doctor-ayman-button-text {
        flex: 1;

        color: #fff;

        font-size: 17px;
        line-height: 1.65;
        font-weight: 800;

        text-align: center;
    }

    .doctor-ayman-button-arrow {
        width: 36px;
        height: 36px;

        flex: 0 0 36px;

        display: flex;
        align-items: center;
        justify-content: center;

        border-radius: 50%;

        background: rgba(255, 255, 255, 0.14);
        color: #fff;

        font-size: 22px;
        font-weight: bold;

        transition:
            transform 0.25s ease,
            background 0.25s ease;
    }

    .doctor-ayman-button:hover .doctor-ayman-button-arrow {
        transform: translateX(-4px);
        background: rgba(255, 255, 255, 0.22);
    }

    @media (max-width: 767px) {

        .doctor-ayman-button {
            min-height: 105px;
            padding: 15px 14px;
            gap: 9px;
            border-radius: 16px;
        }

        .doctor-ayman-button-icon {
            width: 38px;
            height: 38px;
            flex-basis: 38px;
            font-size: 19px;
        }

        .doctor-ayman-button-text {
            font-size: 17px;
            line-height: 1.8;
        }

        .doctor-ayman-button-arrow {
            width: 32px;
            height: 32px;
            flex-basis: 32px;
            font-size: 19px;
        }
    }

    /* ==============================
       زر تحميل تطبيق دكتور
    ============================== */

    .doctor-app-card {
        padding: 0;
        overflow: hidden;
        border: none;
        background: transparent;
        box-shadow: none;
    }

    .doctor-app-button {
        width: 100%;
        min-height: 116px;

        padding: 18px 22px;

        border-radius: 18px;

        background: linear-gradient(
            135deg,
            #b8f28b 0%,
            #8ee36b 100%
        );

        color: #123b16;
        text-decoration: none;

        display: flex;
        align-items: center;
        justify-content: center;
        gap: 13px;

        position: relative;
        overflow: hidden;

        border: 1px solid rgba(45, 130, 40, 0.15);

        box-shadow:
            0 8px 22px rgba(76, 175, 80, 0.20),
            inset 0 1px 0 rgba(255, 255, 255, 0.55);

        transition:
            transform 0.25s ease,
            box-shadow 0.25s ease,
            background 0.25s ease;
    }

    .doctor-app-button::before {
        content: "";

        position: absolute;

        top: 0;
        left: -100%;

        width: 60%;
        height: 100%;

        background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.35),
            transparent
        );

        transform: skewX(-20deg);

        transition: left 0.6s ease;
    }

    .doctor-app-button:hover {
        transform: translateY(-3px);

        background: linear-gradient(
            135deg,
            #a9ed78 0%,
            #7cda58 100%
        );

        box-shadow:
            0 12px 28px rgba(76, 175, 80, 0.28),
            inset 0 1px 0 rgba(255, 255, 255, 0.65);
    }

    .doctor-app-button:hover::before {
        left: 140%;
    }

    .doctor-app-button:active {
        transform: translateY(-1px);
    }

    .doctor-app-icon {
        width: 44px;
        height: 44px;

        flex: 0 0 44px;

        display: flex;
        align-items: center;
        justify-content: center;

        background: rgba(255, 255, 255, 0.55);

        border: 1px solid rgba(255, 255, 255, 0.65);

        border-radius: 13px;

        font-size: 23px;

        box-shadow:
            0 4px 10px rgba(0, 0, 0, 0.08);
    }

    .doctor-app-content {
        flex: 1;

        display: flex;
        flex-direction: column;

        align-items: center;
        justify-content: center;

        text-align: center;

        gap: 3px;
    }

    .doctor-app-title {
        color: #033808;

        font-size: 20px;
        line-height: 1.4;

        font-weight: 900;
    }

    .doctor-app-text {
        color: #010c02;

        font-size: 16px;
        line-height: 1.5;

        font-weight: 600;
    }

    .doctor-app-download {
        color: #03290a;

        font-size: 16px;
        line-height: 1.5;

        font-weight: 900;

        margin-top: 3px;
    }

    .doctor-app-arrow {
        width: 38px;
        height: 38px;

        flex: 0 0 38px;

        display: flex;
        align-items: center;
        justify-content: center;

        border-radius: 50%;

        background: rgba(255, 255, 255, 0.48);

        color: #176b22;

        font-size: 22px;
        font-weight: bold;

        transition:
            transform 0.25s ease,
            background 0.25s ease;
    }

    .doctor-app-button:hover .doctor-app-arrow {
        transform: translateX(-4px);

        background: rgba(255, 255, 255, 0.70);
    }

    @media (max-width: 767px) {

        .doctor-app-button {
            min-height: 105px;

            padding: 15px 14px;

            gap: 9px;

            border-radius: 16px;
        }

        .doctor-app-icon {
            width: 38px;
            height: 38px;

            flex-basis: 38px;

            font-size: 20px;
        }

        .doctor-app-title {
            font-size: 16px;
        }

        .doctor-app-text {
            font-size: 13px;
        }

        .doctor-app-download {
            font-size: 13px;
        }

        .doctor-app-arrow {
            width: 32px;
            height: 32px;

            flex-basis: 32px;

            font-size: 19px;
        }
    }

    /* =========================
       SEARCH
    ========================= */

    .doctor-search-wrapper {
        padding: 0 20px;
        max-width: 1250px;
        margin: 0 auto;
    }

    .doctor-search-box {
        background: #fff;
        border-radius: 18px;
        margin-bottom: 40px;
        box-shadow: 0 15px 40px rgba(0,0,0,0.10);
        display: flex;
        flex-wrap: wrap;
        align-items: stretch;
        border: 1px solid #e2e8f0;
        overflow: hidden;
        direction: rtl;
    }

    .doctor-search-field {
        flex: 1 1 240px;
        min-width: 200px;
        padding: 13px 15px;
        display: flex;
        flex-direction: column;
        border-left: 1px solid #eee;
    }

    .doctor-search-label {
        font-size: 16px;
        color: #111827;
        margin-right: 10px;
        margin-bottom: 4px;
        font-weight: 600;
    }

    .doctor-search-row {
        display: flex;
        align-items: center;
    }

    .doctor-search-icon {
        font-size: 24px;
        margin-left: 7px;
    }

    .doctor-search-select,
    .doctor-search-input {
        border: none;
        width: 100%;
        outline: none;
        background: transparent;
        font-size: 16px;
        font-weight: 700;
        color: #111827;
    }

    .doctor-search-input {
        padding: 4px 0;
    }

    .doctor-search-button {
        background: #7cf046;
        color: #000;
        border: none;
        padding: 0 35px;
        font-size: 24px;
        font-weight: 900;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 150px;
        min-height: 65px;
        transition: 0.2s ease;
    }

    .doctor-search-button:hover {
        background: #68dc35;
    }

    /* =========================
       SYMPTOMS
    ========================= */

    .doctor-symptoms {
        max-width: 1100px;
        margin: 30px auto;
        padding: 0 15px;
    }

    .doctor-symptoms-box {
        background: linear-gradient(135deg, #ecfeff, #e0f2fe);
        border: 1px solid #bae6fd;
        border-radius: 22px;
        padding: 28px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        flex-wrap: wrap;
        direction: rtl;
        box-shadow: 0 6px 20px rgba(14,116,144,0.08);
    }

    .doctor-symptoms-text {
        flex: 1;
        min-width: 260px;
    }

    .doctor-symptoms-label {
        font-size: 15px;
        color: #0369a1;
        font-weight: 800;
        margin-bottom: 7px;
    }

    .doctor-symptoms-title {
        margin: 0 0 8px;
        color: #0f172a;
        font-size: 24px;
        font-weight: 800;
    }

    .doctor-symptoms-description {
        margin: 0;
        color: #475569;
        line-height: 1.8;
        font-size: 15px;
    }

    .doctor-symptoms-button {
        border: none;
        background: #0284c7;
        color: #fff;
        padding: 14px 25px;
        border-radius: 13px;
        font-size: 16px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 5px 15px rgba(2,132,199,0.25);
        white-space: nowrap;
    }

    /* =========================
       SPECIALTIES
    ========================= */

    .doctor-specialties {
        direction: rtl;
        padding: 20px;
    }

    .doctor-specialties-title {
        font-size: 28px;
        font-weight: bold;
        margin-bottom: 20px;
    }

    .doctor-specialties-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 15px;
    }

    .doctor-specialty-card {
        border: 2px solid #3debd3;
        border-radius: 20px;
        padding: 15px;
        text-align: center;
        cursor: pointer;
        transition: 0.25s ease;
        background: #fff;
    }

    .doctor-specialty-card:hover {
        background: #f0fff4;
        transform: translateY(-3px);
        box-shadow: 0 7px 18px rgba(0,0,0,0.07);
    }

    .doctor-specialty-icon {
        font-size: 30px;
        margin-bottom: 10px;
    }

    .doctor-specialty-name {
        font-weight: bold;
        color: #000;
    }

    .doctor-specialty-count {
        font-size: 12px;
        color: #666;
        margin-top: 4px;
    }

    /* =========================
       TABLET
    ========================= */

    @media (max-width: 900px) {
        .doctor-hero-content {
            width: 47%;
            left: 4%;
        }

        .doctor-hero-title {
            font-size: 30px;
        }

        .doctor-hero-description {
            font-size: 16px;
        }

        .doctor-benefits {
            grid-template-columns: repeat(3, 1fr);
        }
    }

    /* =========================
       MOBILE
    ========================= */

    @media (max-width: 767px) {
        .doctor-header {
            padding: 22px 15px 15px;
        }

        .doctor-logo-title {
            font-size: 43px;
        }

        .doctor-subtitle {
            font-size: 16px;
        }

        .doctor-hero {
            width: calc(100% - 24px);
            margin: 12px auto 22px;
            border-radius: 18px;
            display: flex;
            flex-direction: column;
        }

       @media (max-width: 767px) {

    .doctor-hero-image {
    width: 100%;
    height: auto;
    aspect-ratio: 768 / 550;
    object-fit: cover;
}

}

        .doctor-hero-content {
            position: static;
            transform: none;
            width: 100%;
            padding: 22px 20px 24px;
            background: #fff;
            text-align: center;
        }

        .doctor-hero-badge {
            font-size: 13px;
        }

        .doctor-hero-title {
            font-size: 27px;
            margin-bottom: 10px;
        }

        .doctor-hero-description {
            font-size: 16px;
            line-height: 1.75;
            margin-bottom: 16px;
        }

        .doctor-hero-button {
            width: 100%;
            font-size: 17px;
        }

        .doctor-benefits {
            grid-template-columns: 1fr;
            gap: 12px;
            padding: 0 15px;
            margin-bottom: 25px;
        }

        .doctor-benefit-card {
            padding: 15px;
        }

        .doctor-search-wrapper {
            padding: 0 12px;
        }

        .doctor-search-box {
            border-radius: 15px;
        }

        .doctor-search-field {
            flex: 1 1 100%;
            min-width: 100%;
            border-left: none;
            border-bottom: 1px solid #eee;
        }

        .doctor-search-button {
            width: 100%;
            min-height: 58px;
            font-size: 22px;
        }

        .doctor-symptoms {
            padding: 0 12px;
        }

        .doctor-symptoms-box {
            padding: 22px 18px;
            text-align: center;
            justify-content: center;
        }

        .doctor-symptoms-text {
            min-width: 100%;
        }

        .doctor-symptoms-button {
            width: 100%;
        }

        .doctor-specialties {
            padding: 15px 12px;
        }

        .doctor-specialties-title {
            font-size: 23px;
            text-align: center;
        }

        .doctor-specialties-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
        }

        .doctor-specialty-card {
            padding: 12px 8px;
        }

        .doctor-specialty-icon {
            font-size: 27px;
        }
    }

    @media (max-width: 380px) {
        .doctor-logo-title {
            font-size: 37px;
        }

        .doctor-specialties-grid {
            grid-template-columns: 1fr 1fr;
        }
    }

    /* =========================
       FOOTER
    ========================= */

    .doctor-footer {
        background: #0f172a;
        color: #cbd5e1;
        margin-top: 40px;
        padding: 32px 20px 24px;
        direction: rtl;
        text-align: center;
        border-top: 3px solid #0284c7;
    }

    .doctor-footer-inner {
        max-width: 1100px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
    }

    .doctor-footer-brand {
        font-size: 20px;
        font-weight: 800;
        color: #ffffff;
    }

    .doctor-footer-desc {
        margin: 0;
        font-size: 14px;
        color: #94a3b8;
        max-width: 560px;
        line-height: 1.7;
    }

    .doctor-footer-links {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        align-items: center;
        gap: 12px 28px;
        margin: 4px 0;
    }

    .doctor-footer-link {
        color: #e2e8f0;
        text-decoration: none;
        font-size: 15px;
        font-weight: 700;
        transition: color 0.2s ease;
    }

    .doctor-footer-link:hover {
        color: #38bdf8;
    }

    .doctor-footer-copy {
        width: 100%;
        border-top: 1px solid #1e293b;
        padding-top: 14px;
        margin-top: 4px;
        font-size: 13px;
        color: #64748b;
    }
`;

function HomePage() {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [fSpecialty, setFSpecialty] = useState('الكل');
    const [fCity, setFCity] = useState('الكل');
    const [fArea, setFArea] = useState('الكل');
  const siteSchema = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "Organization",
            "@id": "https://www.doctoreg.online/#organization",
            "name": "دكتور EG",
            "alternateName": ["DOCTOR EG", "دكتور eg", "DoctorEg"],
            "url": "https://www.doctoreg.online/",
            "description": "دكتور EG لحجز مواعيد الأطباء في مصر والبحث عن الأطباء حسب التخصص والمحافظة والمنطقة.",
            "areaServed": {
                "@type": "Country",
                "name": "Egypt"
            }
        },
        {
            "@type": "WebSite",
            "@id": "https://www.doctoreg.online/#website",
            "url": "https://www.doctoreg.online/",
            "name": "دكتور EG",
            "alternateName": ["DOCTOR EG", "دكتور eg"],
            "publisher": {
                "@id": "https://www.doctoreg.online/#organization"
            },
            "inLanguage": "ar-EG",
            "potentialAction": {
                "@type": "SearchAction",
                "target": "https://www.doctoreg.online/search?name={search_term_string}",
                "query-input": "required name=search_term_string"
            }
        }
    ]
};

    const handleSearchRedirect = (specialty = 'الكل', city = 'الكل', area = 'الكل', name = '') => {
        const params = new URLSearchParams();
        if (name) params.append('name', name);
        if (specialty !== 'الكل') params.append('specialty', specialty);
        if (city !== 'الكل') params.append('city', city);
        if (area !== 'الكل') params.append('area', area);
        navigate(`/search?${params.toString()}`);
    };
    const handleHomeSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();

        handleSearchRedirect(
            fSpecialty,
            fCity,
            fArea,
            searchTerm
        );
    }
};
useEffect(() => {
       console.log('✅ HOME CANONICAL EFFECT RUNNING');
    let canonical = document.querySelector('link[rel="canonical"]');

    if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
    }

    canonical.setAttribute(
        'href',
        'https://www.doctoreg.online/'
    );
}, []);

return (
    <>
        <style>{homePageStyles}</style>

        <div className="doctor-home">

            {/* ==============================
                SEO
            ============================== */}
           <Helmet>
                <title>دكتور EG | حجز أفضل الأطباء في مصر</title>

                <meta
                    name="description"
                    content="احجز موعدك مع الأطباء والاستشاريين في مصر بسهولة عبر دكتور EG. ابحث عن الطبيب حسب التخصص والمحافظة والمنطقة واحجز موعدك أونلاين مجاناً."
                />

                <meta property="og:site_name" content="دكتور EG" />

                <meta
                    name="robots"
                    content="index, follow"
                />

                <script type="application/ld+json">
                    {JSON.stringify(siteSchema)}
                </script>
            </Helmet>


            {/* ==============================
                HEADER
            ============================== */}
           <header className="doctor-header">

    <h1
  className="doctor-logo-title"
  style={{
    fontSize: '44px',
    fontWeight: '900',
    whiteSpace: 'nowrap',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '5px',
    width: '100%',
    letterSpacing: '-1px'
  }}
>
  دكتور EG
 <span style={{
  fontSize: '30px',
  fontWeight: '900',
  whiteSpace: 'nowrap',
  letterSpacing: '0'
}}>
  | DOCTOR EG
</span>
</h1>

    <p
  className="doctor-subtitle"
  style={{
    color: '#000000',
    fontSize: '19px',
    fontWeight: '800',
    opacity: 1,
    lineHeight: '1.7',
    textShadow: '0 0 0.3px #000000'
  }}
>
  احجز طبيبك الآن بكل سهولة
</p>

</header>


         {/* ==============================
    HERO BANNER
============================== */}
<section className="doctor-hero">

    <picture>
        <source
            media="(max-width: 767px)"
            srcSet="/doctor-hero-mobile.webp"
            type="image/webp"
        />

        <img
            src="/doctor-hero.webp"
            alt="دكتور EG لحجز الأطباء في مصر"
            className="doctor-hero-image"
            fetchPriority="high"
            loading="eager"
            decoding="async"
        />
    </picture>

                <div className="doctor-hero-content">

                    <div className="doctor-hero-badge">
                        🩺   دكتور EG لحجز الأطباء
                    </div>

                    <h2 className="doctor-hero-title">
                        ابحث عن طبيبك واحجز موعدك بسهولة
                    </h2>

                    <p className="doctor-hero-description">
                        ابحث عن الطبيب المناسب لك حسب التخصص والمحافظة والمنطقة，
                        واختار الموعد اللي يناسبك.
                    </p>

                    <button
                        className="doctor-hero-button"
                        onClick={() => {
                            document
                                .getElementById('doctor-search-section')
                                ?.scrollIntoView({
                                    behavior: 'smooth',
                                    block: 'center'
                                });
                        }}
                    >
                        🔍 ابحث عن طبيب الآن
                    </button>

                </div>

            </section>


            {/* ==============================
                BENEFITS
            ============================== */}
            <section className="doctor-benefits">
<Link
    to="/medical-articles"
    className="doctor-benefit-card"
   style={{
    textDecoration: 'none',
    color: 'inherit',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    gap: '8px'
}}
>
    <div className="doctor-benefit-icon">
        📚
    </div>

    <h3 className="doctor-benefit-title">
        كل يوم معلومة
    </h3>

   <p
  className="doctor-benefit-text"
  style={{
    color: '#1e293b',
    fontSize: '17px',
    fontWeight: '700',
    lineHeight: '1.9',
    opacity: 1,
    letterSpacing: '0.2px'
  }}
>
  اكتشف مقالات طبية ومعلومات صحية مفيدة
  في مختلف التخصصات الطبية.
</p>
</Link>


         <div className="doctor-benefit-card doctor-ayman-card">
    <Link
        to="/dr/دكتور-ايمن-عجيب-استشاري-مخ-وأعصاب-وعمود-فقري"
        className="doctor-ayman-button"
    >
        <span className="doctor-ayman-button-icon">👨‍⚕️</span>

        <span className="doctor-ayman-button-text">
            احجز مباشرة الآن
            <br />
            مع الدكتور أيمن عجيب
            <br />
            استشاري المخ والأعصاب والعمود الفقري
        </span>

        <span className="doctor-ayman-button-arrow">
            ←
        </span>
    </Link>
</div>


                <div className="doctor-benefit-card doctor-app-card">
    <a
        href="https://play.google.com/store/apps/details?id=com.doctorplatform.app&pcampaignid=web_share"
        target="_blank"
        rel="noopener noreferrer"
        className="doctor-app-button"
        aria-label="تحميل تطبيق دكتور من جوجل بلاي"
    >

        <span className="doctor-app-icon">
            📱
        </span>

        <span className="doctor-app-content">

            <span className="doctor-app-title">
                حمل تطبيق دكتور للأندرويد
            </span>

            <span className="doctor-app-text">
                احجز موعدك بضغطة واحدة من موبايلك
            </span>

            <span className="doctor-app-download">
                اضغط هنا وحمّل التطبيق الآن من جوجل بلاي
            </span>

        </span>

        <span className="doctor-app-arrow">
            ←
        </span>

    </a>
</div>

            </section>


            {/* ==============================
                SEARCH SECTION
            ============================== */}
            <section
                id="doctor-search-section"
                className="doctor-search-wrapper"
            >

                <div className="doctor-search-box">

                    {/* 1. التخصص */}
                    <div className="doctor-search-field">

                        <label
                            htmlFor="home-specialty-select"
                            className="doctor-search-label"
                        >
                            أنا أبحث عن دكتور
                        </label>

                        <div className="doctor-search-row">

                            <span className="doctor-search-icon">
                                🩺
                            </span>

                            <select
                                id="home-specialty-select"
                                aria-label="أنا أبحث عن دكتور - التخصص"
                                value={fSpecialty}
                                onChange={(e) =>
                                    setFSpecialty(e.target.value)
                                }
                                onKeyDown={handleHomeSearchKeyDown}
                                className="doctor-search-select"
                            >
                                <option value="الكل">
                                    اختيار التخصص
                                </option>

                                {medicalSpecialties
                                    .filter((s) => s !== "الكل")
                                    .map((s) => (
                                        <option
                                            key={s}
                                            value={s}
                                        >
                                            {s}
                                        </option>
                                    ))}
                            </select>

                        </div>

                    </div>


                    {/* 2. المحافظة */}
                    <div className="doctor-search-field">

                        <label
                            htmlFor="home-city-select"
                            className="doctor-search-label"
                        >
                            في محافظة
                        </label>

                        <div className="doctor-search-row">

                            <span className="doctor-search-icon">
                                📍
                            </span>

                            <select
                                id="home-city-select"
                                aria-label="في محافظة"
                                value={fCity}
                                onChange={(e) => {
                                    setFCity(e.target.value);
                                    setFArea("الكل");
                                }}
                                onKeyDown={handleHomeSearchKeyDown}
                                className="doctor-search-select"
                            >
                                <option value="الكل">
                                    كل المحافظات
                                </option>

                                {Object.keys(egyptLocations).map((g) => (
                                    <option
                                        key={g}
                                        value={g}
                                    >
                                        {g}
                                    </option>
                                ))}
                            </select>

                        </div>

                    </div>


                    {/* 3. المنطقة */}
                    <div
                        className="doctor-search-field"
                        style={{
                            opacity: fCity === "الكل" ? 0.6 : 1,
                            transition: "0.3s"
                        }}
                    >

                        <label
                            htmlFor="home-area-select"
                            className="doctor-search-label"
                        >
                            في منطقة
                        </label>

                        <div className="doctor-search-row">

                            <span className="doctor-search-icon">
                                🏘️
                            </span>

                            <select
                                id="home-area-select"
                                aria-label="في منطقة"
                                disabled={fCity === "الكل"}
                                value={fArea}
                                onChange={(e) =>
                                    setFArea(e.target.value)
                                }
                                onKeyDown={handleHomeSearchKeyDown}
                                className="doctor-search-select"
                                style={{
                                    cursor:
                                        fCity === "الكل"
                                            ? "not-allowed"
                                            : "pointer"
                                }}
                            >

                                <option value="الكل">
                                    اختيار المنطقة
                                </option>

                                {fCity !== "الكل" &&
                                    egyptLocations[fCity]?.map(
                                        (area) => (
                                            <option
                                                key={area}
                                                value={area}
                                            >
                                                {area}
                                            </option>
                                        )
                                    )}

                            </select>

                        </div>

                    </div>


                    {/* 4. اسم الدكتور */}
                    <div className="doctor-search-field">

                        <label
                            htmlFor="home-doctor-input"
                            className="doctor-search-label"
                        >
                            أو اكتب اسم الدكتور
                        </label>

                        <div className="doctor-search-row">

                            <span className="doctor-search-icon">
                                🔍
                            </span>

                            <input
    id="home-doctor-input"
    aria-label="أو اكتب اسم الدكتور"
    placeholder="اكتب اسم الدكتور"
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
    onKeyDown={handleHomeSearchKeyDown}
    className="doctor-search-input"
/>

                        </div>

                    </div>


                    {/* زر البحث */}
                    <button
                        onClick={() =>
                            handleSearchRedirect(
                                fSpecialty,
                                fCity,
                                fArea,
                                searchTerm
                            )
                        }
                        className="doctor-search-button"
                    >
                        ابحث 🔍
                    </button>

                </div>

            </section>


            {/* ==============================
                SYMPTOM ASSISTANT
            ============================== */}
            <section className="doctor-symptoms">

                <div className="doctor-symptoms-box">

                    <div className="doctor-symptoms-text">

                        <div className="doctor-symptoms-label">
                            🔍 مش عارف تروح لأي دكتور؟
                        </div>

                        <h2 className="doctor-symptoms-title">
                            احكي لنا عن أعراضك
                        </h2>

                        <p className="doctor-symptoms-description">
                            اكتب الأعراض التي تشعر بها，
                            وهنساعدك في الوصول إلى التخصص المناسب
                            والطبيب المناسب.
                        </p>

                    </div>


                    <button
                        onClick={() => navigate('/symptoms')}
                        className="doctor-symptoms-button"
                    >
                        🩺 ابدأ الآن
                    </button>

                </div>

            </section>


            {/* ==============================
                SPECIALTIES
            ============================== */}
            <section className="doctor-specialties">

                <h2 className="doctor-specialties-title">
                    اختار التخصص اللي محتاجه:
                </h2>

                <div className="doctor-specialties-grid">

                   {specialtiesData.map((spec) => (
                        <Link
                            key={spec.name}
                            to={`/doctors/${encodeURIComponent(
                                spec.name.trim().replace(/\s+/g, '-')
                            )}`}
                            className="doctor-specialty-card"
                        >
                            <div className="doctor-specialty-icon">
                                {spec.icon}
                            </div>

                            <div className="doctor-specialty-name">
                                {spec.name}
                            </div>

                            <div className="doctor-specialty-count">
                                {spec.count} دكتور
                            </div>
                        </Link>
                    ))}

               </div>

            </section>

            {/* إعلان أدسنس قبل الفوتر */}
            <div style={{ maxWidth: '1100px', margin: '10px auto 0 auto', padding: '0 20px' }}>
                <AdSenseUnit
                    slot="6758833972"
                    adKey="home-bottom"
                    style={{ maxWidth: '970px', margin: '20px auto 0 auto' }}
                />
            </div>

            {/* ==============================
                FOOTER
            ============================== */}
            <footer className="doctor-footer">
                <div className="doctor-footer-inner">
                    <div className="doctor-footer-brand">دكتور EG</div>
                    <p className="doctor-footer-desc">
                        منصتك الطبية لحجز أفضل الأطباء والاستشاريين في جميع محافظات مصر أونلاين مجاناً.
                    </p>
                    <nav className="doctor-footer-links" aria-label="روابط سريعة">
                        <Link to="/about" className="doctor-footer-link">من نحن</Link>
                        <Link to="/contact" className="doctor-footer-link">اتصل بنا</Link>
                        <Link to="/privacy-policy" className="doctor-footer-link">سياسة الخصوصية</Link>
                    </nav>
                    <div className="doctor-footer-copy">
                        © {new Date().getFullYear()} دكتور EG — جميع الحقوق محفوظة
                    </div>
                </div>
            </footer>

        </div>
    </>
);
}

export default HomePage;