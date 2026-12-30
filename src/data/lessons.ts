import type { Lesson } from '../types';

export const LESSONS: Lesson[] = [
  {
    id: 'sop-startup',
    category: 'sop',
    title: {
      en: 'Safe Startup Sequence',
      si: 'ආරක්ෂිත ආරම්භක පිළිවෙල',
      ta: 'பாதுகாப்பான தொடக்க முறை',
    },
    subtitle: {
      en: 'Start downstream-to-upstream unloaded, then open feed slowly',
      si: 'පිටුපස සිට ඉදිරියට හිස්ව ආරම්භ කර සෙමෙන් වී දමන්න',
      ta: 'பின்புறத்திலிருந்து முன்னால் சுமையின்றி தொடங்கி மெதுவாக நெல் இடவும்',
    },
    durationMin: 3,
    setup: {
      motors: {
        fan: false,
        destoner: false,
        elevators: false,
        husker: false,
        separator: false,
        whitener: false,
        grader: false,
      },
      emergencyStop: false,
      params: {
        paddyMoisturePct: 13.5,
        rollerGapMm: 0.8,
        feedGatePct: 0,
        airSuctionPct: 75,
        whitenerPressurePct: 50,
      },
      viewStyle: 'cutaway',
    },
    steps: [
      {
        id: 'st-fan',
        title: {
          en: 'Start Suction Fan & Grader',
          si: 'වායු පංකාව සහ සුනු වෙන්කරනය අරඹන්න',
          ta: 'காற்று விசிறி & தரம் பிரிப்பானைத் தொடங்கு',
        },
        instruction: {
          en: 'Turn ON the Suction Fan first so dust & cooling air flow before any grain moves.',
          si: 'වී ගලා යාමට පෙර වායු ධාරාව ලැබීමට පළමුව වායු පංකාව ON කරන්න.',
          ta: 'நெல் நகர்வதற்கு முன் காற்று ஓட்டத்திற்கு முதலில் காற்று விசிறியை ON செய்யவும்.',
        },
        hint: {
          en: 'Tap the "Suction Fan" button in the Motor Control panel below.',
          si: 'පහත මෝටර් පාලනයෙන් "වායු පංකාව" තට්ටු කරන්න.',
          ta: 'கீழே உள்ள மோட்டார் கட்டுப்பாட்டில் "காற்று விசிறி" பட்டனைத் தட்டவும்.',
        },
        focusStage: 'grader',
        viewStyle: 'solid',
        check: ({ motors, emergencyStop }) => !emergencyStop && motors.fan,
      },
      {
        id: 'st-whitener',
        title: {
          en: 'Start 15 kW Emery Whitener',
          si: '15 kW වයිටනරය අරඹන්න',
          ta: '15 kW எமரி பாலிஷரைத் தொடங்கு',
        },
        instruction: {
          en: 'Switch ON the Emery Whitener and Rice Grader while empty to avoid high inrush load.',
          si: 'අධික බර නැතිව පළමුව ගල් රෝල වයිටනරය සහ සුනු වෙන්කරනය ON කරන්න.',
          ta: 'அதிக சுமையின்றி காலியாக எமரி பாலிஷர் மற்றும் தரம் பிரிப்பானை ON செய்யவும்.',
        },
        hint: {
          en: 'Enable both "Emery Whitener" and "Rice Grader".',
          si: '"සහල් පොලිෂර්" සහ "සුනු වෙන්කරනය" දෙකම ON කරන්න.',
          ta: '"எமரி பாலிஷர்" மற்றும் "தரம் பிரிப்பான்" இரண்டையும் ON செய்யவும்.',
        },
        focusStage: 'whitener',
        viewStyle: 'cutaway',
        check: ({ motors, emergencyStop }) =>
          !emergencyStop && motors.fan && motors.whitener && motors.grader,
      },
      {
        id: 'st-upstream',
        title: {
          en: 'Start Separator, Husker, Destoner & Elevators',
          si: 'වී වෙන්කරනය, හල්ලරය, ගල් වෙන්කරනය සහ එලිවේටර් අරඹන්න',
          ta: 'பிரிப்பான், உமிநீக்கி, கல் பிரிப்பான் & எலிவேட்டரைத் தொடங்கு',
        },
        instruction: {
          en: 'Now turn ON the remaining upstream motors (or tap Auto Start).',
          si: 'දැන් ඉතිරි සියලු මෝටර් ON කරන්න (හෝ Auto Start ඔබන්න).',
          ta: 'இப்போது மீதமுள்ள அனைத்து மோட்டார்களையும் ON செய்யவும்.',
        },
        hint: {
          en: 'All 7 motors should show green ON indicators.',
          si: 'මෝටර් 7ම කොළ පැහැයෙන් ON වී තිබිය යුතුය.',
          ta: '7 மோட்டார்களும் பச்சை நிறத்தில் ON ஆக இருக்க வேண்டும்.',
        },
        focusStage: 'husker',
        viewStyle: 'cutaway',
        check: ({ telemetry }) => telemetry.allCoreMotorsOn,
      },
      {
        id: 'st-feed',
        title: {
          en: 'Slowly Open Intake Feed Gate',
          si: 'ආදාන ගේට්ටුව සෙමෙන් විවෘත කරන්න',
          ta: 'உள்ளீட்டு கதவை மெதுவாகத் திறக்கவும்',
        },
        instruction: {
          en: 'Once all motors are running steadily, raise Intake Feed Gate to at least 60%.',
          si: 'සියලු මෝටර් ස්ථාවරව ධාවනය වන විට වී ආදාන ගේට්ටුව 60% හෝ ඊට වැඩි කරන්න.',
          ta: 'அனைத்து மோட்டார்களும் சீராக ஓடியதும் உள்ளீட்டு கதவை 60%+ ஆக உயர்த்தவும்.',
        },
        hint: {
          en: 'Drag the "Intake Feed Gate" slider right to 60–85%.',
          si: '"වී ආදාන ගේට්ටුව" ස්ලයිඩරය 60–85% දක්වා ඇදගෙන යන්න.',
          ta: '"உள்ளீட்டு கதவு" ஸ்லைடரை 60–85% வரை நகர்த்தவும்.',
        },
        focusStage: 'intake',
        viewStyle: 'cutaway',
        check: ({ params, telemetry }) => telemetry.allCoreMotorsOn && params.feedGatePct >= 60,
      },
    ],
  },
  {
    id: 'sop-husker',
    category: 'sop',
    title: {
      en: 'Husker Roller Gap Tuning',
      si: 'හල්ලර රබර් රෝල පරතරය සැකසීම',
      ta: 'உமிநீக்கி ரப்பர் ரோல் இடைவெளி',
    },
    subtitle: {
      en: 'Balance high shelling rate (>85%) with low broken rice',
      si: 'වැඩි පොතු ඉවත් වීමක් සහ අඩු සුනු ප්‍රමාණයක් ලබා ගන්න',
      ta: 'அதிக உமி நீக்கம் மற்றும் குறைந்த உடைப்பைப் பெறவும்',
    },
    durationMin: 2,
    setup: {
      motors: {
        fan: true,
        destoner: true,
        elevators: true,
        husker: true,
        separator: true,
        whitener: true,
        grader: true,
      },
      emergencyStop: false,
      params: {
        paddyMoisturePct: 13.5,
        rollerGapMm: 1.4,
        feedGatePct: 75,
        airSuctionPct: 75,
        whitenerPressurePct: 50,
      },
      viewStyle: 'cutaway',
    },
    steps: [
      {
        id: 'hk-inspect',
        title: {
          en: 'Look Inside the Rubber Rollers',
          si: 'රබර් රෝල ඇතුළත පරීක්ෂා කරන්න',
          ta: 'ரப்பர் ரோலர்களின் உட்புறத்தைப் பார்க்கவும்',
        },
        instruction: {
          en: 'Currently the roller gap is too wide (1.4 mm) — watch unhulled paddy looping back! Switch or stay in X-Ray view.',
          si: 'දැනට පරතරය වැඩියි (1.4 mm). නොකෙටුණු වී ආපසු යන හැටි X-Ray මගින් බලන්න.',
          ta: 'தற்போது இடைவெளி அதிகம் (1.4 mm). உமி நீங்காத நெல் திரும்புவதைப் பார்க்கவும்.',
        },
        hint: {
          en: 'Keep X-Ray active and narrow the "Husker Roller Gap" slider to 0.70–0.90 mm.',
          si: '"රබර් රෝල පරතරය" 0.70–0.90 mm අතරට ගෙන එන්න.',
          ta: '"ரப்பர் ரோல் இடைவெளி" ஸ்லைடரை 0.70–0.90 mm ஆகக் குறைக்கவும்.',
        },
        focusStage: 'husker',
        viewStyle: 'cutaway',
        check: ({ params, telemetry }) =>
          params.rollerGapMm >= 0.65 &&
          params.rollerGapMm <= 0.95 &&
          telemetry.huskingRatePct >= 85 &&
          telemetry.brokenRicePct < 2.5,
      },
    ],
  },
  {
    id: 'sop-shutdown',
    category: 'sop',
    title: {
      en: 'Safe Shutdown & Emergency Stop',
      si: 'ආරක්ෂිතව නැවැත්වීම සහ හදිසි නැවතුම',
      ta: 'பாதுகாப்பான நிறுத்தம் & E-Stop',
    },
    subtitle: {
      en: 'Close feed first, let grain clear, then stop cleanly',
      si: 'පළමුව ආදානය වසා, යන්ත්‍රය හිස් වූ පසු නවතන්න',
      ta: 'முதலில் உள்ளீட்டை மூடி, காலியான பின் நிறுத்தவும்',
    },
    durationMin: 2,
    setup: {
      motors: {
        fan: true,
        destoner: true,
        elevators: true,
        husker: true,
        separator: true,
        whitener: true,
        grader: true,
      },
      emergencyStop: false,
      params: {
        paddyMoisturePct: 13.5,
        rollerGapMm: 0.8,
        feedGatePct: 80,
        airSuctionPct: 75,
        whitenerPressurePct: 52,
      },
      viewStyle: 'solid',
    },
    steps: [
      {
        id: 'sd-gate',
        title: {
          en: 'Close Intake Feed Gate First',
          si: 'පළමුව ආදාන ගේට්ටුව වසන්න',
          ta: 'முதலில் உள்ளீட்டு கதவை மூடவும்',
        },
        instruction: {
          en: 'Never shut motors off full of grain. Slide Intake Feed Gate down to 0% first.',
          si: 'යන්ත්‍රය වී වලින් පිරී තිබියදී මෝටර් නවතන්න එපා. ගේට්ටුව 0% කරන්න.',
          ta: 'நெல் இருக்கும்போது மோட்டார்களை நிறுத்தாதீர்கள். கதவை 0% ஆக்கவும்.',
        },
        hint: {
          en: 'Drag "Intake Feed Gate" all the way left to 0%.',
          si: '"වී ආදාන ගේට්ටුව" 0% දක්වා ඇදගෙන යන්න.',
          ta: '"உள்ளீட்டு கதவு" ஸ்லைடரை 0% க்கு நகர்த்தவும்.',
        },
        focusStage: 'intake',
        check: ({ params }) => params.feedGatePct === 0,
      },
      {
        id: 'sd-estop',
        title: {
          en: 'Test the Emergency Stop Button',
          si: 'හදිසි නැවතුම් බොත්තම (E-Stop) පරීක්ෂා කරන්න',
          ta: 'அவசர நிறுத்த பட்டனை (E-Stop) சோதிக்கவும்',
        },
        instruction: {
          en: 'Press the red E-STOP button (in the panel or directly on the 3D console) to verify instant power cutoff.',
          si: 'විදුලිය ක්ෂණිකව කැපී යනවාදැයි බැලීමට රතු E-STOP බොත්තම ඔබන්න.',
          ta: 'மின்சாரம் உடனே துண்டிக்கப்படுவதை உறுதிப்படுத்த சிவப்பு E-STOP பட்டனை அழுத்தவும்.',
        },
        hint: {
          en: 'Tap the red E-STOP button.',
          si: 'රතු E-STOP බොත්තම තට්ටු කරන්න.',
          ta: 'சிவப்பு E-STOP பட்டனைத் தட்டவும்.',
        },
        focusStage: 'whitener',
        check: ({ emergencyStop }) => emergencyStop,
      },
    ],
  },
  {
    id: 'fault-broken',
    category: 'fault',
    title: {
      en: 'Fault: Excessive Broken Rice',
      si: 'දෝෂය: සුනු සහල් අධික වීම',
      ta: 'பழுது: அதிக குருணை அரிசி',
    },
    subtitle: {
      en: 'Diagnose & fix >8% breakage back under 2.5%',
      si: '8% ඉක්මවූ සුනු ප්‍රමාණය 2.5% ට අඩු කරන්න',
      ta: '8% க்கும் அதிகமான உடைப்பை 2.5% க்குக் கீழ் குறைக்கவும்',
    },
    durationMin: 3,
    setup: {
      motors: {
        fan: true,
        destoner: true,
        elevators: true,
        husker: true,
        separator: true,
        whitener: true,
        grader: true,
      },
      emergencyStop: false,
      params: {
        paddyMoisturePct: 12.2,
        rollerGapMm: 0.5,
        feedGatePct: 80,
        airSuctionPct: 55,
        whitenerPressurePct: 92,
      },
      viewStyle: 'cutaway',
    },
    steps: [
      {
        id: 'fb-fix',
        title: {
          en: 'Reduce Compression & Heat',
          si: 'තෙරපුම සහ රස්නය අඩු කරන්න',
          ta: 'அழுத்தம் மற்றும் வெப்பத்தைக் குறைக்கவும்',
        },
        instruction: {
          en: 'The husker rollers are pinched too tight (0.5 mm) and the whitener pressure gate is nearly shut (92%)! Tune them until broken rice drops below 2.5%.',
          si: 'රබර් රෝල තද වැඩියි (0.5 mm), වයිටනර් පීඩනය වැඩියි (92%). සුනු සහල් 2.5% ට අඩු කරන්න.',
          ta: 'ரோலர் இடைவெளி இறுக்கமாகவும் (0.5 mm) அழுத்தம் அதிகமாகவும் (92%) உள்ளது. குருணையை 2.5% க்குக் கீழ் கொண்டு வாருங்கள்.',
        },
        hint: {
          en: 'Open roller gap to ~0.8 mm, lower whitener pressure to 45–60%, and keep air suction ≥70%.',
          si: 'රෝල පරතරය ~0.8 mm, පීඩනය 45–60%, වායු ඇදීම 70%+ කරන්න.',
          ta: 'ரோலர் இடைவெளியை ~0.8 mm, அழுத்தத்தை 45–60%, காற்றை 70%+ ஆக அமைக்கவும்.',
        },
        focusStage: 'whitener',
        viewStyle: 'cutaway',
        check: ({ telemetry }) =>
          telemetry.isRunning &&
          telemetry.brokenRicePct < 2.5 &&
          telemetry.huskingRatePct >= 82,
      },
    ],
  },
  {
    id: 'fault-overload',
    category: 'fault',
    title: {
      en: 'Fault: Whitener Overload & High Amps',
      si: 'දෝෂය: වයිටනර් අධිබර / ඇම්පියර් ඉහළ යාම',
      ta: 'பழுது: பாலிஷர் ஓவர்லோட் / அதிக ஆம்பியர்',
    },
    subtitle: {
      en: 'Prevent screen clogging & hot grain from wet bran',
      si: 'තෙත් කුඩු හිරවීම සහ රත්වීම වළක්වන්න',
      ta: 'ஈரத் தவிடு அடைப்பு & வெப்பத்தைத் தடுக்கவும்',
    },
    durationMin: 3,
    setup: {
      motors: {
        fan: true,
        destoner: true,
        elevators: true,
        husker: true,
        separator: true,
        whitener: true,
        grader: true,
      },
      emergencyStop: false,
      params: {
        paddyMoisturePct: 18.2,
        rollerGapMm: 0.8,
        feedGatePct: 95,
        airSuctionPct: 28,
        whitenerPressurePct: 88,
      },
      viewStyle: 'cutaway',
    },
    steps: [
      {
        id: 'fo-fix',
        title: {
          en: 'Restore Cooling Air & Clear Load',
          si: 'වායු ධාරාව වැඩි කර බර අඩු කරන්න',
          ta: 'குளிர் காற்றை அதிகரித்து சுமையைக் குறைக்கவும்',
        },
        instruction: {
          en: 'Damp paddy (18%) + high feed + low jet-air is overloading the 15 kW whitener! Lower feed & pressure and raise air suction to clear the overload.',
          si: 'තෙත් වී (18%) + වැඩි ආදානය + අඩු වායු ඇදීම නිසා වයිටනරය අධිබර වී ඇත. අධිබර අනතුරු ඇඟවීම ඉවත් කරන්න.',
          ta: 'ஈர நெல் + அதிக உள்ளீடு + குறைந்த காற்று காரணமாக ஓவர்லோட் ஏற்படுகிறது. அதைச் சரிசெய்யவும்.',
        },
        hint: {
          en: 'Raise Air Suction to ≥75%, reduce Feed Gate ≤65%, and lower Whitener Pressure ≤55%.',
          si: 'වායු ඇදීම 75%+, ආදාන ගේට්ටුව 65%-, පීඩනය 55%- කරන්න.',
          ta: 'காற்று 75%+, உள்ளீடு 65%-, அழுத்தம் 55%- ஆக அமைக்கவும்.',
        },
        focusStage: 'whitener',
        viewStyle: 'cutaway',
        check: ({ telemetry }) =>
          telemetry.isRunning && !telemetry.overloaded && !telemetry.clogged && telemetry.grainTempC < 48,
      },
    ],
  },
];
