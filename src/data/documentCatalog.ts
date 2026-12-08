import type { DocumentCatalogEntry, DocumentTypeId } from '../domain/document.types'

export const DOCUMENT_CATALOG: DocumentCatalogEntry[] = [
  {
    id: 'income_certificate',
    name: {
      en: 'Income Certificate',
      gu: 'આવકનું પ્રમાણપત્ર',
      hi: 'आय प्रमाण पत्र',
    },
  },
  {
    id: 'marksheet',
    name: {
      en: 'Marksheet / Academic Record',
      gu: 'ગુણપત્રક (માર્કશીટ) / શૈક્ષણિક પ્રમાણપત્ર',
      hi: 'अंकतालिका / शैक्षणिक प्रमाण पत्र',
    },
  },
  {
    id: 'caste_certificate',
    name: {
      en: 'Caste Certificate',
      gu: 'જાતિનું પ્રમાણપત્ર',
      hi: 'जाति प्रमाण पत्र',
    },
  },
  {
    id: 'bonafide_certificate',
    name: {
      en: 'Bonafide / Admission Certificate',
      gu: 'બોનાફાઇડ / પ્રવેશ પ્રમાણપત્ર',
      hi: 'बोनाफाइड / प्रवेश प्रमाण पत्र',
    },
  },
  {
    id: 'domicile_certificate',
    name: {
      en: 'Domicile Certificate',
      gu: 'રહેઠાણનું પ્રમાણપત્ર',
      hi: 'मूल निवास प्रमाण पत्र',
    },
  },
  {
    id: 'disability_certificate',
    name: {
      en: 'Disability Certificate (UDID)',
      gu: 'દિવ્યાંગતા પ્રમાણપત્ર (UDID)',
      hi: 'दिव्यांगता प्रमाण पत्र (UDID)',
    },
  },
  {
    id: 'ration_card',
    name: {
      en: 'Ration Card',
      gu: 'રેશન કાર્ડ',
      hi: 'राशन कार्ड',
    },
  },
  {
    id: 'land_record_7_12',
    name: {
      en: 'Land Records (7/12 & 8A)',
      gu: 'જમીનના આધાર (૭/૧૨ અને ૮-અ)',
      hi: 'भूमि अभिलेख (7/12 और 8A)',
    },
  },
  {
    id: 'bank_passbook',
    name: {
      en: 'Bank Passbook / Cancelled Cheque',
      gu: 'બેંક પાસબુક / રદ કરેલ ચેક',
      hi: 'बैंक पासबुक / रद्द चेक',
    },
  },
  {
    id: 'identity_proof',
    name: {
      en: 'Identity Proof',
      gu: 'ઓળખનો પુરાવો',
      hi: 'पहचान प्रमाण',
    },
  },
  {
    id: 'aadhaar_card',
    name: {
      en: 'Aadhaar Card',
      gu: 'આધાર કાર્ડ',
      hi: 'आधार कार्ड',
    },
  },
  {
    id: 'project_report',
    name: {
      en: 'Project Report / Business Plan',
      gu: 'પ્રોજેક્ટ રિપોર્ટ / વ્યવસાય યોજના',
      hi: 'परियोजना रिपोर्ट / व्यवसाय योजना',
    },
  },
  {
    id: 'education_certificate',
    name: {
      en: 'Education Certificate',
      gu: 'શૈક્ષણિક પ્રમાણપત્ર',
      hi: 'शैक्षणिक प्रमाण पत्र',
    },
  },
  {
    id: 'address_proof',
    name: {
      en: 'Address Proof',
      gu: 'સરનામાનો પુરાવો',
      hi: 'पते का प्रमाण',
    },
  },
  {
    id: 'mobile_number',
    name: {
      en: 'Active Mobile Number (Aadhaar-linked)',
      gu: 'સક્રિય મોબાઇલ નંબર (આધાર સાથે લિંક)',
      hi: 'सक्रिय मोबाइल नंबर (आधार से लिंक)',
    },
  },
  {
    id: 'business_registration',
    name: {
      en: 'Business / Udyam Registration',
      gu: 'વ્યવસાય / ઉદ્યમ નોંધણી',
      hi: 'व्यवसाय / उद्यम पंजीकरण',
    },
  },
  {
    id: 'machinery_quotation',
    name: {
      en: 'Machinery & Equipment Quotation',
      gu: 'મશીનરી અને સાધનોનું ભાવપત્રક',
      hi: 'मशीनरी और उपकरण का कोटेशन',
    },
  },
  {
    id: 'bank_statement',
    name: {
      en: 'Bank Statement / Financial Records',
      gu: 'બેંક સ્ટેટમેન્ટ / નાણાકીય રેકોર્ડ',
      hi: 'बैंक स्टेटमेंट / वित्तीय रिकॉर्ड',
    },
  },
  {
    id: 'pan_card',
    name: {
      en: 'PAN Card',
      gu: 'પાન કાર્ડ (PAN)',
      hi: 'पैन कार्ड (PAN)',
    },
  },
  {
    id: 'certificate_of_vending',
    name: {
      en: 'Certificate of Vending / Vendor ID',
      gu: 'વેન્ડિંગ પ્રમાણપત્ર / વેન્ડર ઓળખ કાર્ડ',
      hi: 'वेंडिंग प्रमाणपत्र / वेंडर पहचान पत्र',
    },
  },
  {
    id: 'letter_of_recommendation',
    name: {
      en: 'Letter of Recommendation (ULB)',
      gu: 'ભલામણ પત્ર (શહેરી સ્થાનિક સંસ્થા)',
      hi: 'अनुशंसा पत्र (शहरी स्थानीय निकाय)',
    },
  },
  {
    id: 'worker_registration_card',
    name: {
      en: 'Worker ID / Registration Card',
      gu: 'શ્રમિક ઓળખપત્ર / નોંધણી કાર્ડ',
      hi: 'श्रमिक पहचानपत्र / पंजीकरण कार्ड',
    },
  },
  {
    id: 'age_proof',
    name: {
      en: 'Age Proof (Birth / School Leaving Certificate)',
      gu: 'ઉંમરનો પુરાવો (જન્મ / શાળા છોડ્યાનું પ્રમાણપત્ર)',
      hi: 'आयु प्रमाण (जन्म / स्कूल छोड़ने का प्रमाण पत्र)',
    },
  },
  {
    id: 'photograph',
    name: {
      en: 'Passport-Size Photograph',
      gu: 'પાસપોર્ટ સાઇઝનો ફોટો',
      hi: 'पासपोर्ट साइज फोटो',
    },
  },
  {
    id: 'bpl_card',
    name: {
      en: 'Official BPL Card / List Proof',
      gu: 'સત્તાવાર BPL કાર્ડ / યાદીનો પુરાવો',
      hi: 'आधिकारिक BPL कार्ड / सूची प्रमाण',
    },
  },
  {
    id: 'death_certificate',
    name: {
      en: 'Death Certificate',
      gu: 'મૃત્યુનું પ્રમાણપત્ર',
      hi: 'मृत्यु प्रमाण पत्र',
    },
  },
  {
    id: 'fee_receipt',
    name: {
      en: 'Tuition / Fee Receipt',
      gu: 'ફીની રસીદ',
      hi: 'शुल्क / फीस रसीद',
    },
  },
]

export const DOCUMENT_CATALOG_MAP: Record<DocumentTypeId, DocumentCatalogEntry> =
  DOCUMENT_CATALOG.reduce(
    (acc, doc) => {
      acc[doc.id] = doc
      return acc
    },
    {} as Record<DocumentTypeId, DocumentCatalogEntry>
  )
