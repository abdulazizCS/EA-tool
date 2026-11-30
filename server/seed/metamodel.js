// Default EA metamodel (component types, relationship types and linking rules)
// derived from the DGA National EA Methodology domains and reference models.
// Every element can be changed by the system administrator from the Metamodel screen.

const a = (key, en, ar, type = 'text', extra = {}) => ({ key, en, ar, type, ...extra });
const opt = (v, en, ar) => ({ v, en, ar });

export const APP_LAYERS = [
  opt('access', 'Access layer', 'طبقة الوصول'),
  opt('admin', 'Administrative & organizational business apps', 'تطبيقات الأعمال الإدارية والتنظيمية'),
  opt('core', 'Core business apps', 'تطبيقات الأعمال المحورية'),
  opt('support', 'Supporting business apps', 'تطبيقات الأعمال الداعمة'),
  opt('integration', 'Integration apps', 'تطبيقات التكامل'),
  opt('data', 'Data apps', 'تطبيقات البيانات'),
  opt('infra', 'Infrastructure apps', 'تطبيقات البنية التحتية'),
  opt('security', 'Information security apps', 'تطبيقات أمن المعلومات'),
];
export const TECH_LAYERS = [
  opt('dc_facilities', 'Data center facilities', 'مرافق مركز البيانات'),
  opt('networks', 'Networks', 'الشبكات'),
  opt('compute', 'Compute', 'الحوسبة'),
  opt('storage', 'Storage', 'التخزين'),
  opt('infra_services', 'Infrastructure services', 'خدمات البنية التحتية'),
  opt('endpoints', 'Endpoints', 'نقاط النهاية'),
  opt('infra_mgmt', 'Infrastructure management & monitoring', 'إدارة البنية التحتية ومراقبتها'),
];
export const SEC_LAYERS = [
  opt('infrastructure', 'Infrastructure security', 'أمن البنية التحتية'),
  opt('data', 'Data security', 'أمن البيانات'),
  opt('applications', 'Applications security', 'أمن التطبيقات'),
  opt('endpoint', 'Endpoint security', 'أمن نقاط النهاية'),
  opt('iam', 'Identity & access management', 'إدارة الهوية والوصول'),
  opt('vulnerability', 'Vulnerability & threat management', 'إدارة الثغرات والتهديدات الأمنية'),
  opt('secops', 'Security operations & incident response', 'العمليات الأمنية والاستجابة للحوادث'),
  opt('grc', 'Governance, risk & compliance', 'الحوكمة والمخاطر والامتثال'),
];
const CAP_CATEGORIES = [
  opt('administrative', 'Administrative & organizational', 'إدارية وتنظيمية'),
  opt('core', 'Core', 'محورية'),
  opt('supporting_operational', 'Supporting - operational', 'داعمة - تشغيلية'),
  opt('supporting_enabling', 'Supporting - enabling', 'داعمة - تمكينية'),
];
const HML = [opt('high', 'High', 'عالية'), opt('medium', 'Medium', 'متوسطة'), opt('low', 'Low', 'منخفضة')];
const YESNO = [opt('yes', 'Yes', 'نعم'), opt('no', 'No', 'لا')];
const AUTOMATION = [opt('manual', 'Manual', 'يدوي'), opt('partial', 'Partially digital', 'رقمي جزئيًا'), opt('full', 'Fully digital', 'رقمي بالكامل')];

export const COMPONENT_TYPES = [
  // Strategic alignment
  { code: 'goal', domain: 'STR', en: 'Strategic goal', ar: 'هدف استراتيجي', attributes: [
    a('source', 'Source', 'المصدر', 'select', { required: true, options: [opt('entity_strategy', 'Entity strategy', 'استراتيجية الجهة'), opt('dt_strategy', 'Digital transformation strategy', 'استراتيجية التحول الرقمي'), opt('vision2030', 'Vision 2030 program', 'برنامج رؤية 2030'), opt('ea_goals', 'EA goals', 'أهداف البنية المؤسسية')] }),
    a('horizon', 'Time horizon', 'الأفق الزمني'),
  ] },
  { code: 'kpi', domain: 'STR', en: 'Performance indicator (KPI)', ar: 'مؤشر أداء', attributes: [
    a('unit', 'Unit', 'وحدة القياس', 'text', { required: true }),
    a('baseline', 'Baseline', 'خط الأساس', 'number'),
    a('target', 'Target', 'المستهدف', 'number', { required: true }),
    a('actual', 'Actual', 'القيمة الفعلية', 'number'),
    a('frequency', 'Frequency', 'دورية القياس', 'select', { options: [opt('monthly', 'Monthly', 'شهري'), opt('quarterly', 'Quarterly', 'ربع سنوي'), opt('annual', 'Annual', 'سنوي')] }),
  ] },
  // Business
  { code: 'capability', domain: 'BA', en: 'Business capability', ar: 'قدرة أعمال', attributes: [
    a('category', 'Category', 'التصنيف', 'select', { required: true, options: CAP_CATEGORIES }),
    a('level', 'Level', 'المستوى', 'select', { required: true, options: [opt('L1', 'Level 1 (main)', 'المستوى 1 (رئيسية)'), opt('L2', 'Level 2 (sub)', 'المستوى 2 (فرعية)'), opt('L3', 'Level 3', 'المستوى 3')] }),
    a('maturity', 'Maturity (1-5)', 'النضج (1-5)', 'select', { options: [1, 2, 3, 4, 5].map((n) => opt(String(n), String(n), String(n))) }),
  ] },
  { code: 'service', domain: 'BA', en: 'Service', ar: 'خدمة', attributes: [
    a('beneficiary_type', 'Beneficiary type', 'فئة المستفيد', 'select', { required: true, options: [opt('individuals', 'Individuals', 'أفراد'), opt('business', 'Businesses', 'قطاع أعمال'), opt('government', 'Government', 'جهات حكومية'), opt('internal', 'Internal', 'داخلي')] }),
    a('digitization', 'Digitization level', 'مستوى الرقمنة', 'select', { required: true, options: AUTOMATION }),
    a('sla_days', 'SLA (days)', 'مدة تقديم الخدمة (أيام)', 'number'),
    a('annual_volume', 'Annual volume', 'حجم الطلبات السنوي', 'number'),
  ] },
  { code: 'process', domain: 'BA', en: 'Business process', ar: 'إجراء عمل', attributes: [
    a('process_level', 'Process level', 'مستوى الإجراء', 'select', { options: ['L1', 'L2', 'L3', 'L4'].map((x) => opt(x, x, x)) }),
    a('automation', 'Automation', 'مستوى الأتمتة', 'select', { required: true, options: AUTOMATION }),
    a('bpmn_ref', 'BPMN diagram reference', 'مرجع مخطط BPMN'),
  ] },
  { code: 'org_unit', domain: 'BA', en: 'Organization unit', ar: 'وحدة تنظيمية', attributes: [
    a('unit_type', 'Unit type', 'نوع الوحدة', 'select', { required: true, options: [opt('sector', 'Sector / Deanship', 'قطاع / عمادة'), opt('department', 'Department', 'إدارة'), opt('section', 'Section', 'قسم'), opt('committee', 'Committee', 'لجنة')] }),
    a('head', 'Head', 'المسؤول'),
  ] },
  { code: 'policy', domain: 'BA', en: 'Policy / regulation', ar: 'سياسة / تنظيم', attributes: [
    a('issuer', 'Issued by', 'جهة الإصدار', 'text', { required: true }),
    a('effective_date', 'Effective date', 'تاريخ السريان', 'date'),
  ] },
  // Beneficiary experience
  { code: 'beneficiary', domain: 'XA', en: 'Beneficiary', ar: 'مستفيد', attributes: [
    a('segment', 'Segment', 'الفئة', 'select', { required: true, options: [opt('external', 'External', 'خارجي'), opt('internal', 'Internal', 'داخلي')] }),
  ] },
  { code: 'persona', domain: 'XA', en: 'Persona', ar: 'شخصية المستفيد', attributes: [
    a('needs', 'Needs & goals', 'الاحتياجات والأهداف', 'textarea', { required: true }),
    a('pain_points', 'Pain points', 'نقاط الألم', 'textarea'),
  ] },
  { code: 'journey', domain: 'XA', en: 'Beneficiary journey', ar: 'رحلة المستفيد', attributes: [
    a('life_event', 'Life event / experience', 'تجربة الحياة', 'text', { required: true }),
    a('stages', 'Stages', 'مراحل الرحلة', 'textarea'),
    a('satisfaction', 'Satisfaction (%)', 'نسبة الرضا (%)', 'number'),
  ] },
  { code: 'channel', domain: 'XA', en: 'Channel / touchpoint', ar: 'قناة / نقطة تواصل', attributes: [
    a('channel_type', 'Channel type', 'نوع القناة', 'select', { required: true, options: [opt('web', 'Web portal', 'بوابة إلكترونية'), opt('mobile', 'Mobile app', 'تطبيق جوال'), opt('branch', 'In person', 'حضوري'), opt('call_center', 'Call center', 'مركز اتصال'), opt('email', 'Email', 'بريد إلكتروني'), opt('chatbot', 'Chatbot', 'محادثة آلية')] }),
  ] },
  // Applications
  { code: 'application', domain: 'AP', en: 'Application', ar: 'تطبيق', attributes: [
    a('rm_layer', 'Reference model layer', 'طبقة النموذج المرجعي', 'select', { required: true, options: APP_LAYERS }),
    a('deployment', 'Deployment', 'نمط الاستضافة', 'select', { required: true, options: [opt('on_prem', 'On-premises', 'محلي'), opt('cloud', 'Cloud', 'سحابي'), opt('hybrid', 'Hybrid', 'هجين'), opt('saas', 'SaaS', 'برمجية كخدمة')] }),
    a('criticality', 'Business criticality', 'درجة الأهمية', 'select', { required: true, options: HML }),
    a('time', 'TIME assessment', 'تقييم TIME', 'select', { options: [opt('tolerate', 'Tolerate', 'إبقاء'), opt('invest', 'Invest', 'استثمار'), opt('migrate', 'Migrate', 'ترحيل'), opt('eliminate', 'Eliminate', 'استبعاد')] }),
    a('vendor', 'Vendor / developer', 'المورد / المطور'),
    a('sourcing', 'Sourcing', 'نوع المصدر', 'select', { options: [opt('in_house', 'In-house', 'تطوير داخلي'), opt('cots', 'COTS', 'برمجية جاهزة'), opt('shared_gov', 'Shared government app', 'تطبيق حكومي مشترك')] }),
    a('technical_owner', 'Technical owner', 'المالك التقني'),
    a('users', 'Users', 'عدد المستخدمين', 'number'),
    a('annual_cost', 'Annual cost (SAR)', 'التكلفة السنوية (ريال)', 'number'),
    a('go_live', 'Go-live date', 'تاريخ التشغيل', 'date'),
  ] },
  { code: 'app_component', domain: 'AP', en: 'Application component / module', ar: 'مكون تطبيق', attributes: [
    a('tech_stack', 'Technology stack', 'التقنيات المستخدمة'),
  ] },
  { code: 'integration', domain: 'AP', en: 'Integration / interface', ar: 'تكامل / واجهة ربط', attributes: [
    a('pattern', 'Integration pattern', 'نمط التكامل', 'select', { required: true, options: [opt('api', 'API (REST/SOAP)', 'واجهة برمجية API'), opt('gsb', 'Government Service Bus', 'قناة التكامل الحكومية'), opt('esb', 'Enterprise service bus', 'ناقل خدمات مؤسسي'), opt('file', 'File transfer', 'نقل ملفات'), opt('db', 'Database link', 'ربط قواعد بيانات'), opt('event', 'Event streaming', 'تدفق أحداث')] }),
    a('frequency', 'Frequency', 'التكرار', 'select', { options: [opt('realtime', 'Real time', 'لحظي'), opt('batch', 'Batch', 'دفعات')] }),
    a('external_party', 'External party', 'الجهة الخارجية'),
  ] },
  // Data
  { code: 'data_entity', domain: 'DA', en: 'Data entity', ar: 'كيان بيانات', attributes: [
    a('classification', 'Classification (NDMO)', 'التصنيف (مكتب إدارة البيانات الوطنية)', 'select', { required: true, options: [opt('top_secret', 'Top secret', 'سري للغاية'), opt('secret', 'Secret', 'سري'), opt('restricted', 'Restricted', 'مقيد'), opt('public', 'Public', 'عام')] }),
    a('personal_data', 'Contains personal data', 'يحتوي بيانات شخصية', 'select', { required: true, options: YESNO }),
    a('master_data', 'Master data', 'بيانات رئيسية', 'select', { options: YESNO }),
    a('data_steward', 'Data steward', 'أمين البيانات'),
  ] },
  { code: 'data_store', domain: 'DA', en: 'Data store / database', ar: 'مخزن / قاعدة بيانات', attributes: [
    a('dbms', 'DBMS', 'نظام إدارة قواعد البيانات', 'text', { required: true }),
    a('size_gb', 'Size (GB)', 'الحجم (جيجابايت)', 'number'),
    a('backup', 'Backup', 'النسخ الاحتياطي', 'select', { options: [opt('daily', 'Daily', 'يومي'), opt('weekly', 'Weekly', 'أسبوعي'), opt('none', 'None', 'لا يوجد')] }),
  ] },
  { code: 'data_product', domain: 'DA', en: 'Report / dashboard', ar: 'تقرير / لوحة مؤشرات', attributes: [
    a('tool', 'BI tool', 'أداة ذكاء الأعمال'),
    a('audience', 'Audience', 'الفئة المستهدفة'),
  ] },
  // Technology
  { code: 'server', domain: 'TA', en: 'Server', ar: 'خادم', attributes: [
    a('environment', 'Environment', 'البيئة', 'select', { required: true, options: [opt('prod', 'Production', 'إنتاج'), opt('test', 'Test', 'اختبار'), opt('dev', 'Development', 'تطوير'), opt('dr', 'Disaster recovery', 'تعافي من الكوارث')] }),
    a('support_status', 'Support status', 'حالة الدعم', 'select', { required: true, options: [opt('supported', 'Supported', 'مدعوم'), opt('out_of_support', 'Out of support', 'خارج الدعم')] }),
    a('virtualization', 'Type', 'النوع', 'select', { options: [opt('physical', 'Physical', 'فعلي'), opt('virtual', 'Virtual', 'افتراضي'), opt('container', 'Container', 'حاوية')] }),
    a('os', 'Operating system', 'نظام التشغيل'),
  ] },
  { code: 'platform', domain: 'TA', en: 'Technology platform / software', ar: 'منصة / برمجية تقنية', attributes: [
    a('rm_layer', 'Reference model layer', 'طبقة النموذج المرجعي', 'select', { required: true, options: TECH_LAYERS }),
    a('version', 'Version', 'الإصدار'),
    a('eos_date', 'End of support', 'تاريخ انتهاء الدعم', 'date'),
  ] },
  { code: 'network', domain: 'TA', en: 'Network component', ar: 'مكون شبكي', attributes: [
    a('device_type', 'Device type', 'نوع الجهاز', 'text', { required: true }),
  ] },
  { code: 'data_center', domain: 'TA', en: 'Data center / cloud', ar: 'مركز بيانات / سحابة', attributes: [
    a('dc_type', 'Type', 'النوع', 'select', { required: true, options: [opt('on_prem', 'On-premises data center', 'مركز بيانات محلي'), opt('gov_cloud', 'Government cloud', 'سحابة حكومية'), opt('commercial_cloud', 'Licensed commercial cloud', 'سحابة تجارية مرخصة')] }),
    a('provider', 'Provider', 'المزود'),
    a('tier', 'Tier', 'التصنيف (Tier)'),
  ] },
  { code: 'license', domain: 'TA', en: 'Software license', ar: 'رخصة برمجية', attributes: [
    a('expiry', 'Expiry date', 'تاريخ الانتهاء', 'date', { required: true }),
    a('seats', 'Seats', 'عدد الرخص', 'number'),
    a('annual_cost', 'Annual cost (SAR)', 'التكلفة السنوية (ريال)', 'number'),
  ] },
  // Security
  { code: 'security_service', domain: 'SA', en: 'Security capability / service', ar: 'قدرة / خدمة أمنية', attributes: [
    a('rm_layer', 'Reference model layer', 'طبقة النموذج المرجعي', 'select', { required: true, options: SEC_LAYERS }),
    a('tool', 'Tool / product', 'الأداة / المنتج'),
  ] },
  { code: 'security_control', domain: 'SA', en: 'Security control', ar: 'ضابط أمني', attributes: [
    a('framework', 'Framework', 'الإطار', 'select', { required: true, options: [opt('ecc', 'NCA ECC', 'الضوابط الأساسية للأمن السيبراني'), opt('ccc', 'NCA CCC', 'ضوابط الأمن السيبراني للحوسبة السحابية'), opt('dcc', 'NCA DCC', 'ضوابط الأمن السيبراني للبيانات'), opt('pdpl', 'PDPL', 'نظام حماية البيانات الشخصية'), opt('iso27001', 'ISO 27001', 'ISO 27001')] }),
    a('control_ref', 'Control reference', 'رقم الضابط', 'text', { required: true }),
    a('compliance', 'Compliance', 'حالة الامتثال', 'select', { options: [opt('compliant', 'Compliant', 'ممتثل'), opt('partial', 'Partially compliant', 'ممتثل جزئيًا'), opt('non_compliant', 'Not compliant', 'غير ممتثل')] }),
  ] },
];

export const RELATIONSHIP_TYPES = [
  { code: 'realizes', en: 'realizes', ar: 'يحقق', inv_en: 'realized by', inv_ar: 'يتحقق بواسطة' },
  { code: 'supports', en: 'supports', ar: 'يدعم', inv_en: 'supported by', inv_ar: 'مدعوم من' },
  { code: 'serves', en: 'serves', ar: 'يخدم', inv_en: 'served by', inv_ar: 'مخدوم من' },
  { code: 'uses', en: 'uses', ar: 'يستخدم', inv_en: 'used by', inv_ar: 'مستخدم من' },
  { code: 'owns', en: 'owns', ar: 'يملك', inv_en: 'owned by', inv_ar: 'مملوك لـ' },
  { code: 'accesses', en: 'accesses', ar: 'يصل إلى', inv_en: 'accessed by', inv_ar: 'يُوصل إليه من' },
  { code: 'flows_to', en: 'sends data to', ar: 'يرسل بيانات إلى', inv_en: 'receives data from', inv_ar: 'يستقبل بيانات من' },
  { code: 'hosted_on', en: 'hosted on', ar: 'مستضاف على', inv_en: 'hosts', inv_ar: 'يستضيف' },
  { code: 'runs_on', en: 'runs on', ar: 'يعمل على', inv_en: 'runs', inv_ar: 'يشغّل' },
  { code: 'composed_of', en: 'composed of', ar: 'يتكون من', inv_en: 'part of', inv_ar: 'جزء من' },
  { code: 'measures', en: 'measures', ar: 'يقيس', inv_en: 'measured by', inv_ar: 'يُقاس بواسطة' },
  { code: 'governs', en: 'governs', ar: 'يحكم', inv_en: 'governed by', inv_ar: 'محكوم بـ' },
  { code: 'delivered_via', en: 'delivered via', ar: 'يُقدَّم عبر', inv_en: 'delivers', inv_ar: 'يقدّم' },
  { code: 'stored_in', en: 'stored in', ar: 'مخزن في', inv_en: 'stores', inv_ar: 'يخزّن' },
  { code: 'protects', en: 'protects', ar: 'يحمي', inv_en: 'protected by', inv_ar: 'محمي بواسطة' },
];

const R = (src, rel, tgts) => tgts.split(' ').map((t) => [src, rel, t]);
export const RELATIONSHIP_RULES = [
  ...R('kpi', 'measures', 'goal capability service process'),
  ...R('capability', 'realizes', 'goal'),
  ...R('capability', 'composed_of', 'capability'),
  ...R('service', 'realizes', 'capability goal'),
  ...R('service', 'delivered_via', 'channel'),
  ...R('process', 'realizes', 'service'),
  ...R('process', 'supports', 'capability'),
  ...R('process', 'composed_of', 'process'),
  ...R('org_unit', 'owns', 'capability service process application data_entity goal kpi'),
  ...R('org_unit', 'composed_of', 'org_unit'),
  ...R('policy', 'governs', 'process service capability data_entity application'),
  ...R('beneficiary', 'uses', 'service channel journey'),
  ...R('beneficiary', 'composed_of', 'persona'),
  ...R('journey', 'uses', 'service channel'),
  ...R('journey', 'serves', 'persona beneficiary'),
  ...R('channel', 'uses', 'application'),
  ...R('application', 'supports', 'process service capability'),
  ...R('application', 'serves', 'channel org_unit beneficiary'),
  ...R('application', 'composed_of', 'app_component'),
  ...R('application', 'flows_to', 'application integration'),
  ...R('integration', 'flows_to', 'application'),
  ...R('application', 'accesses', 'data_entity data_store'),
  ...R('application', 'hosted_on', 'server data_center'),
  ...R('application', 'runs_on', 'platform'),
  ...R('app_component', 'accesses', 'data_entity'),
  ...R('data_entity', 'stored_in', 'data_store'),
  ...R('data_entity', 'composed_of', 'data_entity'),
  ...R('data_product', 'accesses', 'data_entity data_store'),
  ...R('data_product', 'supports', 'kpi goal capability'),
  ...R('data_store', 'hosted_on', 'server data_center'),
  ...R('data_store', 'runs_on', 'platform'),
  ...R('server', 'hosted_on', 'data_center'),
  ...R('server', 'runs_on', 'platform'),
  ...R('platform', 'hosted_on', 'data_center server'),
  ...R('network', 'supports', 'server data_center'),
  ...R('license', 'supports', 'application platform security_service'),
  ...R('security_service', 'protects', 'application data_entity data_store server network data_center'),
  ...R('security_service', 'realizes', 'security_control'),
  ...R('security_service', 'runs_on', 'platform'),
  ...R('security_control', 'protects', 'application data_entity data_store server'),
];
