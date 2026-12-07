import type { LocalisedText, RuleField } from '../domain/profile.types'
import type { SchemeRule } from '../domain/scheme.types'

type RuleCondition = Pick<SchemeRule, 'field' | 'operator' | 'value' | 'label'>

const condition = (
  field: RuleField, operator: SchemeRule['operator'], value: SchemeRule['value'],
  en: string, gu: string, hi: string,
): RuleCondition => ({ field, operator, value, label: { en, gu, hi } })

const student = condition('occupation', 'eq', 'student', 'Currently studying', 'હાલ અભ્યાસ કરે છે', 'अभी पढ़ाई कर रहे हैं')
const female = condition('gender', 'eq', 'female', 'For women or girls', 'મહિલાઓ અથવા છોકરીઓ માટે', 'महिलाओं या लड़कियों के लिए')
const widow = condition('maritalStatus', 'eq', 'widowed', 'Current marital status is widowed', 'હાલ વિધવા છે', 'वर्तमान वैवाहिक स्थिति विधवा है')
const disability = condition('disability', 'eq', 'yes', 'Has a disability', 'દિવ્યાંગતા છે', 'दिव्यांगता है')
const gujarat = condition('residenceState', 'eq', 'Gujarat', 'Lives in Gujarat', 'ગુજરાતમાં રહે છે', 'गुजरात में रहते हैं')
const land = condition('ownsAgriculturalLand', 'eq', 'yes', 'Family owns cultivable land', 'પરિવાર પાસે ખેતીલાયક જમીન છે', 'परिवार के पास खेती योग्य ज़मीन है')
const category = (code: 'sc' | 'st') => {
  const label: Record<typeof code, LocalisedText> = {
    sc: { en: 'Scheduled Caste (SC)', gu: 'અનુસૂચિત જાતિ (SC)', hi: 'अनुसूचित जाति (SC)' },
    st: { en: 'Scheduled Tribe (ST)', gu: 'અનુસૂચિત જનજાતિ (ST)', hi: 'अनुसूचित जनजाति (ST)' },
  }
  const { en, gu, hi } = label[code]
  return condition('category', 'eq', code, en, gu, hi)
}
const minAge = (age: number) => condition('age', 'gte', age, 'Age ' + age + ' or older', 'ઉંમર ' + age + ' વર્ષ કે વધુ', 'उम्र ' + age + ' वर्ष या अधिक')
const maxAge = (age: number) => condition('age', 'lte', age, 'Age ' + age + ' or younger', 'ઉમર ' + age + ' વર્ષ કે ઓછી', 'उम्र ' + age + ' वर्ष या कम')
const income = (amount: number) => {
  const limit = new Intl.NumberFormat('en-IN').format(amount)
  return condition(
    'annualHouseholdIncome', 'lte', amount,
    `Annual family income up to ₹${limit}`, `પરિવારની વાર્ષિક આવક ₹${limit} સુધી`,
    `परिवार की वार्षिक आय ₹${limit} तक`,
  )
}
const degreeOrDiploma = condition('educationLevel', 'in', ['undergraduate', 'diploma_or_iti'], 'Studying for a degree or diploma', 'ડિગ્રી અથવા ડિપ્લોમાનો અભ્યાસ કરે છે', 'डिग्री या डिप्लोमा की पढ़ाई कर रहे हैं')
const postgrad = condition('educationLevel', 'eq', 'postgraduate', 'Studying for a postgraduate degree', 'અનુસ્નાતક અભ્યાસ કરે છે', 'स्नातकोत्तर पढ़ाई कर रहे हैं')
const school = condition('educationLevel', 'in', ['below_class_8', 'class_8_to_10'], 'Studying in school up to Class 10', 'ધોરણ 10 સુધી શાળામાં અભ્યાસ કરે છે', 'कक्षा 10 तक स्कूल में पढ़ रहे हैं')
const secondary = condition('educationLevel', 'eq', 'class_8_to_10', 'Studying in Classes 8 to 10', 'ધોરણ 8 થી 10 માં અભ્યાસ કરે છે', 'कक्षा 8 से 10 में पढ़ रहे हैं')

// Only map necessary conditions supported by the intake and the current profile.
// Keep route-specific exceptions, precise school years, certificates and exclusions in the source criteria.
const conditions: Record<string, RuleCondition[]> = {
  mysy: [student, income(600000)],
  'pm-kisan': [land],
  'aicte-swanath': [student, degreeOrDiploma, income(800000)],
  'aicte-pragati': [student, female, degreeOrDiploma, income(800000)],
  'aicte-saksham': [student, disability, degreeOrDiploma, income(800000)],
  'nsp-ugc-postgraduate': [student, postgrad],
  'labour-wards-post-matric': [student],
  'labour-wards-pre-matric': [student, school],
  'pm-yasasvi-top-class-school': [student, income(249999)],
  'pm-yasasvi-top-class-college': [student, income(250000)],
  'icar-national-talent': [student],
  'nsp-top-class-sc': [student, category('sc'), income(800000)],
  'nsp-disability-top-class': [student, disability, income(800000)],
  'nsp-disability-pre-matric': [student, secondary, disability, income(250000)],
  'nsp-disability-post-matric': [student, disability, income(250000)],
  nmmss: [student, income(350000)],
  'pm-usp-csss': [student, income(450000)],
  'nsp-st-top-class': [student, category('st')],
  'gujarat_sc_pre_ssc': [student, category('sc'), school],
  sarasvati_sadhana: [student, female, category('sc'), secondary, income(600000)],
  'gujarat-bck-12': [student, category('sc'), degreeOrDiploma],
  'gujarat-bck-61': [student, category('sc')],
  'gujarat-bck-5': [student, female, category('sc')],
  'gujarat-sc-uniform': [student, category('sc')],
  'gujarat-bck-29': [category('sc')],
  'gujarat-agr50-tractor': [gujarat, land],
  'gujarat-cm-mechanization': [gujarat, land],
  'pm-kmy': [minAge(18), maxAge(40)],
  'ganga-swarupa': [female, widow, minAge(18), income(150000)],
  // Previous widow assistance is historical. Current widow status would exclude remarried applicants.
  'ganga-swarupa-remarriage': [minAge(18), maxAge(50)],
  'ignoa-vayvandana': [minAge(60)],
  'ayushman-vay-vandana-70-plus': [minAge(70)],
  mahila_swavalamban: [female],
  pmmvy: [female],
  'mukhyamantri-matrushakti': [female],
  'sant-surdas': [disability],
  'gujarat-disability-financial-assistance': [maxAge(79), disability],
  'gujarat-sc-agriculture-land-purchase': [gujarat, category('sc'), income(600000)],
  igndps: [minAge(18), disability],
  'gujarat-vky156': [student, female, category('st')],
  'gujarat-st-post-matric': [student, category('st')],
}

export function getCatalogRules(schemeId: string): SchemeRule[] {
  return (conditions[schemeId] ?? []).map((rule) => ({
    ...rule,
    id: `${schemeId}-${rule.field}-${rule.operator}`,
    mandatory: true,
  }))
}
