/* Pillalu Multi-Language Dictionary: English (en), Hindi (hi), Telugu (te), Tamil (ta), Kannada (kn), Malayalam (ml), Marathi (mr).
   Loaded right after js/core.js. Extends MB.t() and provides MB.T(en, hi) so all 7 languages work offline with zero dependencies. */
(function () {
  'use strict';
  var MB = window.MB;
  if (!MB) return;

  MB.LANGS = [
    { id: 'en', label: 'EN', short: 'EN', name: 'English', bcp: 'en-IN' },
    { id: 'hi', label: 'हिन्दी', short: 'हिं', name: 'हिन्दी (Hindi)', bcp: 'hi-IN' },
    { id: 'te', label: 'తెలుగు', short: 'తె', name: 'తెలుగు (Telugu)', bcp: 'te-IN' },
    { id: 'ta', label: 'தமிழ்', short: 'த', name: 'தமிழ் (Tamil)', bcp: 'ta-IN' },
    { id: 'kn', label: 'ಕನ್ನಡ', short: 'ಕ', name: 'ಕನ್ನಡ (Kannada)', bcp: 'kn-IN' },
    { id: 'ml', label: 'മലയാളം', short: 'മ', name: 'മലയാളം (Malayalam)', bcp: 'ml-IN' },
    { id: 'mr', label: 'मराठी', short: 'म', name: 'मराठी (Marathi)', bcp: 'mr-IN' }
  ];

  var CLASS_WORD = {
    en: 'Class',
    hi: 'कक्षा',
    te: 'తరగతి',
    ta: 'வகுப்பு',
    kn: 'ತರಗತಿ',
    ml: 'ക്ലാസ്സ്',
    mr: 'इयत्ता'
  };

  /* Core UI keys (mirrors data/ui.json keys used in navigation, chrome, settings, tabs, class labels) */
  var UI = {
    te: {
      'cls.n': 'తరగతి {n}', 'nav.main': 'ప్రధాన మెనూ', 'settings': 'సెట్టింగ్స్', 'back': 'వెనుకకు', 'close': 'మూసివేయి',
      'tab.home': 'హోమ్', 'tab.chapters': 'అధ్యాయాలు', 'tab.practice': 'అభ్యాసం', 'tab.family': 'కుటుంబం', 'tab.me': 'నేను',
      'tab.book': 'పుస్తకం', 'tab.map': 'మ్యాప్', 'tab.stuck': 'సహాయం', 'tab.play': 'ఆట', 'tab.learn': 'నేర్చుకో',
      'tab.bridges': 'వంతెనలు', 'tab.stickers': 'స్టిక్కర్లు', 'tab.week': 'ఈ వారం', 'tab.child': 'పిల్లలు', 'tab.help': 'సహాయం',
      'tab.account': 'ఖాతా', 'tab.class': 'తరగతి', 'tab.syllabus': 'సిలబస్', 'tab.teach': 'బోధన',
      'set.title': 'సెట్టింగ్స్', 'set.lang': 'భాష', 'set.theme': 'థీమ్', 'set.sound': 'ధ్వని', 'set.reset': 'ప్రగతి తొలగించు'
    },
    ta: {
      'cls.n': 'வகுப்பு {n}', 'nav.main': 'முதன்மை மெனு', 'settings': 'அமைப்புகள்', 'back': 'பின்செல்', 'close': 'மூடு',
      'tab.home': 'முகப்பு', 'tab.chapters': 'பாடங்கள்', 'tab.practice': 'பயிற்சி', 'tab.family': 'குடும்பம்', 'tab.me': 'நான்',
      'tab.book': 'புத்தகம்', 'tab.map': 'வரைபடம்', 'tab.stuck': 'உதவி', 'tab.play': 'விளையாடு', 'tab.learn': 'கற்றுக்கொள்',
      'tab.bridges': 'பாலங்கள்', 'tab.stickers': 'ஸ்டிக்கர்கள்', 'tab.week': 'இந்த வாரம்', 'tab.child': 'குழந்தை', 'tab.help': 'உதவி',
      'tab.account': 'கணக்கு', 'tab.class': 'வகுப்பு', 'tab.syllabus': 'பாடத்திட்டம்', 'tab.teach': 'கற்பித்தல்',
      'set.title': 'அமைப்புகள்', 'set.lang': 'மொழி', 'set.theme': 'தீம்', 'set.sound': 'ஒலி', 'set.reset': 'முன்னேற்றத்தை அழி'
    },
    kn: {
      'cls.n': 'ತರಗತಿ {n}', 'nav.main': 'ಮುಖ್ಯ ಮೆನು', 'settings': 'ಸೆಟ್ಟಿಂಗ್ಸ್', 'back': 'ಹಿಂದೆ', 'close': 'ಮುಚ್ಚು',
      'tab.home': 'ಮುಖಪುಟ', 'tab.chapters': 'ಅಧ್ಯಾಯಗಳು', 'tab.practice': 'ಅಭ್ಯಾಸ', 'tab.family': 'ಕುಟುಂಬ', 'tab.me': 'ನಾನು',
      'tab.book': 'ಪುಸ್ತಕ', 'tab.map': 'ನಕ್ಷೆ', 'tab.stuck': 'ಸಹಾಯ', 'tab.play': 'ಆಟ', 'tab.learn': 'ಕಲಿ',
      'tab.bridges': 'ಸೇತುವೆಗಳು', 'tab.stickers': 'ಸ್ಟಿಕ್ಕರ್‌ಗಳು', 'tab.week': 'ಈ ವಾರ', 'tab.child': 'ಮಗು', 'tab.help': 'ಸಹಾಯ',
      'tab.account': 'ಖಾತೆ', 'tab.class': 'ತರಗತಿ', 'tab.syllabus': 'ಪಠ್ಯಕ್ರಮ', 'tab.teach': 'ಬೋಧನೆ',
      'set.title': 'ಸೆಟ್ಟಿಂಗ್ಸ್', 'set.lang': 'ಭಾಷೆ', 'set.theme': 'ಥೀಮ್', 'set.sound': 'ಧ್ವನಿ', 'set.reset': 'ಪ್ರಗತಿ ಅಳಿಸು'
    },
    ml: {
      'cls.n': 'ക്ലാസ്സ് {n}', 'nav.main': 'പ്രധാന മെനു', 'settings': 'ക്രമീകരണങ്ങൾ', 'back': 'തിരികെ', 'close': 'അടയ്ക്കുക',
      'tab.home': 'ഹോം', 'tab.chapters': 'അധ്യായങ്ങൾ', 'tab.practice': 'പരിശീലനം', 'tab.family': 'കുടുംബം', 'tab.me': 'ഞാൻ',
      'tab.book': 'പുസ്തകം', 'tab.map': 'മാപ്പ്', 'tab.stuck': 'സഹായം', 'tab.play': 'കളിക്കുക', 'tab.learn': 'പഠിക്കുക',
      'tab.bridges': 'പാലങ്ങൾ', 'tab.stickers': 'സ്റ്റിക്കറുകൾ', 'tab.week': 'ഈ ആഴ്ച', 'tab.child': 'കുട്ടി', 'tab.help': 'സഹായം',
      'tab.account': 'അക്കൗണ്ട്', 'tab.class': 'ക്ലാസ്സ്', 'tab.syllabus': 'സിലബസ്', 'tab.teach': 'പഠിപ്പിക്കുക',
      'set.title': 'ക്രമീകരണങ്ങൾ', 'set.lang': 'ഭാഷ', 'set.theme': 'തീം', 'set.sound': 'ശബ്ദം', 'set.reset': 'പുരോഗതി മായ്ക്കുക'
    },
    mr: {
      'cls.n': 'इयत्ता {n}', 'nav.main': 'मुख्य मेनू', 'settings': 'सेटिंग्ज', 'back': 'मागे', 'close': 'बंद करा',
      'tab.home': 'मुख्यपृष्ठ', 'tab.chapters': 'धडे', 'tab.practice': 'सराव', 'tab.family': 'कुटुंब', 'tab.me': 'मी',
      'tab.book': 'पुस्तक', 'tab.map': 'नकाशा', 'tab.stuck': 'मदत', 'tab.play': 'खेळा', 'tab.learn': 'शिका',
      'tab.bridges': 'पूल', 'tab.stickers': 'स्टिकर्स', 'tab.week': 'हा आठवडा', 'tab.child': 'मूल', 'tab.help': 'मदत',
      'tab.account': 'खाते', 'tab.class': 'इयत्ता', 'tab.syllabus': 'अभ्यासक्रम', 'tab.teach': 'शिकवणे',
      'set.title': 'सेटिंग्ज', 'set.lang': 'भाषा', 'set.theme': 'थीम', 'set.sound': 'आवाज', 'set.reset': 'प्रगती हटवा'
    }
  };

  /* Common UI phrases across Portal, Header, Sidebar, Maths Studio, Science Studio, Practice & Legal */
  var PHRASES = {
    te: {
      'Maths': 'గణితం', 'Science': 'విజ్ఞానం', 'Subject': 'విషయం', 'Subjects': 'విషయాలు', 'Books': 'పుస్తకాలు',
      'Home': 'హోమ్', 'About': 'మా గురించి', 'Privacy': 'గోప్యత', 'Disclaimer': 'డిస్క్లైమర్',
      'Free NCERT Bridge Atlas · Classes 1–10': 'ఉచిత NCERT బ్రిడ్జ్ అట్లాస్ · తరగతులు 1–10',
      'Pillalu — Learn Every NCERT Subject by Bridging Foundations': 'పిల్లలు — పునాదులు కలుపుతూ ప్రతి NCERT విషయం నేర్చుకోండి',
      'Instead of passive videos or rote memorisation, Pillalu traces where a child is stuck, bridges earlier-class ideas, and lets them touch & experiment with live interactive labs — 100% free, zero ads, works offline.': 'వీడియోలు లేదా బట్టీ పట్టడం కాకుండా, పిల్లలు ఎక్కడ ఆగిపోయారో గుర్తించి, మునుపటి తరగతి పునాదులను కలిపి, లైవ్ ఇంటరాక్టివ్ ల్యాబ్స్‌తో ప్రయోగాలు చేయనిస్తుంది — 100% ఉచితం, ప్రకటనలు లేవు, ఆఫ్‌లైన్‌లో పనిచేస్తుంది.',
      '100% Free Forever': 'ఎప్పటికీ 100% ఉచితం', 'Zero Ads · No PII': 'ప్రకటనలు లేవు · వ్యక్తిగత డేటా లేదు',
      'Works Offline (PWA)': 'ఆఫ్‌లైన్‌లో పనిచేస్తుంది', '7 Indian Languages': '7 భారతీయ భాషలు',
      'Continue where you left off': 'మీరు ఆపిన చోటు నుండి కొనసాగించండి', 'Resume →': 'కొనసాగించు →', 'Dismiss': 'తొలగించు',
      'Choose a Subject': 'విషయాన్ని ఎంచుకోండి', 'LIVE · Classes 1–10': 'లైవ్ · తరగతులు 1–10', 'Coming Soon': 'త్వరలో వస్తోంది',
      'Pillalu Maths': 'పిల్లలు గణితం', 'Pillalu Science': 'పిల్లలు విజ్ఞానం', 'Pillalu English': 'పిల్లలు ఇంగ్లీష్', 'Pillalu Social Science': 'పిల్లలు సాంఘిక శాస్త్రం',
      'Open Maths →': 'గణితం తెరువు →', 'Open Science →': 'విజ్ఞానం తెరువు →',
      'Interactive games, 14 Concept Deep-Dive Sandboxes, Starting-Point Check, 2-Min Gym & NCERT chapters.': 'ఆటలు, 14 కాన్సెప్ట్ శాండ్‌బాక్స్‌లు, ప్రారంభ పరీక్ష, 2-నిమిషాల జిమ్ & NCERT అధ్యాయాలు.',
      '16 Live Interactive SVG Virtual Labs across EVS (Cl 1–5), Curiosity (Cl 6–8) & NCERT Science (Cl 9–10).': 'తరగతి 1–5 EVS, 6–8 క్యూరియాసిటీ & 9–10 NCERT విజ్ఞానం కోసం 16 లైవ్ ఇంటరాక్టివ్ SVG ల్యాబ్స్.',
      'Jump Straight to Your Class (1–10)': 'నేరుగా మీ తరగతికి వెళ్ళండి (1–10)',
      'Why Pillalu Works Better Than Video Apps': 'వీడియో యాప్స్ కంటే పిల్లలు ఎందుకు మెరుగైనది',
      'NCERT Science Books': 'NCERT విజ్ఞాన పుస్తకాలు', 'Interactive Labs': 'ఇంటరాక్టివ్ ల్యాబ్స్', 'Chapters': 'అధ్యాయాలు',
      'Start Learning': 'నేర్చుకోవడం ప్రారంభించు', 'Listen': 'వినండి', 'Voice': 'వాయిస్',
      'Check my starting point': 'నా ప్రారంభ స్థాయిని తనిఖీ చేయి', '2-Min Math Gym': '2-నిమిషాల గణిత జిమ్',
      'Concept Sandboxes': 'కాన్సెప్ట్ శాండ్‌బాక్స్‌లు', 'Language': 'భాష'
    },
    ta: {
      'Maths': 'கணிதம்', 'Science': 'அறிவியல்', 'Subject': 'பாடம்', 'Subjects': 'பாடங்கள்', 'Books': 'புத்தகங்கள்',
      'Home': 'முகப்பு', 'About': 'எங்களைப் பற்றி', 'Privacy': 'தனியுரிமை', 'Disclaimer': 'பொறுப்புத் துறப்பு',
      'Free NCERT Bridge Atlas · Classes 1–10': 'இலவச NCERT பாலம் அட்லஸ் · வகுப்புகள் 1–10',
      'Pillalu — Learn Every NCERT Subject by Bridging Foundations': 'பில்லலு — அடிப்படைகளை இணைத்து ஒவ்வொரு NCERT பாடத்தையும் கற்றுக்கொள்ளுங்கள்',
      'Instead of passive videos or rote memorisation, Pillalu traces where a child is stuck, bridges earlier-class ideas, and lets them touch & experiment with live interactive labs — 100% free, zero ads, works offline.': 'வெறும் வீடியோக்கள் அல்லது மனப்பாடம் செய்வதற்குப் பதிலாக, குழந்தை எங்கே தடுமாறுகிறது என்பதைக் கண்டறிந்து முந்தைய வகுப்பு அடிப்படைகளை இணைத்து நேரடி ஆய்வகங்களில் கற்க உதவுகிறது — 100% இலவசம், விளம்பரங்கள் இல்லை, ஆஃப்லைனில் செயல்படும்.',
      '100% Free Forever': 'எப்போதும் 100% இலவசம்', 'Zero Ads · No PII': 'விளம்பரங்கள் இல்லை · தனிப்பட்ட தரவு இல்லை',
      'Works Offline (PWA)': 'ஆஃப்லைனில் செயல்படும்', '7 Indian Languages': '7 இந்திய மொழிகள்',
      'Continue where you left off': 'விட்ட இடத்திலிருந்து தொடரவும்', 'Resume →': 'தொடரவும் →', 'Dismiss': 'நீக்கு',
      'Choose a Subject': 'பாடத்தைத் தேர்ந்தெடுக்கவும்', 'LIVE · Classes 1–10': 'நேரலை · வகுப்புகள் 1–10', 'Coming Soon': 'விரைவில் வருகிறது',
      'Pillalu Maths': 'பில்லலு கணிதம்', 'Pillalu Science': 'பில்லலு அறிவியல்', 'Pillalu English': 'பில்லலு ஆங்கிலம்', 'Pillalu Social Science': 'பில்லலு சமூக அறிவியல்',
      'Open Maths →': 'கணிதம் திற →', 'Open Science →': 'அறிவியல் திற →',
      'Interactive games, 14 Concept Deep-Dive Sandboxes, Starting-Point Check, 2-Min Gym & NCERT chapters.': 'விளையாட்டுகள், 14 கருத்து ஆய்வகங்கள், தொடக்க சோதனை, 2-நிமிட பயிற்சி & NCERT பாடங்கள்.',
      '16 Live Interactive SVG Virtual Labs across EVS (Cl 1–5), Curiosity (Cl 6–8) & NCERT Science (Cl 9–10).': 'வகுப்பு 1–5 EVS, 6–8 Curiosity & 9–10 NCERT அறிவியலுக்கான 16 நேரடி SVG மெய்நிகர் ஆய்வகங்கள்.',
      'Jump Straight to Your Class (1–10)': 'நேராக உங்கள் வகுப்பிற்குச் செல்லவும் (1–10)',
      'Why Pillalu Works Better Than Video Apps': 'வீடியோ செயலிகளை விட பில்லலு ஏன் சிறந்தது',
      'NCERT Science Books': 'NCERT அறிவியல் புத்தகங்கள்', 'Interactive Labs': 'மெய்நிகர் ஆய்வகங்கள்', 'Chapters': 'அத்தியாயங்கள்',
      'Start Learning': 'கற்றலைத் தொடங்கு', 'Listen': 'கேளுங்கள்', 'Voice': 'குரல்',
      'Check my starting point': 'எனது தொடக்க நிலையை சரிபார்', '2-Min Math Gym': '2-நிமிட கணிதப் பயிற்சி',
      'Concept Sandboxes': 'கருத்து ஆய்வகங்கள்', 'Language': 'மொழி'
    },
    kn: {
      'Maths': 'ಗಣಿತ', 'Science': 'ವಿಜ್ಞಾನ', 'Subject': 'ವಿಷಯ', 'Subjects': 'ವಿಷಯಗಳು', 'Books': 'ಪುಸ್ತಕಗಳು',
      'Home': 'ಮುಖಪುಟ', 'About': 'ನಮ್ಮ ಬಗ್ಗೆ', 'Privacy': 'ಗೌಪ್ಯತೆ', 'Disclaimer': 'ಹಕ್ಕುತ್ಯಾಗ',
      'Free NCERT Bridge Atlas · Classes 1–10': 'ಉಚಿತ NCERT ಬ್ರಿಡ್ಜ್ ಅಟ್ಲಾಸ್ · ತರಗತಿಗಳು 1–10',
      'Pillalu — Learn Every NCERT Subject by Bridging Foundations': 'ಪಿಲ್ಲಲು — ಮೂಲಭೂತ ಅಂಶಗಳನ್ನು ಜೋಡಿಸುತ್ತಾ ಪ್ರತಿ NCERT ವಿಷಯವನ್ನು ಕಲಿಯಿರಿ',
      'Instead of passive videos or rote memorisation, Pillalu traces where a child is stuck, bridges earlier-class ideas, and lets them touch & experiment with live interactive labs — 100% free, zero ads, works offline.': 'ಕೇವಲ ವೀಡಿಯೊಗಳು ಅಥವಾ ಕಂಠಪಾಠದ ಬದಲಿಗೆ, ಮಗು ಎಲ್ಲಿ ನಿಂತಿದೆ ಎಂಬುದನ್ನು ಗುರುತಿಸಿ ಹಿಂದಿನ ತರಗತಿಯ ಮೂಲಭೂತ ಅಂಶಗಳನ್ನು ಜೋಡಿಸಿ ಲೈವ್ ಲ್ಯಾಬ್‌ಗಳಲ್ಲಿ ಪ್ರಯೋಗ ಮಾಡಲು ಅವಕಾಶ ನೀಡುತ್ತದೆ — 100% ಉಚಿತ, ಜಾಹೀರಾತುಗಳಿಲ್ಲ, ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತದೆ.',
      '100% Free Forever': 'ಯಾವಾಗಲೂ 100% ಉಚಿತ', 'Zero Ads · No PII': 'ಜಾಹೀರಾತುಗಳಿಲ್ಲ · ವೈಯಕ್ತಿಕ ಡೇಟಾ ಇಲ್ಲ',
      'Works Offline (PWA)': 'ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತದೆ', '7 Indian Languages': '7 ಭಾರತೀಯ ಭಾಷೆಗಳು',
      'Continue where you left off': 'ನಿಲ್ಲಿಸಿದಲ್ಲಿಂದ ಮುಂದುವರಿಸಿ', 'Resume →': 'ಮುಂದುವರಿಸಿ →', 'Dismiss': 'ತೆಗೆದುಹಾಕಿ',
      'Choose a Subject': 'ವಿಷಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ', 'LIVE · Classes 1–10': 'ಲೈವ್ · ತರಗತಿಗಳು 1–10', 'Coming Soon': 'ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ',
      'Pillalu Maths': 'ಪಿಲ್ಲಲು ಗಣಿತ', 'Pillalu Science': 'ಪಿಲ್ಲಲು ವಿಜ್ಞಾನ', 'Pillalu English': 'ಪಿಲ್ಲಲು ಇಂಗ್ಲಿಷ್', 'Pillalu Social Science': 'ಪಿಲ್ಲಲು ಸಮಾಜ ವಿಜ್ಞಾನ',
      'Open Maths →': 'ಗಣಿತ ತೆರೆಯಿರಿ →', 'Open Science →': 'ವಿಜ್ಞಾನ ತೆರೆಯಿರಿ →',
      'Interactive games, 14 Concept Deep-Dive Sandboxes, Starting-Point Check, 2-Min Gym & NCERT chapters.': 'ಆಟಗಳು, 14 ಕಾನ್ಸೆಪ್ಟ್ ಸ್ಯಾಂಡ್‌ಬಾಕ್ಸ್‌ಗಳು, ಪ್ರಾರಂಭಿಕ ಪರೀಕ್ಷೆ, 2-ನಿಮಿಷದ ಜಿಮ್ & NCERT ಅಧ್ಯಾಯಗಳು.',
      '16 Live Interactive SVG Virtual Labs across EVS (Cl 1–5), Curiosity (Cl 6–8) & NCERT Science (Cl 9–10).': 'ತರಗತಿ 1–5 EVS, 6–8 Curiosity & 9–10 NCERT ವಿಜ್ಞಾನಕ್ಕಾಗಿ 16 ಲೈವ್ SVG ವರ್ಚುವಲ್ ಲ್ಯಾಬ್‌ಗಳು.',
      'Jump Straight to Your Class (1–10)': 'ನೇರವಾಗಿ ನಿಮ್ಮ ತರಗತಿಗೆ ಹೋಗಿ (1–10)',
      'Why Pillalu Works Better Than Video Apps': 'ವೀಡಿಯೊ ಆ್ಯಪ್‌ಗಳಿಗಿಂತ ಪಿಲ್ಲಲು ಏಕೆ ಉತ್ತಮ',
      'NCERT Science Books': 'NCERT ವಿಜ್ಞಾನ ಪುಸ್ತಕಗಳು', 'Interactive Labs': 'ಇಂಟರಾಕ್ಟಿವ್ ಲ್ಯಾಬ್‌ಗಳು', 'Chapters': 'ಅಧ್ಯಾಯಗಳು',
      'Start Learning': 'ಕಲಿಕೆ ಪ್ರಾರಂಭಿಸಿ', 'Listen': 'ಕೇಳಿ', 'Voice': 'ಧ್ವನಿ',
      'Check my starting point': 'ನನ್ನ ಆರಂಭಿಕ ಹಂತ ಪರಿಶೀಲಿಸಿ', '2-Min Math Gym': '2-ನಿಮಿಷದ ಗಣಿತ ಜಿಮ್',
      'Concept Sandboxes': 'ಕಾನ್ಸೆಪ್ಟ್ ಸ್ಯಾಂಡ್‌ಬಾಕ್ಸ್‌ಗಳು', 'Language': 'ಭಾಷೆ'
    },
    ml: {
      'Maths': 'ഗണിതം', 'Science': 'ശാസ്ത്രം', 'Subject': 'വിഷയം', 'Subjects': 'വിഷയങ്ങൾ', 'Books': 'പുസ്തകങ്ങൾ',
      'Home': 'ഹോം', 'About': 'ഞങ്ങളെക്കുറിച്ച്', 'Privacy': 'സ്വകാര്യത', 'Disclaimer': 'നിരാകരണം',
      'Free NCERT Bridge Atlas · Classes 1–10': 'സൗജന്യ NCERT ബ്രിഡ്ജ് അറ്റ്ലസ് · ക്ലാസ്സുകൾ 1–10',
      'Pillalu — Learn Every NCERT Subject by Bridging Foundations': 'പില്ലലു — അടിസ്ഥാനം ഉറപ്പിച്ച് എല്ലാ NCERT വിഷയങ്ങളും പഠിക്കൂ',
      'Instead of passive videos or rote memorisation, Pillalu traces where a child is stuck, bridges earlier-class ideas, and lets them touch & experiment with live interactive labs — 100% free, zero ads, works offline.': 'വീഡിയോകളോ കാണാതെ പഠിക്കലോ അല്ലാതെ, കുട്ടി എവിടെയാണ് കുടുങ്ങിയതെന്ന് കണ്ടെത്തി മുൻ ക്ലാസ്സുകളിലെ അടിസ്ഥാനം ബന്ധിപ്പിച്ച് ലൈവ് ലാബുകളിലൂടെ പരീക്ഷിച്ച് പഠിക്കാം — 100% സൗജന്യം, പരസ്യങ്ങളില്ല, ഓഫ്‌ലൈനായി പ്രവർത്തിക്കും.',
      '100% Free Forever': 'എന്നും 100% സൗജന്യം', 'Zero Ads · No PII': 'പരസ്യങ്ങളില്ല · വ്യക്തിഗത വിവരങ്ങളില്ല',
      'Works Offline (PWA)': 'ഓഫ്‌ലൈനായി പ്രവർത്തിക്കും', '7 Indian Languages': '7 ഇന്ത്യൻ ഭാഷകൾ',
      'Continue where you left off': 'നിർത്തിയ ഇടത്തുനിന്ന് തുടരുക', 'Resume →': 'തുടരുക →', 'Dismiss': 'ഒഴിവാക്കുക',
      'Choose a Subject': 'വിഷയം തിരഞ്ഞെടുക്കുക', 'LIVE · Classes 1–10': 'ലൈവ് · ക്ലാസ്സുകൾ 1–10', 'Coming Soon': 'ഉടൻ വരുന്നു',
      'Pillalu Maths': 'പില്ലലു ഗണിതം', 'Pillalu Science': 'പില്ലലു ശാസ്ത്രം', 'Pillalu English': 'പില്ലലു ഇംഗ്ലീഷ്', 'Pillalu Social Science': 'പില്ലലു സാമൂഹ്യശാസ്ത്രം',
      'Open Maths →': 'ഗണിതം തുറക്കുക →', 'Open Science →': 'ശാസ്ത്രം തുറക്കുക →',
      'Interactive games, 14 Concept Deep-Dive Sandboxes, Starting-Point Check, 2-Min Gym & NCERT chapters.': 'ഗെയിമുകൾ, 14 കോൺസെപ്റ്റ് സാൻഡ്‌ബോക്സുകൾ, തുടക്ക പരിശോധന, 2-മിനിറ്റ് ജിം & NCERT അധ്യായങ്ങൾ.',
      '16 Live Interactive SVG Virtual Labs across EVS (Cl 1–5), Curiosity (Cl 6–8) & NCERT Science (Cl 9–10).': 'ക്ലാസ്സ് 1–5 EVS, 6–8 Curiosity & 9–10 NCERT ശാസ്ത്രത്തിനായി 16 ലൈവ് SVG വെർച്വൽ ലാബുകൾ.',
      'Jump Straight to Your Class (1–10)': 'നേരിട്ട് നിങ്ങളുടെ ക്ലാസ്സിലേക്ക് പോകൂ (1–10)',
      'Why Pillalu Works Better Than Video Apps': 'വീഡിയോ ആപ്പുകളേക്കാൾ പില്ലലു എന്തുകൊണ്ട് മികച്ചത്',
      'NCERT Science Books': 'NCERT ശാസ്ത്ര പുസ്തകങ്ങൾ', 'Interactive Labs': 'വെർച്വൽ ലാബുകൾ', 'Chapters': 'അധ്യായങ്ങൾ',
      'Start Learning': 'പഠനം തുടങ്ങുക', 'Listen': 'കേൾക്കുക', 'Voice': 'ശബ്ദം',
      'Check my starting point': 'എന്റെ തുടക്ക നില പരിശോധിക്കുക', '2-Min Math Gym': '2-മിനിറ്റ് ഗണിത ജിം',
      'Concept Sandboxes': 'കോൺസെപ്റ്റ് സാൻഡ്‌ബോക്സുകൾ', 'Language': 'ഭാഷ'
    },
    mr: {
      'Maths': 'गणित', 'Science': 'विज्ञान', 'Subject': 'विषय', 'Subjects': 'विषय', 'Books': 'पुस्तके',
      'Home': 'मुख्यपृष्ठ', 'About': 'आमच्याबद्दल', 'Privacy': 'गोपनीयता', 'Disclaimer': 'अस्वीकरण',
      'Free NCERT Bridge Atlas · Classes 1–10': 'मोफत NCERT ब्रिज अ‍ॅटलस · इयत्ता 1–10',
      'Pillalu — Learn Every NCERT Subject by Bridging Foundations': 'पिल्ललु — पाया मजबूत करून प्रत्येक NCERT विषय शिका',
      'Instead of passive videos or rote memorisation, Pillalu traces where a child is stuck, bridges earlier-class ideas, and lets them touch & experiment with live interactive labs — 100% free, zero ads, works offline.': 'केवळ व्हिडिओ किंवा पाठांतराऐवजी, मूल कुठे अडकले आहे ते शोधून मागील इयत्तेच्या संकल्पना जोडते आणि लाइव्ह इंटरअ‍ॅक्टिव्ह लॅब्समधून प्रयोगाने शिकवते — 100% मोफत, जाहिराती नाहीत, ऑफलाइन चालते.',
      '100% Free Forever': 'कायमचे 100% मोफत', 'Zero Ads · No PII': 'जाहिराती नाहीत · वैयक्तिक डेटा नाही',
      'Works Offline (PWA)': 'ऑफलाइन चालते', '7 Indian Languages': '7 भारतीय भाषा',
      'Continue where you left off': 'जिथे थांबलात तिथून पुढे सुरू करा', 'Resume →': 'पुढे सुरू करा →', 'Dismiss': 'काढून टाका',
      'Choose a Subject': 'विषय निवडा', 'LIVE · Classes 1–10': 'लाइव्ह · इयत्ता 1–10', 'Coming Soon': 'लवकरच येत आहे',
      'Pillalu Maths': 'पिल्ललु गणित', 'Pillalu Science': 'पिल्ललु विज्ञान', 'Pillalu English': 'पिल्ललु इंग्रजी', 'Pillalu Social Science': 'पिल्ललु सामाजिक शास्त्र',
      'Open Maths →': 'गणित उघडा →', 'Open Science →': 'विज्ञान उघडा →',
      'Interactive games, 14 Concept Deep-Dive Sandboxes, Starting-Point Check, 2-Min Gym & NCERT chapters.': 'खेळ, 14 संकल्पना सँडबॉक्स, सुरुवातीची तपासणी, 2-मिनिटे जिम आणि NCERT धडे.',
      '16 Live Interactive SVG Virtual Labs across EVS (Cl 1–5), Curiosity (Cl 6–8) & NCERT Science (Cl 9–10).': 'इयत्ता 1–5 परिसर अभ्यास, 6–8 कुतूहल आणि 9–10 NCERT विज्ञानासाठी 16 लाइव्ह SVG व्हर्च्युअल लॅब्स.',
      'Jump Straight to Your Class (1–10)': 'थेट तुमच्या इयत्तेवर जा (1–10)',
      'Why Pillalu Works Better Than Video Apps': 'व्हिडिओ अ‍ॅप्सपेक्षा पिल्ललु का उत्तम आहे',
      'NCERT Science Books': 'NCERT विज्ञान पुस्तके', 'Interactive Labs': 'व्हर्च्युअल लॅब्स', 'Chapters': 'धडे',
      'Start Learning': 'शिकणे सुरू करा', 'Listen': 'ऐका', 'Voice': 'आवाज',
      'Check my starting point': 'माझी सुरुवातीची पातळी तपासा', '2-Min Math Gym': '2-मिनिटे गणित जिम',
      'Concept Sandboxes': 'संकल्पना सँडबॉक्स', 'Language': 'भाषा'
    }
  };

  MB.UI_I18N = UI;
  MB.PHRASES = PHRASES;

  /* Dynamic pattern helper for "Class N", "Class N Maths", "Class N Science", "Class N · " */
  function translateDynamic(lang, en) {
    var cw = CLASS_WORD[lang];
    if (!cw || typeof en !== 'string') return null;
    var m = /^Class\s+(\d+)(\s*·\s*)?$/.exec(en);
    if (m) return cw + ' ' + m[1] + (m[2] || '');
    var ms = /^Class\s+(\d+)\s+(Maths|Science)$/.exec(en);
    if (ms) return cw + ' ' + ms[1] + ' ' + ((PHRASES[lang] && PHRASES[lang][ms[2]]) || ms[2]);
    var wb = /^Welcome back,\s*(.+)!$/.exec(en);
    if (wb) {
      var pre = { te: 'తిరిగి స్వాగతం, ', ta: 'மீண்டும் வருக, ', kn: 'ಮರಳಿ ಸ್ವಾಗತ, ', ml: 'തിരികെ സ്വാഗതം, ', mr: 'पुन्हा स्वागत आहे, ' }[lang];
      if (pre) return pre + wb[1] + '!';
    }
    return null;
  }

  /* Universal multi-language translator: MB.T(en, hi) -> en / hi / te / ta / kn / ml / mr */
  MB.T = function (en, hi) {
    var l = MB.lang || 'en';
    if (l === 'en') return en;
    if (l === 'hi') return hi != null ? hi : en;
    var dict = PHRASES[l];
    if (dict && dict[en] != null) return dict[en];
    var dyn = translateDynamic(l, en);
    if (dyn) return dyn;
    return en;
  };

  /* Enhance MB.L(o) so {en, hi} objects also resolve via PHRASES / dynamic patterns for te/ta/kn/ml/mr */
  var origL = MB.L;
  MB.L = function (o) {
    if (o && typeof o === 'object' && !Array.isArray(o)) {
      var l = MB.lang || 'en';
      if (o[l] != null) return o[l];
      if (l !== 'en' && l !== 'hi' && typeof o.en === 'string') {
        var dict = PHRASES[l];
        if (dict && dict[o.en] != null) return dict[o.en];
        var dyn = translateDynamic(l, o.en);
        if (dyn) return dyn;
      }
    }
    return origL(o);
  };

  /* Enhance MB.t(key, vars) so core UI keys resolve in all 7 languages */
  var origT = MB.t;
  MB.t = function (key, vars) {
    var l = MB.lang || 'en';
    if (l !== 'en' && l !== 'hi' && UI[l] && UI[l][key] != null) {
      var str = UI[l][key];
      if (vars) str = str.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
      return str;
    }
    return origT(key, vars);
  };
})();
