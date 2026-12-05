import { createContext, useContext, useEffect, useMemo, useState } from "react";

const LanguageContext = createContext({ language: "English", setLanguage: () => {}, t: (v) => v });
const AR = {
  "Dashboard":"لوحة التحكم", "Users":"المستخدمون", "Riders":"الطلاب", "Drivers":"السائقون",
  "Request Management":"إدارة الطلبات", "Complaints":"الشكاوى", "Rides":"الرحلات", "Routes":"المسارات",
  "Reports":"التقارير", "Notifications":"الإشعارات", "Reviews & Ratings":"التقييمات والمراجعات",
  "Admin Management":"إدارة المسؤولين", "Audit Log":"سجل العمليات", "Settings":"الإعدادات", "Log Out":"تسجيل الخروج",
  "Search…":"بحث…", "Search...":"بحث...", "Search riders by name or phone…":"ابحث باسم الطالب أو رقم الهاتف…",
  "Search drivers by name or plate…":"ابحث باسم السائق أو رقم اللوحة…", "Search routes…":"ابحث عن المسارات…",
  "Search notifications…":"ابحث في الإشعارات…", "Search reviews…":"ابحث في المراجعات…", "Search admins…":"ابحث عن المسؤولين…",
  "Search audit log…":"ابحث في سجل العمليات…", "Search riders, drivers, rides…":"ابحث عن الطلاب والسائقين والرحلات…",
  "Manage your account and preferences":"إدارة حسابك وتفضيلاتك", "Save Changes":"حفظ التغييرات", "Profile":"الملف الشخصي",
  "Full name":"الاسم بالكامل", "Email":"البريد الإلكتروني", "Phone":"رقم الهاتف", "Preferences":"التفضيلات",
  "Email notifications":"إشعارات البريد الإلكتروني", "Receive updates by email":"استلام التحديثات عبر البريد الإلكتروني",
  "New driver alerts":"تنبيهات السائقين الجدد", "When a driver applies to join":"عند تقديم سائق طلب انضمام",
  "Complaint alerts":"تنبيهات الشكاوى", "When a new complaint is filed":"عند تقديم شكوى جديدة",
  "Weekly report":"التقرير الأسبوعي", "Summary every Monday":"ملخص كل يوم اثنين", "Language":"اللغة",
  "Choose the dashboard language":"اختر لغة لوحة التحكم", "Security":"الأمان", "Password":"كلمة المرور",
  "Last changed 30 days ago":"آخر تغيير منذ 30 يومًا", "Change password":"تغيير كلمة المرور",
  "Two-factor authentication":"المصادقة الثنائية", "Add an extra layer of security to your account":"أضف طبقة حماية إضافية لحسابك",
  "Change photo":"تغيير الصورة", "Remove photo":"إزالة الصورة", "Upload photo":"رفع صورة", "Profile photo":"الصورة الشخصية", "JPG or PNG · Up to 2 MB":"JPG أو PNG · حتى 2 ميجابايت", "Photo must be 2 MB or less":"يجب ألا يتجاوز حجم الصورة 2 ميجابايت", "Could not save profile photo. Try a smaller image.":"تعذر حفظ الصورة الشخصية. جرّب صورة أصغر.", "Set as":"تعيين كـ", "Role Applications":"طلبات الانضمام", "Search applications by name, email or role…":"ابحث بالاسم أو البريد أو نوع الصلاحية…", "Applicant":"مقدم الطلب", "Requested role":"الصلاحية المطلوبة", "Submitted":"تاريخ التقديم", "Access":"الصلاحية", "Review university members requesting Rider or Driver access":"مراجعة طلبات الطلاب للحصول على صلاحية راكب أو سائق", "University email":"إيميل الجامعة", "Requested role":"الصلاحية المطلوبة", "Submitted":"تاريخ التقديم", "Access":"الصلاحية", "Access Granted":"تم منح الصلاحية", "Pending Review":"بانتظار المراجعة", "Total Applications":"إجمالي الطلبات", "Rider and Driver requests":"طلبات راكب وسائق", "Awaiting admin decision":"في انتظار قرار الأدمن", "Approved applications":"الطلبات المقبولة", "Rider access granted":"تم منح صلاحية راكب", "Driver access granted":"تم منح صلاحية سائق", "Not granted":"لم تُمنح", "No access":"لا توجد صلاحية", "Reject":"رفض", "Approve":"قبول", "Pending":"قيد المراجعة", "Approved":"مقبول", "Rejected":"مرفوض", "Super Admin":"مدير عام", "Admin":"المسؤول", "+ Add Admin":"+ إضافة مسؤول", "+ Add Route":"+ إضافة مسار", "English":"English", "العربية":"العربية",
  "Welcome to FE SEKTY":"مرحبًا بك في FE SEKTY", "Manage your rides and monitor your platform":"أدر رحلاتك وتابع منصتك",
  "Total Users":"إجمالي المستخدمين", "Insights about your platform":"إحصائيات حول منصتك", "Total Requests":"إجمالي الطلبات", "Track and manage all ride requests":"تابع وأدر جميع طلبات الرحلات", "Review and resolve rider and driver complaints":"راجع شكاوى الطلاب والسائقين وحلها", "Manage fixed routes and stops":"إدارة المسارات والمحطات الثابتة", "Track every admin action on the platform":"تتبع كل إجراءات المسؤولين على المنصة", "Enter driver name":"أدخل اسم السائق", "Unassigned":"غير معيّن", "Assigned":"تم التعيين", "New password":"كلمة المرور الجديدة", "Enter a new password with at least 6 characters":"أدخل كلمة مرور جديدة لا تقل عن 6 أحرف", "Active Drivers":"السائقون النشطون", "Rides (this month)":"الرحلات (هذا الشهر)",
  "Active Routes":"المسارات النشطة", "Pending Approvals":"موافقات معلقة", "Review now":"راجع الآن", "Rides Overview":"نظرة عامة على الرحلات",
  "Needs Attention":"يحتاج إلى متابعة", "Recent Activity":"النشاط الأخير", "Top Routes":"أهم المسارات", "Top Drivers":"أفضل السائقين",
  "Insights about your platform":"إحصائيات حول منصتك", "Export PDF":"تصدير PDF", "This Week":"هذا الأسبوع", "This Month":"هذا الشهر",
  "Total Rides":"إجمالي الرحلات", "Completion Rate":"معدل الإكمال", "Avg. Rating":"متوسط التقييم", "Driver":"السائق", "Rating":"التقييم",
  "Manage all registered riders":"إدارة جميع الطلاب المسجلين", "Manage drivers and their vehicles":"إدارة السائقين ومركباتهم",
  "Manage fixed routes and stops":"إدارة المسارات والمحطات الثابتة", "Stay updated with platform activity":"تابع نشاط المنصة",
  "What riders say about drivers":"آراء الطلاب في السائقين", "Manage admin accounts and permissions":"إدارة حسابات وصلاحيات المسؤولين",
  "Track every admin action on the platform":"تتبع جميع إجراءات المسؤولين على المنصة", "All":"الكل", "Active":"نشط",
  "Banned":"محظور", "Pending verification":"بانتظار التحقق", "Pending":"معلق", "Inactive":"غير نشط", "Offline":"غير متصل",
  "Online":"متصل", "Rejected":"مرفوض", "Completed":"مكتمل", "Cancelled":"ملغي", "In Progress":"قيد التنفيذ", "Open":"مفتوح",
  "In Review":"قيد المراجعة", "View":"عرض", "Edit":"تعديل", "Ban":"حظر", "Activate":"تفعيل", "Remove":"حذف",
  "Cancel":"إلغاء", "Assign":"تعيين", "Flag":"إبلاغ", "Flagged":"تم الإبلاغ", "Mark all as read":"تحديد الكل كمقروء",
  "Export CSV":"تصدير CSV", "Filter":"تصفية", "Sort: Newest":"ترتيب: الأحدث", "Sort: Oldest":"ترتيب: الأقدم",
  "Sort: Most rides":"ترتيب: الأكثر رحلات", "Sort: Rating":"ترتيب: التقييم", "No results found.":"لا توجد نتائج.",
  "Actions":"الإجراءات", "Status":"الحالة", "Joined":"تاريخ الانضمام", "Phone":"رقم الهاتف", "University":"الجامعة",
  "Student ID":"رقم الطالب", "Rides":"الرحلات", "Documents":"المستندات", "Vehicle":"المركبة", "Showing":"عرض", "of":"من", "Approve":"موافقة", "Rejected":"مرفوض", "Online":"متصل", "Unassigned":"غير معيّن", "Export PDF":"تصدير PDF",
  "Prev":"السابق", "Next":"التالي", "Save":"حفظ", "Close":"إغلاق", "Confirm":"تأكيد", "Are you sure?":"هل أنت متأكد؟",
  "+ Add Admin":"+ إضافة مسؤول", "+ Add Route":"+ إضافة مسار", "Add Admin":"إضافة مسؤول", "Add Route":"إضافة مسار",
  "Name":"الاسم", "Role":"الدور", "Last Active":"آخر نشاط", "Vehicle Type":"نوع المركبة", "Plate":"رقم اللوحة",
  "Details":"التفاصيل", "Requester Role":"نوع مقدم الطلب", "Route":"المسار", "Driver":"السائق", "Priority":"الأولوية", "Access":"الصلاحية", "Submitted":"تاريخ التقديم", "Create":"إضافة", "Update":"تحديث", "Notifications (2)":"الإشعارات (2)",
  "Notifications":"الإشعارات", "Admin menu":"قائمة المسؤول", "Edit Profile":"تعديل الملف الشخصي", "Menu":"القائمة",
  "Name":"الاسم", "n":"الاسم", "e":"البريد الإلكتروني", "p":"رقم الهاتف", "u":"الجامعة", "j":"تاريخ الانضمام", "s":"الحالة", "requesterRole":"نوع مقدم الطلب", "Email":"البريد الإلكتروني", "Phone Number":"رقم الهاتف", "University":"الجامعة", "Student ID":"الرقم الجامعي",
  "License Number":"رقم الرخصة", "Plate Number":"رقم اللوحة", "Seats":"عدد المقاعد", "Distance":"المسافة", "Last Active":"آخر نشاط",
  "Comment":"التعليق", "Subject":"الموضوع", "Against":"ضد", "Time":"الوقت", "Read":"مقروء", "Role":"الدور",
  "Rider":"راكب", "Driver":"سائق", "Sort: Driver":"ترتيب حسب السائق", "Sort: Rider":"ترتيب حسب الراكب",
  "Sort by Driver":"ترتيب حسب السائق", "Sort by Rider":"ترتيب حسب الراكب", "Sort: Newest":"الأحدث", "Sort: Oldest":"الأقدم",
  "Sort: Most rides":"الأكثر رحلات", "Sort: Rating":"التقييم", "Average rating":"متوسط التقييم", "Rating distribution":"توزيع التقييمات",
  "All 24":"الكل 24", "Pending 8":"معلق 8", "Accepted 12":"مقبول 12", "Rejected 4":"مرفوض 4",
  "Online Now":"متصل الآن", "Roles":"الأدوار", "Active Now":"نشط الآن", "Super Admin":"مدير عام", "Manager":"مدير", "Support":"دعم فني",
  "Password":"كلمة المرور", "Last changed 30 days ago":"آخر تغيير منذ 30 يومًا",
  "New driver application":"طلب انضمام سائق جديد", "New complaint received":"تم استلام شكوى جديدة", "Ride cancelled":"تم إلغاء الرحلة", "New review":"مراجعة جديدة", "New route added":"تمت إضافة مسار جديد", "Driver banned":"تم حظر سائق",
  "Tarek Sayed applied to join as a driver":"تقدم طارق سيد للانضمام كسائق", "Sara Hassan filed a complaint against Hany Fathy":"قدمت سارة حسن شكوى ضد هاني فتحي",
  "Ride #4584 was cancelled by the rider":"تم إلغاء الرحلة رقم 4584 بواسطة الراكب", "Mona Ali left a 5-star review for Karim Nabil":"تركت منى علي تقييمًا بخمس نجوم لكريم نبيل",
  "Cairo University Route was added by Nour Ibrahim":"أضافت نور إبراهيم مسار جامعة القاهرة", "Hany Fathy was banned by Layla Samy":"حظرت ليلى سامي هاني فتحي",
  "Driver arrived late":"وصل السائق متأخرًا", "Wrong route taken":"تم اتخاذ مسار خاطئ", "Rider cancelled at pickup":"ألغى الراكب الرحلة عند نقطة الالتقاء", "Car was not clean":"السيارة لم تكن نظيفة",
  "Very polite driver and a smooth ride.":"السائق مهذب جدًا والرحلة كانت مريحة.", "On time, car was clean.":"وصل في الموعد وكانت السيارة نظيفة.", "Great trip, friendly driver.":"رحلة رائعة وسائق ودود.",
  "Nasr City → Downtown":"مدينة نصر ← وسط البلد", "Giza → Dokki":"الجيزة ← الدقي", "Cairo University → Downtown":"جامعة القاهرة ← وسط البلد", "Nasr City → New Cairo":"مدينة نصر ← القاهرة الجديدة",
  "Shorouk Academy":"أكاديمية الشروق", "Cairo University":"جامعة القاهرة", "Ain Shams":"عين شمس", "Helwan University":"جامعة حلوان",
  "Pending":"قيد الانتظار", "Approved":"مقبول", "Rejected":"مرفوض", "Active":"نشط", "Inactive":"غير نشط", "Online":"متصل", "Offline":"غير متصل", "Banned":"محظور", "Completed":"مكتمل", "Cancelled":"ملغي", "In Progress":"قيد التنفيذ", "Open":"مفتوح", "In Review":"قيد المراجعة", "Resolved":"تم الحل", "Accepted":"مقبول", "Unassigned":"غير معيّن", "Complete":"مكتمل", "Missing documents":"مستندات ناقصة", "Verified":"تم التحقق",
  "High":"مرتفع", "Medium":"متوسط", "Low":"منخفض", "Today":"اليوم", "Yesterday":"أمس", "Just now":"الآن", "5 min ago":"منذ 5 دقائق", "12 min ago":"منذ 12 دقيقة", "25 min ago":"منذ 25 دقيقة", "1 hour ago":"منذ ساعة", "2 min ago":"منذ دقيقتين", "3 hours ago":"منذ 3 ساعات", "2 days ago":"منذ يومين", "3 days ago":"منذ 3 أيام",
  "Driver Applications":"طلبات السائقين", "Review university members requesting Driver access":"مراجعة طلبات الطلاب للحصول على صلاحية سائق",
  "Search driver applications by name, email or phone…":"ابحث في طلبات السائقين بالاسم أو البريد أو الهاتف…",
  "Full name":"الاسم بالكامل", "Password":"كلمة المرور", "Email":"البريد الإلكتروني", "Phone Number":"رقم الهاتف",
  "ID":"المعرّف", "Name":"الاسم", "Status":"الحالة", "Joined":"تاريخ الانضمام", "Location":"الموقع",
  "Enter new password":"أدخل كلمة مرور جديدة", "Current password":"كلمة المرور الحالية", "New password":"كلمة المرور الجديدة",
  "Logging out...":"جارٍ تسجيل الخروج...", "Admin accounts":"حسابات المسؤولين", "Driver requests":"طلبات السائقين",
  "Admin":"مسؤول", "Confirm":"تأكيد", "Are you sure?":"هل أنت متأكد؟", "Rider":"راكب", "Driver":"سائق",
  "Approve":"موافقة", "Reject":"رفض", "Remove":"حذف", "Sort by Driver":"ترتيب حسب السائق", "Sort by Rider":"ترتيب حسب الراكب",
  "Manage admin accounts":"إدارة حسابات المسؤولين", "Ban reason":"سبب الحظر", "Current password is required":"كلمة المرور الحالية مطلوبة", "Password must be at least 6 characters":"يجب ألا تقل كلمة المرور عن 6 أحرف", "Could not update profile":"تعذر تحديث الملف الشخصي",
  "Rides Overview":"نظرة عامة على الرحلات", "Update your admin profile":"تحديث الملف الشخصي للمسؤول", "Respectful rider and punctual pickup.":"راكب محترم والالتزام بموعد الالتقاء.", "Good communication during the trip.":"تواصل جيد أثناء الرحلة.", "Requester Type":"نوع مقدم الطلب", "Location":"الموقع", "Week":"أسبوع", "Month":"شهر", "Year":"سنة", "Rides":"الرحلات", "Drivers":"السائقون",
};
// The dashboard is English-only. Keep the existing context API so page components
// can continue using useLanguage() without any UI language switcher.
export function translate(value) {
  return value;
}
export function LanguageProvider({ children }) {
  const value = useMemo(() => ({ language: "English", setLanguage: () => {}, t: (v) => v }), []);
  useEffect(() => {
    localStorage.setItem("fs-language", "English");
    document.documentElement.lang = "en";
    document.documentElement.dir = "ltr";
    document.body.classList.remove("rtl");
  }, []);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
export const useLanguage = () => useContext(LanguageContext);
