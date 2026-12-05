# GradeTrackPro — الحالة الحالية

آخر تحديث: 2026-12-05 · الإصدار في الكود: **2.1.6**

## 1. نظرة عامة
نظام إدارة درجات وحضور لأساتذة الهيئة العامة للتعليم التطبيقي (عربي RTL أولاً).
- **التقنية:** Vite + React + TypeScript + Tailwind + shadcn/ui، وCapacitor (iOS/Android)، وSupabase (قاعدة بيانات وتخزين ومصادقة).
- **الويب:** Vercel من فرع `v2`.
- **المتاجر:** App Store (آخر رفع 2.1.5، و2.1.6 جاهزة)، وGoogle Play (versionCode 7 / 2.1.5).

## 2. سير العمل (ملزم)
1. التطوير على `claude/gifted-bardeen-fn1lan`.
2. التحقق: `npx tsc -p tsconfig.app.json --noEmit` ثم `npx vitest run` ثم `npm run build`.
3. Commit + push لفرع التطوير، ثم انتظار كلمة **«ادفع»** من المستخدم.
4. عند «ادفع»: PR squash إلى `main`، ثم PR merge من `main` إلى `v2`، ثم إعادة ضبط فرع التطوير على `origin/main` (force-with-lease).
5. التجربة على الآيفون قبل «ادفع»:
   `git fetch origin <branch> && git checkout -B <branch> origin/<branch> && npm run ios:latest`
   ثم في Xcode: Clean Build Folder، وحذف التطبيق من الجهاز، ثم Run.

## 3. الوحدات الرئيسية
| الوحدة | الملفات |
|---|---|
| المقررات والطلبة (استيراد Excel/PDF، منع التكرار) | `CourseManager.tsx`, `lib/excel.ts` |
| الحضور (يدوي فقط: حاضر/غائب/معتذر) | `AttendancePerLecture.tsx` |
| بنوك الأسئلة (مستقلة عن المقرر، ربط اختياري، تصدير Word، ترتيب يدوي بالسحب داخل نفس الفصل والنوع) | `QuestionBankPage.tsx`, `SortableQuestionGroup.tsx`, `useQuestionBank.ts`, `useQuestionBanks.ts` |
| توليد الاختبارات (نماذج أ/ب/ج، توزيع درجات MCQ:TF = 2:1، معاينة وتعديل الدرجات قبل الطباعة) | `GenerateExamPanel.tsx`, `ExamPointsEditDialog.tsx` |
| الطباعة (معاينة داخل التطبيق قبل الطباعة) | `lib/printHtml.ts`, `lib/omr/sheet.ts`, `lib/omr/questionPaper.ts` |
| التصحيح الآلي OMR | `lib/omr/scan.ts`, `OmrScanDialog.tsx` |
| عرض الورقة وتعديلها (حلقات خضراء/حمراء، اللمس للتعديل) | `AnnotatedSheetViewer.tsx`, `ArchivedScanViewer.tsx` |
| أرشيف المسح والنتائج | `OmrScansDialog.tsx`, `StudentStatus.tsx`, `useOmrScans.ts` |
| إحصائيات الاختبار (لكل نموذج: المتوسط، النجاح، أصعب الأسئلة، وعدد من أجاب صح في كل سؤال + ورقة «تحليل الأسئلة» في Excel) | `OmrStatsDialog.tsx`, `lib/omr/questionStats.ts` |

## 4. محرك OMR — القواعد الحالية
- **المحاذاة:** homography من 4 مربعات زوايا. إذا التصقت علامة بخلفية داكنة تُعاد المحاولة بعتبة أشد.
- **الأوراق المنحنية:** يُضبط كل سطر بمطابقة إطارات الدوائر المطبوعة، بدءاً من أسفل كل عمود صعوداً (`questionOffsets`).
- **قراءة التظليل:** نسبية لأفرغ دائرة في السطر (`MARK_MIN = 0.12`). الدائرة الثانية التي فيها حبر ≥ 25% من الأولى تُرسل للمراجعة.
- **الشطب بـX:** يُكشف من خطوط قطرية خارج الدائرة (1.2–1.5R) فتُستبعد الدائرة. الـX داخل الدائرة لا تُكشف، فيذهب السؤال للمراجعة.
- **النموذج:** يُقرأ من دائرة «النموذج» المطبوعة (أولوية) ومن مربعات الرمز. عند الاختلاف يُسأل المستخدم قبل التصحيح. توجد أزرار أ/ب/ج يدوية، حرف واحد لكل نموذج من نفس دفعة التوليد.
- **السؤال المتروك:** صفر (يُحسب خطأ) ويظهر للمراجعة.
- **الرصد:** إذا كانت للطالب ورقة سابقة لنفس الاختبار يُسأل: استبدال / الاحتفاظ بالاثنتين / إلغاء.
- **الأرشيف:** تُحفظ الورقة مستقيمة (`*-sheet.jpg`)، ويمكن تعديل إجاباتها لاحقاً فتُعاد الدرجة في الكشف. الصور الخام القديمة يُعاد التعرف عليها عند العرض.

## 5. قاعدة البيانات (Supabase)
- **الجداول الأساسية:** `courses`، `students`، `question_banks`، `omr_questions`، `omr_exams` (`question_paper` jsonb)، `omr_scans`.
- **الترحيلات الأخيرة:** `20261004000000_omr_exam_question_paper.sql`، `20261009000000_omr_scans_update_policy.sql` (سياسة UPDATE على `omr_scans`، مطلوبة لتعديل الأرشيف)، `20261205000000_omr_questions_position.sql` (عمود `position` ودالة `reorder_omr_questions` لترتيب أسئلة البنك).
- `courses.bank_id` و`omr_questions.bank_id`: `ON DELETE SET NULL`، فالبنوك لا تُحذف بحذف مقرر.

## 6. العمل المعلّق
- **على فرع التطوير، بانتظار «ادفع»:** عدد الطلاب الذين أجابوا كل سؤال صح (في نافذة إحصائيات الاختبار وفي ملف Excel).
- (أُطلق في #129) فتح الورقة الكاملة تلقائياً بعد كل مسح مع زر «رصد الدرجة» داخلها (commit `15b8879`)، وإعادة ترتيب أسئلة البنك بالضغط المطوّل والسحب (يحتاج تشغيل SQL الترحيل `20261205000000` في Supabase).
- **رفع 2.1.6 على App Store وGoogle Play** (versionCode 8)، ونص «ما الجديد» جاهز في المحادثة.
- **مراجعة أوراق مُسحت قبل إصلاحات OMR** (مثل عائشة القحص: السؤالان 4 و5) وتعديلها من صفحة النتائج.
- **مجموعة نماذج مكررة** لـ«الاختبار الفصلي الثاني»: تُحذف الدفعة غير المطبوعة.
- **ملاحظة المستخدم عن توليد الاختبار** («لاحظت عند توليد الاختبار اليوم أنه يقوم…») لم تكتمل.

## 7. ملاحظات تشغيلية للآيفون
- قبل `git pull` قد يلزم: `git checkout -- package-lock.json resources/splash*.png "ios/App/App/Assets.xcassets/Splash.imageset/*"`.
- مجلدا `ios/` و`android/` محليان فقط، وليسا في git (لذلك تُطبَّق تعديلات iOS بسكربت).
- إذا لم يظهر التحديث على الجهاز: احذف التطبيق من الجهاز، ثم Clean Build Folder.
- **Xcode 27 / iOS 27 SDK:** يلزم نظام المشاهد (UIScene) وإلا يتوقف التطبيق عند التشغيل. Capacitor مرفوع إلى 8.6، و`npm run ios:latest` (و`ios:sync`) يشغّل بعد المزامنة `scripts/ios-uiscene.mjs` الذي يضيف `SceneDelegate` داخل `AppDelegate.swift` و`UIApplicationSceneManifest` في `Info.plist` (مرة واحدة، ولا يكرر).
- عند إضافة مكتبات جديدة: شغّل `npm install` قبل `npm run ios:latest`.
