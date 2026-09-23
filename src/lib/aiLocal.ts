import { INSTITUTION_INFO, SCHOOLS_CATALOG, RESEARCH_CENTERS } from '@/lib/constants';

export function getLocalAIResponse(query: string): string {
  const lower = (query || '').toLowerCase().trim();

  if (!lower) {
    return 'How can I assist your educational or research journey at DAC Institute today? Ask me about our 9 Academic Schools, admissions, course fees, student billing, or certificate verification.';
  }

  // ==========================================
  // 1. MULTILINGUAL GREETINGS & INTENTS
  // ==========================================

  // Afaan Oromoo Greeting & General
  if (
    lower === 'akkam' ||
    lower.includes('akkam jirtu') ||
    lower.includes('nagaan') ||
    lower.includes('baga nagaan dhuftan') ||
    lower.includes('maaloo') ||
    lower.includes('odeeffannoo')
  ) {
    return `Akkam! Ani gargaaraa AI DITRI Digital Campus ti.
Dhaabbata keenya keessatti:
• Manneen barnootaa addaa 9 (School of Languages Afaan Oromoo, Afaan Amaaraa, Ingiliffaa fi Arabaa dabalatee)
• Giddugalawwan qorannoo hojii irra oolan 5
• Sagantaa eebbisaafi waraqaa ragaa (Certificates) mirkanaa'e
• Kaffaltii Telebirr fi CBE Birr fayyadamaa jira.

Maal irratti odeeffannoo dabalataa barbaaddu? Koorsoota, galmee, ykn kaffaltii?`;
  }

  // Amharic Greeting & General
  if (
    lower.includes('ሰላም') ||
    lower.includes('እንደምን') ||
    lower.includes('ጤና ይስጥልኝ') ||
    lower.includes('ስለ እናንተ') ||
    lower.includes('መረጃ')
  ) {
    return `ሰላም! እኔ የዳክ ኢንስቲትዩት (DITRI) የካምፓስ AI ረዳት ነኝ።
በተቋማችን ውስጥ፡
• 9 ልዩ የትምህርት ክፍሎች (የቋንቋዎች ትምህርት ክፍልን ጨምሮ፡ አፋን ኦሮሞ፣ አማርኛ፣ እንግሊዝኛ እና አረብኛ)
• 5 የተግባራዊ ምርምር ማዕከላት
• በአለም አቀፍ ደረጃ የተረጋገጡ ሰርተፊኬቶች እና ዲፕሎማዎች
• በቴሌብር (Telebirr) እና በንግድ ባንክ (CBE) የሚከፈሉ ተመጣጣኝ ክፍያዎች ተዘጋጅተዋል።

ዛሬ በምን ልርዳዎት? ስለ ትምህርት ክፍሎች፣ ስለ ምዝገባ ወይስ ስለ ክፍያ ማወቅ ይፈልጋሉ?`;
  }

  // Arabic Greeting
  if (lower.includes('مرحبا') || lower.includes('السلام عليكم') || lower.includes('أهلا') || lower.includes('معلومات')) {
    return `أهلاً وسهلاً بك في معهد داك للتكنولوجيا والبحث والابتكار (DITRI). 
نقدم 9 كليات أكاديمية متخصصة تشمل كلية اللغات والاتصال العالمي (اللغة العربية، الأورومية، الأمهرية، والإنجليزية)، بالإضافة إلى 5 مراكز بحثية تطبيقية وبرامج تدريب معتمدة.
كيف يمكنني مساعدتك اليوم؟`;
  }

  // General English Greetings
  if (lower === 'hi' || lower === 'hello' || lower === 'hey' || lower.startsWith('hello ') || lower.startsWith('hi ') || lower.startsWith('hey ')) {
    return `Greetings! I am the DITRI Campus AI Advisor. 
Welcome to DAC Institute of Technology, Research and Innovation (DITRI).

Here is what you can do on our digital campus:
1. 🎓 Explore 9 Specialized Academic Schools (including the new School of Languages).
2. 🔬 Discover 5 Applied Research Centers & Smart Labs.
3. 📝 Submit an Online Application with Telebirr, CBE Birr, or Card at /admissions.
4. 📜 Verify issued credentials and cryptographic certificates at /verify.
5. 💳 View and download student invoices & billing receipts at /student/billing.
6. 🚀 Incubate startup ventures at the Innovation Hub.

What would you like to learn more about?`;
  }

  // ==========================================
  // 2. SCHOOL OF LANGUAGES (4 Strategic Languages)
  // ==========================================
  if (
    lower.includes('language') ||
    lower.includes('oromoo') ||
    lower.includes('amaranya') ||
    lower.includes('amharic') ||
    lower.includes('arabic') ||
    lower.includes('english') ||
    lower.includes('afaan') ||
    lower.includes('afan') ||
    lower.includes('qubee') ||
    lower.includes('geez') ||
    lower.includes('translation') ||
    lower.includes('localization')
  ) {
    return `🌟 School of Languages & Global Communication at DITRI:
Our language faculty offers accredited immersion, technical localization, and diplomatic communication tracks across 4 core languages:

1. 🟢 Afaan Oromoo:
   • Focus: Qubee orthography, structural morphology, literature translation, and Afaan Oromoo tech localization.
   • Duration: 10 Weeks | Tuition: 22,000 ETB ($180 USD).

2. 🟡 Amharic (Afan Amaranya):
   • Focus: Ethiopic Geʽez script writing, official correspondence, media translation, and computational grammar.
   • Duration: 10 Weeks | Tuition: 22,000 ETB ($180 USD).

3. 🔵 Professional & Technical English:
   • Focus: Technical software architecture writing, whitepapers, investor pitch delivery, and global executive fluency.
   • Duration: 12 Weeks | Tuition: 26,500 ETB ($220 USD).

4. 🟢 Arabic Language & MENA Commerce:
   • Focus: Modern Standard Arabic (MSA), Middle East bilateral trade contracts, cross-border commerce, and diplomatic protocol.
   • Duration: 12 Weeks | Tuition: 29,000 ETB ($240 USD).

5. 🌐 Comprehensive Multilingual Communication Diploma (16 Weeks - 42,000 ETB / $350 USD).

Visit the School page at: /schools/languages or enroll directly on the Admissions page!`;
  }

  // ==========================================
  // 3. ALL ACADEMIC SCHOOLS INQUIRIES
  // ==========================================
  if (lower.includes('school') || lower.includes('faculty') || lower.includes('department') || lower.includes('curriculum')) {
    const schoolTitles = SCHOOLS_CATALOG.map((s, i) => `${i + 1}. ${s.title}`).join('\n');
    return `DAC Institute hosts 9 Specialized Academic Schools designed with enterprise partners:

${schoolTitles}

Each school offers:
• Hands-on laboratory projects and simulation modules.
• Interactive second-page specialization categories.
• Dual pricing in Ethiopian Birr (ETB) and USD.
• Globally verifiable micro-credentials.

Click any school in the Academic Schools Directory (/schools) to view full modules and deans!`;
  }

  // Artificial Intelligence
  if (lower.includes('ai') || lower.includes('artificial intelligence') || lower.includes('machine learning') || lower.includes('deep learning') || lower.includes('neural') || lower.includes('llm')) {
    const aiSchool = SCHOOLS_CATALOG.find((s) => s.slug === 'ai');
    return `🤖 School of Artificial Intelligence (Dean: ${aiSchool?.dean || 'Faculty Chair'}):
• Pillars: Machine Learning Systems, Generative AI, Computer Vision, AI Ethics & Safety, Autonomous Agents.
• Specializations: NLP Annotation, PyTorch Pipelines, Edge-AI inference, and Deep Neural Networks.
• Flagship Track: Applied Machine Learning & Generative Systems (16 Weeks | 45,000 ETB / $380 USD).
• Lab: Neural Systems Lab.
Explore more at /schools/ai or visit our AI Research Center at /research/ai-center.`;
  }

  // Cybersecurity
  if (lower.includes('cyber') || lower.includes('security') || lower.includes('hack') || lower.includes('soc') || lower.includes('forensic')) {
    return `🛡️ School of Cybersecurity:
• Pillars: Ethical Hacking, Security Operations Center (SOC), Threat Intelligence, Cryptography, and Cloud Defense.
• Labs: Cyber Warfare & Attack Simulation Range.
• Certification Track: Enterprise Cybersecurity & SOC Defense (16 Weeks | 48,000 ETB / $400 USD).
• Target Credentials: DITRI Certified Defensive Analyst, CompTIA Security+ prep.
Explore details at /schools/cybersecurity!`;
  }

  // Software Engineering
  if (lower.includes('software') || lower.includes('developer') || lower.includes('programming') || lower.includes('fullstack') || lower.includes('frontend') || lower.includes('backend') || lower.includes('react') || lower.includes('next')) {
    return `💻 School of Software Engineering:
• Pillars: Full-Stack Web Systems, Cloud-Native Microservices, DevOps & CI/CD, TypeScript/React/Next.js, and Mobile App Development.
• Labs: Distributed Systems Laboratory.
• Flagship Track: Full-Stack Cloud Architecture & Systems (16 Weeks | 46,000 ETB / $390 USD).
Learn more at /schools/software!`;
  }

  // Data Science
  if (lower.includes('data science') || lower.includes('analytics') || lower.includes('big data') || lower.includes('power bi') || lower.includes('sql') || lower.includes('python')) {
    return `📊 School of Data Science:
• Pillars: Predictive Modeling, Data Warehousing, Business Intelligence with Power BI, Big Data Pipelines with PySpark.
• Labs: Big Data Analytics & Visualization Foundry.
• Certification: Enterprise Data Science & Big Data Engineering (14 Weeks | 42,000 ETB / $350 USD).
Visit /schools/data-science!`;
  }

  // Cloud & Networking
  if (lower.includes('cloud') || lower.includes('aws') || lower.includes('azure') || lower.includes('kubernetes') || lower.includes('docker') || lower.includes('network') || lower.includes('cisco')) {
    return `☁️ Cloud & Networking Schools at DITRI:
1. School of Cloud Computing: Master AWS, Azure, Google Cloud, Docker containerization, and Kubernetes cluster orchestration (14 Weeks | 44,000 ETB / $370 USD).
2. School of Networking: Enterprise Cisco & Huawei infrastructure, routing protocols (BGP/OSPF), SD-WAN, and Python network automation (12 Weeks | 38,000 ETB / $320 USD).
Check them out at /schools/cloud and /schools/networking!`;
  }

  // Digital Transformation & Innovation
  if (lower.includes('transformation') || lower.includes('entrepreneurship') || lower.includes('startup') || lower.includes('incubator') || lower.includes('pitch')) {
    return `🚀 Innovation, Entrepreneurship & Transformation:
• School of Digital Transformation: Enterprise ERP migration, fintech policy, smart city logistics, and change management.
• School of Innovation & Entrepreneurship: Validate business ideas, build MVPs, file IP patents, and pitch to angel syndicates.
• Innovation Hub: Submit your startup pitch at /innovation-hub/submit-pitch for seed incubation and demo days!`;
  }

  // ==========================================
  // 4. RESEARCH CENTERS
  // ==========================================
  if (lower.includes('research') || lower.includes('lab') || lower.includes('paper') || lower.includes('discovery') || lower.includes('agriculture') || lower.includes('robot')) {
    return `🔬 5 Applied Research Centers at DITRI:
1. AI & Machine Intelligence Center (/research/ai-center): African language speech corpora, medical image diagnostics, and edge models.
2. Cybersecurity & Digital Defense Lab (/research/cybersecurity-lab): Threat telemetry, critical infrastructure resilience.
3. Robotics & Autonomous Systems (/research/robotics): Autonomous agricultural drones, precision harvesting, ROS2 navigation.
4. Smart Agriculture & Environmental Sensing (/research/smart-agriculture): IoT soil monitoring, drought prediction systems.
5. Digital Government & Public Services (/research/digital-government): National digital ID, interoperable public e-services.

Explore all research highlights at /research!`;
  }

  // ==========================================
  // 5. ADMISSIONS, FEES & PAYMENT METHODS
  // ==========================================
  if (
    lower.includes('fee') ||
    lower.includes('tuition') ||
    lower.includes('price') ||
    lower.includes('cost') ||
    lower.includes('payment') ||
    lower.includes('telebirr') ||
    lower.includes('cbe') ||
    lower.includes('birr') ||
    lower.includes('usd') ||
    lower.includes('scholarship') ||
    lower.includes('discount')
  ) {
    return `💰 Tuition Fees & Payment Options at DITRI:
• Program Fees:
  - Certificate Tracks (10-12 Weeks): 22,000 ETB - 29,000 ETB ($180 - $240 USD)
  - Professional Diplomas (14-16 Weeks): 42,000 ETB - 48,000 ETB ($350 - $400 USD)

• Supported Payment Methods:
  1. 📱 Telebirr: Instant mobile money checkout (Ethiopian Birr - ETB).
  2. 🏦 CBE Birr / Direct Commercial Bank of Ethiopia Transfer.
  3. 💳 International Debit/Credit Card (Visa/Mastercard) in USD.
  4. 🎓 Scholarship / Grant Program: Apply with financial need on the admissions form.

You can select your preferred payment mode directly during submission at /admissions!`;
  }

  if (lower.includes('apply') || lower.includes('admission') || lower.includes('enroll') || lower.includes('register') || lower.includes('how to join')) {
    return `📝 Step-by-Step Guide to Apply at DAC Institute:
1. Navigate to the Admissions Portal at /admissions.
2. Enter your Full Name and Email Address.
3. Provide your WhatsApp-accessible Phone Number for SMS and advisor onboarding.
4. Select your Target School of Study from the 9 available schools.
5. Select your Payment Method (Telebirr, CBE Birr, Card, or Scholarship).
6. Click 'Submit Application'.

Our admissions board reviews applications daily, and an onboarding docket is automatically registered to your account!`;
  }

  // ==========================================
  // 6. CERTIFICATE VERIFICATION
  // ==========================================
  if (lower.includes('certificate') || lower.includes('verify') || lower.includes('credential') || lower.includes('tamper') || lower.includes('qr')) {
    return `📜 Certificate Verification System:
Every graduation credential issued by DAC Institute includes:
• A unique cryptographic Reference ID (e.g. DITRI-CERT-2026-AI-901).
• QR verification link.
• Authenticated graduation date, academic honors, and blockchain-style verification stamp.

To verify any certificate:
1. Go to the Verification Portal at /verify.
2. Enter the Certificate ID or Student Full Name.
3. Click 'Verify Credential' to instantly inspect official graduation records.`;
  }

  // ==========================================
  // 7. STUDENT PORTAL, BILLING & LMS
  // ==========================================
  if (lower.includes('bill') || lower.includes('receipt') || lower.includes('invoice') || lower.includes('student') || lower.includes('classroom') || lower.includes('assignment') || lower.includes('quiz') || lower.includes('portal')) {
    return `🎓 Student Portal Functions (/student):
• Enrolled Courses (/student/courses): Access video lectures, source code, and lesson checklists.
• Classroom & Video Player: High-definition streaming with bandwidth-adaptive bitrate.
• Quizzes & Assignments: Automated grading and instantaneous instructor feedback.
• Student Billing & Invoices (/student/billing):
  - View all course purchase transactions and payment methods.
  - Download official PDF billing dossiers and tax-compliant tuition receipts.
• Certificates (/student/certificates): Download official completion diplomas.
• Student Settings (/student/settings): Change passwords with show/hide password toggle.`;
  }

  // ==========================================
  // 8. INSTRUCTOR STUDIO & ADMIN CONSOLE
  // ==========================================
  if (lower.includes('instructor') || lower.includes('teacher') || lower.includes('grading') || lower.includes('course builder')) {
    return `👨‍🏫 Instructor Studio (/instructor):
Faculty members can:
• Create and edit courses via the Course Builder.
• Grade student code submissions, project repos, and assign feedback.
• Monitor student class engagement analytics.
Authorized faculty access is configured for registered instructors (e.g., salamurad123@gmail.com, aminsuleyman95@gmail.com).`;
  }

  if (lower.includes('admin') || lower.includes('dashboard') || lower.includes('revenue') || lower.includes('cart') || lower.includes('management')) {
    return `🛡️ Executive Admin Console (/admin):
Authorized administrators have complete institutional control:
• Student Participation Dashboard: Live tracking of all registered students.
• Course Revenue & Learning Analytics: Financial monitoring of course sales.
• Active Cart Analytics: Monitor which students have items in their cart to assist with checkout.
• Certificate Registry: Real-time auditing of issued graduation credentials.
• Admissions Review: Approve student enrollment dossiers.
Access is restricted to authorized admin emails (aminsuleman52@gmail.com, muradsufiyan60@gmail.com).`;
  }

  // ==========================================
  // 9. WEBSITE THEME (DARK / LIGHT MODE) & NAV
  // ==========================================
  if (lower.includes('dark') || lower.includes('light') || lower.includes('white') || lower.includes('theme') || lower.includes('color') || lower.includes('night')) {
    return `🌓 Dark & White Light Mode on DAC Website:
You can switch themes at any time!
• How to toggle: Click the Sun / Moon button in the upper-right corner of the Navbar (or inside the mobile menu drawer).
• Dark Night Mode: Deep cosmos navy (#061322) with glowing cyber cyan accents.
• White Light Mode: Luxury pearl canvas (#f8fafc) with porcelain cards, Royal Midnight Navy headings (#0A2540), and soft ambient cyan/emerald gradients.
• Persistence: Your preference is automatically saved in your browser!`;
  }

  // ==========================================
  // 10. CONTACT, FOUNDER & COMMUNITY
  // ==========================================
  if (
    lower.includes('contact') ||
    lower.includes('phone') ||
    lower.includes('email') ||
    lower.includes('location') ||
    lower.includes('address') ||
    lower.includes('whatsapp') ||
    lower.includes('telegram') ||
    lower.includes('tiktok') ||
    lower.includes('youtube') ||
    lower.includes('instagram') ||
    lower.includes('founder') ||
    lower.includes('who created')
  ) {
    return `🏛️ DAC Institute (DITRI) Official Details:
• Founder: ${INSTITUTION_INFO.founder}
• Motto: Research • Innovation • Transformation
• Campus Location: ${INSTITUTION_INFO.location}
• Phone: ${INSTITUTION_INFO.phone}
• Support Email: ${INSTITUTION_INFO.supportEmail}
• Official Channels:
  - 💬 WhatsApp: ${INSTITUTION_INFO.whatsappLink}
  - ✈️ Telegram: ${INSTITUTION_INFO.telegramChannel}
  - 📹 YouTube: ${INSTITUTION_INFO.youtubeChannel}
  - 🎵 TikTok: ${INSTITUTION_INFO.tiktokChannel}
  - 📸 Instagram: ${INSTITUTION_INFO.instagramChannel}`;
  }

  // ==========================================
  // 11. SMART FALLBACK WITH HELPFUL PROMPTS
  // ==========================================
  return `Thank you for your question! As the DITRI Campus AI Assistant, I can guide you through every part of our digital campus:

1. 🎓 Academic Schools: Inquire about our 9 schools, including the School of Languages (Afaan Oromoo, Amharic, English, Arabic).
2. 📝 Admissions & Fees: Ask about tuition rates (ETB/USD), Telebirr payment, or scholarship grants.
3. 📜 Student Services: Inquire about downloading billing receipts, classroom lessons, quizzes, or verifying certificates.
4. 🚀 Innovation & Research: Ask about submitting startup pitch ideas or visiting our 5 research labs.
5. 💬 Official Support: Get direct links to our WhatsApp group, Telegram community, or campus advisors.

Could you specify which topic you would like more details on?`;
}
