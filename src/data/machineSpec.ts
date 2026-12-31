import type { ChecklistItem, MotorKey, StageSpec } from '../types';

export const MACHINE_META = {
  model: 'SUPER 1000',
  capacityKgH: 1000,
  powerKw: 24,
  powerHp: 33,
  weightKg: 1350,
  shaftRpm: 1360,
  voltage: '380V / 50Hz',
  phase: '3-Phase AC',
  footprint: '3.5 × 2.8 × 3.3 m',
  optimalMoisture: '12–15%',
  typicalYield: '68–72%',
  targetBroken: '< 2%',
} as const;

export const MOTOR_ORDER_STARTUP: MotorKey[] = [
  'fan',
  'grader',
  'whitener',
  'separator',
  'husker',
  'destoner',
  'elevators',
];

export const MOTOR_META: Record<
  MotorKey,
  { kw: number; label: { en: string; si: string; ta: string } }
> = {
  fan: {
    kw: 2.2,
    label: { en: 'Suction Fan', si: 'වායු පංකාව', ta: 'காற்று விசிறி' },
  },
  destoner: {
    kw: 1.5,
    label: { en: 'Cleaner / Destoner', si: 'ගල් වෙන්කරනය', ta: 'கல் பிரிப்பான்' },
  },
  elevators: {
    kw: 0.75,
    label: { en: 'Bucket Elevators', si: 'එලිවේටර්', ta: 'எலிவேட்டர்' },
  },
  husker: {
    kw: 4.0,
    label: { en: 'Roller Husker', si: 'රබර් රෝල හල්ලරය', ta: 'ரப்பர் ரோல் உமிநீக்கி' },
  },
  separator: {
    kw: 0.75,
    label: { en: 'Paddy Separator', si: 'වී වෙන්කරනය', ta: 'நெல் பிரிப்பான்' },
  },
  whitener: {
    kw: 15.0,
    label: { en: 'Emery Whitener', si: 'සහල් පොලිෂර් (ගල් රෝල)', ta: 'எமரி பாலிஷர்' },
  },
  grader: {
    kw: 0.25,
    label: { en: 'Rice Grader', si: 'සුනු වෙන්කරනය', ta: 'அரிசி தரம் பிரிப்பான்' },
  },
};

export const STAGES: StageSpec[] = [
  {
    id: 'intake',
    number: 1,
    name: {
      en: 'Feed Hopper & Single Elevator',
      si: 'වී පෝෂණ හොපරය සහ එලිවේටරය',
      ta: 'நெல் தொட்டி மற்றும் ஒற்றை எலிவேட்டர்',
    },
    shortName: { en: 'Intake', si: 'ආදානය', ta: 'உள்ளீடு' },
    subModel: 'Bucket Elevator · 0.75 kW',
    powerKw: 0.75,
    rpmLabel: '1.6 m/s belt',
    keyComponent: {
      en: 'Slide gate & belt bucket cups',
      si: 'ස්ලයිඩ් ගේට්ටුව සහ බකට් කෝප්ප',
      ta: 'ஸ்லைடு கதவு மற்றும் வாளி கோப்பைகள்',
    },
    role: {
      en: 'Receives raw paddy and lifts it smoothly into the upper cleaner & destoner tower.',
      si: 'අමු වී භාරගෙන ඉහළ පිරිසිදු කිරීමේ සහ ගල් වෙන්කිරීමේ ටවරයට ඔසවා දමයි.',
      ta: 'நெல்லைப் பெற்று மேல் சுத்திகரிப்பு மற்றும் கல் பிரிப்பு கோபுரத்திற்கு உயர்த்துகிறது.',
    },
    howItWorks: [
      {
        en: 'Keep the intake slide gate closed during startup so the motor starts unloaded.',
        si: 'මෝටරය බර නැතිව ආරම්භ කිරීමට ආරම්භයේදී ආදාන ගේට්ටුව වසා තබන්න.',
        ta: 'மோட்டார் சுமையின்றி தொடங்க தொடக்கத்தில் உள்ளீட்டு கதவை மூடி வைக்கவும்.',
      },
      {
        en: 'Open the gate slowly after all machines reach full speed to feed up to 1000 kg/h evenly.',
        si: 'සියලු යන්ත්‍ර සම්පූර්ණ වේගයට පැමිණි පසු ගේට්ටුව සෙමෙන් විවෘත කරන්න.',
        ta: 'அனைத்து இயந்திரங்களும் முழு வேகத்தை அடைந்த பின் கதவை மெதுவாக திறக்கவும்.',
      },
      {
        en: 'Moving belt cups prevent choking and gently lift grain without cracking hulls.',
        si: 'බකට් කෝප්ප වී කැඩී යාමෙන් තොරව ඉහළට ගෙන යයි.',
        ta: 'வாளி கோப்பைகள் நெல்லை உடைக்காமல் மென்மையாக மேலே உயர்த்துகின்றன.',
      },
    ],
    wearAndMaintenance: [
      {
        en: 'Check elevator belt tension and bucket bolts weekly.',
        si: 'සතිපතා එලිවේටර් බෙල්ට් තදබව සහ බෝල්ට් පරීක්ෂා කරන්න.',
        ta: 'வாரந்தோறும் எலிவேட்டர் பெல்ட் இறுக்கம் மற்றும் போல்ட்களைச் சரிபார்க்கவும்.',
      },
      {
        en: 'Never force wet, clumped paddy into the hopper.',
        si: 'තෙත්, එකට ඇලුණු වී බලහත්කාරයෙන් හොපරයට නොදමන්න.',
        ta: 'ஈரமான, ஒட்டிக்கொண்ட நெல்லை தொட்டியில் கட்டாயமாக போட வேண்டாம்.',
      },
    ],
    cameraPos: [3.9, 2.2, 3.2],
    cameraTarget: [2.15, 0.9, -0.2],
    pinPos: [2.15, 1.5, 0.45],
    explodeOffset: [1.05, 0, -0.2],
  },
  {
    id: 'cleaner',
    number: 2,
    name: {
      en: 'Pre-Cleaner & Suction Destoner',
      si: 'පෙර-පිරිසිදුකරනය සහ ගල් වෙන්කරනය',
      ta: 'முன்-சுத்திகரிப்பான் மற்றும் கல் பிரிப்பான்',
    },
    shortName: { en: 'Destoner', si: 'ගල් වෙන්', ta: 'கல் பிரி' },
    subModel: 'Destoner 50-Series · 1.5 kW',
    powerKw: 1.5,
    rpmLabel: 'Vibrating deck',
    keyComponent: {
      en: 'Dual screen sieve & upward air deck',
      si: 'ද්විත්ව දැල් සීව්ව සහ වායු තට්ටුව',
      ta: 'இரட்டை சல்லடை மற்றும் காற்று தளம்',
    },
    role: {
      en: 'Strips straw, dust, chaff, and heavy stones before grain reaches the rubber husking rollers.',
      si: 'රබර් රෝල වෙත වී යාමට පෙර පිදුරු, දූවිලි, බොල් සහ ගල් කැට ඉවත් කරයි.',
      ta: 'ரப்பர் ரோலர்களை அடையும் முன் வைக்கோல், தூசி, பதர் மற்றும் கற்களை நீக்குகிறது.',
    },
    howItWorks: [
      {
        en: 'Upper rotating/vibrating sieve removes straw, twigs, and large lumps.',
        si: 'ඉහළ දැල පිදුරු, රොඩු සහ විශාල අපද්‍රව්‍ය ඉවත් කරයි.',
        ta: 'மேல் சல்லடை வைக்கோல் மற்றும் பெரிய குப்பைகளை நீக்குகிறது.',
      },
      {
        en: 'Upward suction air floats lighter paddy grains while heavier stones sink onto the ribbed deck and exit the stone chute.',
        si: 'වායු ඇදීමෙන් සැහැල්ලු වී උඩින් පාවී යන අතර බර ගල් කැට ගල් කටින් පිටතට වැටේ.',
        ta: 'மேல்நோக்கிய காற்று இலகுவான நெல்லை உயர்த்தும்; கனமான கற்கள் தனி வழியாக வெளியேறும்.',
      },
      {
        en: 'Removing stones is critical—a single stone can gouge rubber rollers and chip the emery roll.',
        si: 'එක ගල් කැටයකට වුවද රබර් රෝලය සහ ගල් රෝලය හානි කළ හැකිය.',
        ta: 'ஒரு கல் கூட ரப்பர் ரோலரையும் எமரி ரோலரையும் சேதப்படுத்தும்.',
      },
    ],
    wearAndMaintenance: [
      {
        en: 'Empty and inspect the stone discharge chute daily.',
        si: 'දිනපතා ගල් පිටවන නාලය හිස් කර පරීක්ෂා කරන්න.',
        ta: 'தினமும் கல் வெளியேறும் குழாயை காலி செய்து சரிபார்க்கவும்.',
      },
      {
        en: 'Check suction damper so neither stones rise with paddy nor good paddy drops with stones.',
        si: 'වී සමග ගල් නොඑන සහ ගල් සමග හොඳ වී නොයන ලෙස වායු ඩැම්පරය සකසන්න.',
        ta: 'நெல்லுடன் கல் வராமலும், கல்லுடன் நல்ல நெல் போகாமலும் காற்று வால்வைச் சரிசெய்யவும்.',
      },
    ],
    cameraPos: [2.6, 3.6, 3.4],
    cameraTarget: [0.95, 2.35, -0.55],
    pinPos: [1.05, 2.95, 0.25],
    explodeOffset: [0.55, 0.85, -0.6],
  },
  {
    id: 'husker',
    number: 3,
    name: {
      en: 'Rubber-Roller Paddy Husker',
      si: 'රබර් රෝල වී පොතු ඉවත් කරනය',
      ta: 'ரப்பர் ரோல் நெல் உமிநீக்கி',
    },
    shortName: { en: 'Husker', si: 'හල්ලරය', ta: 'உமிநீக்கி' },
    subModel: '6-in Dual Roll · 4.0 kW',
    powerKw: 4.0,
    rpmLabel: 'Diff. speed rolls',
    keyComponent: {
      en: 'Twin Ø222×152 mm rubber rolls & spring',
      si: 'Ø222×152 mm රබර් රෝල යුගලය සහ දුන්න',
      ta: 'Ø222×152 mm ரப்பர் ரோலர்கள் மற்றும் ஸ்பிரிங்',
    },
    role: {
      en: 'Peels the outer husk off paddy using shearing friction between two counter-rotating rubber rollers.',
      si: 'වෙනස් වේගවලින් කැරකෙන රබර් රෝල දෙකක් අතරින් වී යවා පොත්ත (දහයියා) ඉවත් කරයි.',
      ta: 'எதிர் திசையில் வேறுபட்ட வேகத்தில் சுழலும் ரப்பர் ரோலர்கள் மூலம் உமியை நீக்குகிறது.',
    },
    howItWorks: [
      {
        en: 'One roller turns faster than the other, creating gentle shear force that strips husks without crushing grains.',
        si: 'එක් රෝලයක් අනෙකට වඩා වේගයෙන් කැරකෙන නිසා සහල් ඇට නොකැඩී පොත්ත ඉවත් වේ.',
        ta: 'ஒரு ரோலர் வேகமாகச் சுழல்வதால் அரிசி உடையாமல் உமி மட்டுமே பிரிகிறது.',
      },
      {
        en: 'Turn the handwheel to set roller gap (~0.7–0.9 mm): too tight breaks rice; too wide leaves paddy unhulled.',
        si: 'හෑන්ඩ් වීලයෙන් රෝල පරතරය (~0.7–0.9 mm) සකසන්න. තද වැඩිනම් හාල් කැඩේ.',
        ta: 'கைச்சக்கரத்தால் இடைவெளியை (~0.7–0.9 mm) சரிசெய்யவும்; இறுக்கமாக இருந்தால் அரிசி உடையும்.',
      },
      {
        en: 'A suction fan pulls lightweight loose husks out through the husk chute while heavy brown rice & unhulled paddy drop down.',
        si: 'සැහැල්ලු දහයියා වායු ඇදීමෙන් ඉවත් වී, බර නිවුඩු හාල් සහ නොකෙටුණු වී පහළට වැටේ.',
        ta: 'இலகுவான உமியை காற்று இழுத்து வெளியேற்றும்; அரிசி கீழே விழும்.',
      },
    ],
    wearAndMaintenance: [
      {
        en: 'Swap the fast and slow rubber rolls every few days so both wear evenly.',
        si: 'රෝල දෙක සමානව ගෙවීමට දින කිහිපයකට වරක් වේගවත් හා මන්දගාමී රෝල මාරු කරන්න.',
        ta: 'இரு ரோலர்களும் சமமாக தேய சில நாட்களுக்கு ஒருமுறை அவற்றை இடமாற்றவும்.',
      },
      {
        en: 'Always release roller tension when stopping the machine to prevent flat spots.',
        si: 'යන්ත්‍රය නවත්වන විට රබර් රෝලයේ තද ලිහිල් කරන්න.',
        ta: 'இயந்திரத்தை நிறுத்தும் போது ரப்பர் ரோலர் அழுத்தத்தைத் தளர்த்தவும்.',
      },
    ],
    cameraPos: [2.4, 2.15, 4.1],
    cameraTarget: [0.95, 1.45, 0.25],
    pinPos: [0.95, 1.75, 0.72],
    explodeOffset: [0.85, 0.1, 0.55],
  },
  {
    id: 'separator',
    number: 4,
    name: {
      en: 'Gravity Paddy Separator',
      si: 'ගුරුත්වාකර්ෂණ වී වෙන්කරනය',
      ta: 'ஈர்ப்பு நெல் பிரிப்பான்',
    },
    shortName: { en: 'Separator', si: 'වී වෙන්', ta: 'பிரிப்பான்' },
    subModel: 'Oscillating Tray · 0.75 kW',
    powerKw: 0.75,
    rpmLabel: 'Reciprocating tray',
    keyComponent: {
      en: 'Inclined sieve channels & viewing windows',
      si: 'ඇල වූ වෙන්කිරීමේ තට්ටුව සහ වීදුරු කවුළු',
      ta: 'சாய்ந்த தட்டு மற்றும் பார்வை ஜன்னல்கள்',
    },
    role: {
      en: 'Separates smooth, dense brown rice from rough, lighter unhulled paddy so only pure brown rice enters the whitener.',
      si: 'සහල් මෝල (වයිටනරය) වෙත පිරිසිදු නිවුඩු හාල් පමණක් යවා නොකෙටුණු වී නැවත හල්ලරයට හරවයි.',
      ta: 'சுத்தமான கைக்குத்தல் அரிசியை பாலிஷருக்கும், உமி நீங்காத நெல்லை மீண்டும் உமிநீக்கிக்கும் அனுப்புகிறது.',
    },
    howItWorks: [
      {
        en: 'Rapid back-and-forth shaking exploits density and friction differences: smooth brown rice climbs one side while rougher paddy slides to the opposite side.',
        si: 'දෙපැත්තට සෙලවීමෙන් සිනිඳු නිවුඩු හාල් එක් පැත්තකටත්, රළු වී අනෙක් පැත්තටත් වෙන් වේ.',
        ta: 'அதிர்வால் மென்மையான அரிசி ஒருபுறமும், சொரசொரப்பான நெல் மறுபுறமும் பிரியும்.',
      },
      {
        en: 'Unhulled paddy returns automatically via the double elevator into the husker (“re-husking loop”).',
        si: 'නොකෙටුණු වී නැවත එලිවේටරය හරහා හල්ලරයට ගොස් පොතු ඉවත් කර ගනී.',
        ta: 'உமி நீங்காத நெல் மீண்டும் எலிவேட்டர் வழியாக உமிநீக்கிக்கு திரும்பும்.',
      },
      {
        en: 'Check through the clear windows—pure brown rice must contain zero paddy before reaching the emery roll.',
        si: 'වීදුරු කවුළුවලින් බලා වයිටනරයට වී නොයන බවට තහවුරු කර ගන්න.',
        ta: 'ஜன்னல்கள் வழியாக பாலிஷருக்கு நெல் செல்லாமல் இருப்பதை உறுதிப்படுத்தவும்.',
      },
    ],
    wearAndMaintenance: [
      {
        en: 'Keep the tray angle clean of bran buildup and verify divider plates are tight.',
        si: 'තට්ටුවේ කුඩු බැඳීමට ඉඩ නොදී පිරිසිදුව තබා ගන්න.',
        ta: 'தட்டில் தவிடு சேராமல் சுத்தமாக வைத்திருக்கவும்.',
      },
      {
        en: 'If unhulled paddy keeps overflowing, tighten the husker roller gap slightly first.',
        si: 'වී ප්‍රමාණය වැඩි වී උතුරා යන්නේ නම් පළමුව හල්ලරයේ රෝල පරතරය සුළු වශයෙන් තද කරන්න.',
        ta: 'நெல் அதிகம் தேங்கினால் முதலில் உமிநீக்கி ரோலர் இடைவெளியைக் குறைக்கவும்.',
      },
    ],
    cameraPos: [-1.8, 2.55, 3.1],
    cameraTarget: [-0.8, 1.85, 0.2],
    pinPos: [-0.85, 2.2, 0.72],
    explodeOffset: [-0.65, 0.65, 0.45],
  },
  {
    id: 'whitener',
    number: 5,
    name: {
      en: 'Jet-Air Emery Roller Whitener',
      si: 'ජෙට්-වායු ගල් රෝල වයිටනරය',
      ta: 'ஜெட்-காற்று எமரி பாலிஷர்',
    },
    shortName: { en: 'Whitener', si: 'වයිටනරය', ta: 'பாலிஷர்' },
    subModel: 'Emery Roll Ø150×400 · 15 kW',
    powerKw: 15.0,
    rpmLabel: '1360 rpm main shaft',
    keyComponent: {
      en: 'Abrasive emery roll, slotted screen & pressure gate',
      si: 'ගල් රෝලය, දැල් කූඩුව සහ පීඩන ගේට්ටුව',
      ta: 'எமரி ரோலர், சல்லடை மற்றும் அழுத்த கதவு',
    },
    role: {
      en: 'Removes the brown bran layer to produce clean, glossy white rice while jet air keeps grains cool.',
      si: 'වායු ධාරාවෙන් සහල් සිසිල් කරමින් නිවුඩු තට්ටුව ඉවත් කර පිරිසිදු සුදු සහල් නිපදවයි.',
      ta: 'காற்று ஓட்டத்தால் அரிசியைக் குளிர்வித்தபடி தவிட்டினை நீக்கி வெள்ளை அரிசியாக மாற்றுகிறது.',
    },
    howItWorks: [
      {
        en: 'The 15 kW abrasive emery roll spins at ~1360 rpm inside a slotted steel screen, rubbing off the bran layer.',
        si: '15 kW ගල් රෝලය වේගයෙන් කැරකෙමින් දැල් කූඩුව තුළ සහල්වල නිවුඩු ගසා දමයි.',
        ta: '15 kW எமரி ரோலர் துளையிடப்பட்ட சல்லடைக்குள் சுழன்று தவிட்டினை நீக்குகிறது.',
      },
      {
        en: 'High-pressure jet air blows straight through the hollow shaft to cool the grain, lower breakage, and push bran dust through the screen.',
        si: 'අධි-පීඩන වායු ධාරාව සහල් උණුසුම් වීම වළක්වා කුඩු ඉවතට තල්ලු කරයි.',
        ta: 'ஜெட் காற்று அரிசியின் வெப்பத்தைக் குறைத்து தவிடு தூசியை வெளியேற்றுகிறது.',
      },
      {
        en: 'Balance the outlet pressure gate with the red LED ammeter: higher pressure = whiter rice, but more heat, broken grains, and amps.',
        si: 'පීඩන ගේට්ටුව ඇම්පියර් මීටරය බලා සකසන්න: පීඩනය වැඩිනම් සුදු වුණත් රස්නය සහ සුනු වැඩි වේ.',
        ta: 'அழுத்த கதவை ஆம்பியர் மீட்டரை பார்த்து சரிசெய்யவும்: அதிக அழுத்தம் வெப்பத்தையும் உடைப்பையும் அதிகரிக்கும்.',
      },
    ],
    wearAndMaintenance: [
      {
        en: 'Inspect steel bran screens daily for torn slots or blinding (clogging).',
        si: 'දිනපතා සහල් දැල් කූඩුවේ ඉරුම් හෝ කුඩු හිරවීම් පරීක්ෂා කරන්න.',
        ta: 'தினமும் சல்லடையில் கிழிசல் அல்லது அடைப்பு உள்ளதா எனப் பார்க்கவும்.',
      },
      {
        en: 'Check rice-knife clearance (~6 mm) and watch motor amps for steady climbs indicating wet bran.',
        si: 'රයිස් නයිෆ් පරතරය (~6 mm) පරීක්ෂා කර ඇම්පියර් ඉහළ යනවාදැයි බලන්න.',
        ta: 'ரைஸ் கத்தி இடைவெளியை (~6 mm) சரிபார்த்து மோட்டார் ஆம்பியரை கவனிக்கவும்.',
      },
    ],
    cameraPos: [-2.6, 1.35, 3.1],
    cameraTarget: [-0.95, 0.85, 0.2],
    pinPos: [-1.05, 1.05, 0.78],
    explodeOffset: [-0.95, -0.1, 0.55],
  },
  {
    id: 'grader',
    number: 6,
    name: {
      en: 'Rice Grader & Cyclone Bran Collector',
      si: 'සුනු වෙන්කරනය සහ කුඩු සයික්ලෝනය',
      ta: 'தரம் பிரிப்பான் மற்றும் தவிடு சைக்ளோன்',
    },
    shortName: { en: 'Grader', si: 'සුනු/කුඩු', ta: 'தரம்/தவிடு' },
    subModel: 'Sifter 0.25 kW + Fan 2.2 kW',
    powerKw: 2.45,
    rpmLabel: '2800 rpm fan',
    keyComponent: {
      en: 'Broken-rice sieve, cyclone & bran bag',
      si: 'සුනු දැල, සයික්ලෝනය සහ කුඩු මල්ල',
      ta: 'குருணை சல்லடை, சைக்ளோன் மற்றும் பை',
    },
    role: {
      en: 'Separates whole head rice from small broken grains and safely captures flammable fine bran dust.',
      si: 'සම්පූර්ණ සහල් සහ සුනු සහල් වෙන් කර, ගිනි ගැනීමේ අවදානමක් ඇති සියුම් කුඩු සයික්ලෝනයෙන් එකතු කරයි.',
      ta: 'முழு அரிசியை குருணையிலிருந்து பிரித்து, தவிடு தூசியை சைக்ளோனில் பாதுகாப்பாக சேகரிக்கிறது.',
    },
    howItWorks: [
      {
        en: 'Fine perforated screen drops small broken rice into a side sack while clean whole rice exits the main spout.',
        si: 'කුඩා සිදුරු දැලෙන් සුනු සහල් වෙනම මල්ලකට වැටෙන අතර සම්පූර්ණ හාල් ප්‍රධාන කටින් පිටවේ.',
        ta: 'சிறிய துளை சல்லடை குருணை அரிசியை தனி பையில் பிரிக்கும்.',
      },
      {
        en: 'The centrifugal fan pulls fine rice bran into the cyclone chamber where swirling air drops bran into a collector sack.',
        si: 'පංකාවෙන් ඇදගන්නා කුඩු සයික්ලෝනය තුළින් බෑගයට එකතු වේ.',
        ta: 'விசிறி இழுக்கும் தவிடு தூசி சைக்ளோன் வழியாக சேகரிப்பு பையில் சேரும்.',
      },
      {
        en: 'Keep the bran collector emptied regularly—packed dry bran blocks airflow and creates a fire hazard.',
        si: 'කුඩු මල්ල නිතර හිස් කරන්න—කුඩු ගොඩගැසීම ගිනි ගැනීමේ අවදානමකි.',
        ta: 'தவிடு பையை தொடர்ந்து காலி செய்யவும்—தேங்கும் தவிடு தீ அபாயத்தை உருவாக்கும்.',
      },
    ],
    wearAndMaintenance: [
      {
        en: 'Clean the jet fan housing, air sleeves, and cyclone cone at the end of every shift.',
        si: 'සෑම වැඩමුරයක් අවසානයේම පංකාව සහ සයික්ලෝනය පිරිසිදු කරන්න.',
        ta: 'ஒவ்வொரு ஷிப்ட் முடிவிலும் விசிறி மற்றும் சைக்ளோனை சுத்தம் செய்யவும்.',
      },
      {
        en: 'Always wear a dust mask around the bran and husk discharge sacks.',
        si: 'කුඩු සහ දහයියා මලු අසල වැඩ කරන විට සැමවිටම මුහුණු ආවරණයක් (මාස්ක්) පළඳින්න.',
        ta: 'தவிடு மற்றும் உமி பைகளுக்கு அருகில் எப்போதும் முகக்கவசம் அணியவும்.',
      },
    ],
    cameraPos: [-3.9, 2.2, 2.6],
    cameraTarget: [-2.15, 1.4, -0.35],
    pinPos: [-2.35, 1.85, 0.25],
    explodeOffset: [-1.1, 0.15, -0.55],
  },
];

export const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: 'pre-ppe',
    group: 'prestart',
    text: {
      en: 'Put on dust mask, ear protection, and fitted clothing (no loose sleeves near belts).',
      si: 'මුහුණු ආවරණ, කන් ආවරණ සහ තදින් ඇඳෙන ඇඳුම් පළඳින්න (බෙල්ට් අසල ලිහිල් ඇඳුම් එපා).',
      ta: 'முகக்கவசம், காது பாதுகாப்பு மற்றும் இறுக்கமான ஆடை அணியவும்.',
    },
  },
  {
    id: 'pre-voltage',
    group: 'prestart',
    text: {
      en: 'Verify stable 380V / 50Hz 3-phase power supply and working Emergency Stop.',
      si: 'ස්ථාවර 380V / 50Hz තෙකලා විදුලිය සහ හදිසි නැවතුම් බොත්තම (E-Stop) පරීක්ෂා කරන්න.',
      ta: '380V / 50Hz மும்முனை மின்சாரம் மற்றும் அவசர நிறுத்த பட்டனைச் சரிபார்க்கவும்.',
    },
  },
  {
    id: 'pre-gate',
    group: 'prestart',
    text: {
      en: 'Confirm intake feed gate is CLOSED and chambers are clear of foreign metal/stones.',
      si: 'ආදාන ගේට්ටුව වසා ඇති බවත්, යන්ත්‍රය තුළ ගල් හෝ යකඩ කෑලි නොමැති බවත් තහවුරු කරන්න.',
      ta: 'உள்ளீட்டு கதவு மூடியிருப்பதையும் உள்ளே கல்/இரும்பு இல்லாததையும் உறுதிப்படுத்தவும்.',
    },
  },
  {
    id: 'pre-moisture',
    group: 'prestart',
    text: {
      en: 'Check paddy moisture is within 12–15% (avoid wet paddy that clogs the whitener).',
      si: 'වී වල තෙතමනය 12–15% අතර පවතින බව පරීක්ෂා කරන්න.',
      ta: 'நெல்லின் ஈரப்பதம் 12–15% அளவில் இருப்பதை உறுதிசெய்யவும்.',
    },
  },
  {
    id: 'pre-emptyrun',
    group: 'prestart',
    text: {
      en: 'Run the mill empty for 3 minutes to verify motor direction and listen for abnormal noise.',
      si: 'මෝටර් කැරකෙන දිශාව සහ ශබ්දය පරීක්ෂා කිරීමට මිනිත්තු 3ක් හිස්ව ධාවනය කරන්න.',
      ta: 'மோட்டார் திசை மற்றும் சத்தத்தைச் சரிபார்க்க 3 நிமிடம் காலியாக இயக்கவும்.',
    },
  },
  {
    id: 'wk-rolls',
    group: 'weekly',
    text: {
      en: 'Inspect rubber husker rollers for uneven wear; swap fast/slow rollers if needed.',
      si: 'රබර් රෝලවල ගෙවීම පරීක්ෂා කර අවශ්‍ය නම් රෝල දෙක මාරු කරන්න.',
      ta: 'ரப்பர் ரோலர்களின் தேய்மானத்தைப் பார்த்து தேவைப்பட்டால் இடமாற்றவும்.',
    },
  },
  {
    id: 'wk-screen',
    group: 'weekly',
    text: {
      en: 'Inspect whitener steel screen slots for cracks/blinding and rice-knife clearance (~6 mm).',
      si: 'වයිටනර් දැල් කූඩුවේ ඉරුම් සහ රයිස් නයිෆ් පරතරය (~6 mm) පරීක්ෂා කරන්න.',
      ta: 'பாலிஷர் சல்லடை மற்றும் ரைஸ் கத்தி இடைவெளியை (~6 mm) சரிபார்க்கவும்.',
    },
  },
  {
    id: 'wk-bran',
    group: 'weekly',
    text: {
      en: 'Thoroughly clean jet fan, air duct, and cyclone collector to prevent bran fires.',
      si: 'කුඩු ගිනිගැනීම් වැළැක්වීමට පංකාව, වායු නාල සහ සයික්ලෝනය හොඳින් පිරිසිදු කරන්න.',
      ta: 'தீ அபாயத்தைத் தவிர்க்க விசிறி, காற்று குழாய் மற்றும் சைக்ளோனை சுத்தம் செய்யவும்.',
    },
  },
  {
    id: 'wk-belts',
    group: 'weekly',
    text: {
      en: 'Check V-belt tension, pulley alignment, elevator bolts, and grease bearings.',
      si: 'V-බෙල්ට් තදබව, පුලි කෙළින් වීම, එලිවේටර් බෝල්ට් සහ බෙයාරිං ග්‍රීස් පරීක්ෂා කරන්න.',
      ta: 'V-பெல்ட் இறுக்கம், எலிவேட்டர் போல்ட்கள் மற்றும் பேரிங் கிரீஸை சரிபார்க்கவும்.',
    },
  },
];
