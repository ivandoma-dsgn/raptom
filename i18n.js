/* Англійська версія. Застосунок малює все українською, а цей файл перекладає готовий текст на екрані,
   коли вибрано English. Вправи, категорії, стани й цілі беруться з data.js і перекладаються за id. */
window.I18N = (function () {
  /* id: [назва, зона, тиск, темп, напрямок, [кроки], відчуття] */
  const X = {
    'lymph-sweep': ['Lymphatic sweep', 'Jawline and side of the neck', '1/5: barely touching, without stretching the skin', '5–7 smooth strokes, 3 s each', 'CHIN CENTRE → BELOW THE EAR → COLLARBONE', ['Place your fingertips in the hollows above the collarbones. Make 5 very light presses', 'Put your fingers on the centre of the chin. Glide along the jawline to the corner below the ear, 5–7 times', 'From below the ear, glide down the side of the neck to the collarbones, 5–7 times', 'Join it into one move: chin, ear, collarbone. 2–3 times'], 'Gentle warmth; the skin does not drag or turn red. Do not press on the front of the throat. Skip it with a fever or inflamed skin, and stop if it hurts.'],
    'jaw-release': ['Jaw decompression', 'Jaw near the ears', '1/5: fingers only feel the movement, no pressure on the joint', '4–5 slow openings, 5 s each', 'CHIN STRAIGHT DOWN → SLOWLY BACK', ['Touch the hollows in front of your ears with your index fingers. Tongue tip behind the upper teeth, teeth apart', 'Lower the chin straight down by a finger width, tongue stays up. Close slowly. 4–5 times', 'Lower your hands. Lips closed, teeth apart, breathe through the nose'], 'The area near the ears softens and the jaw moves evenly. Pain or uncomfortable clicking: stop at once.'],
    'masseter-pinch': ['Jaw muscle massage', 'Chewing muscles in the cheeks', '2/5: soft, never painful', '8–10 circles, 2–3 s each', 'SMALL CIRCLES ON THE CHEEK → DOWN TO THE JAW CORNER', ['Clench for a moment and find the firm muscle on your cheeks, just above the jaw corner. Relax the teeth', 'With 2–3 fingertips make small circles on the muscle on both sides, 8–10 circles', 'Glide along the muscle from the cheekbone down to the jaw corner, 3–4 times'], 'Pleasant muscle tiredness, warm cheeks. Do not press on the joint in front of the ear. Sharp pain: stop.'],
    'mewing-hold': ['Tongue-to-palate posture', 'Tongue and floor of the mouth', '2/5: soft, no tension in the neck', 'Steady breathing through the nose', 'TONGUE → UP TO THE PALATE', ['Sit tall, chin level. Say "n": the tongue tip lands behind the upper teeth', 'Gently press the whole tongue to the palate. Lips closed, teeth not clenched, breathe through the nose', 'Halve the pressure but keep the tongue up. Relax shoulders and neck'], 'Light work under the chin. It is a relaxation habit; it does not change bone shape. Jaw pain or hard to breathe through the nose: stop.'],
    'cheek-lift': ['Cheek lift', 'Cheeks and cheekbones', '1/5: fingers only touch', '5 times: hold 3 s, rest 2 s', 'MOUTH CORNER → UP TO THE CHEEKBONE', ['Put your index fingers on the cheekbones, below the outer eye corners', 'Smile with closed lips, lifting the mouth corners towards your fingers. Hold 3 s, release. 5 times', 'Lower your hands, relax cheeks and lips, breathe out through the mouth'], 'Light tension under the fingers, eyes do not squint. Cramp or pain: release and stop.'],
    'brow-temple': ['Temple and brow massage', 'Temples and brows', '2/5: soft, even lighter on the temples', '6–8 circles, then 5–7 strokes', 'CIRCLES ON TEMPLES, THEN NOSE BRIDGE → TEMPLE', ['Put 2 fingers on each temple: the soft spot between the brow end and the ear. Make 6–8 slow circles backwards', 'Move your fingers to the bridge of the nose. Glide along the brows to the temples, 5–7 times', 'Rest your fingers on the temples, breathe out slowly and lower your hands'], 'Forehead and eyelids relax. Headache gets stronger or you feel dizzy: stop.'],
    'platysma': ['Front neck stretch', 'Front of the neck', '1/5: palms only hold the skin', '3 times: hold 3 s, rest 2 s', 'FROM THE CHIN → DOWN TO THE COLLARBONES', ['Sit tall. Place your palms on the collarbones and lightly hold the skin', 'Lift your chin just 1–2 cm. Pull the mouth corners down, hold 3 s, release. 3 times', 'Bring the chin level, breathe out and relax the neck'], 'A soft stretch at the front of the neck. Do not throw the head back. Pain or dizziness: stop at once.'],
    'lion-trill': ['Lip trill release', 'Lips and cheeks', 'No pressure', '3–4 exhales, 4 s each', 'EXHALE → THROUGH RELAXED LIPS', ['Part your teeth, relax your lips. Breathe in calmly through the nose', 'As you breathe out, let your lips buzz: "brrr". Inhale and repeat, 3–4 exhales', 'Glide your palms over your cheeks from lips to ears, barely touching. Breathe as usual'], 'A tickle in the lips, the face softens. Dizzy: breathe normally and stop.'],
    'eye-2020': ['20-20-20 eye break', 'Eyes', 'No pressure on the eyes', '1 figure eight in 5–7 s', 'CENTRE → RIGHT → CENTRE → LEFT', ['Look at something about 6 metres away: a window or a tree. Blink calmly', 'Keep your head still. Slowly trace a sideways figure eight with your eyes, 4–5 times', 'Close your eyes and cup warm palms over them. Do not press on the eyelids'], 'Eyes feel moist and sting less. Sharp ache or dizziness: just close your eyes and stop.'],
    'neck-semi': ['Neck half circles', 'Side of the neck', 'No hands: only the weight of the head', 'One slow half circle, 3–4 breaths in the tilt', 'EAR → DOWN TO THE SHOULDER', ['Sit tall, shoulders down. Slowly lower your chin to your chest', 'Roll your head in a half circle to the shoulder, ear above it. Do not lift the shoulder. Hold and breathe', 'Bring your head back to the centre the same way'], 'A soft stretch on the opposite side of the neck. Do not throw the head back. Sharp pain, numb arm or dizziness: stop.'],
    'neck-iso': ['Neck isometric hold', 'Side neck muscles', '2/5: soft, less than half of your strength', 'Press for 10 s, breathe evenly', 'PALM → ← HEAD, NO MOVEMENT', ['Place your palm on the temple on this side. Head straight, elbow out', 'Press your head into the palm and the palm into your head. The head does not move. Breathe', 'Ease off gently and lower your arm'], 'The neck works but stays still. Pain, pressure in the head or dizziness: stop.'],
    'scm-release': ['Trapezius stretch', 'Trapezius and side of the neck', '1/5: only the weight of the hand, do not pull', '3–4 slow breaths, no jerks', 'HEAD → TO THE SHOULDER, OTHER SHOULDER → DOWN', ['Rest the hand of this side on top of your head, fingers above the opposite ear', 'Let the hand weight tilt your ear to the shoulder. Reach the other shoulder to the floor. Hold and breathe', 'Remove your hand. Slowly bring your head to the centre'], 'A long stretch from ear to shoulder. Sharp pain or numbness in the arm: stop.'],
    'shoulder-shrug': ['Shrug and drop', 'Shoulders', 'No hands, about half effort', '4 times: hold 3 s, rest 2 s', 'SHOULDERS TO EARS → FREELY DOWN', ['Lift both shoulders to your ears, hold 3 s. Drop them as you breathe out. 2 times', '2 more times: shoulders up and slightly back, then release', 'Let your arms hang. Relax neck and jaw'], 'After the drop the shoulders feel heavy and warm. Shoulder or neck pain: lift less or stop.'],
    'wrist-forearm': ['Wrist stretch', 'Hands and forearms', '2/5: soft', 'Hold 8 s each, no jerks', 'FINGERS → TOWARDS YOU', ['Stretch your arm forward, palm up. With the other hand draw the fingers down and towards you', 'Turn the palm down. Gently pull the hand towards you', 'Let go and shake out the hand'], 'A stretch along the forearm. Pain in the wrist itself or tingling fingers: stop.'],
    'hand-squeeze': ['Fist and finger squeeze', 'Hands', '3/5: firm, no pain', 'Squeeze 3 s, open 3 s', 'FIST → OPEN PALM', ['Let your arms hang or rest them on your knees', 'Make fists and count to three', 'Spread your fingers wide and count to three'], 'Hands warm up. Joint pain: squeeze more lightly or stop.'],
    'arm-circles': ['Arm circles', 'Shoulders', null, 'One circle in 2–3 s', 'CIRCLES FORWARD → CIRCLES BACK', ['Stand easy. Make big slow forward circles with your arms', 'Change direction: circles back', 'Lower your arms and shake out your shoulders'], 'Warmth in the shoulders, neck stays free. Shoulder pain: make smaller circles or stop.'],
    'box-breath': ['Box breathing', 'Calm and focus', null, '4 seconds for everything', null, ['Sit or stand tall, drop your shoulders, breathe out', 'Inhale 4 s, hold 4 s, exhale 4 s, hold 4 s. Repeat', 'Breathe as usual'], 'Breathing slows and you feel calmer. Dizzy or short of air: breathe as usual.'],
    'physio-sigh': ['Double inhale, long exhale', 'Quick calm down', null, '3 rounds, exhale twice as long as the inhale', null, ['Sit comfortably, relax belly and shoulders', 'Inhale through the nose, then sip a little more. Exhale slowly through the mouth', 'Breathe as usual'], 'Tension drops with the exhale. Dizzy: breathe as usual.'],
    'breath': ['Breathing with arms', 'Chest and shoulders', null, '4 s in, 4 s out', null, ['Stand easy, feet shoulder-width apart', 'Raise your arms out to the sides as you inhale for 4 s, lower as you exhale for 4 s', 'Lower your arms and breathe as usual'], 'The chest opens, breathing is even. Dizzy: lower your arms and rest.'],
    'rib-expand': ['Rib breathing', 'Rib cage', '1/5: palms only feel the movement', '4 s in, 4 s out', null, ['Place your palms on the sides of your lower ribs', 'Breathe in through the nose so the ribs push your palms apart. Breathe out slowly', 'Lower your hands and breathe as usual'], 'Ribs move sideways, shoulders stay low. Dizzy: breathe as usual.'],
    'wall-stand': ['Wall posture hold', 'Whole back', null, null, null, ['Stand with your back to a wall, heels 5–10 cm away', 'Touch the wall with hips, shoulder blades and back of the head. Shoulders down, breathe evenly', 'Step away and keep this posture'], 'A long back, lower back slightly off the wall. Lower back pain: bend your knees or stop.'],
    'chin-tuck': ['Chin tuck', 'Neck and nape', '1/5: fingers only show the direction', '5–6 times: hold 3 s, rest 2 s', null, ['Sit tall, look straight ahead. Touch your chin with two fingers', 'Draw your head straight back without tilting. Hold 3 s, release. 5–6 times', 'Lower your hand, relax the neck'], 'A soft stretch at the nape. Pain or dizziness: stop.'],
    'wall-angel': ['Wall angel', 'Shoulder blades', null, null, null, ['Lean your back on a wall, elbows bent, palms forward', 'Slide your arms up the wall', 'Slowly bring your elbows down'], 'The muscles between the shoulder blades work. Shoulder pain or lower back lifts off: raise your arms less.'],
    'cobra': ['Cobra', 'Front of the body', null, null, null, ['Lie on your front, palms under your shoulders', 'As you inhale lift your chest, hips stay on the floor. Hold and breathe', 'Slowly lower down and relax your back'], 'A stretch in front, long neck. Lower back pain: go lower or stop.'],
    'thoracic-open': ['Chest opener twist', 'Mid back', null, null, null, ['Stand tall, open your arms to the sides', 'Turn chest and arms to this side, hips face forward. Hold and breathe', 'Slowly return to the centre'], 'Movement in the mid back, open chest. Back pain: turn less or stop.'],
    'cat-cow': ['Cat-cow', 'Spine', null, null, null, ['Get on hands and knees: hands under shoulders, knees under hips', 'Inhale, arch your back and look forward', 'Exhale, round your back, chin to chest'], 'A soft wave along the spine. Wrist pain: rest on your fists. Back pain: stop.'],
    'child': ["Child's pose", 'Back and shoulders', null, null, null, ['Kneel and sit back on your heels', 'Reach your arms far forward, forehead to the floor. Breathe into your back', 'Slowly come up, pushing with your hands'], 'The back lengthens with each exhale. Knee pain: add a pillow or stop.'],
    'hip-flexor': ['Lunge hip stretch', 'Front of the hip', null, null, null, ['Put the knee of this side on the floor, other leg bent in front', 'Move your hips forward, back straight, arms up. Hold and breathe', 'Lower your arms and bring your hips back'], 'A stretch at the front of the hip. Knee pain: add padding. Lower back pain: lean less or stop.'],
    'world-great': ['Lunge with rotation', 'Hips, chest, back', null, null, null, ['Take a wide step forward with this leg, palms on the floor', 'Raise the arm of this side to the ceiling and look at it. Breathe', 'Lower the arm back to the floor'], 'Hips, chest and back stretch. Knee or back pain: shorten the step or stop.'],
    'ankle-rock': ['Knee to wall', 'Ankle', null, null, null, ['Face a wall, the foot of this side in front', 'Slowly move your knee to the wall and back, heel on the floor. 3–4 times', 'Straighten your leg'], 'A stretch above the heel. Pain at the front of the foot: stand further away or stop.'],
    'forward-fold': ['Forward fold', 'Back of the legs', null, null, null, ['Feet hip-width apart, soft knees. Slowly fold forward', 'Let arms and head hang freely. Breathe', 'Bend your knees and rise slowly, head last'], 'A stretch at the back of the legs. Dizzy: get up slowly and sit. Back pain: stop.'],
    'tall-reset': ['Stand tall reset', 'Whole back', null, null, null, ['Imagine a string pulling the top of your head up', 'Shoulders down and a little back, chin level. Hold and breathe', 'Release extra tension but stay tall'], 'You grow taller without effort. Lower back pain: bend your knees or stop.'],
    'wall-push': ['Wall push-up', 'Chest and arms', null, null, null, ['Put your palms on a wall at chest height, step back', 'Bend your elbows, chest to the wall', 'Push away and straighten your arms'], 'Chest and arms work, body stays straight. Hard: stand closer. Shoulder or wrist pain: stop.'],
    'bridge': ['Glute bridge', 'Glutes', null, null, null, ['Lie on your back, knees bent, feet near your hips', 'Lift your hips and squeeze your glutes', 'Lower slowly'], 'The glutes work. Lower back pain: lift less or stop.'],
    'calf': ['Calf raises', 'Calves', null, null, null, ['Stand tall, hold a wall if needed', 'Rise onto your toes', 'Slowly lower your heels'], 'The calves work. Cramp or sharp pain: stop and rub the muscle.'],
    'heel-toe-rock': ['Heel-to-toe rocks', 'Feet and calves', null, null, null, ['Stand tall, hold a wall or rail', 'Roll smoothly onto your toes', 'Shift your weight to your heels, toes up'], 'Feet and calves warm up. Losing balance: hold tighter or stop.'],
    'glute-squeeze': ['Glute squeeze', 'Glutes', null, null, null, ['Stand tall, feet shoulder-width apart', 'Squeeze your glutes and count to five', 'Release and count to five'], 'Only the glutes work, breathing is free. Cramp or pain: stop.'],
    'belly-draw': ['Belly draw-in', 'Deep core', null, null, null, ['Stand tall, shoulders down', 'As you exhale gently draw your belly in, count to five', 'Release and inhale freely'], 'Light work deep in the belly. Dizzy or belly pain: stop.'],
    'squat': ['Squat', 'Legs', null, null, null, ['Feet shoulder-width, toes slightly out', 'Hips back and down, as if sitting on a chair', 'Push through your heels and stand up'], 'Thighs and glutes work. Knee pain: squat less deep or stop.'],
    'lunge': ['Reverse lunge', 'Legs and balance', null, null, null, ['Stand tall, hands on your waist', 'Step back with the leg of this side, knee almost to the floor', 'Push off and return'], 'Thighs work, torso stays upright. Knee pain: shorter step. Wobbly: hold a wall.'],
    'pushup': ['Push-up', 'Chest and arms', null, null, null, ['Support on your palms, body straight. Easier: knees on the floor', 'Bend your elbows, chest to the floor', 'Push up and straighten your arms'], 'Chest, arms and core work. Shoulder or wrist pain: stop.'],
    'iso-wall-sit': ['Wall sit', 'Thighs', null, null, null, ['Lean your back on a wall, feet half a metre forward', 'Slide down as if sitting on a chair. Hold and breathe', 'Slowly slide back up'], 'Thighs burn, breathing is even. Knee pain: stay higher or stop.'],
    'bird-dog': ['Bird dog', 'Back and balance', null, null, null, ['Get on hands and knees, flat back', 'Reach the arm of this side forward and the opposite leg back', 'Slowly return hand and knee to the floor'], 'The torso is steady, hips do not rock. Lower back pain: lift less or stop.'],
    'dead-bug': ['Dead bug', 'Deep core', null, null, null, ['Lie on your back, arms and bent knees up, lower back on the floor', 'Lower one arm and the opposite leg', 'Bring them up, then the other pair'], 'The belly works, lower back stays down. It lifts or hurts: lower less or stop.'],
    'plank': ['Forearm plank', 'Whole core', null, null, null, ['Rest on your forearms under the shoulders, legs back', 'Keep a straight line, belly tight. Do not hold your breath', 'Lower your knees and rest'], 'The belly works, neck is free. Lower back sags or hurts: drop to your knees or stop.'],
    'climber': ['Mountain climber', 'Core and pulse', null, null, null, ['Plank on straight arms, hips low', 'One knee to the chest', 'Switch legs, other knee to the chest'], 'Pulse rises, belly works. Hard: slow down. Chest pain or dizziness: stop.'],
    'hollow-hold': ['Hollow hold', 'Abs', null, null, null, ['Lie on your back, arms overhead, press your lower back down', 'Lift shoulders and straight legs. Hold and breathe', 'Slowly lower and relax your belly'], 'The abs work hard. Lower back lifts or hurts: bend your knees or stop.'],
    'slip': ['Boxing slips', 'Torso and legs', null, null, null, ['One leg in front, soft knees, fists by your chin', 'Lean your torso back', 'Lean forward, as if ducking a punch'], 'The whole torso works, eyes forward. Dizzy or back pain: stop.'],
    'jab-cross': ['Air jab-cross', 'Arms and torso', null, null, null, ['One leg in front, fists by your chin', 'Straight punch with the front hand, exhale', 'Straight punch with the back hand, torso turns'], 'Warm shoulders, breathing in rhythm. Do not snap the elbow. Shoulder or elbow pain: stop.'],
    'jack': ['Jumping jack', 'Whole body', null, null, null, ['Jump feet apart, arms up', 'Jump feet together, arms down'], 'The body warms up. Easier: step to the side without jumping. Knee or chest pain: stop.'],
    'knee': ['Knee strike', 'Hips and abs', null, null, null, ['Leg of this side back, fists by your chin', 'Drive the knee up and forward, hips towards it', 'Set the leg back softly'], 'Hips and belly work. Wobbly: hold a wall. Hip or back pain: stop.'],
    'front-kick': ['Front kick', 'Legs and balance', null, null, null, ['Leg of this side back, fists by your chin', 'Lift the knee and extend the leg forward', 'Bend the knee and set the leg back'], 'Smooth move, stable balance. Wobbly: kick lower. Knee or hip pain: stop.'],
    'shadow-combo': ['Shadow boxing', 'Whole body', null, null, null, ['One leg in front, fists by your chin', 'Punch with the front hand', 'Punch with the back hand and lean slightly aside'], 'Warmth all over, moderate pace. Pain or dizziness: stop.'],
    'burpee': ['Burpee', 'Whole body', null, null, null, ['Squat, palms on the floor', 'Jump your legs back into a plank and in again', 'Jump up, arms overhead'], 'Pulse rises fast. Easier: step instead of jumping. Chest pain or dizziness: stop at once.'],
    'high-knees': ['High knees', 'Legs and pulse', null, null, null, ['Run on the spot, knees up to hip height', 'Arms move as in running', 'Land softly on your toes'], 'Fast pulse, rhythmic breathing. Easier: march. Pain or dizziness: stop.'],
    'jump-squat': ['Jump squat', 'Legs', null, null, null, ['Squat softly, back straight', 'Jump up, arms up'], 'Legs are warm, landing is quiet. Easier: squat without jumping. Knee pain: stop.'],
    'speed-punches': ['Speed punches', 'Arms and pulse', null, null, null, ['One leg in front, fists by your chin', 'Punch fast, left and right', 'A short exhale with every punch'], 'Warm shoulders, rising pulse. Shoulder or elbow pain: stop.'],
    'split-jump': ['Split jumps', 'Legs and pulse', null, null, null, ['Lower softly into a lunge', 'Jump and switch legs in the air'], 'Legs are warm, torso steady. Easier: regular lunges. Knee pain: stop.'],
    'boxer-skip': ['Ropeless skipping', 'Calves and pulse', null, null, null, ['Bounce lightly on your toes', 'Turn an imaginary rope with your hands', 'Soft knees, breathe evenly'], 'Lightness and a fast pulse. Shin or chest pain: stop.'],
  };

  /* усе інше: українське → англійське */
  const D = {
    'RAPTOM: раптом час порухатись': 'RAPTOM: time to move',
    'Раптом час порухатись': 'Suddenly, time to move', 'Одна коротка вправа в несподіваний момент дня. Пам’ятати не треба: ми нагадаємо.': 'One short exercise at an unexpected moment. No need to remember: we remind you.',
    'Почати': 'Start', 'У мене вже є акаунт': 'I already have an account', 'Далі': 'Next', 'Назад': 'Back', 'Пропустити': 'Skip', 'Зрозуміло': 'Got it', 'Закрити': 'Close', 'Скасувати': 'Cancel', 'Гаразд': 'OK',
    'Навіщо тобі рух?': 'Why do you want to move?', 'Підберемо вправи під ціль.': 'We pick exercises for your goal.',
    'Як ти зараз?': 'How are you right now?', 'Від цього залежить навантаження. Змінити можна будь-коли.': 'This sets the intensity. You can change it any time.',
    'Це не медична порада. Якщо хворієш або маєш травму, спершу поговори з лікарем.': 'This is not medical advice. If you are ill or injured, talk to a doctor first.',
    'Що надсилати?': 'What should we send?', 'Активні вправи прийдуть, коли зміниш стан на «У нормі».': 'Active exercises arrive once you switch your state to "Doing fine".', 'Обери хоча б одну категорію.': 'Choose at least one category.',
    'Скільки й коли нагадувати?': 'How often and when?', 'Нагадування приходить у випадковий момент і пропонує одну коротку вправу.': 'A reminder arrives at a random moment with one short exercise.', 'Коли можна турбувати?': 'When may we disturb you?',
    'Як тебе звати?': "What's your name?", 'Ім’я збережеться лише на цьому пристрої.': 'Your name stays on this device only.', 'Твоє ім’я': 'Your name',
    'Увійти': 'Log in', 'Створити акаунт': 'Create account', 'Це необов’язково. Дані зберігаються на цьому пристрої.': 'This is optional. Data is stored on this device.',
    'Новий акаунт': 'New account', 'Новий акаунт або вхід': 'New account or log in', 'Пароль': 'Password', 'Я розумію, що вправи не замінюють лікаря.': 'I understand that exercises do not replace a doctor.',
    'Це демонстрація: пароль нікуди не надсилається й не зберігається. Не вводь свій справжній пароль.': 'This is a demo: the password is not sent or saved anywhere. Do not type your real password.',
    'Продовжити': 'Continue', 'Продовжити без акаунта': 'Continue without an account', 'Введи код': 'Enter the code', 'Код з 4 цифр': '4-digit code', 'Підтвердити': 'Confirm', 'Новий код': 'New code', 'Підійдуть будь-які 4 цифри': 'Any 4 digits will do',
    'Введи email у форматі name@mail.com': 'Enter an email like name@mail.com', 'Мінімум 8 символів, літери й цифри': 'At least 8 characters, letters and numbers', 'Підтверди, щоб продовжити': 'Confirm to continue', 'Паролі не збігаються': 'Passwords do not match',
    'Готово. Дані лишаються на цьому пристрої': 'Done. Data stays on this device', 'З поверненням!': 'Welcome back!', 'На цьому пристрої плану ще немає. Налаштуймо його': 'No plan on this device yet. Let’s set it up',
    'План готовий': 'Your plan is ready', 'години нагадувань': 'reminder hours', 'Сповіщення': 'Notifications', 'Нагадування приходять у чат із ботом, як звичайні повідомлення Telegram. Не вимикай звук цього чату.': 'Reminders arrive in the bot chat as normal Telegram messages. Keep this chat unmuted.',
    'Нагадування приходять, поки ця сторінка відкрита.': 'Reminders arrive while this page is open.', 'Дозволити сповіщення': 'Allow notifications',
    'Ми нагадаємо самі': 'We remind you', 'Спершу покажемо, як': 'First we show you how', 'Прочитай кроки без поспіху й натисни «Зрозуміло, почати». Кроки лишаються на екрані, а таймер підкаже, коли переходити далі.': 'Read the steps calmly and tap "Got it, start". The steps stay on screen and the timer tells you when to move on.',
    'Не зараз? Не страшно': 'Not now? No problem', 'Відклади нагадування на зручний час. Пропущений день нічого не обнуляє. Якщо після вправи боляче, скажи нам, і ми її приберемо.': 'Snooze the reminder. A missed day resets nothing. If an exercise hurts, tell us and we remove it.',
    'Доброї ночі': 'Good night', 'Доброго ранку': 'Good morning', 'Добрий день': 'Good afternoon', 'Добрий вечір': 'Good evening', 'Світла тема': 'Light theme', 'Темна тема': 'Dark theme',
    'Наступне нагадування': 'Next reminder', 'Пауза до завтра': 'Paused until tomorrow', 'Сьогодні більше не турбуємо': 'No more reminders today', 'Відкладене нагадування': 'Snoozed reminder', 'Точний момент — сюрприз': 'The exact moment is a surprise', 'На сьогодні нагадувань більше немає': 'No more reminders today',
    'Увімкнути знову': 'Turn back on', 'Пауза на сьогодні': 'Pause for today', 'Зробити зараз': 'Do it now', 'На що фокус': 'Focus',
    'Будь-яка': 'Any', 'Обличчя': 'Face', 'й щелепа': '& jaw', 'Шия й очі': 'Neck & eyes', 'Тіло': 'Body', 'Щелепа': 'Jaw', 'Спина': 'Back', 'Ноги й сила': 'Legs & strength',
    'Усі вправи цієї зони виключено. Повернути їх можна в Налаштуваннях.': 'All exercises in this zone are excluded. Bring them back in Settings.',
    'Почати цю вправу': 'Start this exercise', 'Інша вправа': 'Another one', 'Хочеш більше? Зібрати тренування →': 'Want more? Build a workout →', 'Час руху': 'Time moving',
    'Розділи': 'Sections', 'Головна': 'Home', 'Тренування': 'Workouts', 'Прогрес': 'Progress', 'Ще': 'More',
    'Завершити тренування': 'End workout', 'Підготовка': 'Get ready', 'Не зараз': 'Not now', 'За столом? Потрібна інша вправа →': 'At a desk? Need another exercise →',
    'Вправу виключено, бо після неї було боляче. У нагадуваннях вона не приходить.': 'This exercise is excluded because it hurt. It will not appear in reminders.',
    'Як робити': 'How to do it', 'Повернути вправу': 'Bring it back', 'Зрозуміло, почати': 'Got it, start', 'Тиск': 'Pressure', 'Темп': 'Pace', 'Відчуття та стоп-сигнал': 'What to feel, when to stop',
    'Вийти з вправи': 'Leave exercise', 'Як робити цю вправу': 'How to do this exercise', 'ЛІВА СТОРОНА': 'LEFT SIDE', 'ПРАВА СТОРОНА': 'RIGHT SIDE', 'ДАЛІ ПРАВА СТОРОНА': 'NEXT: RIGHT SIDE',
    'Зміни сторону': 'Switch sides', 'Приготуйся': 'Get set', 'Пауза': 'Pause', 'Повтори все те саме з іншого боку': 'Repeat the same on the other side', 'Зараз почнемо': 'Starting soon', 'Зберігай рівний темп · дихай': 'Keep a steady pace · breathe',
    'Кроки': 'Steps', 'Готово, далі': 'Done, next', 'Почати одразу': 'Start now', 'Завершити': 'Finish', 'Ще трохи: зараховуємо від 10 секунд': 'A bit more: it counts from 10 seconds',
    'Готово': 'Done', 'Як було?': 'How was it?', 'Легко': 'Easy', 'Добре': 'Good', 'Важко': 'Hard', 'Оцінка вправи': 'Rate the exercise',
    'Наступні вправи будуть трохи довшими.': 'Next exercises will be a bit longer.', 'Лишаємо так само.': 'We keep it the same.', 'Наступні вправи будуть коротшими.': 'Next exercises will be shorter.', 'Від відповіді залежить тривалість наступних вправ.': 'Your answer sets the length of the next exercises.',
    'Було боляче': 'It hurt', 'На Головну': 'Back home', 'Тренування завершено': 'Workout complete', 'Яка вправа викликала біль?': 'Which exercise hurt?', 'Ми приберемо її з нагадувань і наборів.': 'We remove it from reminders and sets.',
    'Вправу прибрано.': 'Exercise removed.', 'Увімкнено «Відновлююсь»': '"Recovering" mode is on', 'Вправу повернуто': 'Exercise is back',
    'Зібрати набір': 'Build a set', 'Усі вправи': 'All exercises', 'Розділ': 'Section', 'Категорія': 'Category', 'Категорії': 'Categories', 'Усі': 'All', 'Виключено': 'Excluded',
    'Розім’ятись': 'Warm up', 'Дихання, шия, спина, легка сила. Без поту': 'Breathing, neck, back, light strength. No sweat', 'Спокійно': 'Calm', 'Шия, очі, обличчя й дихання. Тихо й без стрибків': 'Neck, eyes, face and breathing. Quiet, no jumping', 'Активно': 'Active', 'Розтяжка, сила й швидкі рухи. Наприкінці дихання': 'Stretch, strength and fast moves. Breathing at the end',
    'Що хочеш зараз?': 'What do you want now?', 'Тип тренування': 'Workout type', 'Скільки часу?': 'How much time?', 'Скільки часу': 'How much time', 'Що напружене?': 'What feels tense?', 'Що напружене': 'What feels tense', 'Необов’язково. Додамо більше таких вправ': 'Optional. We add more of these',
    'Додати до набору': 'Add to the set', 'Немає вправ для набору': 'No exercises for a set', 'Твій набір': 'Your set', 'Перемішати': 'Shuffle', 'Набір порожній. Натисни «Перемішати».': 'The set is empty. Tap "Shuffle".', 'Інших вправ для заміни немає': 'No other exercises to swap in',
    'Завершити тренування?': 'End the workout?', 'Зроблені вправи збережуться.': 'Completed exercises are saved.', 'Нічого не буде зараховано.': 'Nothing will be counted.', 'Вийти з вправи?': 'Leave the exercise?', 'Зроблені вправи збережуться. Ця не буде зарахована.': 'Completed exercises are saved. This one will not count.', 'Ця вправа не буде зарахована.': 'This exercise will not count.', 'Її не буде зараховано. Можна повернутись будь-коли.': 'It will not count. You can come back any time.', 'Вийти': 'Leave',
    'План до': 'Plan until', 'Пропущений день нічого не обнуляє.': 'A missed day resets nothing.', 'Карта тіла': 'Body map', 'за 7 днів': 'last 7 days', 'За 7 днів': 'Last 7 days', 'Ще не було': 'Not yet',
    'Тут буде видно, яким частинам тіла дісталось уваги.': 'Here you will see which parts of the body got attention.', 'Чому не вийшло': 'Why it did not work', 'Пропущені нагадування': 'Missed reminders', 'Останні вправи': 'Recent exercises', 'Тут з’явиться твоя перша вправа': 'Your first exercise will appear here',
    'Пн': 'Mo', 'Вт': 'Tu', 'Ср': 'We', 'Чт': 'Th', 'Пт': 'Fr', 'Сб': 'Sa', 'Нд': 'Su', 'Вправа': 'Exercise',
    'На людях': 'In public', 'У дорозі': 'On the go', 'Зайнятий': 'Busy', 'Немає сил': 'No energy',
    'Налаштування': 'Settings', 'Без імені': 'No name', 'Без акаунта': 'No account', 'Нагадування': 'Reminders', 'Приходять у чат із ботом. Не вимикай звук цього чату.': 'They arrive in the bot chat. Keep it unmuted.', 'Приходять, поки сторінка відкрита': 'They arrive while the page is open',
    'Нагадувань на день': 'Reminders per day', 'Одне нагадування — одна вправа. Торкнись числа, щоб ввести своє': 'One reminder, one exercise. Tap the number to type your own', 'Найбільше 24 нагадування на день': 'The maximum is 24 reminders a day', 'Одне нагадування — одна вправа': 'One reminder, one exercise', 'У такому вікні прийде не більше одного нагадування на 15 хвилин.': 'In this window you get at most one reminder per 15 minutes.', 'Менше': 'Less', 'Більше': 'More', 'Тривалість вправи': 'Exercise length',
    'Початок': 'From', 'Кінець': 'To', 'Цілодобово': 'All day (24 h)',
    'Вправи': 'Exercises', 'Мій стан': 'My state', 'Що надсилати': 'What to send', 'Моя ціль': 'My goal', 'Не обрано': 'Not chosen', 'Категорії вправ оновляться під неї.': 'Exercise categories update to match it.', 'Ціль змінено': 'Goal changed', 'Лиши хоча б одну категорію': 'Keep at least one category',
    'Виключені вправи': 'Excluded exercises', 'Повернути': 'Restore', 'Порожньо. Тут будуть вправи, після яких було боляче.': 'Empty. Exercises that hurt will be listed here.',
    'Вигляд і звук': 'Look and sound', 'Одразу стартувати з відліком 5 с': 'Start at once with a 5 s countdown', 'Вправа почнеться без екрана «Підготовка»': 'The exercise starts without the "Get ready" screen', 'Звук підказок': 'Sound cues', 'М’який сигнал: старт, новий крок, зміна сторони, кінець': 'A soft tone: start, new step, side switch, end',
    'Тема': 'Theme', 'Як у системі': 'System', 'Світла': 'Light', 'Темна': 'Dark', 'Інше': 'Other', 'Як це працює': 'How it works', 'Короткий гайд із 3 кроків': 'A short 3-step guide', 'Показати нагадування зараз': 'Show a reminder now', 'Стерти всі дані': 'Erase all data',
    'Стерти всі дані?': 'Erase all data?', 'Налаштування, акаунт і прогрес зникнуть із цього пристрою. Повернути їх не можна.': 'Settings, account and progress will be removed from this device. This cannot be undone.', 'Стерти': 'Erase', 'Лишити': 'Keep', 'Дані стерто': 'Data erased',
    'Профіль': 'Profile', 'Дані зберігаються на цьому пристрої': 'Data is stored on this device', 'Ім’я': 'Name', 'Зберегти ім’я': 'Save name', 'Ім’я збережено': 'Name saved', 'Змінити пароль': 'Change password', 'Новий пароль': 'New password', 'Повтори пароль': 'Repeat password', 'Зберегти': 'Save', 'Пароль змінено': 'Password changed', 'Увійти / Створити акаунт': 'Log in / Create account',
    'Вийти з акаунта?': 'Log out?', 'Дані на цьому пристрої залишаться.': 'Data stays on this device.', 'Лишитись': 'Stay', 'Вихід виконано': 'Logged out',
    'Коли нагадати?': 'When should we remind you?', 'Коли нагадати': 'When to remind', 'Нагадати': 'Remind me', '15 хв': '15 min', '1 год': '1 h', 'Ввечері': 'Evening', 'Завтра': 'Tomorrow', 'Свій час': 'Own time', 'Чому? Необов’язково, щоб краще підбирати час': 'Why? Optional, helps pick better times', 'Чому не зараз': 'Why not now',
    'Пізніше': 'Later', 'Нічого страшного. Зробити одну вправу зараз?': 'No worries. Do one exercise now?', 'Інших вправ за столом зараз немає': 'No other desk exercises right now',
    'Нагадування знову ввімкнено': 'Reminders are back on', 'Сповіщення ввімкнено': 'Notifications on', 'Сповіщення вимкнені в налаштуваннях браузера': 'Notifications are blocked in browser settings', 'Цей браузер не підтримує сповіщення': 'This browser does not support notifications', 'Спочатку заверши налаштування': 'Finish the setup first', 'Спершу заверши вправу': 'Finish the exercise first',
    'Панель керування стендом': 'Demo panel', 'Стенд': 'Demo panel', 'Тема: темна': 'Theme: dark', 'Тема: світла': 'Theme: light', 'Тестове нагадування': 'Test reminder', 'Режим стану': 'State', 'Дизайн-система': 'Design system',
    'Вдих': 'Inhale', 'Видих': 'Exhale', 'Затримай': 'Hold', 'Вдих носом': 'Inhale through the nose', 'Ще трохи вдихни': 'A little more', 'Довгий видих': 'Long exhale', 'Вдих, руки вгору': 'Inhale, arms up', 'Видих, руки вниз': 'Exhale, arms down',
  };

  const norm = s => s.replace(/\u2060/g, '').trim();
  const add = (uk, en) => { if (uk && en) D[norm(uk)] = en; };
  const lower = {};

  Object.entries({ face: 'Face & jaw', neck: 'Neck, eyes & shoulders', breath: 'Breathing', stretch: 'Posture & stretch', strength: 'Strength & core', cardio: 'Active / combat' }).forEach(([k, v]) => add(CATS[k], v));
  [['Recovering', 'After illness or a break. Gentle exercises only'], ['Doing fine', 'I feel good. Normal intensity'], ['In shape', 'I train regularly. Can go harder']].forEach(([t, d], i) => { add(STATES[i].t, t); add(STATES[i].d, d); });
  const G = { posture: ['Straight back', 'Slouch less at your desk'], face: ['Relax face and neck', 'Jaw, eyes and neck after screens'], comeback: ['Get back in shape', 'After a break, without rushing'], habit: ['Move every day', 'Little by little, until it is a habit'], energy: ['More energy', 'Active moves and air punches'] };
  GOALS.forEach(g => { add(g.t, G[g.id][0]); add(g.d, G[g.id][1]); });
  EX.forEach(e => {
    const x = X[e.id]; if (!x) return;
    const [n, zone, pressure, tempo, dir, how, feel] = x;
    add(e.n, n); add(e.zone, zone); add(e.pressure, pressure); add(e.tempo, tempo); add(e.dir, dir); add(e.feel, feel);
    e.how.forEach((s, i) => add(s, how[i]));
  });
  Object.keys(D).forEach(k => lower[k.toLowerCase()] = D[k]);

  const CYR = /[\u0400-\u04FF]/;
  const look = s => D[s] || (s === s.toLowerCase() && lower[s] ? lower[s].toLowerCase() : null);
  const days = n => (+n === 1 ? 'day' : 'days'), ex = n => (+n === 1 ? 'exercise' : 'exercises');

  /* рядки з числами й вставками */
  const R = [
    [/^(\d+) с$/, (a) => `${a} s`], [/^(\d+) хв$/, a => `${a} min`], [/^(\d+) хв (\d+) с$/, (a, b) => `${a} min ${b} s`],
    [/^(\d+) з (\d+)$/, (a, b) => `${a} of ${b}`], [/^Сьогодні (\d+) з (\d+)$/, (a, b) => `Today ${a} of ${b}`],
    [/^з (\d+) (?:дня|днів)$/, a => `of ${a} ${days(a)}`], [/^Активних днів: (\d+) з (\d+)$/, (a, b) => `Active days: ${a} of ${b}`],
    [/^(?:Активний день|Активні дні|Активних днів)$/, () => 'Active days'],
    [/^(?:день|дні|днів) руху$/, () => 'days of movement'], [/^(?:нагадування|нагадувань) на день$/, () => 'reminders a day'],
    [/^(?:вправа|вправи|вправ) сьогодні$/, () => 'done today'], [/^(?:вправа|вправи|вправ) зроблено$/, () => 'completed'],
    [/^(\d+) (?:вправа|вправи|вправ), ≈ (.+)$/, (a, b) => `${a} ${ex(a)}, ≈ ${t(b)}`],
    [/^2 сторони$/, () => '2 sides'], [/^для «(.+)»$/, a => `for "${t(a)}"`],
    [/^(Доброї ночі|Доброго ранку|Добрий день|Добрий вечір), (.+)$/, (a, b) => `${t(a)}, ${b}`],
    [/^Між (\S+) і (\S+)$/, (a, b) => `Between ${a} and ${b}`], [/^О (\S+)$/, a => `At ${a}`], [/^Завтра о (\S+)$/, a => `Tomorrow at ${a}`], [/^Завтра з (\S+)$/, a => `Tomorrow from ${a}`],
    [/^День від (\S+) до (\S+), виконано (\d+)$/, (a, b, c) => `Day from ${a} to ${b}, done ${c}`],
    [/^Нагадаємо о (\S+)$/, a => `We remind you at ${a}`], [/^Нагадаємо завтра о (\S+)$/, a => `We remind you tomorrow at ${a}`],
    [/^Щодня між (\S+) і (\S+)\. Нагадувань на день: (\d+)\. Точний час — сюрприз, планувати нічого не треба\.$/, (a, b, c) => `Every day between ${a} and ${b}. Reminders a day: ${c}. The exact time is a surprise, nothing to plan.`],
    [/^Для (.*)\. Це прототип, лист не надсилається: підійдуть будь-які 4 цифри\.$/, a => `For ${a}. This is a prototype, no email is sent: any 4 digits will do.`],
    [/^Ще раз через (\S+)$/, a => `Again in ${a}`],
    [/^Крок (\d+) з (\d+)$/, (a, b) => `Step ${a} of ${b}`], [/^ще (\d+) с$/, a => `${a} s left`], [/^Крок (\d+)\. (.+)$/, (a, b) => `Step ${a}. ${t(b)}`],
    [/^Це навантаження для стану «(.+)»\. Зараз у тебе «(.+)»: почни повільно й зупинись, якщо важко\.$/, (a, b) => `This load is for "${t(a)}". You are in "${t(b)}": start slowly and stop if it is hard.`],
    [/^(.+)\. Зараз у тебе «(.+)», тому рухи м’якші$/, (a, b) => `${t(a)}. You are in "${t(b)}", so moves are gentler`],
    [/^Цього тижня мало: (.+)$/, a => `Little this week: ${t(a)}`], [/^Найбільше чекає: (.+)\.$/, a => `Waiting the most: ${t(a)}.`], [/^Рухались усі частини тіла\. Найменше: (.+)\.$/, a => `Every body part moved. Least: ${t(a)}.`],
    [/^Замінити: (.+)$/, a => `Swap: ${t(a)}`], [/^Прибрати: (.+)$/, a => `Remove: ${t(a)}`], [/^Повернути: (.+)$/, a => `Restore: ${t(a)}`], [/^(.+): раніше$/, a => `${t(a)}: earlier`], [/^(.+): пізніше$/, a => `${t(a)}: later`],
    [/^Пропущено (\d+) (?:нагадування|нагадувань)$/, a => `Missed reminders: ${a}`],
    [/^Час руху: (.+)$/, a => `Time moving: ${t(a)}`], [/^Час руху:$/, () => 'Time moving:'],
    [/^План до (.+)$/, a => `Plan until ${a}`], [/^До (\d.+)$/, a => `Until ${a}`],
    [/^Раптом: (.+)$/, a => `RAPTOM: ${t(a)}`], [/^(.+)\. Почнемо\?$/, a => `${t(a)}. Shall we?`],
    [/^(\d+)\. (.+)$/, (a, b) => `${a}. ${t(b)}`], [/^(.+), (\d+ (?:с|хв))$/, (a, b) => `${t(a)}, ${t(b)}`],
  ];

  function t(src) {
    if (lang !== 'en' || !CYR.test(src)) return src;
    const s = norm(src); let out = look(s);
    if (!out) for (const [re, fn] of R) { const m = s.match(re); if (m) { out = fn(...m.slice(1)); break; } }
    if (!out && s.includes(' · ')) out = s.split(' · ').map(t).join(' · ');
    return out ? src.match(/^\s*/)[0] + out + src.match(/\s*$/)[0] : src;
  }

  const ATTR = ['aria-label', 'placeholder'];
  function walk(n) {
    if (n.nodeType === 3) { if (n.parentElement && n.parentElement.closest('[data-no-i18n]')) return; const v = t(n.data); if (v !== n.data) n.data = v; return; }
    if (n.nodeType !== 1 || n.hasAttribute('data-no-i18n')) return;
    for (const a of ATTR) { const o = n.getAttribute(a); if (o) { const v = t(o); if (v !== o) n.setAttribute(a, v); } }
    for (const c of n.childNodes) walk(c);
  }

  let lang = 'uk';
  new MutationObserver(list => {
    if (lang !== 'en') return;
    for (const m of list) { if (m.type === 'childList') m.addedNodes.forEach(walk); else walk(m.target); }
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });

  return {
    t,
    get lang() { return lang; },
    set(l) {
      lang = l === 'en' ? 'en' : 'uk';
      document.documentElement.lang = lang;
      document.title = lang === 'en' ? 'RAPTOM: time to move' : 'RAPTOM: раптом час порухатись';
    },
  };
})();
window.LOC = () => (I18N.lang === 'en' ? 'en-GB' : 'uk-UA');
