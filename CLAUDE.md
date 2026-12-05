# GradeTrackPro

تطبيق ويب موجّه للمعلمين لتتبع الدرجات والحضور، منشور على gradetrackpro.com.

## التقنيات
- Vite + React + TypeScript + shadcn-ui + Tailwind
- Capacitor لإصدار iOS/Android (أوامر `npm run ios:sync` / `android:sync`)
- Supabase (مجلد `supabase/` فيه الهجرات)
- كان المشروع مبنياً عبر Lovable؛ التطوير الآن بالكامل عبر Claude Code (لم يعد Lovable يُستخدم)

## أوامر مهمة
- `npm run dev` — تشغيل محلي
- `npm run build` — بناء الإنتاج
- `npm run lint` — فحص الكود
- `npm run test` — تشغيل الاختبارات (vitest)

## العمل الحالي
- يُبنى إصدار v2 في هذا المستودع: ميزة إنشاء أوراق إجابة (bubble sheets) على طراز ZipGrade وتصحيحها آلياً عبر OMR، بدعم كامل للعربية RTL. هذه إضافة كبيرة فقِسّمها إلى خطوات صغيرة.
- راجع تغييرات `/admin` بخصوص توجيه SPA قبل تعديلات التوجيه (routing) — كانت هناك مشكلة سابقة حُلّت هنا.

## تفضيلات العمل
- نفّذ المهام خطوة واحدة في كل مرة، ولا تشغّل عدة threads أو مهام فرعية بالتوازي على هذا المستودع — الهدف توفير حصة الاستخدام.
- قبل أي تعديل في قاعدة بيانات Supabase (migration)، اعرض الخطة أولاً.
- اسأل قبل أي حذف نهائي للبيانات أو push قسري (force-push).
