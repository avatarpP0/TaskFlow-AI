# TaskFlow AI

تطبيق إدارة مشاريع بنمط كانبان (Kanban) مستوحى من تصميم Notion، مع دعم كامل للغتين العربية والإنجليزية (RTL / LTR)، شريط متابعة التقدم، وميزة الترتيب الذكي حسب الأولوية وموعد الاستحقاق.

**صنع بواسطة محمد تامر**

---

## النشر على Vercel

المشروع مهيأ بالكامل للنشر على Vercel عبر ملف `vercel.json`.

### الطريقة الأولى: عبر GitHub (موصى بها)
1. ارفع المشروع إلى مستودع على **GitHub**.
2. ادخل إلى [Vercel](https://vercel.com/new) واضغط **Import Project** واختر المستودع.
3. سيتعرف Vercel تلقائيًا على الإعدادات من `vercel.json`:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. اضغط **Deploy**.

### الطريقة الثانية: عبر Vercel CLI
```bash
npm install -g vercel
vercel --prod
```

### خطوة مهمة لتفعيل تسجيل الدخول بـ Google (Firebase Auth)
بعد الحصول على رابط الموقع على Vercel (مثل `your-app.vercel.app`):
1. افتح **Firebase Console** ثم المشروع `verdant-trainer-l8gvj`.
2. اذهب إلى **Authentication → Settings → Authorized domains**.
3. اضغط **Add domain** وأضف نطاق Vercel الخاص بك (مثل `your-app.vercel.app`).

> **ملاحظة:** لا يتطلب التطبيق أي متغيرات بيئة سرية للنشر الأساسي؛ إعدادات Firebase العامة موجودة في `firebase-applet-config.json` وتتم حماية البيانات عبر قواعد `firestore.rules`.

---

## التشغيل محليًا

```bash
npm install
npm run dev
```

للتحقق من البناء الإنتاجي:

```bash
npm run typecheck
npm run build
```
