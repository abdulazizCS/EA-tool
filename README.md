# Bunyan · بُنيان — Enterprise Architecture Management Tool

[English](#english) · [العربية](#العربية)

---

## English

Bunyan is a bilingual (Arabic / English) enterprise architecture (EA) management tool for Saudi government entities. It follows the **DGA National EA Methodology (NORA)** and its standards, and it is built on the EWAN v1.0 requirements and current market practice from EA tools such as LeanIX, Ardoq, BiZZdesign and Sparx.

The interface is fully translated. Arabic is the default and uses a right-to-left layout. One click in the top bar switches to English (left-to-right).

### What it does

| Area | Features | Methodology link |
|---|---|---|
| **Architecture repository** | Seven domains (Strategic Alignment, Business, Beneficiary Experience, Applications, Data, Technology, Security), 24 component types with typed attributes, current and target state, lifecycle, completeness score, CSV import and export | NORA domains and reference model layers |
| **Governed changes** | Every add, edit, delete or relationship is a change request. Approvers (EA lead, admin) review the diff and then approve, reject or withdraw it. Approval can be switched off in Settings. | "Document, request, approve, merge, update, use" |
| **Adaptable metamodel** | Add component types and attributes, relationship types (forward and inverse names) and the rules that say which relationships are allowed. The rules are enforced. A metamodel diagram is included. | Metamodel management |
| **Analysis** | Impact analysis (upstream, downstream, by depth), landscape map by domain, relationship matrix, saved stakeholder views, interactive graphs | Decision support |
| **Reference models** | BRM, XRM, ARM, TRM and SRM catalogues. Selected items can be adopted into the repository in bulk. | National reference models |
| **Development cycle** | The 7 phases with their steps (per domain where needed), owners, due dates, outputs, evidence and progress | NORA EA development cycle |
| **Principles** | 32 EA principles across the domains, with rationale and implications, linked to components | EA principles |
| **Requirements, gaps, roadmap** | Requirements register with DGA statuses, gap register and gap map, initiatives with a Gantt timeline, cost and progress | Phases 5, 6 and 7 |
| **Governance** | Architecture review requests with a verdict per domain, EA committee meetings and recommendations follow-up, full audit log | EA governance |
| **Compliance** | The DGA EA standards across the four axes (A1 to A4), how each one is met, and the Qiyas evidence register | DGA standards and Qiyas |
| **Dashboards** | Executive, EA practice and application portfolio views (TIME assessment, cost, cloud share, hosting support) | Indicators |
| **Platform** | Roles (admin, EA lead, architect, editor, viewer), account lockout, forced change of the default password, notifications, Arabic-aware search (Ctrl+K), dark mode, print styles, JSON backup | Security and usability |

### Run it

You need **Node.js 22.13 or newer**. It uses the built-in `node:sqlite`, so no database server is needed.

```bash
npm install
npm run build      # build the web interface into dist/
npm start          # http://localhost:3000
```

Development mode, with hot reload for both the API and the interface:

```bash
npm run dev        # interface on http://localhost:5173, API on :3000
```

Other commands:

```bash
npm test           # API tests
npm run seed:reset # delete the database and seed it again
```

Docker:

```bash
docker build -t bunyan .
docker run -p 3000:3000 -v bunyan-data:/data -e ADMIN_PASSWORD='ChangeMe#2026' bunyan
```

### Accounts

| User | Password | Role |
|---|---|---|
| `admin` | `admin123` (or `ADMIN_PASSWORD`) | Administrator. You are asked to change the default password after you sign in. |
| `lead`, `architect`, `editor`, `viewer` | `demo123` (or `DEMO_PASSWORD`) | Demo users. They are created only with the sample data. |

### Settings (environment variables)

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | HTTP port |
| `DB_PATH` | `data/ea.db` | SQLite database file |
| `ADMIN_PASSWORD` | `admin123` | Initial admin password |
| `DEMO_PASSWORD` | `demo123` | Password for the demo users |
| `SEED_SAMPLE` | `true` | Set to `false` to start with an empty repository (methodology, principles, standards and reference models are still loaded) |

The sample data describes a fictional university. You can remove it any time from **Settings → Clear sample data**.

### Project structure

```
server/            Express API (app.js), database and seeding (db.js)
server/seed/       Metamodel, NORA content (phases, principles, standards, evidence, reference models), sample data
shared/model.js    Domains, option lists, roles and register definitions, shared by server and client
client/src/        React interface: pages/, components/, lib/ (api, i18n, dictionary, session)
tests/             API tests (node:test)
```

To add or change interface text, edit `client/src/lib/dict.js`. Each key holds `[English, Arabic]`.

---

## العربية

<div dir="rtl">

بُنيان أداة لإدارة البنية المؤسسية للجهات الحكومية، تعمل باللغتين العربية والإنجليزية. تتبع **المنهجية الوطنية للبنية المؤسسية (نورة)** الصادرة عن هيئة الحكومة الرقمية ومعاييرها، وبُنيت على متطلبات وثيقة إيوان الإصدار 1.0 وأفضل الممارسات في أدوات البنية المؤسسية المتوفرة في السوق.

الواجهات مترجمة بالكامل، والعربية هي اللغة الافتراضية باتجاه من اليمين إلى اليسار، ويمكن التبديل إلى الإنجليزية بنقرة واحدة من الشريط العلوي.

### المزايا

| المجال | المزايا | الارتباط بالمنهجية |
|---|---|---|
| **مستودع البنية المؤسسية** | سبعة مجالات (المواءمة الاستراتيجية، الأعمال، تجربة المستفيد، التطبيقات، البيانات، التقنية، الأمن)، و24 نوع مكون بسمات محددة، والوضع الراهن والمستقبلي، ودورة الحياة، ونسبة اكتمال البيانات، والاستيراد والتصدير بصيغة CSV | مجالات نورة وطبقات النماذج المرجعية |
| **حوكمة التغييرات** | كل إضافة أو تعديل أو حذف أو علاقة تُرسل كطلب تغيير يراجعه قائد البنية المؤسسية أو مدير النظام، ثم يعتمده أو يرفضه، ويمكن سحبه. ويمكن إيقاف الاعتماد من الإعدادات. | التوثيق، ثم الطلب، ثم الاعتماد، ثم الدمج، ثم التحديث، ثم الاستفادة |
| **نموذج وصفي قابل للتكييف** | إضافة أنواع المكونات وسماتها، وأنواع العلاقات، وقواعد العلاقات المسموح بها مع تطبيقها فعليًا، ومخطط للنموذج الوصفي | إدارة النموذج الوصفي |
| **التحليل** | تحليل الأثر حسب الاتجاه والعمق، والخريطة المعمارية حسب المجال، ومصفوفة العلاقات، والعروض المحفوظة لأصحاب المصلحة | دعم اتخاذ القرار |
| **النماذج المرجعية** | النماذج المرجعية للأعمال وتجربة المستفيد والتطبيقات والتقنية والأمن، مع تبني العناصر إلى المستودع دفعة واحدة | النماذج المرجعية الوطنية |
| **دورة التطوير** | المراحل السبع وخطواتها (لكل مجال عند الحاجة)، مع المالك وتاريخ الاستحقاق والمخرج والشاهد ونسبة الإنجاز | دورة تطوير البنية المؤسسية |
| **المبادئ** | 32 مبدأ موزعة على المجالات مع المبررات والآثار، وربطها بالمكونات | مبادئ البنية المؤسسية |
| **المتطلبات والفجوات وخارطة الطريق** | سجل المتطلبات بحالات الهيئة، وسجل الفجوات وخريطتها، والمبادرات مع جدول زمني والتكلفة ونسبة الإنجاز | المراحل الخامسة والسادسة والسابعة |
| **الحوكمة** | طلبات المراجعة المعمارية مع رأي كل مجال، واجتماعات لجنة البنية المؤسسية ومتابعة توصياتها، وسجل تدقيق كامل | حوكمة البنية المؤسسية |
| **الامتثال** | معايير الهيئة في المحاور الأربعة وطريقة تحقيق كل معيار، وسجل شواهد قياس | معايير الهيئة وقياس |
| **لوحات المؤشرات** | لوحة تنفيذية، ولوحة ممارسة البنية المؤسسية، ولوحة محفظة التطبيقات (تقييم TIME والتكلفة والاستضافة السحابية والدعم) | المؤشرات |
| **المنصة** | أدوار (مدير النظام، قائد البنية المؤسسية، معماري، محرر، مطّلع)، وقفل الحساب، وإلزام تغيير كلمة المرور الافتراضية، والإشعارات، وبحث يراعي اللغة العربية (Ctrl+K)، والوضع الليلي، والطباعة، والنسخ الاحتياطي | الأمان وسهولة الاستخدام |

### التشغيل

تحتاج إلى **Node.js 22.13 أو أحدث**. تستخدم الأداة قاعدة بيانات `node:sqlite` المدمجة، ولا تحتاج إلى خادم قاعدة بيانات.

```bash
npm install
npm run build      # بناء الواجهة في مجلد dist
npm start          # http://localhost:3000
```

وضع التطوير:

```bash
npm run dev        # الواجهة على المنفذ 5173 والخدمة على 3000
```

أوامر أخرى:

```bash
npm test           # اختبارات الخدمة
npm run seed:reset # حذف قاعدة البيانات وتعبئتها من جديد
```

التشغيل عبر Docker:

```bash
docker build -t bunyan .
docker run -p 3000:3000 -v bunyan-data:/data -e ADMIN_PASSWORD='ChangeMe#2026' bunyan
```

### الحسابات

| المستخدم | كلمة المرور | الدور |
|---|---|---|
| `admin` | `admin123` (أو قيمة `ADMIN_PASSWORD`) | مدير النظام، ويُطلب منه تغيير كلمة المرور الافتراضية بعد الدخول |
| `lead` و `architect` و `editor` و `viewer` | `demo123` (أو قيمة `DEMO_PASSWORD`) | حسابات تجريبية تُنشأ مع البيانات التجريبية فقط |

### متغيرات البيئة

| المتغير | القيمة الافتراضية | الغرض |
|---|---|---|
| `PORT` | `3000` | منفذ الخدمة |
| `DB_PATH` | `data/ea.db` | ملف قاعدة البيانات |
| `ADMIN_PASSWORD` | `admin123` | كلمة مرور مدير النظام الأولية |
| `DEMO_PASSWORD` | `demo123` | كلمة مرور الحسابات التجريبية |
| `SEED_SAMPLE` | `true` | اجعلها `false` للبدء بمستودع فارغ (مع بقاء المنهجية والمبادئ والمعايير والنماذج المرجعية) |

البيانات التجريبية لجامعة افتراضية، ويمكن حذفها في أي وقت من **الإعدادات ← حذف البيانات التجريبية**.

### الترجمة

نصوص الواجهة في الملف `client/src/lib/dict.js`، وكل مفتاح يحتوي على `[English, العربية]`.

</div>
