// Content derived from the DGA "Implementation guide of the National EA Methodology"
// (DGA-1-2-5-230, v1.0, 2026), the EA practice assessment axes, and the
// entity's 2026 EA annual report (Qiyas 2026 evidence structure).

const p = (code, domain, en, ar, st_en, st_ar) => ({ code, domain, en, ar, st_en, st_ar });

export const PRINCIPLES = [
  p('BA-01', 'BA', 'Strategic alignment', 'المواءمة الاستراتيجية', 'Business architecture components are designed and prioritized to achieve the entity\'s strategic goals and national directions.', 'تُصمَّم مكونات بنية الأعمال وتُرتَّب أولوياتها لتحقيق الأهداف الاستراتيجية للجهة والتوجهات الوطنية.'),
  p('BA-02', 'BA', 'Innovation and creativity', 'الابتكار والإبداع', 'The entity encourages innovative business models and services that create new value for beneficiaries.', 'تشجع الجهة نماذج الأعمال والخدمات المبتكرة التي تحقق قيمة جديدة للمستفيدين.'),
  p('BA-03', 'BA', 'Co-creation and interoperability', 'التصميم التشاركي والبيني', 'Services and processes are designed together with stakeholders and other entities to work across organizational boundaries.', 'تُصمَّم الخدمات والإجراءات بالشراكة مع أصحاب العلاقة والجهات الأخرى لتعمل عبر الحدود التنظيمية.'),
  p('BA-04', 'BA', 'Unified approach to document and execute services and processes', 'النهج الموحد لتوثيق وتنفيذ الخدمات والإجراءات', 'Services and processes are documented and executed using one approved approach and notation (e.g. BPMN 2.0).', 'توثَّق الخدمات والإجراءات وتنفَّذ وفق نهج وترميز موحد ومعتمد (مثل BPMN 2.0).'),
  p('BA-05', 'BA', 'Business continuity', 'استمرارية الأعمال', 'Critical business capabilities and services continue to operate during disruptions.', 'تستمر قدرات الأعمال والخدمات الحرجة في العمل أثناء الأزمات والانقطاعات.'),
  p('BA-06', 'BA', 'Compliance with mandate and regulations', 'الامتثال للمهام والأنظمة', 'Business components comply with the entity\'s mandate and applicable national regulations.', 'تمتثل مكونات الأعمال لمهام الجهة النظامية والأنظمة الوطنية ذات العلاقة.'),
  p('XA-01', 'XA', 'Beneficiary centricity', 'مركزية المستفيد', 'Beneficiary needs drive the design of services, channels and journeys.', 'تقود احتياجات المستفيد تصميم الخدمات والقنوات والرحلات.'),
  p('XA-02', 'XA', 'Beneficiary segmentation', 'تقسيم فئات المستفيدين', 'Beneficiaries are segmented into groups and personas to tailor their experience.', 'يُقسَّم المستفيدون إلى فئات وشخصيات لتكييف تجربتهم.'),
  p('XA-03', 'XA', 'Life experiences', 'تجارب الحياة', 'Services are bundled around life events of beneficiaries across government entities.', 'تُجمَّع الخدمات حول أحداث الحياة للمستفيدين عبر الجهات الحكومية.'),
  p('AP-01', 'AP', 'Fit for purpose', 'ملاءمة الاستخدام', 'Applications are selected and built to meet clearly defined business needs.', 'تُختار التطبيقات وتُبنى لتلبية احتياجات أعمال محددة بوضوح.'),
  p('AP-02', 'AP', 'Based on standards', 'التطوير بناءً على معايير محددة', 'Applications are developed according to approved national and international standards.', 'تُطوَّر التطبيقات وفق المعايير الوطنية والدولية المعتمدة.'),
  p('AP-03', 'AP', 'Ease of use', 'سهولة الاستخدام', 'Applications provide simple, accessible and consistent user experiences.', 'توفر التطبيقات تجربة استخدام بسيطة وميسرة ومتسقة.'),
  p('AP-04', 'AP', 'Secure by design', 'التصميم الآمن', 'Security requirements are embedded from the design stage of every application.', 'تُضمَّن متطلبات الأمن منذ مرحلة تصميم كل تطبيق.'),
  p('AP-05', 'AP', 'Adaptable and scalable', 'المرونة وقابلية التوسع', 'Applications can adapt to change and scale with demand.', 'تتكيف التطبيقات مع التغيير وتتوسع مع ازدياد الطلب.'),
  p('AP-06', 'AP', 'Reusable', 'قابلية إعادة الاستخدام', 'Shared and existing applications and components are reused before building new ones.', 'يُعاد استخدام التطبيقات والمكونات المشتركة والقائمة قبل بناء تطبيقات جديدة.'),
  p('DA-01', 'DA', 'Single request for data', 'طلب البيانات لمرة واحدة', 'Beneficiaries are asked for the same data only once; data is shared across entities.', 'لا يُطلب من المستفيد تقديم البيانات نفسها أكثر من مرة، وتُتبادل البيانات بين الجهات.'),
  p('DA-02', 'DA', 'Single data source', 'مصدر واحد للبيانات', 'Every data entity has one authoritative source.', 'لكل كيان بيانات مصدر موثوق واحد.'),
  p('DA-03', 'DA', 'Compliance with data management & governance requirements', 'الالتزام بمتطلبات ومعايير إدارة وحوكمة البيانات', 'Data is managed according to NDMO data management and personal data protection requirements.', 'تُدار البيانات وفق متطلبات مكتب إدارة البيانات الوطنية ونظام حماية البيانات الشخصية.'),
  p('DA-04', 'DA', 'Support analysis and decision making', 'دعم التحليل واتخاذ القرارات', 'Data is structured and available to support analytics and evidence-based decisions.', 'تُهيكل البيانات وتتاح لدعم التحليلات واتخاذ القرارات المبنية على الأدلة.'),
  p('DA-05', 'DA', '360-degree view', 'توفير النظرة الشمولية', 'Data is integrated to provide a complete view of beneficiaries and entity operations.', 'تُدمج البيانات لتوفير رؤية شاملة للمستفيد ولأعمال الجهة.'),
  p('TA-01', 'TA', 'Cloud first', 'السحابة أولًا', 'Cloud hosting is considered first for new and renewed technology solutions.', 'تُعطى الاستضافة السحابية الأولوية للحلول التقنية الجديدة والمجددة.'),
  p('TA-02', 'TA', 'Compliance with standards', 'الامتثال للمعايير', 'Technology components comply with approved technical standards.', 'تمتثل مكونات التقنية للمعايير التقنية المعتمدة.'),
  p('TA-03', 'TA', 'Business-led change', 'الأعمال تقود التغيير', 'Technology changes are driven by business needs, not technology preferences.', 'تنطلق التغييرات التقنية من احتياجات الأعمال لا من التفضيلات التقنية.'),
  p('TA-04', 'TA', 'Control technical diversity', 'ضبط التنوع التقني', 'The number of technology products and versions is limited to reduce complexity and cost.', 'يُحدّ من تعدد المنتجات والإصدارات التقنية لتقليل التعقيد والتكلفة.'),
  p('TA-05', 'TA', 'Resilience and high availability', 'المرونة والتوافرية العالية', 'Infrastructure is designed for resilience and the availability critical services require.', 'تُصمَّم البنية التحتية لتحقيق المرونة والتوافرية التي تتطلبها الخدمات الحرجة.'),
  p('TA-06', 'TA', 'Cost optimization and efficiency', 'تحسين التكلفة والكفاءة', 'Technology investments are optimized for total cost of ownership and spending efficiency.', 'تُحسَّن الاستثمارات التقنية بما يحقق كفاءة الإنفاق وتكلفة الملكية الإجمالية.'),
  p('TA-07', 'TA', 'Scalability and performance', 'قابلية التوسع والأداء', 'Infrastructure scales to meet demand while maintaining performance.', 'تتوسع البنية التحتية لتلبية الطلب مع المحافظة على الأداء.'),
  p('TA-08', 'TA', 'Sustainability and environmental responsibility', 'الاستدامة والمسؤولية البيئية', 'Technology choices reduce energy consumption and environmental impact.', 'تقلل الخيارات التقنية من استهلاك الطاقة والأثر البيئي.'),
  p('SA-01', 'SA', 'Least privilege', 'أقل امتياز', 'Users and systems receive only the access they need to perform their tasks.', 'يُمنح المستخدمون والأنظمة الحد الأدنى من الصلاحيات اللازمة لأداء مهامهم.'),
  p('SA-02', 'SA', 'Defense in depth', 'الدفاع في العمق', 'Multiple layers of security controls are applied across technology levels.', 'تُطبَّق طبقات متعددة من الضوابط الأمنية عبر مستويات التقنية المختلفة.'),
  p('SA-03', 'SA', 'Zero trust architecture', 'هيكلية الثقة الصفرية', 'Never trust, always verify: every access request is authenticated and authorized regardless of location.', 'لا ثقة دون تحقق: يُتحقق من كل طلب وصول ويُفوَّض بغض النظر عن موقعه.'),
  p('SA-04', 'SA', 'Strong identity foundation', 'تطبيق أساس قوي للهوية', 'A comprehensive identity and access management framework (MFA, SSO, federation) underpins all access.', 'يقوم كل وصول على إطار شامل لإدارة الهوية والوصول (التحقق المتعدد، الدخول الموحد، الاتحاد).'),
];

// Seven phases of the national methodology and their steps.
const s = (en, ar, out_en, out_ar, perDomain = false) => ({ en, ar, out_en, out_ar, perDomain });
export const PHASES = [
  { code: 'P1', en: 'Define the scope of the EA development cycle', ar: 'تحديد نطاق عمل دورة تطوير البنية المؤسسية',
    goal_en: 'Size the cycle scope (domains, views, level of detail) in line with the entity strategy and stakeholder requirements.',
    goal_ar: 'تحديد حجم نطاق دورة التطوير (المجالات والمناظير ومستوى التفصيل) بما يتواءم مع استراتيجية الجهة ومتطلبات أصحاب العلاقة.',
    steps: [
      s('Study and assess EA development requirements', 'دراسة وتقييم متطلبات تطوير البنية المؤسسية', 'Assessed list of EA requirements', 'قائمة متطلبات البنية المؤسسية المقيّمة'),
      s('Frame the scope of the EA development cycle', 'تأطير نطاق دورة تطوير البنية المؤسسية', 'Development cycle charter (domains, views, detail level)', 'ميثاق دورة التطوير (المجالات والمناظير ومستوى التفصيل)'),
      s('Approve EA development requirements and scope', 'اعتماد متطلبات تطوير البنية المؤسسية ونطاق العمل', 'Approved scope and requirements register', 'النطاق المعتمد وسجل المتطلبات'),
    ] },
  { code: 'P2', en: 'Diagnose the current state', ar: 'تشخيص الوضع الراهن',
    goal_en: 'Document, understand and assess the current components of every in-scope domain.',
    goal_ar: 'توثيق وفهم وتقييم الوضع الراهن لمكونات كل مجال مشمول في النطاق.',
    steps: [
      s('Detail the approved scope', 'تفصيل نطاق العمل المعتمد', 'Detailed domain scope and stakeholders', 'نطاق المجال التفصيلي وأصحاب العلاقة', true),
      s('Collect EA data', 'حصر بيانات البنية المؤسسية', 'Completed data collection templates', 'نماذج حصر البيانات المعبأة', true),
      s('Document current components and views', 'توثيق المكونات والمناظير للبنية المؤسسية الحالية', 'Current-state components and views', 'مكونات ومناظير الوضع الراهن', true),
      s('Analyze the current state and recommend', 'تحليل الوضع الراهن وتقديم التوصيات', 'Current-state analysis and recommendations', 'تحليل الوضع الراهن والتوصيات', true),
    ] },
  { code: 'P3', en: 'Study future directions', ar: 'دراسة التوجهات المستقبلية',
    goal_en: 'Analyze available data, benchmarks and trends to agree on target design directions.',
    goal_ar: 'دراسة البيانات المتاحة والممارسات والتجارب المماثلة للاتفاق على توجهات التصميم المستقبلية.',
    steps: [
      s('Review current-state diagnosis results', 'مراجعة نتائج تشخيص الوضع الراهن', 'Consolidated current-state findings', 'نتائج الوضع الراهن الموحدة'),
      s('Study similar practices and experiences', 'دراسة الممارسات والتجارب المماثلة', 'Benchmark study', 'دراسة مقارنة معيارية'),
      s('Define future design directions', 'تحديد توجهات التصميم المستقبلية', 'Approved future design directions', 'توجهات التصميم المستقبلية المعتمدة'),
    ] },
  { code: 'P4', en: 'Design the target state', ar: 'تصميم الوضع المستقبلي',
    goal_en: 'Develop target EA components based on the current-state diagnosis and agreed directions.',
    goal_ar: 'تطوير مكونات البنية المؤسسية المستقبلية بناءً على تشخيص الوضع الراهن والتوجهات المتفق عليها.',
    steps: [
      s('Build the initial target concept', 'بناء التصور الأولي لمكونات البنية المؤسسية المستقبلية', 'Initial target concept', 'التصور الأولي للوضع المستقبلي', true),
      s('Detail target components and views', 'تفصيل مكونات ومناظير البنية المؤسسية المستقبلية', 'Target-state components and views', 'مكونات ومناظير الوضع المستقبلي', true),
    ] },
  { code: 'P5', en: 'Analyze EA gaps', ar: 'تحليل فجوات البنية المؤسسية',
    goal_en: 'Analyze the gaps between current and target components and agree on solutions.',
    goal_ar: 'تحليل الفجوات بين مكونات الوضع الراهن والمستقبلي واعتماد حلولها.',
    steps: [
      s('Identify EA gaps', 'تحديد فجوات البنية المؤسسية', 'Gap register', 'سجل الفجوات'),
      s('Propose and approve gap solutions', 'اقتراح واعتماد حلول فجوات البنية المؤسسية', 'Approved future solutions list', 'قائمة الحلول المستقبلية المعتمدة'),
    ] },
  { code: 'P6', en: 'Develop the roadmap', ar: 'تطوير خارطة الطريق لتحقيق المستهدفات',
    goal_en: 'Define the initiatives and projects needed to reach the target state and sequence them.',
    goal_ar: 'تحديد المبادرات والمشاريع اللازمة لتطبيق الوضع المستقبلي وترتيبها زمنيًا.',
    steps: [
      s('Propose and approve the EA initiatives list', 'اقتراح واعتماد قائمة مبادرات البنية المؤسسية', 'Initiative cards (scope, gaps, cost, KPIs)', 'بطاقات المبادرات (النطاق والفجوات والتكلفة والمؤشرات)'),
      s('Prepare the EA roadmap', 'إعداد خارطة طريق تطوير البنية المؤسسية', 'Approved EA roadmap', 'خارطة الطريق المعتمدة'),
    ] },
  { code: 'P7', en: 'Manage EA requirements', ar: 'إدارة متطلبات البنية المؤسسية',
    goal_en: 'Continuous phase linking all others: register, track and assess the impact of EA requirements until closure.',
    goal_ar: 'مرحلة مستمرة تربط جميع المراحل: توثيق متطلبات البنية المؤسسية ومتابعتها ودراسة أثر تغييرها حتى إغلاقها.',
    steps: [
      s('Approve EA requirements', 'اعتماد متطلبات البنية المؤسسية', 'Requirements register', 'سجل المتطلبات'),
      s('Track EA requirement status', 'متابعة حالة متطلبات البنية المؤسسية', 'Requirements status report', 'تقرير حالة المتطلبات'),
      s('Study the impact of requirement changes', 'دراسة أثر تغيير متطلبات البنية المؤسسية', 'Change impact study', 'دراسة أثر التغيير'),
    ] },
];

// EA practice assessment: four axes and 22 main standards.
const st = (axis, en, ar, mode) => ({ axis, en, ar, mode });
export const STANDARDS = [
  st('A1', 'Strategic directions', 'التوجهات الاستراتيجية', 'evidence'),
  st('A1', 'Organizational unit', 'الوحدة التنظيمية', 'evidence'),
  st('A1', 'Detailed tasks of the unit', 'المهام التفصيلية للوحدة', 'evidence'),
  st('A1', 'Unit working team', 'فريق عمل الوحدة', 'evidence'),
  st('A1', 'Unit services', 'خدمات الوحدة', 'evidence'),
  st('A1', 'Practice procedures', 'إجراءات عمل الممارسة', 'evidence'),
  st('A2', 'Metamodel document', 'وثيقة النموذج العام', 'built'),
  st('A2', 'EA views document', 'وثيقة المناظير', 'built'),
  st('A3', 'EA principles', 'المبادئ', 'built'),
  st('A3', 'Development cycle scope', 'نطاق دورة التطوير', 'built'),
  st('A3', 'Requirements documentation', 'توثيق المتطلبات', 'built'),
  st('A3', 'Components and views documentation', 'توثيق المكونات والمناظير', 'built'),
  st('A3', 'Future concept', 'التصور المستقبلي', 'built'),
  st('A3', 'Gap study', 'دراسة الفجوات', 'built'),
  st('A3', 'Initiatives and projects', 'المبادرات والمشاريع', 'built'),
  st('A4', 'Governance model', 'نموذج الحوكمة', 'evidence'),
  st('A4', 'Governance committee', 'لجنة الحوكمة', 'evidence'),
  st('A4', 'Adoption and governance policy', 'سياسة التبني والحوكمة', 'evidence'),
  st('A4', 'Compliance of initiatives and projects', 'امتثال المبادرات والمشاريع', 'built'),
  st('A4', 'Documentation and development tool', 'أداة التوثيق والتطوير', 'tool'),
  st('A4', 'Cycle success indicators', 'مؤشرات نجاح الدورات', 'built'),
  st('A4', 'Periodic reports', 'التقارير الدورية', 'built'),
];

// Qiyas 2026 EA files (23 files in four domains).
const ev = (d, en, ar) => ({ d, en, ar });
export const EVIDENCE = [
  ev('Q1', 'Organizational interaction model', 'نموذج التفاعل التنظيمي'),
  ev('Q1', 'Approved EA goals document', 'وثيقة أهداف البنية المؤسسية المعتمدة'),
  ev('Q1', 'Team formation decision and roles & responsibilities', 'قرار تشكيل الفريق ووثيقة الأدوار والمسؤوليات'),
  ev('Q1', 'EA services & procedures guide (with risk governance annex)', 'دليل خدمات وإجراءات الإدارة مع وثيقة حوكمة المخاطر'),
  ev('Q2', 'EA development cycle charter', 'ميثاق دورة تطوير البنية المؤسسية'),
  ev('Q2', 'EA principles', 'مبادئ البنية المؤسسية'),
  ev('Q2', 'EA metamodel', 'النموذج العام لمكونات البنية المؤسسية'),
  ev('Q2', 'EA views', 'مناظير البنية المؤسسية'),
  ev('Q2', 'EA requirements register', 'سجل متطلبات البنية المؤسسية'),
  ev('Q2', 'Current-state diagnosis of the layers', 'تشخيص الوضع الراهن للطبقات'),
  ev('Q2', 'Target state of the layers', 'الوضع المستهدف للطبقات'),
  ev('Q2', 'Gap analysis', 'تحليل الفجوات'),
  ev('Q2', 'Digital transformation roadmap', 'خارطة طريق التحول الرقمي'),
  ev('Q3', 'EA adoption and governance policy', 'سياسة تبني ممارسة البنية المؤسسية وحوكمتها'),
  ev('Q3', 'Compliance study templates and minutes', 'نماذج ومحاضر دراسة الامتثال'),
  ev('Q3', 'Metamodel reflection samples', 'عينات عكس النموذج العام'),
  ev('Q3', 'EA components inventory and reflection', 'حصر مكونات البنية المؤسسية وعكسها'),
  ev('Q3', 'Roadmap initiatives tracking report', 'تقرير تتبع إنجاز مبادرات خارطة الطريق'),
  ev('Q3', 'EA governance committee minutes', 'محاضر اجتماعات لجنة حوكمة البنية المؤسسية'),
  ev('Q4', 'Operational KPI reports', 'تقارير مؤشرات الأداء التشغيلية'),
  ev('Q4', 'Emerging technologies use-case study', 'دراسة حالات استخدام التقنيات الناشئة'),
  ev('Q4', 'Periodic impact report and spending efficiency report', 'التقرير الدوري لقياس الأثر وتقرير كفاءة الإنفاق'),
  ev('Q4', 'Technical integration tools implementation', 'تنفيذ أدوات الربط التقني'),
];

// National reference models (excerpt) – adoptable into the repository.
const rm = (code, en, ar, type, attrs = {}, children = []) => ({ code, en, ar, type, attrs, children });
const cap = (code, en, ar, category, subs = []) =>
  rm(code, en, ar, 'capability', { category, level: 'L1' }, subs.map(([c, e, r]) => rm(c, e, r, 'capability', { category, level: 'L2' })));

export const REFERENCE_MODELS = [
  { code: 'BRM', domain: 'BA', en: 'National business reference model', ar: 'النموذج المرجعي الوطني لبنية الأعمال', items: [
    { en: 'Administrative & organizational capabilities', ar: 'قدرات الأعمال الإدارية والتنظيمية', items: [
      cap('ADM-1', 'Strategy', 'الإستراتيجية', 'administrative'),
      cap('ADM-2', 'Partnerships & investment', 'الشراكات والاستثمار', 'administrative'),
      cap('ADM-3', 'Programs & projects', 'البرامج والمشاريع', 'administrative'),
      cap('ADM-4', 'Governance, risk & compliance', 'الحوكمة والمخاطر والامتثال', 'administrative'),
      cap('ADM-5', 'Legal affairs', 'الشؤون القانونية', 'administrative'),
      cap('ADM-6', 'Executive office, committees & councils', 'المكتب التنفيذي واللجان والمجالس', 'administrative', [['ADM-6.1', 'Executive office', 'المكتب التنفيذي'], ['ADM-6.2', 'Committees & councils', 'اللجان والمجالس']]),
      cap('ADM-7', 'Sustainability & social responsibility', 'الاستدامة والمسؤولية الاجتماعية', 'administrative'),
    ] },
    { en: 'Core capabilities (entity specific)', ar: 'قدرات الأعمال المحورية (خاصة بالجهة)', items: [
      cap('CORE-1', 'Specialization-based core capability (example)', 'قدرة محورية تخصصية (مثال)', 'core'),
      cap('CORE-2', 'Function-based core capability (example)', 'قدرة محورية وظيفية (مثال)', 'core'),
      cap('CORE-3', 'Customer-based core capability (example)', 'قدرة محورية قائمة على العميل (مثال)', 'core'),
    ] },
    { en: 'Supporting - operational capabilities', ar: 'قدرات الأعمال الداعمة - التشغيلية', items: [
      cap('OPS-1', 'Human capital', 'رأس المال البشري', 'supporting_operational', [['OPS-1.1', 'Workforce planning', 'تخطيط القوى العاملة'], ['OPS-1.2', 'Recruitment & attraction', 'التوظيف والاستقطاب'], ['OPS-1.3', 'Performance management', 'الأداء الوظيفي'], ['OPS-1.4', 'Training & awareness', 'التدريب والتوعية'], ['OPS-1.5', 'Employee relations', 'علاقة الموظفين']]),
      cap('OPS-2', 'Facilities', 'المرافق', 'supporting_operational', [['OPS-2.1', 'Operation & maintenance', 'التشغيل والصيانة'], ['OPS-2.2', 'Safety & security', 'الأمن والسلامة'], ['OPS-2.3', 'Facilities & assets', 'المرافق والأصول']]),
      cap('OPS-3', 'Customer relations', 'علاقات العملاء', 'supporting_operational', [['OPS-3.1', 'Complaints', 'الشكاوى'], ['OPS-3.2', 'Inquiries', 'الاستفسارات'], ['OPS-3.3', 'Support & assistance', 'الدعم والمساندة']]),
      cap('OPS-4', 'Supply chain', 'سلاسل الإمداد', 'supporting_operational', [['OPS-4.1', 'Demand & needs', 'الطلب والاحتياج'], ['OPS-4.2', 'Inventory', 'المخزون']]),
      cap('OPS-5', 'Finance', 'الشؤون المالية', 'supporting_operational'),
      cap('OPS-6', 'Corporate communication', 'التواصل المؤسسي', 'supporting_operational'),
      cap('OPS-7', 'Contracts & procurement', 'العقود والمشتريات', 'supporting_operational'),
      cap('OPS-8', 'Marketing', 'التسويق', 'supporting_operational'),
    ] },
    { en: 'Supporting - enabling capabilities', ar: 'قدرات الأعمال الداعمة - التمكينية', items: [
      cap('ENB-1', 'Operational excellence', 'التميز التشغيلي', 'supporting_enabling'),
      cap('ENB-2', 'Digital transformation', 'التحول الرقمي', 'supporting_enabling'),
      cap('ENB-3', 'Data management & governance', 'إدارة وحوكمة البيانات', 'supporting_enabling'),
      cap('ENB-4', 'Information technology', 'تقنية المعلومات', 'supporting_enabling'),
      cap('ENB-5', 'Research & studies', 'الدراسات والبحوث', 'supporting_enabling'),
      cap('ENB-6', 'Cybersecurity', 'الأمن السيبراني', 'supporting_enabling'),
      cap('ENB-7', 'Knowledge', 'المعرفة', 'supporting_enabling'),
    ] },
  ] },
  { code: 'XRM', domain: 'XA', en: 'National beneficiary experience reference model', ar: 'النموذج المرجعي الوطني لبنية تجربة المستفيد', items: [
    { en: 'Experience components', ar: 'مكونات تجربة المستفيد', items: [
      rm('XRM-1', 'Beneficiary', 'المستفيد', 'beneficiary', { segment: 'external' }),
      rm('XRM-2', 'Beneficiary journey', 'رحلة المستفيد', 'journey', { life_event: '—' }),
      rm('XRM-3', 'Persona', 'شخصية المستفيد', 'persona', { needs: '—' }),
    ] },
  ] },
  { code: 'ARM', domain: 'AP', en: 'National application reference model', ar: 'النموذج المرجعي الوطني لبنية التطبيقات', items: [
    { en: 'Access layer', ar: 'طبقة الوصول', items: [
      rm('ARM-1.1', 'Unified web portal', 'البوابة الإلكترونية الموحدة', 'application', { rm_layer: 'access' }),
      rm('ARM-1.2', 'Mobile application', 'تطبيق الجوال', 'application', { rm_layer: 'access' }),
      rm('ARM-1.3', 'Virtual assistant / chatbot', 'المساعد الافتراضي', 'application', { rm_layer: 'access' }),
    ] },
    { en: 'Administrative & organizational apps', ar: 'تطبيقات الأعمال الإدارية والتنظيمية', items: [
      rm('ARM-2.1', 'Strategy & performance management', 'إدارة الاستراتيجية والأداء', 'application', { rm_layer: 'admin' }),
      rm('ARM-2.2', 'Project portfolio management', 'إدارة محافظ المشاريع', 'application', { rm_layer: 'admin' }),
      rm('ARM-2.3', 'Governance, risk & compliance (GRC)', 'الحوكمة والمخاطر والامتثال', 'application', { rm_layer: 'admin' }),
    ] },
    { en: 'Supporting business apps', ar: 'تطبيقات الأعمال الداعمة', items: [
      rm('ARM-4.1', 'ERP - human resources', 'تخطيط الموارد - الموارد البشرية', 'application', { rm_layer: 'support' }),
      rm('ARM-4.2', 'ERP - finance', 'تخطيط الموارد - المالية', 'application', { rm_layer: 'support' }),
      rm('ARM-4.3', 'Procurement & contracts', 'المشتريات والعقود', 'application', { rm_layer: 'support' }),
      rm('ARM-4.4', 'Customer relationship management', 'إدارة علاقات العملاء', 'application', { rm_layer: 'support' }),
      rm('ARM-4.5', 'IT service management', 'إدارة خدمات تقنية المعلومات', 'application', { rm_layer: 'support' }),
      rm('ARM-4.6', 'Correspondence management', 'إدارة الاتصالات الإدارية', 'application', { rm_layer: 'support' }),
    ] },
    { en: 'Integration apps', ar: 'تطبيقات التكامل', items: [
      rm('ARM-5.1', 'API gateway / management', 'بوابة وإدارة الواجهات البرمجية', 'application', { rm_layer: 'integration' }),
      rm('ARM-5.2', 'Enterprise service bus', 'ناقل الخدمات المؤسسي', 'application', { rm_layer: 'integration' }),
      rm('ARM-5.3', 'Government Service Bus connector', 'الربط مع قناة التكامل الحكومية', 'application', { rm_layer: 'integration' }),
    ] },
    { en: 'Data apps', ar: 'تطبيقات البيانات', items: [
      rm('ARM-6.1', 'Data warehouse / lake', 'مستودع / بحيرة البيانات', 'application', { rm_layer: 'data' }),
      rm('ARM-6.2', 'Business intelligence & dashboards', 'ذكاء الأعمال ولوحات المؤشرات', 'application', { rm_layer: 'data' }),
      rm('ARM-6.3', 'Master data management', 'إدارة البيانات الرئيسية', 'application', { rm_layer: 'data' }),
      rm('ARM-6.4', 'Document & records management', 'إدارة الوثائق والسجلات', 'application', { rm_layer: 'data' }),
    ] },
    { en: 'Infrastructure apps', ar: 'تطبيقات البنية التحتية', items: [
      rm('ARM-7.1', 'Monitoring & observability', 'المراقبة والرصد', 'application', { rm_layer: 'infra' }),
      rm('ARM-7.2', 'Backup & recovery', 'النسخ الاحتياطي والاستعادة', 'application', { rm_layer: 'infra' }),
    ] },
    { en: 'Information security apps', ar: 'تطبيقات أمن المعلومات', items: [
      rm('ARM-8.1', 'Identity & access management (SSO/MFA)', 'إدارة الهوية والوصول', 'application', { rm_layer: 'security' }),
      rm('ARM-8.2', 'Security information & event management (SIEM)', 'إدارة المعلومات والأحداث الأمنية', 'application', { rm_layer: 'security' }),
      rm('ARM-8.3', 'Privileged access management (PAM)', 'إدارة الصلاحيات المميزة', 'application', { rm_layer: 'security' }),
    ] },
  ] },
  { code: 'TRM', domain: 'TA', en: 'National technology reference model', ar: 'النموذج المرجعي الوطني لبنية التقنية', items: [
    { en: 'Technology layers', ar: 'طبقات التقنية', items: [
      rm('TRM-1', 'Data center facilities', 'مرافق مركز البيانات', 'platform', { rm_layer: 'dc_facilities' }),
      rm('TRM-2', 'Networks', 'الشبكات', 'platform', { rm_layer: 'networks' }),
      rm('TRM-3', 'Compute', 'الحوسبة', 'platform', { rm_layer: 'compute' }),
      rm('TRM-4', 'Storage', 'التخزين', 'platform', { rm_layer: 'storage' }),
      rm('TRM-5', 'Infrastructure services', 'خدمات البنية التحتية', 'platform', { rm_layer: 'infra_services' }),
      rm('TRM-6', 'Endpoints', 'نقاط النهاية', 'platform', { rm_layer: 'endpoints' }),
      rm('TRM-7', 'Infrastructure management & monitoring', 'إدارة البنية التحتية ومراقبتها', 'platform', { rm_layer: 'infra_mgmt' }),
    ] },
  ] },
  { code: 'SRM', domain: 'SA', en: 'National security reference model', ar: 'النموذج المرجعي الوطني لبنية الأمن', items: [
    { en: 'Security layers', ar: 'طبقات الأمن', items: [
      rm('SRM-1', 'Infrastructure security', 'أمن البنية التحتية', 'security_service', { rm_layer: 'infrastructure' }),
      rm('SRM-2', 'Data security', 'أمن البيانات', 'security_service', { rm_layer: 'data' }),
      rm('SRM-3', 'Applications security', 'أمن التطبيقات', 'security_service', { rm_layer: 'applications' }),
      rm('SRM-4', 'Endpoint security', 'أمن نقاط النهاية', 'security_service', { rm_layer: 'endpoint' }),
      rm('SRM-5', 'Identity & access management', 'إدارة الهوية والوصول', 'security_service', { rm_layer: 'iam' }),
      rm('SRM-6', 'Vulnerability & threat management', 'إدارة الثغرات والتهديدات الأمنية', 'security_service', { rm_layer: 'vulnerability' }),
      rm('SRM-7', 'Security operations & incident response', 'العمليات الأمنية والاستجابة للحوادث', 'security_service', { rm_layer: 'secops' }),
      rm('SRM-8', 'Governance, risk & compliance', 'الحوكمة والمخاطر والامتثال', 'security_service', { rm_layer: 'grc' }),
    ] },
  ] },
];
