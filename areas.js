/* Body areas: education + 3-movement self-check.
   Each text is [Chinese, English]. Edit freely. */
const AREAS = {
  neck: {
    name: ["頸部", "Neck"],
    problems: [
      ["長時間用電話或電腦引致的頸緊、頸痛", "Stiff, sore neck from long hours on phone or computer"],
      ["瞓捩頸、頸部轉動受限", "Wry neck: waking up unable to turn your head"],
      ["頸痛連手痹或頭痛", "Neck pain with arm tingling or headaches"]
    ],
    tips: [
      ["每 30 分鐘起身，輕輕轉頸、縮下巴", "Every 30 minutes, get up and gently turn your head and tuck your chin"],
      ["螢幕調高至眼睛水平", "Raise your screen to eye level"],
      ["選擇承托得到頸部的枕頭", "Use a pillow that supports your neck"]
    ],
    tests: [
      ["縮下巴", "Chin tuck", "坐直，下巴向後收（似做雙下巴），維持 10 秒。", "Sit tall and draw your chin straight back (a 'double chin'). Hold 10 seconds."],
      ["左右轉頭", "Turn your head", "慢慢向左、向右望過膊頭。", "Slowly look over your left shoulder, then your right."],
      ["耳仔貼膊頭", "Ear to shoulder", "頭側向一邊，耳仔靠近膊頭，兩邊都做。", "Tilt your ear towards your shoulder, both sides."]
    ],
    see: ["頸痛超過 2 星期、轉頭明顯受限，或者有手痹、手無力，建議找物理治療師評估。", "If neck pain lasts over 2 weeks, turning is clearly limited, or your arm feels numb or weak, see a physio."]
  },
  shoulder: {
    name: ["肩膊", "Shoulder"],
    problems: [
      ["舉手痛、夾到痛（肩峰撞擊）", "Pain lifting your arm (shoulder impingement)"],
      ["五十肩／肩周炎：膊頭越來越硬", "Frozen shoulder: the shoulder gets stiffer and stiffer"],
      ["運動或搬重物後膊頭痛", "Shoulder pain after sport or lifting"]
    ],
    tips: [
      ["痛的時候都保持輕度活動，避免完全不動", "Keep the shoulder gently moving even when sore; avoid holding it still"],
      ["拎重物時貼近身體", "Carry heavy things close to your body"],
      ["瞓覺避免壓住痛嗰邊", "Avoid sleeping on the painful side"]
    ],
    tests: [
      ["向前舉手", "Arm overhead", "手伸直，由前面舉高到耳仔旁邊。", "Keep your arm straight and raise it in front of you up beside your ear."],
      ["手放後腰", "Hand behind back", "手放到後腰，慢慢沿脊骨向上推。", "Put your hand behind your lower back and slide it up your spine."],
      ["手放後腦", "Hand behind head", "雙手放後腦，手肘向外打開。", "Put both hands behind your head and open your elbows out."]
    ],
    see: ["膊頭痛超過 2 星期、晚上痛醒，或者舉手越來越困難，建議找物理治療師評估。", "If shoulder pain lasts over 2 weeks, wakes you at night, or lifting your arm keeps getting harder, see a physio."]
  },
  upperback: {
    name: ["上背", "Upper back"],
    problems: [
      ["寒背、上背繃緊", "Rounded upper back and tightness"],
      ["肩胛骨之間痠痛", "Aching between the shoulder blades"],
      ["久坐後上背僵硬", "Stiffness after sitting for long periods"]
    ],
    tips: [
      ["坐時臀部坐到椅背，背部有承托", "Sit right back in your chair so your back is supported"],
      ["每日做幾次擴胸、轉身伸展", "Do chest-opening and twisting stretches a few times a day"],
      ["背囊用兩邊孭帶，平均分重", "Use both straps of your backpack to share the load"]
    ],
    tests: [
      ["坐着轉身", "Seated twist", "坐直，雙手交叉放胸前，向左右轉身。", "Sit tall with arms crossed on your chest and turn to each side."],
      ["靠牆舉手", "Wall arm raise", "背靠牆，雙手伸直向上舉，盡量貼住牆。", "Stand with your back to a wall and raise both arms overhead, keeping them on the wall."],
      ["坐直 1 分鐘", "Sit tall for 1 minute", "唔靠椅背，坐直 1 分鐘。", "Sit upright for 1 minute without leaning back."]
    ],
    see: ["上背痛持續、影響呼吸或睡眠，建議找物理治療師評估。", "If upper back pain keeps coming back or affects your breathing or sleep, see a physio."]
  },
  lowback: {
    name: ["腰背", "Lower back"],
    problems: [
      ["彎腰或搬重物後閃腰", "Sudden back pain after bending or lifting"],
      ["久坐腰痛", "Lower back pain from long sitting"],
      ["腰痛連帶腳痹（坐骨神經痛）", "Back pain with leg tingling (sciatica)"]
    ],
    tips: [
      ["急性腰痛都盡量保持輕度活動，例如散步", "Even with new back pain, keep gently active, such as walking"],
      ["搬重物時屈膝、物件貼身", "Bend your knees and keep objects close when lifting"],
      ["每 30–45 分鐘起身行一行", "Get up and walk every 30–45 minutes"]
    ],
    tests: [
      ["向前彎腰", "Bend forward", "企直，膝頭微曲，慢慢向前彎腰，雙手向腳伸。", "Stand with knees soft and slowly bend forward, reaching towards your feet."],
      ["向後伸腰", "Bend backward", "雙手扶住腰，慢慢向後仰。", "Hands on your hips, slowly lean backwards."],
      ["抱膝", "Knee to chest", "瞓低，雙手抱一隻膝頭向胸口，兩邊都做。", "Lying on your back, hug one knee to your chest, both sides."]
    ],
    see: ["腰痛超過 2 星期、痛楚傳落腳，或者腳痹、腳無力，建議找物理治療師評估。", "If back pain lasts over 2 weeks, spreads down your leg, or your leg feels numb or weak, see a physio."]
  },
  elbow: {
    name: ["手肘", "Elbow"],
    problems: [
      ["網球肘：手肘外側痛，握物會痛", "Tennis elbow: pain on the outside of the elbow when gripping"],
      ["高爾夫球肘：手肘內側痛", "Golfer's elbow: pain on the inside of the elbow"],
      ["重複用力（例如打字、拎鑊）引致痛", "Pain from repeated gripping, typing or lifting"]
    ],
    tips: [
      ["拎重物時手掌向上，減少手肘外側受力", "Lift with your palm facing up to ease the outer elbow"],
      ["工作中間定時休息、放鬆前臂", "Take regular breaks to relax your forearm"],
      ["握力運動要循序漸進", "Build up grip exercises gradually"]
    ],
    tests: [
      ["手掌向下拎水樽", "Lift a bottle palm-down", "手肘伸直，手掌向下，拎起一支裝滿水的水樽。", "With your elbow straight and palm down, lift a full water bottle."],
      ["伸直及屈曲", "Straighten and bend", "手肘完全伸直，再完全屈曲。", "Fully straighten your elbow, then fully bend it."],
      ["撐起身", "Push up from a chair", "坐着，雙手撐椅柄企起身。", "Sitting, push on the armrests to stand up."]
    ],
    see: ["手肘痛超過 2 星期，或者影響日常拎嘢、工作，建議找物理治療師評估。", "If elbow pain lasts over 2 weeks or affects lifting and work, see a physio."]
  },
  wrist: {
    name: ["手腕及手", "Wrist & hand"],
    problems: [
      ["媽媽手：拇指近手腕位置痛", "De Quervain's: pain at the thumb side of the wrist"],
      ["腕管綜合症：手指痹，夜晚更明顯", "Carpal tunnel: tingling fingers, often worse at night"],
      ["跌倒撐地後手腕痛", "Wrist pain after a fall onto your hand"]
    ],
    tips: [
      ["用電話時轉換手勢，避免長時間用拇指", "Switch hands and avoid long thumb use on your phone"],
      ["打字時手腕保持平直", "Keep your wrists straight when typing"],
      ["跌倒後手腕腫痛，應先照 X 光排除骨折", "After a fall with a swollen, painful wrist, get an X-ray to rule out a fracture"]
    ],
    tests: [
      ["握拳及張開", "Fist and open", "用力握拳，再完全張開手指，做 5 次。", "Make a tight fist, then fully spread your fingers. Repeat 5 times."],
      ["合十", "Prayer stretch", "雙手掌合十放胸前，手肘慢慢向下壓。", "Press your palms together in front of your chest and slowly lower your elbows."],
      ["撐手", "Weight through the hand", "手掌按枱面，身體慢慢向前壓。", "Place your palm flat on a table and gently lean your weight onto it."]
    ],
    see: ["手腕痛或手指痹超過 2 星期、握力下降，建議找物理治療師評估。", "If wrist pain or finger tingling lasts over 2 weeks or your grip gets weaker, see a physio."]
  },
  hip: {
    name: ["髖關節及臀部", "Hip & buttock"],
    problems: [
      ["臀部或髖關節外側痛", "Pain at the side of the hip or in the buttock"],
      ["行路、上落樓梯時髖關節痛", "Hip pain when walking or using stairs"],
      ["髖關節僵硬，穿鞋穿襪困難", "Stiff hip making shoes and socks hard"]
    ],
    tips: [
      ["瞓側身時兩膝之間夾枕頭", "When lying on your side, put a pillow between your knees"],
      ["避免長時間蹺腳", "Avoid crossing your legs for long periods"],
      ["做臀部肌肉強化運動", "Strengthen your buttock muscles"]
    ],
    tests: [
      ["企着抬膝", "Standing knee lift", "扶住枱，企直，將膝頭抬向胸口，兩邊都做。", "Holding a table, stand tall and lift one knee towards your chest, both sides."],
      ["單腳企", "Stand on one leg", "扶住枱旁邊，單腳企 10 秒，兩邊都做。", "Next to a table for safety, stand on one leg for 10 seconds, both sides."],
      ["坐着蹺腳", "Seated figure-4", "坐着，將一邊腳踝放上另一邊膝頭。", "Sitting, rest one ankle on the opposite knee."]
    ],
    see: ["髖關節痛超過 2 星期、行路越來越少，或者晚上痛，建議找物理治療師評估。", "If hip pain lasts over 2 weeks, you're walking less, or it hurts at night, see a physio."]
  },
  knee: {
    name: ["膝頭", "Knee"],
    problems: [
      ["上落樓梯或蹲下時膝頭痛", "Knee pain on stairs or when squatting"],
      ["跑步或運動後膝頭痛", "Knee pain after running or sport"],
      ["退化性膝關節炎：膝頭僵硬、腫", "Knee osteoarthritis: stiffness and swelling"]
    ],
    tips: [
      ["強化大腿及臀部肌肉，減少膝頭負擔", "Strengthen your thigh and buttock muscles to ease the knee"],
      ["運動量逐步增加，避免突然加大", "Increase exercise gradually, not suddenly"],
      ["膝頭腫的時候可以冰敷 10–15 分鐘", "Ice a swollen knee for 10–15 minutes"]
    ],
    tests: [
      ["半蹲", "Half squat", "扶住枱，慢慢蹲到一半再企返起身，做 5 次。", "Holding a table, slowly squat halfway down and stand back up. Repeat 5 times."],
      ["上落一級樓梯", "Step up and down", "扶住扶手，上落一級樓梯 5 次，兩邊都做。", "Holding a rail, step up and down one stair 5 times, each leg."],
      ["坐着伸直膝頭", "Straighten the knee", "坐着，將膝頭完全伸直。", "Sitting, fully straighten your knee."]
    ],
    see: ["膝頭痛超過 2 星期、腫脹、有「卡住」或「無力」的感覺，建議找物理治療師評估。", "If knee pain lasts over 2 weeks, or your knee swells, locks or gives way, see a physio."]
  },
  foot: {
    name: ["腳踝及腳", "Ankle & foot"],
    problems: [
      ["扭傷腳踝後反覆扭親", "Repeated ankle sprains"],
      ["足底筋膜炎：朝早落地第一步腳跟痛", "Plantar fasciitis: heel pain with the first steps in the morning"],
      ["跟腱痛", "Achilles tendon pain"]
    ],
    tips: [
      ["扭傷後盡早做平衡訓練，減少再扭親", "After a sprain, start balance training early to prevent re-injury"],
      ["選擇有承托的鞋，避免長時間赤腳", "Wear supportive shoes; avoid long periods barefoot"],
      ["跑步量逐步增加", "Increase running gradually"]
    ],
    tests: [
      ["單腳企", "Stand on one leg", "扶住枱旁邊，單腳企 20 秒，兩邊都做。", "Next to a table for safety, stand on one leg for 20 seconds, both sides."],
      ["踮腳", "Heel raises", "扶住枱，踮高腳 10 次。", "Holding a table, rise up onto your toes 10 times."],
      ["膝頭貼牆", "Knee to wall", "面向牆，一隻腳向前，屈膝向前令膝頭掂牆，腳跟唔離地。", "Facing a wall with one foot forward, bend your knee to touch the wall without lifting your heel."]
    ],
    see: ["腳踝或腳痛超過 2 星期、經常扭親，或者影響行路，建議找物理治療師評估。", "If ankle or foot pain lasts over 2 weeks, you keep spraining it, or it affects walking, see a physio."]
  }
};

const ANSWERS = [
  ["輕鬆做到，無痛", "Easy, no pain"],
  ["有啲緊或無力", "Tight or a bit weak"],
  ["會痛或做唔到", "Painful or can't do it"]
];

const RED_FLAGS = [
  ["大小便失控、下體麻痹", "Loss of bladder or bowel control, or numbness around the groin"],
  ["手腳突然無力或麻痹加劇", "Sudden or worsening weakness or numbness in arms or legs"],
  ["胸痛、氣促", "Chest pain or shortness of breath"],
  ["跌倒或受傷後嚴重腫痛、無法承重", "Severe pain or swelling after a fall or injury, or you can't put weight on it"],
  ["伴隨發燒、不明原因體重下降", "Pain with fever or unexplained weight loss"]
];
