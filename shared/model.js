// Shared model definitions used by both the server and the client.
// Every label is bilingual: { en, ar }.

export const DOMAINS = [
  { code: 'STR', en: 'Strategic Alignment', ar: 'المواءمة الاستراتيجية', color: '#7c3aed' },
  { code: 'BA', en: 'Business Architecture', ar: 'بنية الأعمال', color: '#0e7490' },
  { code: 'XA', en: 'Beneficiary Experience Architecture', ar: 'بنية تجربة المستفيد', color: '#db2777' },
  { code: 'AP', en: 'Application Architecture', ar: 'بنية التطبيقات', color: '#2563eb' },
  { code: 'DA', en: 'Data Architecture', ar: 'بنية البيانات', color: '#15803d' },
  { code: 'TA', en: 'Technology Architecture', ar: 'بنية التقنية', color: '#c2410c' },
  { code: 'SA', en: 'Security Architecture', ar: 'بنية الأمن', color: '#b91c1c' },
];
export const NORA_DOMAINS = DOMAINS.filter((d) => d.code !== 'STR');

const o = (v, en, ar) => ({ v, en, ar });

export const OPTIONS = {
  priority: [o('high', 'High', 'عالية'), o('medium', 'Medium', 'متوسطة'), o('low', 'Low', 'منخفضة')],
  // Requirement statuses as defined in the DGA guide (phase 7)
  reqStatus: [
    o('approved', 'Approved', 'معتمد'),
    o('current_state', 'Current-state phase', 'مرحلة الوضع الراهن'),
    o('target_state', 'Target-state phase', 'مرحلة الوضع المستقبلي'),
    o('planned', 'Planned for implementation', 'مخطط للتنفيذ'),
    o('in_progress', 'In implementation', 'قيد التنفيذ'),
    o('done', 'Completed', 'منجز'),
    o('on_hold', 'On hold', 'موقوف'),
    o('cancelled', 'Cancelled', 'ملغي'),
  ],
  reqSource: [
    o('strategy', 'Entity strategy', 'استراتيجية الجهة'),
    o('dt_strategy', 'Digital transformation strategy', 'استراتيجية التحول الرقمي'),
    o('stakeholder', 'Stakeholder request', 'طلب صاحب علاقة'),
    o('regulation', 'Regulation / DGA', 'تنظيم / هيئة الحكومة الرقمية'),
    o('qiyas', 'Digital transformation measurement (Qiyas)', 'قياس التحول الرقمي'),
    o('committee', 'Governance committee', 'لجنة الحوكمة'),
  ],
  gapStatus: [
    o('identified', 'Identified', 'محددة'),
    o('solution_proposed', 'Solution proposed', 'حل مقترح'),
    o('solution_approved', 'Solution approved', 'حل معتمد'),
    o('in_progress', 'Being closed', 'قيد المعالجة'),
    o('closed', 'Closed', 'مغلقة'),
  ],
  initStatus: [
    o('proposed', 'Proposed', 'مقترحة'),
    o('approved', 'Approved', 'معتمدة'),
    o('in_progress', 'In progress', 'قيد التنفيذ'),
    o('completed', 'Completed', 'مكتملة'),
    o('delayed', 'Delayed', 'متأخرة'),
    o('cancelled', 'Cancelled', 'ملغاة'),
  ],
  initType: [o('initiative', 'Initiative', 'مبادرة'), o('project', 'Project', 'مشروع')],
  coverage: [
    o('new', 'New initiative', 'مبادرة جديدة'),
    o('existing_full', 'Existing - fully covers gap', 'قائمة - تعالج الفجوة كليًا'),
    o('existing_partial', 'Existing - partially covers gap', 'قائمة - تعالج الفجوة جزئيًا'),
  ],
  stdStatus: [
    o('not_started', 'Not started', 'لم يبدأ'),
    o('in_progress', 'In progress', 'قيد العمل'),
    o('evidence_ready', 'Evidence ready', 'الأدلة جاهزة'),
    o('met', 'Met', 'مستوفى'),
  ],
  stdMode: [
    o('tool', 'Satisfied by the tool itself', 'تستوفيه الأداة بذاتها'),
    o('built', 'Deliverables built in the tool', 'تبنى مخرجاته في الأداة'),
    o('evidence', 'Evidence stored in the repository', 'تحفظ أدلته في المستودع'),
  ],
  evidenceStatus: [
    o('not_started', 'Not started', 'لم يبدأ'),
    o('drafting', 'Drafting', 'قيد الإعداد'),
    o('submitted', 'Submitted', 'مسلَّم'),
    o('returned', 'Returned with notes', 'معاد بملاحظات'),
    o('accepted', 'Accepted', 'مقبول'),
  ],
  requestType: [
    o('new_system', 'New system / platform', 'نظام أو منصة جديدة'),
    o('change', 'Change to existing system', 'تغيير على نظام قائم'),
    o('integration', 'Integration', 'ربط تقني'),
    o('license', 'License / procurement', 'ترخيص أو شراء'),
    o('study', 'Architecture study', 'دراسة معمارية'),
  ],
  requestStatus: [
    o('submitted', 'Submitted', 'مقدَّم'),
    o('domain_review', 'Under domain review', 'قيد الدراسة في المجالات'),
    o('team_decision', 'Decided by working team', 'بتّ فيه فريق العمل'),
    o('committee', 'Referred to committee', 'محال إلى اللجنة'),
    o('approved', 'Approved', 'معتمد'),
    o('rejected', 'Rejected', 'مرفوض'),
    o('archived', 'Archived', 'مؤرشف'),
  ],
  verdict: [
    o('pending', 'Pending', 'بانتظار الدراسة'),
    o('compliant', 'Compliant', 'متوافق'),
    o('conditional', 'Compliant with conditions', 'متوافق بشروط'),
    o('non_compliant', 'Not compliant', 'غير متوافق'),
    o('na', 'Not applicable', 'لا ينطبق'),
  ],
  recStatus: [
    o('open', 'Open', 'مفتوحة'),
    o('in_progress', 'In progress', 'قيد التنفيذ'),
    o('done', 'Done', 'منفذة'),
    o('overdue', 'Overdue', 'متأخرة'),
  ],
  stepStatus: [
    o('not_started', 'Not started', 'لم تبدأ'),
    o('in_progress', 'In progress', 'قيد التنفيذ'),
    o('done', 'Done', 'منجزة'),
    o('skipped', 'Not applicable', 'لا تنطبق'),
  ],
  state: [o('current', 'Current', 'الوضع الراهن'), o('target', 'Target', 'الوضع المستقبلي'), o('both', 'Current & target', 'الراهن والمستقبلي')],
  lifecycle: [
    o('planned', 'Planned', 'مخطط'),
    o('active', 'Active', 'فعال'),
    o('phasing_out', 'Phasing out', 'قيد الإيقاف'),
    o('retired', 'Retired', 'متوقف'),
  ],
  role: [
    o('admin', 'System administrator', 'مدير النظام'),
    o('lead', 'EA practice lead', 'رئيس ممارسة البنية المؤسسية'),
    o('architect', 'Enterprise architect', 'مهندس البنية المؤسسية'),
    o('editor', 'Editor', 'المحرر'),
    o('viewer', 'Viewer', 'المستعرض'),
  ],
  crStatus: [
    o('pending', 'Pending approval', 'بانتظار الاعتماد'),
    o('merged', 'Approved & merged', 'معتمد ومدمج'),
    o('rejected', 'Rejected', 'مرفوض'),
    o('withdrawn', 'Withdrawn', 'مسحوب'),
  ],
  crAction: [o('create', 'Create', 'إضافة'), o('update', 'Update', 'تعديل'), o('delete', 'Delete', 'حذف')],
  crEntity: [o('component', 'Component', 'مكون'), o('relationship', 'Relationship', 'علاقة')],
  axis: [
    o('A1', 'Establish an organizational unit for the EA practice', 'تأسيس وحدة تنظيمية تختص بممارسة البنية المؤسسية'),
    o('A2', 'Develop the EA metamodel and EA views', 'تطوير النموذج العام لمكونات البنية المؤسسية ومناظير البنية المؤسسية'),
    o('A3', 'Prepare and approve the EA development methodology', 'إعداد واعتماد منهجية تطوير مكونات البنية المؤسسية'),
    o('A4', 'Activate and govern the EA practice', 'تفعيل وحوكمة ممارسة البنية المؤسسية'),
  ],
  qiyasDomain: [
    o('Q1', 'Establishing the EA office', 'تأسيس مكتب البنية المؤسسية'),
    o('Q2', 'Applying the EA practice', 'تطبيق ممارسة البنية المؤسسية'),
    o('Q3', 'Activating and governing the practice', 'تفعيل وحوكمة الممارسة'),
    o('Q4', 'Strengthening the EA role and measuring impact', 'تعزيز دور البنية المؤسسية وقياس الأثر'),
  ],
};

export const ROLES = OPTIONS.role.map((r) => r.v);
export const APPROVER_ROLES = ['admin', 'lead'];
export const MODELER_ROLES = ['admin', 'lead', 'architect', 'editor'];
export const REGISTER_EDIT_ROLES = ['admin', 'lead', 'architect'];

export function canApprove(role) { return APPROVER_ROLES.includes(role); }
export function canModel(role) { return MODELER_ROLES.includes(role); }
export function canEditRegisters(role) { return REGISTER_EDIT_ROLES.includes(role); }

// ---------------------------------------------------------------------------
// Registers: generic, config-driven lists used across the methodology.
// field types: text | textarea | number | date | select | domain | domains |
//              ref (single id of another register) | refs (array of ids) | components (array of component ids)
// ---------------------------------------------------------------------------
const f = (key, type = 'text', extra = {}) => ({ key, type, ...extra });

export const REGISTERS = {
  requirements: {
    table: 'requirements', prefix: 'REQ-', icon: 'clipboard',
    en: 'EA requirements register', ar: 'سجل متطلبات البنية المؤسسية',
    fields: [
      f('code'), f('title_ar', 'text', { required: true }), f('title_en'),
      f('description', 'textarea'),
      f('source', 'select', { options: 'reqSource' }),
      f('domain', 'domain', { required: true }),
      f('affected_domains', 'domains'),
      f('related', 'refs', { ref: 'requirements' }),
      f('status', 'select', { options: 'reqStatus', default: 'approved' }),
      f('priority', 'select', { options: 'priority', default: 'medium' }),
      f('owner'), f('due_date', 'date'),
    ],
    list: ['code', 'title', 'domain', 'source', 'priority', 'status'],
  },
  gaps: {
    table: 'gaps', prefix: 'G-', icon: 'split',
    en: 'Gap register', ar: 'سجل الفجوات',
    fields: [
      f('code'), f('title_ar', 'text', { required: true }), f('title_en'),
      f('domain', 'domain', { required: true }),
      f('requirement_id', 'ref', { ref: 'requirements' }),
      f('description', 'textarea'),
      f('current_state', 'textarea'), f('target_state', 'textarea'),
      f('owner'),
      f('priority', 'select', { options: 'priority', default: 'medium' }),
      f('affected_domains', 'domains'),
      f('components', 'components'),
      f('views', 'text'),
      f('initiative_id', 'ref', { ref: 'initiatives' }),
      f('status', 'select', { options: 'gapStatus', default: 'identified' }),
    ],
    list: ['code', 'title', 'domain', 'priority', 'initiative_id', 'status'],
  },
  initiatives: {
    table: 'initiatives', prefix: 'INI-', icon: 'flag',
    en: 'Roadmap initiatives & projects', ar: 'مبادرات ومشاريع خارطة الطريق',
    fields: [
      f('code'), f('title_ar', 'text', { required: true }), f('title_en'),
      f('kind', 'select', { options: 'initType', default: 'initiative' }),
      f('coverage', 'select', { options: 'coverage', default: 'new' }),
      f('description', 'textarea'),
      f('domains', 'domains'),
      f('stakeholders'), f('owner'),
      f('outputs', 'textarea'), f('kpis', 'textarea'), f('technologies'),
      f('start_date', 'date'), f('end_date', 'date'),
      f('cost', 'number'),
      f('dependencies', 'refs', { ref: 'initiatives' }),
      f('progress', 'number', { min: 0, max: 100, default: 0 }),
      f('status', 'select', { options: 'initStatus', default: 'proposed' }),
    ],
    list: ['code', 'title', 'kind', 'start_date', 'end_date', 'cost', 'progress', 'status'],
  },
  arch_requests: {
    table: 'arch_requests', prefix: 'AR-', icon: 'inbox',
    en: 'Systems & platforms requests', ar: 'طلبات الأنظمة والمنصات الرقمية',
    fields: [
      f('code'), f('title_ar', 'text', { required: true }), f('title_en'),
      f('request_type', 'select', { options: 'requestType', default: 'new_system' }),
      f('requester'), f('received_date', 'date'),
      f('description', 'textarea'),
      f('components', 'components'),
      f('review_BA', 'select', { options: 'verdict', default: 'pending', group: 'review' }),
      f('review_XA', 'select', { options: 'verdict', default: 'pending', group: 'review' }),
      f('review_AP', 'select', { options: 'verdict', default: 'pending', group: 'review' }),
      f('review_DA', 'select', { options: 'verdict', default: 'pending', group: 'review' }),
      f('review_TA', 'select', { options: 'verdict', default: 'pending', group: 'review' }),
      f('review_SA', 'select', { options: 'verdict', default: 'pending', group: 'review' }),
      f('review_notes', 'textarea'),
      f('decision', 'textarea'),
      f('meeting_id', 'ref', { ref: 'meetings' }),
      f('status', 'select', { options: 'requestStatus', default: 'submitted' }),
    ],
    list: ['code', 'title', 'request_type', 'requester', 'received_date', 'status'],
  },
  meetings: {
    table: 'meetings', prefix: 'MTG-', icon: 'users',
    en: 'EA governance committee meetings', ar: 'اجتماعات لجنة حوكمة البنية المؤسسية',
    fields: [
      f('code'), f('title_ar', 'text', { required: true }), f('title_en'),
      f('meeting_date', 'date', { required: true }),
      f('attendees', 'textarea'), f('agenda', 'textarea'), f('minutes', 'textarea'),
    ],
    list: ['code', 'title', 'meeting_date'],
  },
  recommendations: {
    table: 'recommendations', prefix: 'REC-', icon: 'check',
    en: 'Committee recommendations & actions', ar: 'توصيات وإجراءات اللجنة',
    fields: [
      f('code'), f('title_ar', 'text', { required: true }), f('title_en'),
      f('meeting_id', 'ref', { ref: 'meetings' }),
      f('owner'), f('due_date', 'date'),
      f('notes', 'textarea'),
      f('status', 'select', { options: 'recStatus', default: 'open' }),
    ],
    list: ['code', 'title', 'meeting_id', 'owner', 'due_date', 'status'],
  },
  standards: {
    table: 'standards', prefix: 'STD-', icon: 'award',
    en: 'EA practice assessment standards', ar: 'معايير تقييم ممارسة البنية المؤسسية',
    fields: [
      f('code'), f('axis', 'select', { options: 'axis', required: true }),
      f('title_ar', 'text', { required: true }), f('title_en'),
      f('mode', 'select', { options: 'stdMode', default: 'evidence' }),
      f('evidence', 'textarea'), f('owner'),
      f('status', 'select', { options: 'stdStatus', default: 'not_started' }),
    ],
    list: ['code', 'axis', 'title', 'mode', 'status'],
  },
  evidence: {
    table: 'evidence', prefix: 'EV-', icon: 'file',
    en: 'Digital transformation measurement (Qiyas) evidence', ar: 'شواهد قياس التحول الرقمي',
    fields: [
      f('code'), f('qiyas_domain', 'select', { options: 'qiyasDomain', required: true }),
      f('title_ar', 'text', { required: true }), f('title_en'),
      f('link'), f('owner'), f('notes', 'textarea'),
      f('status', 'select', { options: 'evidenceStatus', default: 'not_started' }),
    ],
    list: ['code', 'qiyas_domain', 'title', 'owner', 'status'],
  },
};

export function optionLabel(group, value, lang) {
  const opt = (OPTIONS[group] || []).find((x) => x.v === value);
  return opt ? opt[lang] : value ?? '';
}
export function domainLabel(code, lang) {
  const d = DOMAINS.find((x) => x.code === code);
  return d ? d[lang] : code ?? '';
}
