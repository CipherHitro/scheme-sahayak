import type { DocumentTypeId } from '../domain/document.types'
import type { LocalisedText } from '../domain/profile.types'

export interface DocumentGuide {
  issuer: LocalisedText
  bring: LocalisedText
  steps: LocalisedText[]
  sources: string[]
  title?: LocalisedText
}

const l = (en: string, gu: string, hi: string): LocalisedText => ({ en, gu, hi })

const guide = (
  sources: string[],
  issuer: LocalisedText,
  bring: LocalisedText,
  steps: LocalisedText[],
): DocumentGuide => ({ sources, issuer, bring, steps })

const mamlatdar = l('Taluka Mamlatdar through Jan Seva Kendra', 'જન સેવા કેન્દ્ર મારફતે તાલુકા મામલતદાર', 'जन सेवा केंद्र के माध्यम से तालुका मामलतदार')
const school = l('Your school or college office', 'તમારી શાળા અથવા કોલેજની કચેરી', 'अपने स्कूल या कॉलेज का कार्यालय')
const bank = l('The branch that holds your account', 'જ્યાં તમારું ખાતું છે તે બેંક શાખા', 'वह बैंक शाखा जहाँ आपका खाता है')
const registrar = l('Birth and Death Registrar for the place of the event', 'ઘટનાના સ્થળના જન્મ-મરણ રજિસ્ટ્રાર', 'घटना के स्थान के जन्म-मृत्यु रजिस्ट्रार')
const digitalGujarat = 'https://www.digitalgujarat.gov.in/'
const js = 'https://banaskantha.gujarat.gov.in/e-citizen'
const mysy = 'https://mysy.gujarat.gov.in/'
const mysyForms = 'https://mysy.gujarat.gov.in/NoticeFile.ashx?f=Documents_Formates_2026-27_20261006144629.pdf'
const kusum = 'https://pmkusum.mnre.gov.in/assets/pdf/Agencies%20component%20B/Gujarat_13.10.2022.pdf'
const wcd = 'https://wcd.gujarat.gov.in/applicationform'
const sbi = 'https://sbi.co.in/documents/53471/263971/Policy%2Bon%2BDepositors%2BRights18082025.pdf/d171eb0e-5674-0a8b-98b5-f86e4491373a?t=1755494798543'
const uidai = 'https://uidai.gov.in/en/enrolment-and-updates'
const aadhaarCentre = 'https://www.uidai.gov.in/en/aadhaar-seva-kendra'
const civilRecords = 'https://www.suratmunicipal.gov.in/OnlineServices/Account/OnlineServices'
const eolakh = 'https://eolakh.gujarat.gov.in/'
const uidaiOffice = l('UIDAI Aadhaar Enrolment Centre', 'UIDAI આધાર નોંધણી કેન્દ્ર', 'UIDAI आधार नामांकन केंद्र')
const landSources = ['https://revenuedepartment.gujarat.gov.in/transformation-of-processes', 'https://anyror.gujarat.gov.in/']
const nspLabour = 'https://scholarships.gov.in/public/FAQ/MinistryofLabour_FAQ.pdf?v=1'
const landAssistance = 'https://sje.gujarat.gov.in/dscw/schemes/1582?lang=english'
const pmmvy = 'https://www.spniwcd.wcd.gov.in/pradhan-mantri-matru-vandana-yojna/faqs'
const vendorNotice = 'https://www.mohua.gov.in/pm_svandhi/PMSVANidhi%20Guideline_English.pdf#page=5'

export const DOCUMENT_GUIDES: Record<DocumentTypeId, DocumentGuide> = {
  income_certificate: guide(
    ['https://banaskantha.gujarat.gov.in/salary-certificate', digitalGujarat], mamlatdar,
    l('Household income details, ration card or the address proof listed by your taluka, and income evidence for your work. Examples are a salary certificate for employment or business accounts and tax evidence if applicable. Use the local form for any required declaration.',
      'કુટુંબની આવકની વિગતો, રેશન કાર્ડ અથવા તાલુકામાં માન્ય સરનામાનો પુરાવો અને કામ મુજબ આવકનો પુરાવો રાખો. નોકરી માટે પગાર પ્રમાણપત્ર અને ધંધા માટે લાગુ પડે ત્યાં હિસાબ તથા કરના પુરાવા રાખો. જરૂરી ઘોષણા માટે સ્થાનિક ફોર્મ જુઓ.',
      'परिवार की आय का विवरण, राशन कार्ड या तालुका में मान्य पता प्रमाण और काम के अनुसार आय का प्रमाण रखें। नौकरी के लिए वेतन प्रमाणपत्र और व्यवसाय के लिए लागू होने पर हिसाब व कर का प्रमाण रखें। घोषणा के लिए स्थानीय फ़ॉर्म देखें।'),
    [l('Select Income Certificate on Digital Gujarat, or ask the taluka Jan Seva Kendra for the Income Certificate form. Submit it with the evidence listed for your case and keep the receipt.',
      'ડિજિટલ ગુજરાતમાં આવકનું પ્રમાણપત્ર પસંદ કરો અથવા તાલુકાના જન સેવા કેન્દ્રમાંથી તેનું ફોર્મ લો. તમારા કેસ માટે દર્શાવેલા પુરાવા સાથે અરજી આપો અને પાવતી સાચવો.',
      'डिजिटल गुजरात में आय प्रमाण पत्र चुनें या तालुका जन सेवा केंद्र से उसका फ़ॉर्म लें। अपने मामले के लिए बताए गए प्रमाणों के साथ आवेदन दें और रसीद रखें।')]),
  marksheet: guide(
    ['https://studentserv.gseb.org/', 'https://studentserv.gseb.org/Help/StudentHelp/files/ApplicationforDuplicateMarksh2.html'],
    l('School exam office or the board that issued the marksheet', 'શાળાની પરીક્ષા કચેરી અથવા ગુણપત્રક આપનાર બોર્ડ', 'स्कूल का परीक्षा कार्यालय या अंकपत्र जारी करने वाला बोर्ड'),
    l('Class, exam month and year, seat number, and any old marksheet copy. For a repeat duplicate request, the GSEB school workflow asks for an affidavit.',
      'ધોરણ, પરીક્ષાનો મહિનો અને વર્ષ, બેઠક નંબર અને જૂના ગુણપત્રકની નકલ હોય તો રાખો. બીજી વાર નકલ માંગો ત્યારે GSEBની શાળા પ્રક્રિયામાં સોગંદનામું માંગવામાં આવે છે.',
      'कक्षा, परीक्षा का माह और वर्ष, सीट नंबर और पुरानी अंकतालिका की प्रति हो तो रखें। दोबारा प्रति माँगने पर GSEB की स्कूल प्रक्रिया में शपथपत्र माँगा जाता है।'),
    [l('If the original was never collected, start with the school exam office. For a lost Gujarat Board Class 10 or 12 marksheet, ask your school to submit a duplicate request through GSEB Student Services. For other boards or universities, use the original issuer’s duplicate service.',
      'મૂળ ગુણપત્રક લીધું ન હોય તો શાળાની પરીક્ષા કચેરીમાં જાઓ. ગુજરાત બોર્ડના ધોરણ 10 કે 12નું ગુણપત્રક ગુમાયું હોય તો શાળાને GSEB વિદ્યાર્થી સેવા મારફતે નકલ માટે અરજી કરવા કહો. બીજા બોર્ડ કે યુનિવર્સિટી માટે મૂળ સંસ્થાની નકલ સેવા વાપરો.',
      'मूल अंकतालिका कभी ली ही नहीं हो तो स्कूल के परीक्षा कार्यालय जाएँ। गुजरात बोर्ड की कक्षा 10 या 12 की अंकतालिका खो गई हो तो स्कूल से GSEB छात्र सेवा पर प्रति का आवेदन कराएँ। दूसरे बोर्ड या विश्वविद्यालय के लिए मूल जारीकर्ता की सेवा लें।')]),
  caste_certificate: guide(
    [digitalGujarat, js, 'https://spipa.gujarat.gov.in/downloads/one_day_governance.pdf#page=32'], mamlatdar,
    l('Keep residence evidence, ration card, school-leaving certificate if it records caste, and a close relative’s caste certificate if available. Use the supporting-document list for your category.',
      'રહેઠાણનો પુરાવો, રેશન કાર્ડ, જાતિ નોંધેલી હોય તો શાળા છોડ્યાનું પ્રમાણપત્ર અને ઉપલબ્ધ હોય તો નજીકના સગાનું જાતિ પ્રમાણપત્ર રાખો. તમારા વર્ગ માટેની પુરાવા યાદી જુઓ.',
      'निवास का प्रमाण, राशन कार्ड, जाति दर्ज हो तो स्कूल छोड़ने का प्रमाणपत्र और उपलब्ध हो तो निकट संबंधी का जाति प्रमाणपत्र रखें। अपनी श्रेणी की प्रमाण सूची देखें।'),
    [l('Take the exact category requested by the scheme to the taluka Jan Seva Kendra, or select its certificate service on Digital Gujarat. Ask which format is accepted for a Central scheme or a PVTG route.',
      'યોજનાએ માંગેલો ચોક્કસ વર્ગ જણાવી તાલુકાના જન સેવા કેન્દ્રમાં જાઓ અથવા ડિજિટલ ગુજરાતમાં તે પ્રમાણપત્રની સેવા પસંદ કરો. કેન્દ્રીય યોજના અથવા PVTG માટે કયું નમૂનું માન્ય છે તે પૂછો.',
      'योजना में लिखी श्रेणी लेकर तालुका जन सेवा केंद्र जाएँ या डिजिटल गुजरात में उसका प्रमाणपत्र चुनें। केंद्रीय योजना या PVTG के लिए स्वीकृत प्रारूप पूछें।')]),
  bonafide_certificate: guide(
    [mysyForms, 'https://gujacpc.admissions.nic.in/appmgmt/'], school,
    l('Student or admission number, course and year, and the scheme template or allotment reference, if required.',
      'વિદ્યાર્થી કે પ્રવેશ નંબર, અભ્યાસક્રમ અને વર્ષ તથા જરૂરી હોય તો યોજનાનું નમૂનું અથવા બેઠક ફાળવણીની વિગતો.',
      'छात्र या प्रवेश संख्या, पाठ्यक्रम व वर्ष और यदि ज़रूरी हो तो योजना का प्रारूप या सीट आवंटन का संदर्भ।'),
    [l('Ask the admissions office for the exact proof named in the scheme. For an institute certificate, take the scheme template to the institute head for signature. For an allotment letter, use the counselling authority that allotted your seat.',
      'યોજનામાં જણાવેલો ચોક્કસ પુરાવો પ્રવેશ કચેરીમાં માગો. સંસ્થાના પ્રમાણપત્ર માટે યોજનાનું નમૂનું સંસ્થાના વડા પાસે સહી માટે આપો. ફાળવણી પત્ર માટે બેઠક ફાળવનાર પ્રવેશ સમિતિની સેવા વાપરો.',
      'प्रवेश कार्यालय से योजना में लिखा प्रमाण माँगें। संस्थान प्रमाणपत्र के लिए योजना का प्रारूप संस्थान प्रमुख से हस्ताक्षर करवाएँ। आवंटन पत्र के लिए सीट आवंटित करने वाली काउंसलिंग संस्था की सेवा लें।')]),
  domicile_certificate: guide(
    ['https://banaskantha.gujarat.gov.in/domicil-certificate-issue', digitalGujarat], mamlatdar,
    l('Residence proof such as a utility or municipal bill, ration card, and the affidavit requested on your local form. The Banaskantha checklist also includes a Talati statement and local verification record.',
      'વીજળી કે નગરપાલિકાનું બિલ જેવા રહેઠાણના પુરાવા, રેશન કાર્ડ અને સ્થાનિક ફોર્મ મુજબ સોગંદનામું. બનાસકાંઠાની યાદીમાં તલાટી સમક્ષ જવાબ અને સ્થાનિક તપાસનો રેકોર્ડ પણ છે.',
      'बिजली या नगरपालिका बिल जैसा निवास प्रमाण, राशन कार्ड और स्थानीय फ़ॉर्म के अनुसार शपथपत्र। बनासकांठा की सूची में तलाटी के समक्ष बयान और स्थानीय जाँच का रिकॉर्ड भी है।'),
    [l('Select Domicile Certificate on Digital Gujarat or obtain the form at the taluka Jan Seva Kendra. Submit the residence evidence and follow the Mamlatdar’s verification instructions.',
      'ડિજિટલ ગુજરાતમાં ડોમિસાઇલ પ્રમાણપત્ર પસંદ કરો અથવા તાલુકાના જન સેવા કેન્દ્રમાંથી ફોર્મ લો. રહેઠાણના પુરાવા આપો અને મામલતદારની તપાસની સૂચનાઓ અનુસરો.',
      'डिजिटल गुजरात पर मूल निवास प्रमाणपत्र चुनें या तालुका जन सेवा केंद्र से फ़ॉर्म लें। निवास के प्रमाण दें और मामलतदार की जाँच के निर्देश मानें।')]),
  disability_certificate: guide(
    ['https://swavlambancard.gov.in/faqs', 'https://swavlambancard.gov.in/Applyforudid'],
    l('Notified hospital or medical authority via the national UDID portal', 'UDID પોર્ટલ મારફતે નિયુક્ત હોસ્પિટલ અથવા તબીબી સત્તા', 'UDID पोर्टल के माध्यम से अधिसूचित अस्पताल या चिकित्सा प्राधिकारी'),
    l('Recent colour photograph, Aadhaar details, address proof if required, and your existing disability certificate if you have one.',
      'તાજેતરનો રંગીન ફોટો, આધાર વિગતો, જરૂર પડે તો સરનામાનો પુરાવો અને જૂનું દિવ્યાંગતા પ્રમાણપત્ર હોય તો તે.',
      'हाल की रंगीन फ़ोटो, आधार विवरण, ज़रूरत पर पता प्रमाण और पहले से बना दिव्यांगता प्रमाणपत्र हो तो वह।'),
    [l('Apply for a Disability Certificate and UDID on the official portal. Save the application number, check its status, and visit the selected hospital’s UDID section for assessment when instructed.',
      'સત્તાવાર પોર્ટલ પર દિવ્યાંગતા પ્રમાણપત્ર અને UDID માટે અરજી કરો. અરજી નંબર સાચવો, સ્થિતિ તપાસો અને સૂચના મળે ત્યારે પસંદ કરેલી હોસ્પિટલના UDID વિભાગમાં તપાસ માટે જાઓ.',
      'आधिकारिक पोर्टल पर दिव्यांगता प्रमाणपत्र और UDID का आवेदन करें। आवेदन संख्या रखें, स्थिति देखें और निर्देश मिलने पर चुने गए अस्पताल के UDID अनुभाग में आकलन के लिए जाएँ।')]),
  ration_card: guide(
    ['https://banaskantha.gujarat.gov.in/new-ration-card', digitalGujarat],
    l('Taluka supply office through Jan Seva Kendra or Digital Gujarat', 'જન સેવા કેન્દ્ર અથવા ડિજિટલ ગુજરાત મારફતે તાલુકા પુરવઠા કચેરી', 'जन सेवा केंद्र या डिजिटल गुजरात के माध्यम से तालुका आपूर्ति कार्यालय'),
    l('Address proof and household details. For a transfer, bring the old card cancellation or name-deletion certificate. Bring the case-specific income or employment evidence and gas connection receipt if the local form asks for them.',
      'રહેઠાણનો પુરાવો અને પરિવારની વિગતો રાખો. સ્થળાંતર માટે જૂનું કાર્ડ રદ થયાનું કે નામ કમીનું પ્રમાણપત્ર રાખો. સ્થાનિક ફોર્મ માંગે તો આવક અથવા નોકરીનો પુરાવો અને ગેસ જોડાણની રસીદ આપો.',
      'पता प्रमाण और परिवार का विवरण रखें। स्थानांतरण के लिए पुराने कार्ड के रद्द होने या नाम हटाने का प्रमाण लें। स्थानीय फ़ॉर्म माँगे तो आय या नौकरी का प्रमाण और गैस कनेक्शन की रसीद दें।'),
    [l('Choose New Ration Card on Digital Gujarat or request the form at your taluka supply office. If your household already has a card, ask for the copy or change service for that card.',
      'ડિજિટલ ગુજરાતમાં નવું રેશન કાર્ડ પસંદ કરો અથવા તાલુકા પુરવઠા કચેરીમાં ફોર્મ માગો. પરિવાર પાસે કાર્ડ હોય તો તેની નકલ કે સુધારાની સેવા માગો.',
      'डिजिटल गुजरात में नया राशन कार्ड चुनें या तालुका आपूर्ति कार्यालय से फ़ॉर्म लें। परिवार के पास कार्ड हो तो उसी की प्रति या संशोधन सेवा माँगें।')]),
  land_record_7_12: guide(
    landSources, l('Gujarat Revenue Department or taluka e-Dhara centre', 'ગુજરાત મહેસૂલ વિભાગ અથવા તાલુકા ઈ-ધરા કેન્દ્ર', 'गुजरात राजस्व विभाग या तालुका ई-धरा केंद्र'),
    l('District, taluka, village and the survey/block number for 7/12, khata number for 8A, or mutation entry number for Form 6. The e-Dhara operator can also look up records by holder name.',
      'જિલ્લો, તાલુકો, ગામ અને 7/12 માટે સર્વે કે બ્લોક નંબર, 8A માટે ખાતા નંબર અથવા નમૂના 6 માટે ફેરફાર નોંધ નંબર. ઈ-ધરા ખાતે ખાતેદારના નામથી પણ શોધ થઈ શકે છે.',
      'जिला, तालुका, गाँव और 7/12 के लिए सर्वे या ब्लॉक नंबर, 8A के लिए खाता नंबर या फ़ॉर्म 6 के लिए नामांतरण प्रविष्टि नंबर। ई-धरा में खातेदार के नाम से भी खोज हो सकती है।'),
    [l('Choose Digitally Signed RoR on AnyRoR or i-ORA and select the required land form. Alternatively, request a signed computer copy at the taluka e-Dhara centre.',
      'AnyRoR અથવા i-ORA પર ડિજિટલી સહીવાળો જમીન રેકોર્ડ પસંદ કરીને જરૂરી નમૂનો લો. અથવા તાલુકાના ઈ-ધરા કેન્દ્રમાં સહીવાળી કમ્પ્યુટર નકલ માગો.',
      'AnyRoR या i-ORA पर डिजिटल हस्ताक्षर वाला भूमि अभिलेख चुनकर ज़रूरी फ़ॉर्म लें। या तालुका ई-धरा केंद्र से हस्ताक्षर वाली कंप्यूटर प्रति माँगें।')]),
  bank_passbook: guide(
    [sbi], bank,
    l('Account number or customer ID and the identity proof your branch accepts. For a new account, ask for that bank’s KYC list, including PAN or Form 60 as applicable.',
      'ખાતા નંબર અથવા ગ્રાહક નંબર અને તમારી શાખા સ્વીકારે તે ઓળખનો પુરાવો. નવા ખાતા માટે લાગુ પડે તે PAN અથવા ફોર્મ 60 સહિતની બેંકની KYC યાદી માગો.',
      'खाता संख्या या ग्राहक आईडी और शाखा का मान्य पहचान प्रमाण। नया खाता खोलने के लिए लागू होने वाला PAN या फ़ॉर्म 60 सहित बैंक की KYC सूची लें।'),
    [l('Ask the branch for the current or replacement passbook. Use the first page showing account holder, account number and bank details. Use another proof, such as a cancelled cheque, only where the scheme lists it.',
      'શાખામાં હાલની કે નવી પાસબુક માગો. ખાતેદારનું નામ, ખાતા નંબર અને બેંકની વિગતો દેખાતું પહેલું પાનું વાપરો. યોજના મંજૂરી આપે ત્યારે જ રદ ચેક જેવા અન્ય પુરાવાનો ઉપયોગ કરો.',
      'शाखा से मौजूदा या नई पासबुक माँगें। खाताधारक, खाता संख्या और बैंक विवरण वाला पहला पन्ना दें। रद्द चेक जैसा दूसरा प्रमाण तभी दें जब योजना उसे स्वीकार करती हो।')]),
  aadhaar_card: guide(
    [aadhaarCentre, uidai, 'https://myaadhaar.uidai.gov.in/'], uidaiOffice,
    l('For a download, keep your Aadhaar or enrolment details and access to your Aadhaar-linked phone. For first enrolment, take originals from UIDAI’s age-specific list, including identity and address proof or the applicable family-based evidence.',
      'ડાઉનલોડ માટે આધાર કે નોંધણીની વિગતો અને આધાર સાથે જોડાયેલ ફોન રાખો. પ્રથમ નોંધણી માટે UIDAIની ઉંમર મુજબની યાદીમાંથી ઓળખ અને સરનામાના મૂળ પુરાવા અથવા લાગુ પડતા કુટુંબ આધારિત પુરાવા લો.',
      'डाउनलोड के लिए आधार या नामांकन विवरण और आधार से जुड़ा फ़ोन रखें। पहली बार नामांकन के लिए UIDAI की आयु-आधारित सूची से पहचान व पते के मूल प्रमाण या लागू परिवार-आधारित प्रमाण लें।'),
    [l('If Aadhaar already exists, use Download Aadhaar on myAadhaar or ask an Aadhaar Seva Kendra for a print. If you have never enrolled, visit an authorised centre for enrolment and keep the acknowledgement slip.',
      'આધાર બની ગયો હોય તો myAadhaar પર Download Aadhaar વાપરો અથવા આધાર સેવા કેન્દ્રમાં પ્રિન્ટ માગો. પ્રથમ નોંધણી માટે અધિકૃત કેન્દ્રમાં જાઓ અને નોંધણીની પાવતી સાચવો.',
      'आधार बन चुका हो तो myAadhaar से डाउनलोड करें या आधार सेवा केंद्र से प्रिंट लें। पहली बार अधिकृत केंद्र में नामांकन कराएँ और पावती रखें।')]),
  mobile_number: guide(
    [aadhaarCentre], uidaiOffice,
    l('Your Aadhaar details and the mobile number you want to register. For scheme contact only, keep an active number you can access.',
      'તમારી આધાર વિગતો અને જે મોબાઇલ નંબર જોડવો છે તે રાખો. માત્ર યોજના સંપર્ક માટે તમે વાપરી શકો તે ચાલુ નંબર રાખો.',
      'अपना आधार विवरण और जोड़ने वाला मोबाइल नंबर रखें। योजना के संपर्क के लिए अपना चालू और सुलभ नंबर रखें।'),
    [l('If the scheme specifically needs an Aadhaar-linked number, request a mobile update at an authorised Aadhaar centre. Keep the update acknowledgement and check its status.',
      'યોજનામાં આધાર સાથે જોડાયેલ નંબર જ જરૂરી હોય તો અધિકૃત આધાર કેન્દ્રમાં મોબાઇલ સુધારો કરાવો. પાવતી રાખો અને સ્થિતિ તપાસો.',
      'योजना को आधार से जुड़ा नंबर चाहिए तो अधिकृत आधार केंद्र में मोबाइल अपडेट कराएँ। पावती रखें और स्थिति देखें।')]),
  identity_proof: guide(
    [uidai], l('The authority that issues the identity document accepted by the scheme', 'યોજનામાં માન્ય ઓળખ પુરાવો આપતી સત્તા', 'योजना में मान्य पहचान प्रमाण जारी करने वाला प्राधिकारी'),
    l('Check the scheme’s list. If it accepts Aadhaar, follow UIDAI’s identity and address evidence list for enrolment.',
      'યોજનાની યાદી જુઓ. આધાર માન્ય હોય તો નોંધણી માટે UIDAIની ઓળખ અને સરનામાના પુરાવાની યાદી અનુસરો.',
      'योजना की सूची देखें। आधार मान्य हो तो नामांकन के लिए UIDAI की पहचान और पता प्रमाण सूची अपनाएँ।'),
    [l('Use an accepted ID you already hold. If a student ID is specified, request it from your school or college with your enrolment details.',
      'પહેલેથી હોય તે માન્ય ઓળખ પુરાવો વાપરો. વિદ્યાર્થી ઓળખપત્ર માંગ્યું હોય તો નોંધણી વિગતો સાથે તમારી શાળા અથવા કોલેજમાં માગો.',
      'पहले से मौजूद मान्य पहचान पत्र लें। छात्र पहचानपत्र माँगा गया हो तो नामांकन विवरण के साथ अपने स्कूल या कॉलेज से लें।')]),
  address_proof: guide(
    [digitalGujarat, uidai], l('Issuer of the accepted address document', 'માન્ય સરનામાના પુરાવાની સંસ્થા', 'मान्य पता प्रमाण जारी करने वाली संस्था'),
    l('Use the list in the scheme form. Match the name and current address the scheme asks for.',
      'યોજનાના ફોર્મની યાદી જુઓ. તેમાં માંગેલા વ્યક્તિનું નામ અને હાલનું સરનામું મેળ ખાતું હોવું જોઈએ.',
      'योजना के फ़ॉर्म की सूची देखें। जिस व्यक्ति का प्रमाण माँगा गया है उसका नाम और वर्तमान पता मिलाएँ।'),
    [l('If a bank statement or utility bill is accepted, get a current copy from that provider. If a domicile certificate is named, use the Digital Gujarat Domicile Certificate service instead.',
      'બેંક સ્ટેટમેન્ટ કે ઉપયોગિતા બિલ માન્ય હોય તો સંસ્થા પાસેથી તાજી નકલ લો. ડોમિસાઇલ પ્રમાણપત્ર જ માંગ્યું હોય તો ડિજિટલ ગુજરાતની તે સેવા વાપરો.',
      'बैंक स्टेटमेंट या उपयोगिता बिल मान्य हो तो जारीकर्ता से नई प्रति लें। मूल निवास प्रमाणपत्र माँगा गया हो तो डिजिटल गुजरात की वही सेवा लें।')]),
  age_proof: guide(
    [eolakh, civilRecords], l('Birth and Death Registrar or the last school attended', 'જન્મ-મરણ રજિસ્ટ્રાર અથવા છેલ્લી શાળા', 'जन्म-मृत्यु रजिस्ट्रार या अंतिम स्कूल'),
    l('For a birth certificate, carry the name, date and place of birth or registration number. For a school-leaving certificate, take school, class, year and enrolment details.',
      'જન્મ પ્રમાણપત્ર માટે નામ, જન્મ તારીખ અને સ્થળ અથવા નોંધણી નંબર રાખો. શાળા છોડ્યાના પ્રમાણપત્ર માટે શાળા, ધોરણ, વર્ષ અને નોંધણી વિગતો રાખો.',
      'जन्म प्रमाणपत्र के लिए नाम, जन्म की तारीख व स्थान या पंजीकरण संख्या रखें। स्कूल छोड़ने के प्रमाणपत्र के लिए स्कूल, कक्षा, वर्ष और नामांकन विवरण लें।'),
    [l('Check which age proof the scheme accepts. For an existing birth record use eOlakh or the local registrar’s certificate service. For a school-leaving certificate request a copy from the school office.',
      'યોજનામાં કયો ઉંમરનો પુરાવો માન્ય છે તે જુઓ. નોંધાયેલા જન્મ માટે eOlakh અથવા સ્થાનિક રજિસ્ટ્રારની સેવા લો. શાળા છોડ્યાના પ્રમાણપત્રની નકલ શાળામાં માગો.',
      'योजना में मान्य आयु प्रमाण देखें। दर्ज जन्म के लिए eOlakh या स्थानीय रजिस्ट्रार की सेवा लें। स्कूल छोड़ने के प्रमाणपत्र की प्रति स्कूल से माँगें।')]),
  death_certificate: guide(
    [eolakh, civilRecords], registrar,
    l('Name of the deceased, date and place of death, and registration number if known. For an unregistered case, take any hospital death report you have and ask the registrar for its registration checklist.',
      'મૃતકનું નામ, મૃત્યુની તારીખ અને સ્થળ તથા જાણ હોય તો નોંધણી નંબર. નોંધણી ન થઈ હોય તો હોસ્પિટલનો મૃત્યુ અહેવાલ હોય તે લો અને રજિસ્ટ્રાર પાસે નોંધણીની યાદી માગો.',
      'मृतक का नाम, मृत्यु की तारीख व स्थान और पता हो तो पंजीकरण संख्या। मृत्यु दर्ज न हो तो उपलब्ध अस्पताल रिपोर्ट लेकर रजिस्ट्रार से पंजीकरण की सूची लें।'),
    [l('For a registered death, look up the certificate in eOlakh or the issuing municipality’s service. If it is unavailable online, ask the local registrar where the death occurred for a certified copy.',
      'નોંધાયેલ મૃત્યુ માટે eOlakh અથવા સંબંધિત નગરપાલિકામાં પ્રમાણપત્ર શોધો. ઓનલાઈન ન મળે તો મૃત્યુ થયેલા વિસ્તારના રજિસ્ટ્રાર પાસેથી પ્રમાણિત નકલ માગો.',
      'दर्ज मृत्यु का प्रमाणपत्र eOlakh या संबंधित नगरपालिका में खोजें। ऑनलाइन न मिले तो मृत्यु के स्थान के रजिस्ट्रार से प्रमाणित प्रति लें।')]),
  bpl_card: guide(
    ['https://sje.gujarat.gov.in/dsd/Information/1480', 'https://sje.gujarat.gov.in/DSD/Schemes/2210'],
    l('Village Panchayat or Taluka Panchayat for rural records, municipal office for urban records', 'ગ્રામ્ય યાદી માટે ગ્રામ કે તાલુકા પંચાયત અને શહેરી યાદી માટે નગરપાલિકા કચેરી', 'ग्रामीण रिकॉर्ड के लिए ग्राम या तालुका पंचायत, शहरी रिकॉर्ड के लिए नगरपालिका'),
    l('Household head’s name, address and BPL household number or score if known. Have your ration card and ID available to help locate the record. The office can confirm which proof it needs.',
      'કુટુંબના વડાનું નામ, સરનામું અને જાણ હોય તો BPL નંબર કે સ્કોર. નોંધ શોધવામાં મદદ માટે રેશન કાર્ડ અને ઓળખપત્ર રાખો. ચોક્કસ પુરાવા કચેરી જણાવશે.',
      'परिवार के मुखिया का नाम, पता और पता हो तो BPL नंबर या स्कोर। रिकॉर्ड खोजने में मदद के लिए राशन कार्ड और पहचान पत्र रखें। कार्यालय सटीक प्रमाण बताएगा।'),
    [l('Ask the office that keeps your rural or urban BPL list for a certified extract showing the household and score if applicable. If your name is missing, ask whether the list can be corrected and which list the scheme accepts.',
      'ગ્રામ્ય કે શહેરી BPL યાદી રાખતી કચેરીમાંથી પરિવારનું નામ અને લાગુ પડે તો સ્કોર સાથે પ્રમાણિત ઉતારો માગો. નામ ન હોય તો સુધારો શક્ય છે કે નહીં અને યોજના કઈ યાદી માને છે તે પૂછો.',
      'ग्रामीण या शहरी BPL सूची रखने वाले कार्यालय से परिवार का नाम और लागू स्कोर दिखाने वाली प्रमाणित प्रति लें। नाम न हो तो सुधार और योजना में मान्य सूची के बारे में पूछें।')]),
  fee_receipt: guide(
    [mysy, mysyForms], l('School or college accounts office or its fee portal', 'શાળા કે કોલેજનું હિસાબ વિભાગ અથવા ફી પોર્ટલ', 'स्कूल या कॉलेज का लेखा कार्यालय या शुल्क पोर्टल'),
    l('Student or admission number, academic year and fee payment reference. If you paid online, keep the transaction receipt ready for the accounts office.',
      'વિદ્યાર્થી કે પ્રવેશ નંબર, શૈક્ષણિક વર્ષ અને ફી ચુકવણીનો સંદર્ભ રાખો. ઓનલાઈન ચૂકવ્યું હોય તો હિસાબ વિભાગ માટે લેવડદેવડની રસીદ રાખો.',
      'छात्र या प्रवेश संख्या, शैक्षणिक वर्ष और शुल्क भुगतान का संदर्भ रखें। ऑनलाइन भुगतान की रसीद लेखा कार्यालय के लिए रखें।'),
    [l('Download the official paid fee receipt from your institution’s student portal. If missing, ask the accounts office for a duplicate for the term and fee type listed by the scheme.',
      'સંસ્થાના વિદ્યાર્થી પોર્ટલ પરથી ચૂકવેલી ફીની સત્તાવાર રસીદ લો. ન મળે તો યોજના મુજબના સત્ર અને ફીના પ્રકારની નકલ હિસાબ વિભાગમાંથી માગો.',
      'संस्थान के छात्र पोर्टल से भुगतान की आधिकारिक रसीद डाउनलोड करें। न मिले तो योजना में बताए सत्र और शुल्क की प्रति लेखा कार्यालय से लें।')]),
  photograph: guide(
    [wcd], l('Photo studio or your own camera if the scheme accepts a digital image', 'ફોટો સ્ટુડિયો અથવા યોજના ડિજિટલ ફોટો સ્વીકારે તો તમારો કેમેરો', 'फ़ोटो स्टूडियो या योजना डिजिटल फ़ोटो स्वीकार करे तो अपना कैमरा'),
    l('Check the scheme form for photo size and whether it asks for an individual or joint photo.',
      'ફોટાનું માપ અને વ્યક્તિગત કે સંયુક્ત ફોટો જોઈએ છે તે યોજનાના ફોર્મમાં જુઓ.',
      'योजना के फ़ॉर्म में फ़ोटो का आकार और एकल या संयुक्त फ़ोटो की ज़रूरत देखें।'),
    [l('Get a recent clear photo in the requested format. If the form requires a joint photo, include both people named in that form.',
      'માંગેલા નમૂનામાં તાજેતરનો સ્પષ્ટ ફોટો લો. સંયુક્ત ફોટો માંગ્યો હોય તો ફોર્મમાં જણાવેલી બંને વ્યક્તિઓ સાથે ફોટો લો.',
      'माँगे गए प्रारूप में हाल की साफ़ फ़ोटो लें। संयुक्त फ़ोटो माँगी गई हो तो फ़ॉर्म में बताए दोनों लोग शामिल हों।')]),
  machinery_quotation: guide(
    [wcd, 'https://ikhedut.gujarat.gov.in/'],
    l('Equipment dealer or supplier accepted for the scheme component', 'યોજનાના ઘટક માટે માન્ય સાધન વિક્રેતા અથવા સપ્લાયર', 'योजना के घटक के लिए मान्य उपकरण विक्रेता या आपूर्तिकर्ता'),
    l('Take the scheme component, required equipment specification, and any quotation format from the current notice.',
      'હાલની સૂચનામાંથી યોજનાનો ઘટક, જરૂરી સાધનની વિગતો અને ભાવપત્રકનું નમૂનું હોય તો તે લો.',
      'मौजूदा सूचना से योजना का घटक, उपकरण का विवरण और दिया गया कोटेशन प्रारूप लें।'),
    [l('Ask a supplier for a written itemised quote showing the model and price. Check whether the notice requires an approved dealer before requesting the quote or buying anything.',
      'મોડેલ અને ભાવ સાથે લેખિત વિગતવાર ભાવપત્રક માગો. ભાવપત્રક લેતાં કે ખરીદતાં પહેલાં સૂચનામાં અધિકૃત વિક્રેતાની જરૂર છે કે નહીં તે જુઓ.',
      'मॉडल और कीमत वाला लिखित मदवार कोटेशन लें। कोटेशन या खरीद से पहले जाँचें कि सूचना में अधिकृत विक्रेता ज़रूरी है या नहीं।')]),
  education_certificate: guide(
    ['https://studentserv.gseb.org/'], school,
    l('The class or course, exam year and seat or enrolment number. Keep an old copy if available.',
      'ધોરણ અથવા અભ્યાસક્રમ, પરીક્ષા વર્ષ અને બેઠક કે નોંધણી નંબર. જૂની નકલ હોય તો રાખો.',
      'कक्षा या पाठ्यक्रम, परीक्षा वर्ष और सीट या नामांकन संख्या। पुरानी प्रति हो तो रखें।'),
    [l('Ask the issuer for the exact paper requested, such as a passing certificate or a qualification certificate. For a GSEB duplicate, start with your school and its Student Services route.',
      'યોજનામાં માંગેલ ચોક્કસ પત્ર, જેમ કે પાસ પ્રમાણપત્ર કે લાયકાત પ્રમાણપત્ર, આપનાર સંસ્થામાં માગો. GSEBની નકલ માટે શાળા મારફતે વિદ્યાર્થી સેવા લો.',
      'उत्तीर्ण या योग्यता प्रमाणपत्र जैसे जिस कागज़ का नाम है, उसके जारीकर्ता से वही माँगें। GSEB की प्रति स्कूल और उसकी छात्र सेवा के माध्यम से माँगें।')]),
  bank_statement: guide(
    [sbi], bank,
    l('Account number or customer ID, requested date range and the identity proof your branch accepts.',
      'ખાતા નંબર કે ગ્રાહક નંબર, માંગેલી તારીખોની મર્યાદા અને શાખામાં માન્ય ઓળખનો પુરાવો.',
      'खाता संख्या या ग्राहक आईडी, माँगी गई अवधि और शाखा का मान्य पहचान प्रमाण।'),
    [l('Download the requested period from your bank’s own app or Internet banking, or request it at the branch. Ask for a signed copy if the scheme form calls for one.',
      'બેંકની સત્તાવાર એપ કે ઈન્ટરનેટ બેંકિંગમાંથી માંગેલી અવધિનું સ્ટેટમેન્ટ લો અથવા શાખામાં માગો. યોજનામાં કહેવામાં આવ્યું હોય તો સહીવાળી નકલ લો.',
      'बैंक के अपने ऐप या इंटरनेट बैंकिंग से माँगी गई अवधि का स्टेटमेंट लें या शाखा से माँगें। योजना माँगे तो हस्ताक्षर वाली प्रति लें।')]),
  business_registration: guide(
    ['https://www.udyamregistration.gov.in/Important.aspx'], l('Ministry of MSME Udyam portal', 'MSME મંત્રાલયનું ઉદ્યમ પોર્ટલ', 'MSME मंत्रालय का उद्यम पोर्टल'),
    l('Aadhaar of the eligible proprietor or authorised person, and PAN and GSTIN as applicable to the enterprise. Udyam registration is based on self-declaration.',
      'પાત્ર માલિક કે અધિકૃત વ્યક્તિનો આધાર અને વ્યવસાયને લાગુ પડે તે PAN અને GSTIN. ઉદ્યમ નોંધણી સ્વઘોષણા પર આધારિત છે.',
      'पात्र मालिक या अधिकृत व्यक्ति का आधार और उद्यम पर लागू PAN व GSTIN। उद्यम पंजीकरण स्वघोषणा पर आधारित है।'),
    [l('Select New Registration on the government Udyam portal and complete the validations. Save the issued certificate. The official filing is free.',
      'સરકારી ઉદ્યમ પોર્ટલ પર નવી નોંધણી પસંદ કરીને ચકાસણી પૂરી કરો અને મળેલું પ્રમાણપત્ર સાચવો. સત્તાવાર નોંધણી મફત છે.',
      'सरकारी उद्यम पोर्टल पर नया पंजीकरण चुनकर सत्यापन पूरा करें और प्रमाणपत्र रखें। आधिकारिक पंजीकरण निःशुल्क है।')]),
  pan_card: guide(
    ['https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/instant-e-pan'], l('Income Tax Department e-Filing portal or its authorised PAN providers', 'આવકવેરા વિભાગનું ઈ-ફાઇલિંગ પોર્ટલ અથવા અધિકૃત PAN સેવા', 'आयकर विभाग का ई-फ़ाइलिंग पोर्टल या उसके अधिकृत PAN प्रदाता'),
    l('For Instant e-PAN, an eligible adult with no allotted PAN needs Aadhaar, a linked phone and access to DigiLocker for accepted date-of-birth proof.',
      'Instant e-PAN માટે PAN ન ધરાવતા પાત્ર પુખ્ત વ્યક્તિને આધાર, જોડાયેલ ફોન અને માન્ય જન્મ તારીખના પુરાવા માટે DigiLocker જોઈએ.',
      'इंस्टेंट ई-पैन के लिए पहले से PAN न रखने वाले पात्र वयस्क को आधार, जुड़ा फ़ोन और मान्य जन्मतिथि प्रमाण के लिए DigiLocker चाहिए।'),
    [l('For a first PAN, check Get New e-PAN on the e-Filing portal or use an authorised provider if ineligible. If already allotted, request download or reprint of the same PAN.',
      'પ્રથમ PAN માટે ઈ-ફાઇલિંગ પોર્ટલ પર Get New e-PAN જુઓ. પાત્રતા ન હોય તો અધિકૃત સેવા લો. PAN પહેલેથી હોય તો એ જ PAN ડાઉનલોડ કે ફરી પ્રિન્ટ કરાવો.',
      'पहले PAN के लिए ई-फ़ाइलिंग पोर्टल पर Get New e-PAN देखें। पात्र न हों तो अधिकृत प्रदाता से आवेदन करें। PAN पहले से हो तो उसी की प्रति लें।')]),
  certificate_of_vending: guide(
    [vendorNotice], l('Municipal street-vending office or Town Vending Committee', 'નગરપાલિકાનું સ્ટ્રીટ વેન્ડિંગ વિભાગ અથવા ટાઉન વેન્ડિંગ કમિટી', 'नगरपालिका का स्ट्रीट वेंडिंग कार्यालय या टाउन वेंडिंग समिति'),
    l('Take vending location and survey details, plus any old vendor ID or survey receipt. Confirm the municipal evidence list.',
      'વેચાણનું સ્થળ, સર્વે વિગતો અને જૂનું વેન્ડર ઓળખપત્ર કે સર્વે પાવતી હોય તો લો. નગરપાલિકાની પુરાવા યાદી તપાસો.',
      'विक्रय स्थान, सर्वे विवरण और पुराना विक्रेता पहचानपत्र या सर्वे रसीद हो तो लें। नगरपालिका की प्रमाण सूची पूछें।'),
    [l('Ask the Town Vending Committee to check your survey or vending record and issue a copy of the Certificate of Vending or Vendor ID if available.',
      'ટાઉન વેન્ડિંગ કમિટી પાસે સર્વે કે વેચાણની નોંધ ચકાસાવી ઉપલબ્ધ હોય તો વેન્ડિંગ પ્રમાણપત્ર કે વેન્ડર ઓળખપત્રની નકલ માગો.',
      'टाउन वेंडिंग समिति से सर्वे या विक्रय रिकॉर्ड जाँचने और उपलब्ध हो तो वेंडिंग प्रमाणपत्र या विक्रेता पहचानपत्र की प्रति देने को कहें।')]),
  letter_of_recommendation: guide(
    [vendorNotice], l('Urban Local Body or Town Vending Committee', 'શહેરી સ્થાનિક સંસ્થા અથવા ટાઉન વેન્ડિંગ કમિટી', 'शहरी स्थानीय निकाय या टाउन वेंडिंग समिति'),
    l('Bring vending location and available evidence of vending, such as a local vendor association membership record or other evidence accepted by the municipality.',
      'વેચાણ સ્થળ અને ઉપલબ્ધ પુરાવા જેમ કે સ્થાનિક વિક્રેતા મંડળનું સભ્યપદ અથવા નગરપાલિકામાં માન્ય અન્ય પુરાવો લો.',
      'विक्रय स्थान और उपलब्ध प्रमाण, जैसे स्थानीय विक्रेता संघ की सदस्यता या नगरपालिका में मान्य दूसरा प्रमाण लें।'),
    [l('If the PM SVANidhi route asks for a Letter of Recommendation, request it from the municipal PM SVANidhi desk and ask how it verifies vending activity.',
      'PM SVANidhi માટે ભલામણ પત્ર જરૂરી હોય તો નગરપાલિકાના PM SVANidhi ડેસ્કમાંથી તે માગો અને વેચાણ પ્રવૃત્તિની ચકાસણી કેવી થાય તે પૂછો.',
      'PM SVANidhi में अनुशंसा पत्र चाहिए तो नगरपालिका के PM SVANidhi डेस्क से माँगें और विक्रय की जाँच की प्रक्रिया पूछें।')]),
  worker_registration_card: guide(
    ['https://enirmanbocw.gujarat.gov.in/', 'https://saiindia.gov.in/webroot/uploads/download_audit_report/2025/337-Ch-AG-Report-Eng-for-Mail-068c951ab53dca2.52715740.pdf#page=43'],
    l('Gujarat Building and Other Construction Workers Welfare Board', 'ગુજરાત મકાન અને અન્ય બાંધકામ શ્રમયોગી કલ્યાણ બોર્ડ', 'गुजरात भवन एवं अन्य निर्माण श्रमिक कल्याण बोर्ड'),
    l('Keep ID, age details and construction work records. Ask the board which employer or work-duration proof its current registration accepts.',
      'ઓળખપત્ર, ઉંમરની વિગતો અને બાંધકામ કામના રેકોર્ડ રાખો. હાલની નોંધણી માટે બોર્ડ કયો નિયોક્તા કે કામના સમયગાળાનો પુરાવો સ્વીકારે તે પૂછો.',
      'पहचानपत्र, आयु विवरण और निर्माण कार्य के रिकॉर्ड रखें। मौजूदा पंजीकरण में नियोक्ता या काम की अवधि का कौन-सा प्रमाण मान्य है, बोर्ड से पूछें।'),
    [l('Use the Gujarat e-Nirman worker registration portal or take your details to an authorised CSC. If already registered, ask for the existing card using your registration number.',
      'ગુજરાત ઈ-નિર્માણ પોર્ટલ વાપરો અથવા અધિકૃત CSCમાં વિગતો આપો. નોંધણી થઈ હોય તો નોંધણી નંબરથી હાલનું કાર્ડ માગો.',
      'गुजरात ई-निर्माण पोर्टल या अधिकृत CSC से पंजीकरण करें। पहले से पंजीकृत हों तो पंजीकरण संख्या से मौजूदा कार्ड माँगें।')]),
  project_report: guide(
    [wcd], l('Applicant prepares it using the scheme or lender’s format', 'અરજદાર યોજના કે ધિરાણ આપતી સંસ્થાના નમૂનામાં તૈયાર કરે', 'आवेदक योजना या ऋणदाता के प्रारूप में तैयार करता है'),
    l('Prepare activity details, equipment quotes and estimated project cost. Use the scheme’s actual annexure or bank format.',
      'પ્રવૃત્તિની વિગતો, સાધનના ભાવપત્રકો અને અંદાજિત ખર્ચ તૈયાર કરો. યોજનાનું પરિશિષ્ટ કે બેંકનું મૂળ નમૂનું વાપરો.',
      'काम का विवरण, उपकरण के कोटेशन और अनुमानित खर्च तैयार करें। योजना का वास्तविक अनुलग्नक या बैंक का प्रारूप लें।'),
    [l('Ask the scheme desk or lender for the project-report template and fill it with your own estimates. Confirm the required attachments before submitting it.',
      'યોજના ડેસ્ક કે ધિરાણ આપતી સંસ્થા પાસેથી પ્રોજેક્ટ અહેવાલનું નમૂનું લઈ તમારા અંદાજ ભરો. આપતાં પહેલાં જોડવાના કાગળો તપાસો.',
      'योजना डेस्क या ऋणदाता से परियोजना रिपोर्ट का प्रारूप लेकर अपना अनुमान भरें। जमा करने से पहले संलग्नक जाँचें।')]),
}

const variant = (title: LocalisedText, details: DocumentGuide): DocumentGuide => ({ ...details, title })

export const DOCUMENT_GUIDE_VARIANTS = {
  entrance: variant(l('Entrance exam result or merit rank', 'પ્રવેશ પરીક્ષાનું પરિણામ અથવા મેરિટ ક્રમ', 'प्रवेश परीक्षा परिणाम या मेरिट रैंक'), guide(
    ['https://gujacpc.admissions.nic.in/appmgmt/'], l('Exam authority or admissions counselling portal', 'પરીક્ષા સંસ્થા અથવા પ્રવેશ કાઉન્સેલિંગ પોર્ટલ', 'परीक्षा संस्था या प्रवेश काउंसलिंग पोर्टल'),
    l('Exam year and roll or application number.', 'પરીક્ષા વર્ષ અને બેઠક કે અરજી નંબર.', 'परीक्षा वर्ष और रोल या आवेदन नंबर।'),
    [l('Download the scorecard from the exam authority, or the merit rank from the counselling portal that assigned it. Ask the admission desk which result the scheme requires.',
      'પરીક્ષા સંસ્થામાંથી સ્કોરકાર્ડ અથવા પ્રવેશ પોર્ટલમાંથી મેરિટ ક્રમ લો. યોજનાને કયું પરિણામ જોઈએ તે પ્રવેશ કચેરીમાં પૂછો.',
      'परीक्षा संस्था से स्कोरकार्ड या काउंसलिंग पोर्टल से जारी मेरिट रैंक लें। योजना को कौन-सा परिणाम चाहिए, प्रवेश कार्यालय से पूछें।')])),
  fee_schedule: variant(l('Course fee structure', 'અભ્યાસક્રમની ફીનું માળખું', 'पाठ्यक्रम शुल्क विवरण'), guide(
    ['https://www.education.gov.in/sites/upload_files/mhrd/files/document-reports/PM_Vidyalaxmi_Scheme_Guidelines.pdf'], school,
    l('Course, academic year and admission or allotment reference.', 'અભ્યાસક્રમ, શૈક્ષણિક વર્ષ અને પ્રવેશ કે ફાળવણી સંદર્ભ.', 'पाठ्यक्रम, शैक्षणिक वर्ष और प्रवेश या आवंटन संदर्भ।'),
    [l('Ask the admissions or accounts office for the official course fee schedule for your year. Confirm the lender’s preferred format for education-loan purposes.',
      'તમારા વર્ષ માટે પ્રવેશ કે હિસાબ કચેરીમાંથી અભ્યાસક્રમની સત્તાવાર ફી યાદી લો. શિક્ષણ લોન માટે બેંકને કયું નમૂનું જોઈએ તે પૂછો.',
      'अपने वर्ष का आधिकारिक शुल्क विवरण प्रवेश या लेखा कार्यालय से लें। शिक्षा ऋण के लिए बैंक का पसंदीदा प्रारूप पूछें।')])),
  admission_letter: variant(l('Admission allotment letter', 'પ્રવેશ ફાળવણી પત્ર', 'प्रवेश आवंटन पत्र'), guide(
    ['https://gujacpc.admissions.nic.in/appmgmt/', mysy], l('Your counselling or admission authority', 'તમારી પ્રવેશ સમિતિ', 'आपकी प्रवेश समिति'),
    l('Application or counselling registration reference, course and allotment round.', 'અરજી કે કાઉન્સેલિંગ નોંધણીનો સંદર્ભ, અભ્યાસક્રમ અને ફાળવણી તબક્કો.', 'आवेदन या काउंसलिंग पंजीकरण संदर्भ, पाठ्यक्रम और आवंटन चरण।'),
    [l('Sign in to the counselling portal that allotted your seat, for example ACPC. Download the allotment letter for your round. If the record is missing, contact that committee’s helpdesk with your registration reference.',
      'બેઠક ફાળવનાર પોર્ટલ, જેમ કે ACPC, પર લૉગ ઇન કરીને તમારા તબક્કાનો પત્ર લો. પત્ર ન મળે તો નોંધણીના સંદર્ભ સાથે સમિતિના હેલ્પડેસ્કમાં પૂછો.',
      'सीट आवंटित करने वाले पोर्टल, जैसे ACPC, पर लॉग इन करके अपने चरण का पत्र लें। पत्र न मिले तो पंजीकरण संदर्भ के साथ उसी समिति के हेल्पडेस्क से संपर्क करें।')])),
  mysy_forms: variant(l('MYSY self-declaration and institute certificate', 'MYSY સ્વઘોષણા અને સંસ્થાનું પ્રમાણપત્ર', 'MYSY स्वघोषणा और संस्थान प्रमाणपत्र'), guide(
    [mysyForms, mysy], school,
    l('Use the MYSY templates for your academic year. Keep enrolment and course details and the student and parent details requested by the form.',
      'તમારા શૈક્ષણિક વર્ષના MYSY નમૂના વાપરો. નોંધણી, અભ્યાસક્રમ અને ફોર્મમાં માંગેલી વિદ્યાર્થી તથા માતા-પિતાની વિગતો રાખો.',
      'अपने शैक्षणिक वर्ष के MYSY प्रारूप लें। नामांकन व पाठ्यक्रम और फ़ॉर्म में माँगा गया छात्र व अभिभावक का विवरण रखें।'),
    [l('Open MYSY Documents Formats. Complete the student/parent declaration as directed. If an institute-head certificate is requested, take that separate template to the college office for signature.',
      'MYSY Documents Formats ખોલો. સૂચના મુજબ વિદ્યાર્થી અને માતા-પિતાની સ્વઘોષણા ભરો. સંસ્થાના વડાનું પ્રમાણપત્ર જોઈએ તો તેનું અલગ નમૂનું સહી માટે કોલેજમાં આપો.',
      'MYSY Documents Formats खोलें। निर्देश के अनुसार छात्र और अभिभावक की घोषणा भरें। संस्थान प्रमुख का प्रमाणपत्र चाहिए तो उसका अलग प्रारूप हस्ताक्षर के लिए कॉलेज कार्यालय में दें।')])),
  hostel: variant(l('Hostel, meals or rent evidence', 'હોસ્ટેલ, ભોજન કે ભાડાનો પુરાવો', 'छात्रावास, भोजन या किराये का प्रमाण'), guide(
    [mysy, mysyForms], l('Hostel office, mess office or landlord, depending on where you live', 'રહેઠાણ મુજબ હોસ્ટેલ કચેરી, મેસ કચેરી કે મકાનમાલિક', 'रहने की व्यवस्था के अनुसार छात्रावास कार्यालय, मेस या मकान मालिक'),
    l('Student ID or hostel allotment, academic year, payment details and the current MYSY lodging checklist.', 'વિદ્યાર્થી ઓળખપત્ર કે હોસ્ટેલ ફાળવણી, શૈક્ષણિક વર્ષ, ચુકવણી અને MYSYની હાલની રહેઠાણ યાદી.', 'छात्र पहचानपत्र या छात्रावास आवंटन, शैक्षणिक वर्ष, भुगतान विवरण और मौजूदा MYSY आवास सूची।'),
    [l('Ask the hostel or mess for the paid receipts for the period claimed. For rented accommodation, ask the landlord for the existing rent agreement and check which rental evidence the MYSY notice accepts.',
      'જે સમયગાળા માટે લાભ માંગો છો તેની રસીદ હોસ્ટેલ અથવા મેસમાંથી લો. ભાડાના રહેઠાણ માટે મકાનમાલિક પાસેથી કરાર લો અને MYSYની સૂચનામાં માન્ય પુરાવો જુઓ.',
      'दावा की अवधि की रसीदें छात्रावास या मेस से लें। किराये पर रहते हों तो मकान मालिक से किराया करार लें और MYSY सूचना में मान्य प्रमाण जाँचें।')])),
  mine_worker: variant(l('Worker ID or mine Form B register number', 'શ્રમિક ઓળખપત્ર અથવા ખાણના ફોર્મ Bનો નંબર', 'श्रमिक पहचानपत्र या खदान के फ़ॉर्म B का नंबर'), guide(
    [nspLabour], l('Employer or mine personnel office for the worker named in the scholarship', 'શિષ્યવૃત્તિમાં દર્શાવેલા શ્રમિકના નિયોક્તા અથવા ખાણનું કર્મચારી વિભાગ', 'छात्रवृत्ति में दर्ज श्रमिक का नियोक्ता या खदान का कार्मिक कार्यालय'),
    l('Worker name, employer and employment reference if available.', 'શ્રમિકનું નામ, નિયોક્તા અને નોકરીનો સંદર્ભ હોય તો તે.', 'श्रमिक का नाम, नियोक्ता और उपलब्ध रोज़गार संदर्भ।'),
    [l('Ask the employer for the worker ID. For mine employment, ask the mine office for the Form B register number listed for the worker. Check the NSP labour scholarship FAQ for the accepted proof.',
      'નિયોક્તા પાસેથી શ્રમિક ઓળખપત્ર માગો. ખાણમાં કામ કરતા હોય તો ખાણ કચેરીમાંથી શ્રમિકનો ફોર્મ B રજિસ્ટર નંબર લો. માન્ય પુરાવા માટે NSP શ્રમ શિષ્યવૃત્તિના FAQ જુઓ.',
      'नियोक्ता से श्रमिक पहचानपत्र माँगें। खदान में काम करने पर कार्मिक कार्यालय से श्रमिक का फ़ॉर्म B रजिस्टर नंबर लें। मान्य प्रमाण के लिए NSP श्रम छात्रवृत्ति के FAQ देखें।')])),
  farmer_id: variant(l('Gujarat Farmer ID', 'ગુજરાત ખેડૂત ઓળખ નંબર', 'गुजरात किसान आईडी'), guide(
    ['https://gjfr.agristack.gov.in/', 'https://ikhedut.gujarat.gov.in/'],
    l('Gujarat Farmer Registry, village VCE or CSC', 'ગુજરાત ફાર્મર રજિસ્ટ્રી, ગામના VCE અથવા CSC', 'गुजरात किसान रजिस्ट्री, गाँव के VCE या CSC'),
    l('Keep Aadhaar, the linked phone for online authentication, and plot details from your 7/12 or 8A for matching.', 'આધાર, ઓનલાઈન ચકાસણી માટે જોડાયેલ ફોન અને મિલાન માટે 7/12 કે 8Aની જમીન વિગતો રાખો.', 'आधार, ऑनलाइन सत्यापन के लिए जुड़ा फ़ोन और मिलान के लिए 7/12 या 8A की भूमि जानकारी रखें।'),
    [l('Start farmer registration on Gujarat Farmer Registry or at a village VCE/CSC. Check the linked land details and save the registration reference. If the plot or name differs, ask the centre which land record must be corrected.',
      'ગુજરાત ફાર્મર રજિસ્ટ્રી અથવા ગામના VCE/CSC પર નોંધણી શરૂ કરો. જોડાયેલી જમીન વિગતો ચકાસીને નોંધણી સંદર્ભ સાચવો. જમીન અથવા નામ ન મળે તો કયો રેકોર્ડ સુધારવો તે કેન્દ્રમાં પૂછો.',
      'गुजरात किसान रजिस्ट्री या गाँव के VCE/CSC से पंजीकरण शुरू करें। जुड़ी भूमि जानकारी जाँचें और पंजीकरण संदर्भ रखें। नाम या भूखंड अलग हो तो केंद्र से पूछें कि कौन-सा अभिलेख सुधरेगा।')])),
  small_farmer: variant(l('Small or marginal farmer certificate', 'નાના અથવા સીમાંત ખેડૂતનો દાખલો', 'लघु या सीमांत किसान प्रमाणपत्र'), guide(
    ['https://banaskantha.gujarat.gov.in/small-simant-farmer-dakhlo?lang=Gujarati'], mamlatdar,
    l('Certified 7/12, 8A and Form 6, details of all land held and any affidavit, inspection or registrar papers listed by the local form.',
      'પ્રમાણિત 7/12, 8A અને નમૂના 6, બધી જમીનની વિગતો અને સ્થાનિક ફોર્મ મુજબ સોગંદનામું, પંચનામું કે રજિસ્ટ્રારના પુરાવા.',
      'प्रमाणित 7/12, 8A और फ़ॉर्म 6, कुल भूमि का विवरण और स्थानीय फ़ॉर्म के अनुसार शपथपत्र, निरीक्षण या रजिस्ट्रार के कागज़।'),
    [l('Ask your taluka Jan Seva Kendra for the small or marginal farmer certificate form. Submit the holding documents for the revenue office’s verification.',
      'તાલુકા જન સેવા કેન્દ્રમાંથી નાના કે સીમાંત ખેડૂતના દાખલાનું ફોર્મ લો. મહેસૂલ કચેરીની ચકાસણી માટે જમીનના પુરાવા આપો.',
      'तालुका जन सेवा केंद्र से लघु या सीमांत किसान प्रमाणपत्र का फ़ॉर्म लें। राजस्व कार्यालय की जाँच के लिए जोत के दस्तावेज़ दें।')])),
  pm_kisan_ekyc: variant(l('PM-KISAN eKYC', 'PM-KISAN ઈ-KYC', 'PM-KISAN ई-केवाईसी'), guide(
    ['https://pmkisan.gov.in/', 'https://pmkisan.gov.in/KnowAboutEKYC.aspx'],
    l('PM-KISAN portal, app or authorised CSC', 'PM-KISAN પોર્ટલ, એપ અથવા અધિકૃત CSC', 'PM-KISAN पोर्टल, ऐप या अधिकृत CSC'),
    l('Aadhaar details and access to the Aadhaar-linked mobile for OTP. Use the authorised CSC biometric or official app face-authentication route where applicable.',
      'OTP માટે આધાર વિગતો અને તેની સાથે જોડાયેલ મોબાઇલ રાખો. લાગુ પડે ત્યાં અધિકૃત CSCની બાયોમેટ્રિક અથવા સત્તાવાર એપની ચહેરા ચકાસણી સેવા લો.',
      'OTP के लिए आधार विवरण और उससे जुड़ा मोबाइल रखें। आवश्यक हो तो अधिकृत CSC में बायोमेट्रिक या आधिकारिक ऐप में चेहरा सत्यापन करें।'),
    [l('Choose eKYC on PM-KISAN, or visit a listed CSC if you cannot complete the online route. Check the beneficiary’s eKYC status after completing it.',
      'PM-KISAN પર ઈ-KYC પસંદ કરો અથવા ઓનલાઈન ન થઈ શકે તો સૂચિબદ્ધ CSC પર જાઓ. પૂર્ણ થયા પછી લાભાર્થીની સ્થિતિ તપાસો.',
      'PM-KISAN पर ई-केवाईसी चुनें या ऑनलाइन न हो पाए तो सूचीबद्ध CSC जाएँ। पूरा करने के बाद लाभार्थी की स्थिति देखें।')])),
  ayushman_ekyc: variant(l('Ayushman Vay Vandana enrolment', 'આયુષ્માન વય વંદના નોંધણી', 'आयुष्मान वय वंदना नामांकन'), guide(
    ['https://nha.gov.in/img/resources/English_FAQs_related_to_the_benefits_for_senior_citizens.pdf#page=1', 'https://beneficiary.nha.gov.in/'],
    l('National Health Authority beneficiary portal or official Ayushman app', 'નેશનલ હેલ્થ ઓથોરિટીનું લાભાર્થી પોર્ટલ અથવા સત્તાવાર આયુષ્માન એપ', 'राष्ट्रीय स्वास्थ्य प्राधिकरण का लाभार्थी पोर्टल या आधिकारिक आयुष्मान ऐप'),
    l('Keep the senior citizen’s Aadhaar for age verification and Aadhaar-based eKYC.', 'ઉંમરની ચકાસણી અને ઈ-KYC માટે વરિષ્ઠ નાગરિકનો આધાર રાખો.', 'आयु सत्यापन और आधार आधारित ई-केवाईसी के लिए वरिष्ठ नागरिक का आधार रखें।'),
    [l('Open the senior citizen enrolment route on the NHA portal or Ayushman app and complete Aadhaar-based eKYC there.',
      'NHA પોર્ટલ અથવા આયુષ્માન એપમાં વરિષ્ઠ નાગરિક નોંધણી પસંદ કરો અને ત્યાં આધાર આધારિત ઈ-KYC પૂરી કરો.',
      'NHA पोर्टल या आयुष्मान ऐप में वरिष्ठ नागरिक नामांकन खोलें और वहीं आधार आधारित ई-केवाईसी पूरी करें।')])),
  bank_seeding: variant(l('Aadhaar-linked account proof', 'આધાર જોડેલા ખાતાનો પુરાવો', 'आधार से जुड़े खाते का प्रमाण'), guide(
    ['https://pmkisan.gov.in/', 'https://www.indiapost.gov.in/documents/reports/forms'], bank,
    l('Passbook or account details and Aadhaar. For a Post Office account, use the Post Office that services it.',
      'પાસબુક કે ખાતાની વિગતો અને આધાર. પોસ્ટ ઓફિસનું ખાતું હોય તો તેની શાખામાં જાઓ.',
      'पासबुक या खाता विवरण और आधार। डाकघर खाते के लिए संबंधित डाकघर जाएँ।'),
    [l('Ask your account branch to check Aadhaar seeding and DBT mapping for the account you will use. If missing, request the branch’s seeding consent form and keep the acknowledgement.',
      'જે ખાતું વાપરશો તેનું આધાર સીડિંગ અને DBT મેપિંગ બેંકમાં ચકાસાવો. બાકી હોય તો સંમતિ ફોર્મ ભરી પાવતી રાખો.',
      'इस्तेमाल वाले खाते की आधार सीडिंग और DBT मैपिंग शाखा से जँचवाएँ। बाकी हो तो सीडिंग का सहमति फ़ॉर्म लें और पावती रखें।')])),
  post_account: variant(l('Bank or Post Office account proof', 'બેંક અથવા પોસ્ટ ઓફિસ ખાતાનો પુરાવો', 'बैंक या डाकघर खाते का प्रमाण'), guide(
    [sbi, 'https://www.indiapost.gov.in/banking-services/savings', 'https://www.indiapost.gov.in/documents/reports/forms'],
    l('Your bank branch or Post Office Savings Bank', 'તમારી બેંક શાખા અથવા પોસ્ટ ઓફિસ બચત બેંક', 'आपकी बैंक शाखा या डाकघर बचत बैंक'),
    l('Account number, holder name and ID for the issuing branch. For a new account, request the provider’s opening form and KYC list.',
      'શાખા માટે ખાતા નંબર, ખાતેદારનું નામ અને ઓળખપત્ર. નવું ખાતું ખોલવા ફોર્મ અને KYC યાદી માગો.',
      'शाखा के लिए खाता संख्या, खाताधारक का नाम और पहचानपत्र। नया खाता खोलने के लिए फ़ॉर्म और KYC सूची लें।'),
    [l('Request a passbook copy at the bank or Post Office holding the account. India Post also lists an ePassbook service and a duplicate passbook form for existing accounts.',
      'ખાતું ધરાવતી બેંક અથવા પોસ્ટ ઓફિસમાં પાસબુકની નકલ માગો. ઈન્ડિયા પોસ્ટમાં હાલના ખાતા માટે ઈ-પાસબુક સેવા અને ડુપ્લિકેટ પાસબુક ફોર્મ પણ છે.',
      'खाता रखने वाले बैंक या डाकघर से पासबुक की प्रति लें। इंडिया पोस्ट में मौजूदा खातों के लिए ई-पासबुक सेवा और डुप्लिकेट पासबुक फ़ॉर्म भी हैं।')])),
  widow_proof: variant(l('Widow-status evidence', 'વિધવા સ્થિતિનો પુરાવો', 'विधवा स्थिति का प्रमाण'), guide(
    [wcd, 'https://banaskantha.gujarat.gov.in/vidhva-sahary-certi-form-86'], mamlatdar,
    l('Husband’s registered death certificate and your current Ganga Swarupa application form. Check the form for any declaration or supporting evidence for your case.',
      'પતિનું નોંધાયેલ મૃત્યુ પ્રમાણપત્ર અને હાલનું ગંગા સ્વરૂપા અરજીપત્રક. તમારા કેસ માટે ઘોષણા કે અન્ય પુરાવો જોઈએ કે નહીં તે ફોર્મમાં જુઓ.',
      'पति का पंजीकृत मृत्यु प्रमाणपत्र और मौजूदा गंगा स्वरूपा फ़ॉर्म। अपने मामले की घोषणा या अतिरिक्त प्रमाण फ़ॉर्म में देखें।'),
    [l('Take the Widow Pension Form from Gujarat WCD to your taluka Mamlatdar’s widow assistance counter. Ask which proof that form accepts for widow status and request the listed local declaration if required.',
      'ગુજરાત WCDનું વિધવા પેન્શન ફોર્મ તાલુકા મામલતદારના વિધવા સહાય કાઉન્ટર પર લઈ જાઓ. માન્ય વિધવા પુરાવો અને જરૂરી હોય તો દર્શાવેલી સ્થાનિક ઘોષણા માગો.',
      'गुजरात WCD का विधवा पेंशन फ़ॉर्म तालुका मामलतदार के विधवा सहायता काउंटर पर ले जाएँ। मान्य विधवा प्रमाण और आवश्यक स्थानीय घोषणा के बारे में पूछें।')])),
  swanath: variant(l('AICTE Swanath route-specific evidence', 'AICTE સ્વનાથ માટે અરજીના પ્રકાર મુજબના પુરાવા', 'AICTE स्वनाथ के लिए आवेदन श्रेणी के प्रमाण'), guide(
    ['https://scholarships.gov.in/public/schemeGuidelines/AICTE/AICTE_3039_G.pdf#page=6'],
    l('Registrar, taluka revenue office, or the deceased parent’s force, depending on the route',
      'અરજીના પ્રકાર મુજબ રજિસ્ટ્રાર, તાલુકા મહેસૂલ કચેરી અથવા મૃત માતા કે પિતાનું દળ',
      'आवेदन श्रेणी के अनुसार रजिस्ट्रार, तालुका राजस्व कार्यालय या दिवंगत माता-पिता का बल'),
    l('Take the applicable Section 10 checklist, the parent’s identifying details and death record. For the martyr route, keep the service reference if available.',
      'લાગુ પડતી કલમ 10ની યાદી, માતા કે પિતાની ઓળખ વિગતો અને મૃત્યુનો રેકોર્ડ રાખો. શહીદના કેસમાં સેવા સંદર્ભ હોય તો લો.',
      'लागू धारा 10 की सूची, माता-पिता की पहचान का विवरण और मृत्यु रिकॉर्ड लें। शहीद श्रेणी में सेवा संदर्भ उपलब्ध हो तो लें।'),
    [l('For the orphan route, obtain both registered death certificates if available, or take the Annexure I format to the Tehsildar or SDM. For the COVID-19 route, ask the issuer for the death certificate with the cause required by AICTE. For the martyr route, request the Shaheed certificate from the relevant force.',
      'અનાથ માટે ઉપલબ્ધ હોય તો બંને માતા-પિતાના નોંધાયેલ મૃત્યુ પ્રમાણપત્ર લો અથવા પરિશિષ્ટ Iનું નમૂનું તાલુકા મહેસૂલ અધિકારી કે SDM પાસે લો. COVID-19ના કેસમાં AICTE મુજબ મૃત્યુનું કારણ દર્શાવતું પ્રમાણપત્ર આપનાર પાસે માગો. શહીદના કેસમાં સંબંધિત દળ પાસેથી શહીદ પ્રમાણપત્ર માગો.',
      'अनाथ श्रेणी में उपलब्ध हों तो दोनों माता-पिता के पंजीकृत मृत्यु प्रमाणपत्र लें या अनुलग्नक I तहसीलदार या SDM के पास ले जाएँ। COVID-19 श्रेणी में AICTE के अनुसार कारण दर्ज वाला मृत्यु प्रमाणपत्र जारीकर्ता से माँगें। शहीद श्रेणी में संबंधित बल से शहीद प्रमाणपत्र लें।')])),
  pension_order: variant(l('Pension sanction or approval record', 'પેન્શન મંજૂરી હુકમ', 'पेंशन मंज़ूरी आदेश'), guide(
    [wcd, 'https://sje.gujarat.gov.in/DSD/Schemes/2212?lang=English'],
    l('Office that sanctioned the pension', 'પેન્શન મંજૂર કરનાર કચેરી', 'पेंशन मंज़ूर करने वाला कार्यालय'),
    l('Beneficiary details, pension or application number and any previous order or bank credit record. If asking on behalf of a deceased beneficiary, take the death certificate and ask what relationship evidence is needed.',
      'લાભાર્થીની વિગતો, પેન્શન કે અરજી નંબર અને જૂનો હુકમ કે બેંક જમા રેકોર્ડ હોય તો લો. મૃત લાભાર્થી માટે મૃત્યુ પ્રમાણપત્ર અને સગાઈનો કયો પુરાવો જોઈએ તે પૂછો.',
      'लाभार्थी विवरण, पेंशन या आवेदन संख्या और उपलब्ध पुराना आदेश या बैंक क्रेडिट रिकॉर्ड लें। मृत लाभार्थी के लिए मृत्यु प्रमाणपत्र के साथ संबंध का मान्य प्रमाण पूछें।'),
    [l('Ask the original sanctioning desk for a copy of the approval order, for example the taluka widow assistance desk for Ganga Swarupa. Use a pension number or bank record only if the scheme accepts that alternative.',
      'મૂળ મંજૂરી આપનાર ડેસ્કથી હુકમની નકલ માગો, જેમ કે ગંગા સ્વરૂપા માટે તાલુકાનું વિધવા સહાય ડેસ્ક. યોજના માન્ય રાખે ત્યારે જ પેન્શન નંબર કે બેંક રેકોર્ડ વાપરો.',
      'मूल मंज़ूरी डेस्क से आदेश की प्रति लें, जैसे गंगा स्वरूपा के लिए तालुका विधवा सहायता डेस्क। पेंशन नंबर या बैंक रिकॉर्ड तभी दें जब योजना स्वीकार करती हो।')])),
  marriage: variant(l('Marriage registration certificate', 'લગ્ન નોંધણીનું પ્રમાણપત્ર', 'विवाह पंजीकरण प्रमाणपत्र'), guide(
    ['https://enagar2.gujarat.gov.in/enagarcms/marriage-registration', wcd],
    l('Local marriage registrar or municipal e-Nagar service', 'સ્થાનિક લગ્ન રજિસ્ટ્રાર અથવા નગરપાલિકાની ઈ-નગર સેવા', 'स्थानीय विवाह रजिस्ट्रार या नगरपालिका की ई-नगर सेवा'),
    l('For a new registration, prepare both spouses’ identity and age proofs, wedding evidence and witness details listed by the registrar. For a copy, take existing registration details.',
      'નવી નોંધણી માટે બંને જીવનસાથીના ઓળખ અને ઉંમરના પુરાવા, લગ્નનો પુરાવો અને રજિસ્ટ્રારની યાદી મુજબ સાક્ષીની વિગતો રાખો. નકલ માટે નોંધણી વિગતો લો.',
      'नए पंजीकरण के लिए दोनों की पहचान और आयु के प्रमाण, विवाह का प्रमाण और रजिस्ट्रार की सूची के अनुसार गवाह विवरण लें। प्रति के लिए पंजीकरण विवरण रखें।'),
    [l('Use Registration of Marriage in e-Nagar where the municipality offers it. Complete registrar verification with originals and witnesses when instructed. If already registered, ask the original registrar for the certificate copy.',
      'નગરપાલિકામાં સેવા હોય તો ઈ-નગરમાં લગ્ન નોંધણી પસંદ કરો. સૂચના મુજબ મૂળ પુરાવા અને સાક્ષીઓ સાથે તપાસ પૂરી કરો. નોંધણી થઈ હોય તો મૂળ રજિસ્ટ્રાર પાસેથી નકલ માગો.',
      'नगरपालिका में सेवा हो तो ई-नगर में विवाह पंजीकरण चुनें। निर्देश मिलने पर मूल कागज़ और गवाहों के साथ सत्यापन पूरा करें। पहले से दर्ज हो तो मूल रजिस्ट्रार से प्रति लें।')])),
  mcp: variant(l('Mother and Child Protection card', 'માતા અને બાળક સુરક્ષા કાર્ડ', 'माता एवं शिशु सुरक्षा कार्ड'), guide(
    [pmmvy], l('Local Anganwadi worker, ASHA or ANM', 'સ્થાનિક આંગણવાડી કાર્યકર, આશા અથવા ANM', 'स्थानीय आंगनवाड़ी कार्यकर्ता, आशा या ANM'),
    l('Pregnancy registration or antenatal visit details if available. If retrieving an existing record, keep the MCP or RCH reference if known.',
      'ગર્ભાવસ્થા નોંધણી અથવા ગર્ભકાળની તપાસની વિગતો હોય તો લો. હાલનો રેકોર્ડ મેળવવા MCP કે RCH સંદર્ભ હોય તો રાખો.',
      'गर्भावस्था पंजीकरण या प्रसवपूर्व जाँच का उपलब्ध विवरण लें। पुराना रिकॉर्ड निकालने के लिए MCP या RCH संदर्भ पता हो तो रखें।'),
    [l('Contact the Anganwadi or ANM serving your address to register the pregnancy and obtain the MCP record. If already registered, ask that worker or facility to retrieve the existing card or stage-specific entry.',
      'તમારા વિસ્તારના આંગણવાડી કે ANM મારફતે ગર્ભાવસ્થા નોંધાવી MCP રેકોર્ડ લો. નોંધણી થઈ હોય તો તે કાર્યકર કે કેન્દ્રમાંથી હાલનું કાર્ડ કે તબક્કાની નોંધ માગો.',
      'अपने क्षेत्र की आंगनवाड़ी या ANM से गर्भावस्था दर्ज कराकर MCP रिकॉर्ड लें। पहले से दर्ज हो तो उसी कार्यकर्ता या केंद्र से कार्ड या उस चरण की प्रविष्टि माँगें।')])),
  tenancy: variant(l('Cultivation or tenancy proof for Kisan Credit Card', 'કિસાન ક્રેડિટ કાર્ડ માટે ખેતી કે ગણોતનો પુરાવો', 'किसान क्रेडिट कार्ड के लिए खेती या किरायेदारी का प्रमाण'), guide(
    [...landSources, 'https://www.nabard.org/auth/writereaddata/tender/E-2012Cir%2071.pdf#page=3'],
    l('Lending bank for the accepted proof, then the record holder named by the bank', 'માન્ય પુરાવા માટે ધિરાણ આપતી બેંક, પછી બેંક દર્શાવે તે રેકોર્ડ કચેરી', 'मान्य प्रमाण के लिए ऋणदाता बैंक, फिर बैंक द्वारा बताया रिकॉर्ड कार्यालय'),
    l('Keep plot details and any lease, tenancy or cultivation evidence you already have. Requirements depend on your relationship to the land and the lender.',
      'જમીનની વિગતો અને હાલના ભાડા, ગણોત કે ખેતીના પુરાવા રાખો. જરૂરિયાતો જમીન સાથેના સંબંધ અને બેંક પર આધારિત છે.',
      'भूखंड की जानकारी और उपलब्ध पट्टा, किरायेदारी या खेती के प्रमाण रखें। आवश्यकता भूमि से आपके संबंध और बैंक पर निर्भर है।'),
    [l('Ask the KCC desk which proof it accepts for your owner, tenant or sharecropper route. If it asks for a signed land record, request it from AnyRoR or taluka e-Dhara.',
      'માલિક, ગણોતિયા અથવા ભાગીદાર ખેડૂત માટે કયો પુરાવો માન્ય છે તે KCC ડેસ્કમાં પૂછો. સહીવાળો જમીન રેકોર્ડ જોઈએ તો AnyRoR અથવા ઈ-ધરા કેન્દ્રથી લો.',
      'मालिक, किरायेदार या बटाईदार के लिए मान्य प्रमाण KCC डेस्क पर पूछें। हस्ताक्षर वाला भूमि रिकॉर्ड माँगा जाए तो AnyRoR या तालुका ई-धरा से लें।')])),
  land_permission: variant(l('Agricultural land agreement or sale permission', 'ખેતીની જમીનનો કરાર અથવા વેચાણ મંજૂરી', 'कृषि भूमि का करार या बिक्री अनुमति'), guide(
    [landAssistance, 'https://revenuedepartment.gujarat.gov.in/record-of-right-faqs?lang=Gujarati'],
    l('District Scheduled Caste Welfare office for the scheme and taluka Revenue office for permission', 'યોજના માટે જિલ્લા અનુસૂચિત જાતિ કલ્યાણ કચેરી અને મંજૂરી માટે તાલુકા મહેસૂલ કચેરી', 'योजना के लिए जिला अनुसूचित जाति कल्याण कार्यालय और अनुमति के लिए तालुका राजस्व कार्यालय'),
    l('Keep the proposed plot’s 7/12 and 8A, seller and buyer details and any existing draft agreement. The exact documents depend on tenure and the applicable permission.',
      'સૂચિત જમીનના 7/12 અને 8A, ખરીદનાર અને વેચનારની વિગતો તથા હાલનો કરારનો ડ્રાફ્ટ હોય તો રાખો. જરૂરી કાગળો જમીનની શરત અને મંજૂરી મુજબ બદલાય છે.',
      'प्रस्तावित भूमि के 7/12 और 8A, खरीदार व विक्रेता विवरण और उपलब्ध करार प्रारूप रखें। ज़रूरी कागज़ भूमि की शर्त और लागू अनुमति पर निर्भर हैं।'),
    [l('Show the plot details to the scheme desk for the accepted sale-agreement format. Ask the taluka Revenue office whether prior permission applies and which authority and form to use before the transaction.',
      'માન્ય વેચાણ કરારનું નમૂનું મેળવવા યોજના કચેરીમાં જમીનની વિગતો આપો. સોદા પહેલાં પૂર્વ મંજૂરી, અધિકારી અને ફોર્મ વિશે તાલુકા મહેસૂલ કચેરીમાં પૂછો.',
      'मान्य बिक्री करार का प्रारूप लेने के लिए योजना डेस्क को भूखंड का विवरण दें। लेनदेन से पहले तालुका राजस्व कार्यालय से पूछें कि पूर्व अनुमति, कौन-सा अधिकारी और फ़ॉर्म लागू है।')])),
  talati: variant(l('Farmer or agricultural labour status evidence', 'ખેડૂત અથવા ખેતમજૂર હોવાનો પુરાવો', 'किसान या खेत मज़दूर होने का प्रमाण'), guide(
    [landAssistance, ...landSources], l('Village Talati and district scheme desk', 'ગામના તલાટી અને જિલ્લા યોજના કચેરી', 'गाँव के तलाटी और जिला योजना डेस्क'),
    l('Take the BCK-44 scheme checklist, village and identity details, and any land or agricultural work evidence you already have.',
      'BCK-44 યોજનાની યાદી, ગામ અને ઓળખની વિગતો તથા તમારી પાસે હોય તે જમીન કે ખેતીના કામના પુરાવા લો.',
      'BCK-44 योजना की सूची, गाँव व पहचान का विवरण और उपलब्ध भूमि या खेती के काम के प्रमाण लें।'),
    [l('Ask the district SC Welfare desk for the exact Talati endorsement used by BCK-44. Take that form to the Talati for the evidence the scheme asks for in your farmer or labourer case.',
      'BCK-44 માટે તલાટીની ચોક્કસ નોંધનું નમૂનું જિલ્લા અનુસૂચિત જાતિ કલ્યાણ કચેરીમાં માગો. તે ફોર્મ લઈને ખેડૂત કે ખેતમજૂરના કેસ માટે તલાટી પાસે જાઓ.',
      'BCK-44 के लिए तलाटी के अनुमोदन का सही प्रारूप जिला अनुसूचित जाति कल्याण कार्यालय से लें। किसान या मज़दूर वाले प्रमाण के लिए वही फ़ॉर्म तलाटी के पास ले जाएँ।')])),
  joint_noc: variant(l('Joint landowners’ consent for PM-KUSUM', 'PM-KUSUM માટે સહમાલિકોની સંમતિ', 'PM-KUSUM के लिए सह-मालिकों की सहमति'), guide(
    [kusum], l('Gujarat PM-KUSUM implementing agency or its empanelled vendor', 'ગુજરાત PM-KUSUM અમલી સંસ્થા અથવા તેનો માન્ય વિક્રેતા', 'गुजरात PM-KUSUM कार्यान्वयन संस्था या उसका सूचीबद्ध विक्रेता'),
    l('Bring the signed land records with the co-owners’ names and your component details. Ask for the current consent template and the required witness or attestation details.',
      'સહમાલિકોનાં નામવાળા સહીવાળા જમીન રેકોર્ડ અને ઘટકની વિગતો લો. હાલનું સંમતિ નમૂનું તથા સાક્ષી કે પ્રમાણન અંગે પૂછો.',
      'सह-मालिकों के नाम वाले हस्ताक्षरित भूमि अभिलेख और घटक विवरण लें। मौजूदा सहमति प्रारूप और गवाह या सत्यापन की ज़रूरत पूछें।'),
    [l('For jointly owned land, request the current NOC format from the PM-KUSUM vendor or scheme desk. Have the other owners complete that format if required in your round.',
      'સંયુક્ત જમીન માટે PM-KUSUM વિક્રેતા કે યોજના ડેસ્કમાંથી હાલનું NOC નમૂનું લો. તમારા તબક્કામાં જરૂરી હોય તો બીજા માલિકો પાસેથી તે ભરાવો.',
      'संयुक्त भूमि के लिए PM-KUSUM विक्रेता या योजना डेस्क से मौजूदा NOC प्रारूप लें। आपके चरण में आवश्यक हो तो बाकी मालिकों से वही प्रारूप भरवाएँ।')])),
  ggrc: variant(l('GGRC application or trial-run proof', 'GGRC અરજી અથવા ટ્રાયલ-રનનો પુરાવો', 'GGRC आवेदन या परीक्षण का प्रमाण'), guide(
    [kusum, 'https://ggrc.co.in/webui/Content.aspx?PageId=33'],
    l('GGRC or its authorised micro-irrigation supplier', 'GGRC અથવા તેનો અધિકૃત સૂક્ષ્મ સિંચાઈ સપ્લાયર', 'GGRC या उसका अधिकृत सूक्ष्म सिंचाई आपूर्तिकर्ता'),
    l('Keep plot details and the GGRC application number or installation reference.',
      'જમીનની વિગતો તથા GGRC અરજી નંબર કે સ્થાપન સંદર્ભ રાખો.',
      'भूमि विवरण और GGRC आवेदन संख्या या स्थापना संदर्भ रखें।'),
    [l('Ask GGRC or the supplier for the trial-run certificate if a system is already installed, or acknowledgement and registration proof if you have only applied for micro-irrigation. Check acceptance in your current PM-KUSUM notice.',
      'સિસ્ટમ લાગી ગઈ હોય તો GGRC કે સપ્લાયર પાસે ટ્રાયલ-રન પ્રમાણપત્ર માગો. માત્ર અરજી કરી હોય તો પાવતી અને નોંધણીનો પુરાવો લો. હાલની PM-KUSUM સૂચનામાં તેની માન્યતા તપાસો.',
      'प्रणाली लगी हो तो GGRC या आपूर्तिकर्ता से परीक्षण प्रमाणपत्र लें। केवल आवेदन किया हो तो रसीद और पंजीकरण प्रमाण लें। मौजूदा PM-KUSUM सूचना में इसकी मान्यता देखें।')])),
  heirs: variant(l('Other heirs’ consent', 'અન્ય વારસદારોની સંમતિ', 'अन्य वारिसों की सहमति'), guide(
    ['https://wcd.gujarat.gov.in/uploads/pdf/NewsEventsEeyhar_Ql9pSdduECF5Snu-zT8ng7eyD.pdf#page=195'],
    l('District Social Defence desk for the funeral assistance form', 'અંત્યેષ્ટિ સહાય ફોર્મ માટે જિલ્લા સમાજ સુરક્ષા કચેરી', 'अंत्येष्टि सहायता फ़ॉर्म के लिए जिला समाज सुरक्षा कार्यालय'),
    l('Keep the deceased person’s death record, your relationship details and names of the heirs. The desk can confirm whether signatures or additional proof are needed for your case.',
      'મૃત્યુનો દાખલો, તમારા સંબંધની વિગતો અને વારસદારોનાં નામ રાખો. સહીઓ અથવા વધુ પુરાવા જરૂરી છે કે નહીં તે કચેરી જણાવશે.',
      'मृत्यु रिकॉर्ड, अपने संबंध का विवरण और वारिसों के नाम रखें। हस्ताक्षर या अतिरिक्त प्रमाण की ज़रूरत कार्यालय बताएगा।'),
    [l('Request the current funeral assistance consent format from the district Social Defence desk. Ask who must sign in your case before preparing the declaration.',
      'જિલ્લા સમાજ સુરક્ષા કચેરીમાંથી અંત્યેષ્ટિ સહાયનું હાલનું સંમતિ નમૂનું લો. ઘોષણા તૈયાર કરતાં પહેલાં કોણે સહી કરવી તે પૂછો.',
      'जिला समाज सुरक्षा कार्यालय से अंत्येष्टि सहायता का वर्तमान सहमति प्रारूप लें। घोषणा बनाने से पहले पूछें कि किसके हस्ताक्षर चाहिए।')])),
  experience: variant(l('Experience proof', 'અનુભવનો પુરાવો', 'अनुभव का प्रमाण'), guide(
    [wcd], l('Employer, training provider or the organisation that supervised the work', 'નિયોક્તા, તાલીમ સંસ્થા અથવા કામની દેખરેખ રાખતી સંસ્થા', 'नियोक्ता, प्रशिक्षण संस्था या काम की देखरेख करने वाली संस्था'),
    l('Work or course details, dates and any previous appointment letter or training record.', 'કામ કે અભ્યાસક્રમની વિગતો, તારીખો અને અગાઉનું નિયુક્તિ પત્ર કે તાલીમ રેકોર્ડ.', 'काम या पाठ्यक्रम की जानकारी, तारीखें और पुराना नियुक्ति पत्र या प्रशिक्षण रिकॉर्ड।'),
    [l('Check the Mahila Swavlamban application form for the type of experience it accepts. Request written evidence covering that activity and period from the organisation involved.',
      'મહિલા સ્વાવલંબન ફોર્મમાં માન્ય અનુભવનો પ્રકાર જુઓ. સંબંધિત સંસ્થા પાસેથી તે કામ અને સમયગાળાનો લેખિત પુરાવો લો.',
      'महिला स्वावलंबन फ़ॉर्म में मान्य अनुभव का प्रकार देखें। संबंधित संस्था से उस काम और अवधि का लिखित प्रमाण लें।')])),
} as const
