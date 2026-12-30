import type { QuizQuestion } from '../types';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-pick-husker',
    kind: '3d-pick',
    targetStage: 'husker',
    prompt: {
      en: 'Tap the Rubber-Roller Paddy Husker on the 3D machine.',
      si: 'ත්‍රිමාණ යන්ත්‍රයේ රබර් රෝල වී පොතු ඉවත් කරනය (Husker) තට්ටු කරන්න.',
      ta: '3D இயந்திரத்தில் ரப்பர் ரோல் நெல் உமிநீக்கியைத் தட்டவும்.',
    },
    explanation: {
      en: 'The white housing with the blue tension spring and adjustment handwheels contains the twin 6-inch rubber rollers that peel husks off paddy.',
      si: 'නිල් දුන්න සහ හෑන්ඩ් වීලය ඇති සුදු කොටස තුළ පොතු ඉවත් කරන රබර් රෝල යුගලය පිහිටා ඇත.',
      ta: 'நீல ஸ்பிரிங் மற்றும் கைச்சக்கரம் உள்ள வெள்ளை பகுதியில் இரட்டை ரப்பர் ரோலர்கள் உள்ளன.',
    },
  },
  {
    id: 'q-pick-separator',
    kind: '3d-pick',
    targetStage: 'separator',
    prompt: {
      en: 'Tap the Gravity Paddy Separator (with viewing windows).',
      si: 'වීදුරු කවුළු ඇති ගුරුත්වාකර්ෂණ වී වෙන්කරනය (Paddy Separator) තට්ටු කරන්න.',
      ta: 'பார்வை ஜன்னல்கள் கொண்ட ஈர்ப்பு நெல் பிரிப்பானைத் தட்டவும்.',
    },
    explanation: {
      en: 'The oscillating inclined tray separates pure brown rice from unhulled paddy, returning unhulled grains back to the husker.',
      si: 'ඇල වූ තට්ටුව පිරිසිදු නිවුඩු හාල් සහ නොකෙටුණු වී වෙන් කරයි.',
      ta: 'சாய்ந்த தட்டு கைக்குத்தல் அரிசியை உமி நீங்காத நெல்லிலிருந்து பிரிக்கிறது.',
    },
  },
  {
    id: 'q-mcq-moisture',
    kind: 'mcq',
    prompt: {
      en: 'What is the ideal paddy moisture range for best yield and low breakage?',
      si: 'වැඩිම අස්වැන්න සහ අඩුම සුනු සහල් සඳහා සුදුසුම වී තෙතමනය කීයද?',
      ta: 'சிறந்த மகசூல் மற்றும் குறைந்த உடைப்புக்கான சரியான நெல் ஈரப்பதம் என்ன?',
    },
    options: [
      { en: '7–9% (very brittle)', si: '7–9% (අධික වියළි)', ta: '7–9% (மிக உலர்)' },
      { en: '12–15% (optimal)', si: '12–15% (සුදුසුම)', ta: '12–15% (சிறந்தது)' },
      { en: '19–22% (damp harvest)', si: '19–22% (තෙත්)', ta: '19–22% (ஈரமானது)' },
    ],
    correctIndex: 1,
    explanation: {
      en: 'At 12–15% moisture, hulls peel cleanly without shattering kernels or clogging the whitener screen with wet bran.',
      si: '12–15% තෙතමනයේදී සහල් නොකැඩී, කුඩු හිර නොවී හොඳින් කෙටේ.',
      ta: '12–15% ஈரப்பதத்தில் அரிசி உடையாமல், சல்லடை அடைபடாமல் சுத்தமாக அரைக்கலாம்.',
    },
  },
  {
    id: 'q-mcq-startup',
    kind: 'mcq',
    prompt: {
      en: 'When starting the mill, when should you open the raw paddy intake feed gate?',
      si: 'මෝල ආරම්භ කරන විට වී ආදාන ගේට්ටුව විවෘත කළ යුත්තේ කවදාද?',
      ta: 'ஆலையைத் தொடங்கும்போது நெல் உள்ளீட்டு கதவை எப்போது திறக்க வேண்டும்?',
    },
    options: [
      {
        en: 'Before switching any motors on',
        si: 'මෝටර් දැමීමට පෙර',
        ta: 'மோட்டார்கள் போடுவதற்கு முன்',
      },
      {
        en: 'Immediately after only the husker starts',
        si: 'හල්ලරය පමණක් දැමූ වහාම',
        ta: 'உமிநீக்கி மட்டும் ஓடிய உடனே',
      },
      {
        en: 'Slowly, after all downstream motors & suction fan run steadily',
        si: 'සියලු මෝටර් සහ පංකාව හොඳින් ක්‍රියාත්මක වූ පසු සෙමෙන්',
        ta: 'அனைத்து மோட்டார்களும் விசிறியும் சீராக ஓடிய பின் மெதுவாக',
      },
    ],
    correctIndex: 2,
    explanation: {
      en: 'Starting downstream-to-upstream unloaded prevents choking the whitener and overloading the 15 kW motor.',
      si: 'පිටුපස සිට ඉදිරියට හිස්ව ආරම්භ කිරීමෙන් යන්ත්‍රය හිරවීම සහ මෝටර් අධිබර වීම වැළකේ.',
      ta: 'அனைத்தும் சுமையின்றி தொடங்கிய பின் நெல் விட்டால் அடைப்பு மற்றும் ஓவர்லோட் தவிர்க்கப்படும்.',
    },
  },
  {
    id: 'q-pick-whitener',
    kind: '3d-pick',
    targetStage: 'whitener',
    prompt: {
      en: 'Tap the Jet-Air Emery Roller Whitener (largest motor: 15 kW).',
      si: 'විශාලම මෝටරය (15 kW) සහිත ජෙට්-වායු ගල් රෝල වයිටනරය තට්ටු කරන්න.',
      ta: 'மிகப்பெரிய மோட்டார் (15 kW) கொண்ட எமரி பாலிஷரைத் தட்டவும்.',
    },
    explanation: {
      en: 'The lower-left teal chamber houses the Ø150×400 mm abrasive emery roller that polishes brown rice into white rice.',
      si: 'පහළ වම්පස ටීල් පැහැති කොටස තුළ සහල් සුදු කරන ගල් රෝලය පිහිටා ඇත.',
      ta: 'கீழ் இடது பச்சைப் பகுதியில் அரிசியை வெள்ளையாக்கும் எமரி ரோலர் உள்ளது.',
    },
  },
  {
    id: 'q-mcq-fire',
    kind: 'mcq',
    prompt: {
      en: 'Why must the cyclone bran collector and jet-air fan be cleaned after every shift?',
      si: 'සෑම වැඩමුරයකටම පසු සයික්ලෝනය සහ පංකාව පිරිසිදු කළ යුත්තේ ඇයි?',
      ta: 'ஒவ்வொரு ஷிப்டுக்கும் பிறகு சைக்ளோன் மற்றும் விசிறியை ஏன் சுத்தம் செய்ய வேண்டும்?',
    },
    options: [
      {
        en: 'Packed dry rice bran restricts airflow and is a serious fire hazard',
        si: 'කුඩු ගොඩගැසීම වායු ධාරාව අවහිර කර ගිනි ගැනීමේ අවදානමක් ඇති කරයි',
        ta: 'சேர்ந்த தவிடு காற்றைத் தடுப்பதுடன் தீ அபாயத்தையும் உருவாக்கும்',
      },
      {
        en: 'It increases the voltage above 380V',
        si: 'එය වෝල්ටීයතාවය 380V ඉක්මවයි',
        ta: 'அது மின்னழுத்தத்தை 380V க்கு மேல் உயர்த்தும்',
      },
      {
        en: 'Only to make the outside paint look shiny',
        si: 'පිටත තීන්ත දිලිසීමට පමණි',
        ta: 'வெளிப்புற வண்ணம் பளபளக்க மட்டுமே',
      },
    ],
    correctIndex: 0,
    explanation: {
      en: 'Accumulated warm rice bran can ignite from friction or sparks and also overheats the whitening chamber.',
      si: 'රත් වූ සහල් කුඩු ඝර්ෂණයෙන් ගිනි ගත හැකි අතර සහල් උෂ්ණත්වයද ඉහළ දමයි.',
      ta: 'சூடான தவிடு உராய்வால் தீப்பிடிக்கலாம் மற்றும் இயந்திரத்தை வெப்பமாக்கும்.',
    },
  },
  {
    id: 'q-mcq-broken',
    kind: 'mcq',
    prompt: {
      en: 'Suddenly broken rice jumps from 2% to 9%. Which two causes should you check first?',
      si: 'හදිසියේම සුනු සහල් 2% සිට 9% දක්වා වැඩි වේ. මුලින්ම පරීක්ෂා කළ යුත්තේ මොනවාද?',
      ta: 'குருணை அரிசி 2%-லிருந்து 9% ஆக உயர்ந்தால் முதலில் எதைச் சரிபார்க்க வேண்டும்?',
    },
    options: [
      {
        en: 'Elevator belt paint and sack color',
        si: 'එලිවේටර් තීන්ත සහ මල්ලේ වර්ණය',
        ta: 'எலிவேட்டர் வண்ணம் மற்றும் பையின் நிறம்',
      },
      {
        en: 'Husker roller gap too tight / whitener pressure gate too high (or overly dry paddy)',
        si: 'රබර් රෝල පරතරය තද වැඩිවීම / වයිටනර් පීඩනය වැඩිවීම (හෝ අධික වියළි වී)',
        ta: 'ரப்பர் ரோல் இடைவெளி இறுக்கம் / பாலிஷர் அழுத்தம் அதிகம் (அல்லது அதிக உலர் நெல்)',
      },
      {
        en: 'Room lighting brightness',
        si: 'කාමරයේ ආලෝකය',
        ta: 'அறை விளக்கு ஒளி',
      },
    ],
    correctIndex: 1,
    explanation: {
      en: 'Excessive mechanical compression (tight roller gap or high discharge pressure) and brittle dry paddy (<11% moisture) are the top causes of broken rice.',
      si: 'අධික තෙරපුම සහ අධික වියළි වී (<11%) සුනු සහල් වැඩිවීමට ප්‍රධාන හේතු වේ.',
      ta: 'அதிக அழுத்தம் மற்றும் அதிக உலர்ந்த நெல் (<11%) குருணை அதிகரிக்க முக்கிய காரணங்கள்.',
    },
  },
];
