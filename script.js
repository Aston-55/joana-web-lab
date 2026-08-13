/* ============================================================
   JOANA: THE TWENTIES — script.js
   A vanilla-JS life-simulator game engine.
   Organized into: DATA (content), STATE, UI HELPERS,
   SCREEN CONTROLLERS, EVENT ENGINE, and BOOT.
   ============================================================ */

(() => {
  'use strict';

  /* ============================================================
     1. CONTENT DATA
     ============================================================ */

  const ERAS = [
    { id: 'soft-girl',      title: 'Soft Girl',       desc: 'Pilates, journaling, herbal tea diplomacy.' },
    { id: 'corporate-girl', title: 'Corporate Girl',   desc: 'Blazers. Calendars. A LinkedIn post pending.' },
    { id: 'future-lawyer',  title: 'Future Lawyer',    desc: 'Citing precedent in casual conversation.' },
    { id: 'sly-fox',        title: 'Sly Fox',          desc: 'Plans within plans. Mysterious for sport.' },
    { id: 'dark-academia',  title: 'Dark Academia',    desc: 'Candlelight, dead poets, oversized cardigans.' },
    { id: 'escape-artist',  title: 'Escape Artist',    desc: 'A bag half-packed at all times, always.' }
  ];

  const MOODS = [
    { id: 'hopeful',    title: 'Hopeful',                   desc: 'Cautiously, suspiciously optimistic.' },
    { id: 'holding-on', title: 'Barely Holding It Together', desc: 'It is fine. Everything is fine.' },
    { id: 'unbothered', title: 'Unbothered',                 desc: 'Nothing can touch you today.' },
    { id: 'becoming',   title: 'Becoming',                   desc: 'A work in progress, loudly.' },
    { id: 'confused',   title: 'What Is Going On',           desc: 'Genuinely. What is happening.' }
  ];

  // Starting stat modifiers per era, to make choice of era feel meaningful.
  const ERA_STAT_BONUS = {
    'soft-girl':      { sanity: 8, romance: 4 },
    'corporate-girl': { career: 10, money: 4, sanity: -4 },
    'future-lawyer':  { career: 8, money: 2, sanity: -6 },
    'sly-fox':        { mce: 10, romance: 2, sanity: 2 },
    'dark-academia':  { adventure: 6, mce: 4, sanity: -2 },
    'escape-artist':  { adventure: 12, career: -4 }
  };

  const MOOD_STAT_BONUS = {
    'hopeful':    { sanity: 6, mce: 2 },
    'holding-on': { sanity: -8, mce: 4 },
    'unbothered': { sanity: 8, romance: -2 },
    'becoming':   { adventure: 4, career: 2 },
    'confused':   { mce: 6, sanity: -4 }
  };

  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  // Daily objectives shown on the dashboard, chosen semi-randomly per day.
  const OBJECTIVES = [
    'Survive the morning. Emotionally.',
    'Look employed. Feel undead.',
    'Text back within the hour. Maybe.',
    'Make one (1) good decision today.',
    'Avoid opening the banking app.',
    'Romanticize a mundane errand.',
    'Do not cry in the group chat. Again.',
    'Manifest something specific for once.',
    'Pretend the plan is going well.',
    'Be the main character, briefly.',
    'Say no to something. Practice.',
    'Buy the flowers. You deserve florals.'
  ];

  /* ---- EVENT POOLS ----
     Each event: { id, type, eyebrow, title, text, choices: [{label, hint, effects, resultText}] }
     effects keys map to stat keys: money, career, romance, sanity, adventure, mce
  */

  const DAILY_EVENTS = [
    {
      id: 'alarm',
      eyebrow: "today's chapter",
      title: 'The Alarm',
      text: 'Your alarm has been ringing for twelve minutes. You have somewhere to be. What do you do?',
      choices: [
        { label: 'Get up immediately', hint: 'Discipline. Briefly.', effects: { career: 3, sanity: -1 },
          result: 'You are up, upright, and deeply unwilling. Career respects it anyway.' },
        { label: 'Five more minutes', hint: 'A negotiation with yourself.', effects: { sanity: 2, career: -2 },
          result: 'You negotiate with the ceiling and lose gracefully. Worth it.' },
        { label: 'Cancel everything and romanticize your life', hint: 'The bold choice.', effects: { adventure: 4, career: -4, mce: 7 },
          result: 'You light a candle at 8:14am and declare the day a "reset." Iconic. Reckless.' }
      ]
    },
    {
      id: 'group-chat',
      eyebrow: "notifications",
      title: 'The Group Chat',
      text: 'Your group chat has 47 unread messages and someone is "just checking in." What do you do?',
      choices: [
        { label: 'Read everything, respond to nothing', hint: 'Classic.', effects: { sanity: 2, romance: -1 },
          result: 'You absorb the chaos silently, like a well-informed ghost.' },
        { label: 'Send seventeen voice notes', hint: 'Efficient, somehow.', effects: { romance: 3, sanity: -2 },
          result: 'Your friends now know more about your week than your therapist.' },
        { label: 'Mute it and disappear for the day', hint: 'Peace, at a cost.', effects: { sanity: 5, romance: -3 },
          result: 'Silence. Glorious, slightly guilty silence.' }
      ]
    },
    {
      id: 'skincare',
      eyebrow: "the ritual",
      title: 'Seven Steps',
      text: 'It is time for your skincare routine, which has grown to seven steps and one unexplained serum. Commit?',
      choices: [
        { label: 'Do all seven steps', hint: 'Devotion.', effects: { sanity: 3, mce: 2 },
          result: 'Your skin glows with the quiet confidence of someone who has their life together. Partially.' },
        { label: 'Do two steps and call it done', hint: 'Efficient self-care.', effects: { sanity: 1 },
          result: 'Water and moisturizer. A minimalist masterpiece.' },
        { label: 'Skip it, watch a video about it instead', hint: 'Research, technically.', effects: { sanity: -2, mce: 1 },
          result: 'You now know eleven skincare theories and have applied none of them.' }
      ]
    },
    {
      id: 'gym-class',
      eyebrow: "the body",
      title: 'The 6am Class',
      text: 'You signed up for a 6am Pilates class three weeks ago, back when you believed in yourself. It starts in 40 minutes.',
      choices: [
        { label: 'Go, suffer, feel superior after', hint: 'Type A energy.', effects: { sanity: 4, career: 1, mce: 2 },
          result: 'You wobble through forty minutes of core work and emerge insufferable in the best way.' },
        { label: 'Cancel and reschedule your whole personality', hint: 'Tomorrow-you problem.', effects: { sanity: 2, career: -1 },
          result: 'You reschedule for "next week" with the confidence of a repeat offender.' },
        { label: 'Go back to sleep, no regrets', hint: 'Honestly, valid.', effects: { sanity: 6, career: -2 },
          result: 'You sleep the sleep of the emotionally honest.' }
      ]
    },
    {
      id: 'unexpected-call',
      eyebrow: "the phone rings",
      title: 'An Actual Phone Call',
      text: 'Your phone is ringing. Not a text. A call. From your mother. At 9am on a Tuesday.',
      choices: [
        { label: 'Answer immediately, brace for impact', hint: '', effects: { sanity: -2, romance: 2 },
          result: 'It was nothing. It is never nothing. You love her anyway.' },
        { label: 'Let it ring, text "in a meeting!"', hint: 'A small lie, for peace.', effects: { sanity: 3, romance: -2 },
          result: 'You are not in a meeting. You are lying on the floor. The system works.' },
        { label: 'Call back later with full emotional preparation', hint: '', effects: { sanity: 1 },
          result: 'You built a small mental fortress before calling. Reasonable, honestly.' }
      ]
    },
    {
      id: 'closet-crisis',
      eyebrow: "the outfit",
      title: 'Nothing To Wear',
      text: 'You own more clothes than several small nations and still have "nothing to wear." Decide fast.',
      choices: [
        { label: 'Wear the reliable outfit', hint: 'Function over drama.', effects: { career: 2, sanity: 1 },
          result: 'The outfit that has never once betrayed you. A quiet hero.' },
        { label: 'Wear the dramatic outfit', hint: 'For no reason at all.', effects: { mce: 5, adventure: 1 },
          result: 'You are objectively overdressed for a Tuesday and it is correct.' },
        { label: 'Try on eleven outfits, wear the first one anyway', hint: 'Tradition.', effects: { sanity: -2, mce: 2 },
          result: 'You are now twenty minutes late and somehow calmer for it.' }
      ]
    },
    {
      id: 'weather-betrayal',
      eyebrow: "outside, apparently",
      title: 'The Weather Lied',
      text: 'The app said sunny. The sky says otherwise. You are already outside.',
      choices: [
        { label: 'Embrace the rain, main-character style', hint: '', effects: { mce: 4, sanity: 2 },
          result: 'You walk slowly in the rain like you are in a film with a modest budget.' },
        { label: 'Sprint for cover, dignity optional', hint: '', effects: { sanity: -1, adventure: 1 },
          result: 'You arrive damp, breathless, and mildly heroic.' },
        { label: 'Complain to a stranger at the bus stop', hint: 'Bonding, sort of.', effects: { romance: 1, sanity: 1 },
          result: 'You and a stranger share a moment of shared meteorological betrayal.' }
      ]
    }
  ];

  const ROMANCE_EVENTS = [
    {
      id: 'hey-stranger',
      eyebrow: 'romantic interlude',
      title: 'Hey Stranger',
      text: '"Hey stranger." A text arrives from a name you have Complicated Feelings about. It is 11:47pm.',
      choices: [
        { label: 'Reply immediately', hint: 'No cool-down period.', effects: { romance: 5, sanity: -3 },
          result: 'You reply in nine seconds flat, dignity be damned. It felt worth it.' },
        { label: 'Wait', hint: 'Strategic. Or just scared.', effects: { romance: 2, mce: 2 },
          result: 'You wait forty-one minutes, which you consider "a normal amount of time."' },
        { label: 'Ignore it', hint: 'A power move.', effects: { sanity: 4, romance: -3 },
          result: 'You put the phone face-down and reclaim your evening. Mostly.' },
        { label: 'Screenshot it and send it to your best friend', hint: 'The correct protocol.', effects: { sanity: 3, romance: 1 },
          result: 'Your best friend responds in all caps within eleven seconds. As is tradition.' }
      ]
    },
    {
      id: 'first-date',
      eyebrow: 'romantic interlude',
      title: 'The First Date',
      text: 'You are on a first date and they just said the wine list "speaks to them." A decision point emerges.',
      choices: [
        { label: 'Lean in, be charming on purpose', hint: '', effects: { romance: 6, sanity: -1 },
          result: 'You deploy your best material. It lands. Astonishing.' },
        { label: 'Be weird and hope it works', hint: 'Bold strategy.', effects: { romance: 3, mce: 3 },
          result: 'You make an unhinged joke about the breadbasket. They laugh. You are shocked.' },
        { label: 'Excuse yourself and text your friends the play-by-play', hint: '', effects: { sanity: 2, romance: -1 },
          result: 'You return from "the bathroom" having sent four updates and a rating out of ten.' }
      ]
    },
    {
      id: 'ex-appears',
      eyebrow: 'romantic interlude',
      title: 'An Ex, Unfortunately',
      text: 'Your ex is at this event. They look good. They are walking over. This is happening now.',
      choices: [
        { label: 'Be devastatingly polite', hint: 'Icy elegance.', effects: { mce: 4, sanity: -2 },
          result: 'You are so composed it is almost concerning. They seem rattled. Good.' },
        { label: 'Leave immediately, no goodbyes', hint: 'The tactical retreat.', effects: { sanity: 3, adventure: 1 },
          result: 'You vanish like a rumor. Nobody saw you leave. You barely saw yourself leave.' },
        { label: 'Have an actual honest conversation', hint: 'Growth, apparently.', effects: { sanity: 5, romance: 2 },
          result: 'You talk for ten minutes and feel, unexpectedly, fine. Character development strikes again.' }
      ]
    },
    {
      id: 'situationship',
      eyebrow: 'romantic interlude',
      title: 'Define The Relationship',
      text: 'Three months in, and the term "situationship" has been used out loud. By them. Casually.',
      choices: [
        { label: 'Ask directly what this is', hint: 'Terrifying. Necessary.', effects: { sanity: -3, romance: 4 },
          result: 'You ask. The conversation is awkward, honest, and slightly clarifying.' },
        { label: 'Let it stay undefined a little longer', hint: 'Peaceful denial.', effects: { sanity: 3, romance: -2 },
          result: 'Ambiguity: uncomfortable, but roomy.' },
        { label: 'Downgrade to "just friends" preemptively', hint: 'Self-protection.', effects: { sanity: 4, romance: -5 },
          result: 'You get there first. It stings a little less that way. Maybe.' }
      ]
    },
    {
      id: 'dating-app',
      eyebrow: 'romantic interlude',
      title: 'The App, Again',
      text: 'You reopen the dating app "just to look." Three hours vanish. A message says: "so what are you looking for?"',
      choices: [
        { label: 'Answer honestly', hint: 'Vulnerable, on a Tuesday.', effects: { romance: 3, sanity: -1 },
          result: 'You type something true instead of something clever. It feels strange. It feels fine.' },
        { label: 'Answer with a joke', hint: 'Deflection, but funny.', effects: { mce: 3, romance: 1 },
          result: 'They send back three laughing emojis. A promising, low-stakes start.' },
        { label: 'Delete the app for the fourth time this year', hint: '', effects: { sanity: 4, romance: -2 },
          result: 'The app is deleted. You will reinstall it in nine days. You both know this.' }
      ]
    }
  ];

  const CAREER_EVENTS = [
    {
      id: 'the-meeting',
      eyebrow: 'career chapter',
      title: 'A Meeting That Could Have Been An Email',
      text: 'You are in a meeting that has already run nineteen minutes past its stated purpose. Someone says "just to circle back."',
      choices: [
        { label: 'Speak up with a sharp point', hint: 'Visibility.', effects: { career: 5, sanity: -2 },
          result: 'You say one crisp, useful sentence. The room recalibrates around you slightly.' },
        { label: 'Say nothing, take excellent notes', hint: 'The long game.', effects: { sanity: 3, career: 1 },
          result: 'You emerge with immaculate notes and zero regrets about staying quiet.' },
        { label: 'Doodle stars in the margin, mentally leave', hint: '', effects: { sanity: 4, career: -2 },
          result: 'You are present in body only. The stars in your notebook are, frankly, excellent.' }
      ]
    },
    {
      id: 'promotion-rumor',
      eyebrow: 'career chapter',
      title: 'The Promotion Rumor',
      text: 'A coworker hints there might be a promotion opening up. They are not supposed to know this. You are not supposed to know they know.',
      choices: [
        { label: 'Advocate for yourself, directly', hint: 'Uncomfortable, effective.', effects: { career: 7, sanity: -3 },
          result: 'You ask your manager directly for the opportunity. Your hands shake. Your voice does not.' },
        { label: 'Quietly do excellent work and wait', hint: 'The patient strategy.', effects: { career: 3, sanity: 2 },
          result: 'You keep your head down and your output impeccable. It is noticed, eventually.' },
        { label: 'Panic-update your résumé instead', hint: 'A backup plan.', effects: { career: 1, adventure: 2 },
          result: 'You update your résumé at 1am "just in case." Healthy? Unclear. Done? Yes.' }
      ]
    },
    {
      id: 'difficult-email',
      eyebrow: 'career chapter',
      title: 'The Email That Needs Writing',
      text: 'You need to send a difficult email. The cursor blinks. The stakes feel enormous and are probably medium.',
      choices: [
        { label: 'Write it warm but firm', hint: 'The diplomat.', effects: { career: 4, sanity: 1 },
          result: 'You strike the tone perfectly on the third draft. Send. Exhale.' },
        { label: 'Draft it, sleep on it, send tomorrow', hint: '', effects: { sanity: 3, career: 1 },
          result: 'A wise delay. Tomorrow-you will thank tonight-you, probably.' },
        { label: 'Send it fast before you overthink it', hint: 'Rip the bandage off.', effects: { career: 2, sanity: -3 },
          result: 'Sent. You immediately reread it four times with mild horror. It was fine.' }
      ]
    },
    {
      id: 'side-project',
      eyebrow: 'career chapter',
      title: 'The Side Project Temptation',
      text: 'An idea for a side project keeps you up at night. It has a name. It has a moodboard. It has zero hours of your free time.',
      choices: [
        { label: 'Start it this weekend, all in', hint: '', effects: { adventure: 4, career: 2, sanity: -2 },
          result: 'You buy a domain name at midnight. There is no turning back now, allegedly.' },
        { label: 'Add it to the someday list', hint: 'Realistic.', effects: { sanity: 2 },
          result: 'The someday list grows by one. It is a distinguished list.' },
        { label: 'Pitch it to your actual job instead', hint: 'Efficient ambition.', effects: { career: 5, sanity: -1 },
          result: 'You bring the idea to work instead. Your manager looks mildly impressed.' }
      ]
    }
  ];

  const MONEY_EVENTS = [
    {
      id: 'bank-app',
      eyebrow: 'money chapter',
      title: 'The Banking App',
      text: 'You open the banking app for the first time in eleven days. This requires courage you did not know you had.',
      choices: [
        { label: 'Face the numbers, make a plan', hint: 'Adult behavior.', effects: { money: 5, sanity: -2 },
          result: 'You face the numbers. They are not as bad as your anxiety promised. You make a small plan.' },
        { label: 'Screenshot it, close the app, never speak of it', hint: '', effects: { sanity: 2, money: -1 },
          result: 'A screenshot exists now, buried in your camera roll like evidence.' },
        { label: 'Transfer some savings, feel briefly powerful', hint: '', effects: { money: 4, mce: 1 },
          result: 'You move money between accounts for no functional reason and feel, oddly, in control.' }
      ]
    },
    {
      id: 'impulse-buy',
      eyebrow: 'money chapter',
      title: 'The Impulse Buy',
      text: 'A very beautiful, entirely unnecessary item sits in your cart. It has sat there for six days. Tonight, it calls to you.',
      choices: [
        { label: 'Buy it, no regrets', hint: 'Treat yourself.', effects: { money: -6, mce: 4, sanity: 2 },
          result: 'It arrives in three days and it is, in fact, perfect. Worth every questionable cent.' },
        { label: 'Close the tab, be responsible', hint: '', effects: { money: 3, sanity: -1 },
          result: 'You close the tab with the quiet ache of unrealized joy. Very responsible. Very sad.' },
        { label: 'Add three more items instead of deciding', hint: 'Avoidance, but make it shopping.', effects: { money: -3, sanity: 1 },
          result: 'The cart now has four items and zero decisions. A stalemate, financially.' }
      ]
    },
    {
      id: 'freelance-gig',
      eyebrow: 'money chapter',
      title: 'An Unexpected Gig',
      text: 'A former coworker offers you a small freelance project. The pay is decent. The deadline is aggressive.',
      choices: [
        { label: 'Take it, hustle through the week', hint: '', effects: { money: 8, sanity: -4, career: 2 },
          result: 'You take it. The week is a blur of coffee and late nights, but the invoice clears.' },
        { label: 'Negotiate the deadline first', hint: 'Self-respect, priced in.', effects: { money: 6, sanity: 1, career: 1 },
          result: 'You ask for two more days. They say yes. A small, satisfying win.' },
        { label: 'Pass, protect your peace', hint: '', effects: { sanity: 4, money: -1 },
          result: 'You say no and feel the specific relief of a boundary held.' }
      ]
    },
    {
      id: 'split-bill',
      eyebrow: 'money chapter',
      title: 'The Group Dinner Bill',
      text: 'The bill arrives. Someone suggests splitting it evenly, despite ordering three cocktails and an appetizer no one else touched.',
      choices: [
        { label: 'Say something, calmly', hint: 'Brave, correct.', effects: { money: 3, sanity: -1 },
          result: 'You point it out lightly. It is fine. Slightly awkward. Financially accurate.' },
        { label: 'Split it evenly, let it go', hint: 'Peace over principle.', effects: { money: -3, sanity: 2 },
          result: 'You pay more than you owe and choose peace. The math haunts you faintly, later.' },
        { label: 'Venmo request with surgical precision', hint: '', effects: { money: 4, sanity: -1 },
          result: 'You itemize the bill with the precision of a forensic accountant. Efficient. Slightly feared.' }
      ]
    }
  ];

  // Copenhagen / adventure storyline — a linked mini-arc across a few triggers.
  const ADVENTURE_EVENTS = [
    {
      id: 'cph-1',
      eyebrow: 'the copenhagen thread',
      title: 'A Flight Alert',
      text: 'A flight alert appears: Copenhagen, absurdly cheap, three weeks out. You have annual leave. You have a pulse. You have hesitation.',
      choices: [
        { label: 'Book it before you can think', hint: 'Impulse, dressed as fate.', effects: { adventure: 8, money: -5, mce: 3 },
          result: 'Booked. Confirmation email received. Regret has not yet arrived, and may not.' },
        { label: 'Add it to a Pinterest board instead', hint: 'Aspirational.', effects: { adventure: 2, sanity: 1 },
          result: 'The board is titled "someday." It has forty-one pins and one plan.' },
        { label: 'Ask a friend to come, decide together', hint: '', effects: { adventure: 4, romance: 1 },
          result: 'A friend says yes in four minutes flat. Momentum, secured.' }
      ]
    },
    {
      id: 'cph-2',
      eyebrow: 'the copenhagen thread',
      title: 'Somewhere Over The North Sea',
      text: 'You are actually on the plane. Copenhagen, apparently, is really happening. The seatmate wants to chat.',
      choices: [
        { label: 'Chat, make a travel friend', hint: '', effects: { romance: 2, adventure: 3, mce: 2 },
          result: 'You exchange numbers with a stranger you will probably never see again, and it is lovely anyway.' },
        { label: 'Headphones in, journal the moment', hint: '', effects: { sanity: 4, adventure: 2 },
          result: 'You write three pages about nothing and everything. It feels important. It probably is.' },
        { label: 'Sleep through the whole flight', hint: '', effects: { sanity: 3 },
          result: 'You wake up over Denmark with a stiff neck and zero regrets.' }
      ]
    },
    {
      id: 'cph-3',
      eyebrow: 'the copenhagen thread',
      title: 'Nyhavn, Golden Hour',
      text: 'The colorful houses of Nyhavn glow in the evening light. A street musician plays something soft. This is, undeniably, a moment.',
      choices: [
        { label: 'Sit with it, no photos, just presence', hint: 'Rare, for you.', effects: { sanity: 6, mce: 3 },
          result: 'You put the phone away. The moment stays only in memory, which feels, for once, like enough.' },
        { label: 'Take forty photos for the story arc', hint: 'Content, obtained.', effects: { mce: 5, adventure: 1 },
          result: 'The story arc is, objectively, incredible. Somebody comments "obsessed" within the hour.' },
        { label: 'Strike up a conversation with a local', hint: '', effects: { adventure: 5, romance: 1 },
          result: 'A local recommends a bakery you would never have found. Adventure, correctly executed.' }
      ]
    }
  ];

  const REFLECTION_EVENTS = [
    {
      id: 'behind-in-life',
      eyebrow: 'a quiet moment',
      title: 'The Feeling Of Being Behind',
      text: 'It is late. Someone your age just bought a house, or got engaged, or got promoted, or all three, apparently, in one Instagram post. The feeling of being behind arrives, uninvited, and sits down.',
      choices: [
        { label: 'Sit with the feeling, let it pass', hint: 'The hard, honest option.', effects: { sanity: 5 },
          result: 'You let the feeling exist without acting on it. It is uncomfortable. It is also, quietly, survivable.' },
        { label: 'Make a list of what you actually want', hint: 'Redirect the energy.', effects: { sanity: 3, mce: 2 },
          result: 'You write a list that has nothing to do with anyone else\u2019s timeline. It helps more than expected.' },
        { label: 'Close the app, go outside instead', hint: '', effects: { sanity: 4, adventure: 2 },
          result: 'Fresh air does what scrolling never could. Revolutionary, apparently. It was outside the whole time.' },
        { label: 'Spiral for exactly ten minutes, then stop', hint: 'A scheduled crisis.', effects: { sanity: -2, mce: 1 },
          result: 'You set a timer. You spiral thoroughly and on schedule. Efficient, if nothing else.' }
      ]
    },
    {
      id: 'old-photo',
      eyebrow: 'a quiet moment',
      title: 'An Old Photo Resurfaces',
      text: 'Your phone shows you "memories" from four years ago. You barely recognize her. She looks so sure of a plan you no longer have.',
      choices: [
        { label: 'Feel grateful for how far you\u2019ve come', hint: '', effects: { sanity: 5, mce: 2 },
          result: 'You realize the plan changed because you did. That tracks, actually.' },
        { label: 'Feel a pang of grief for that version of you', hint: 'Also valid.', effects: { sanity: 2, romance: 1 },
          result: 'You let yourself miss her for a minute. Then you close the app and make tea.' },
        { label: 'Screenshot it, send to your best friend, no caption', hint: '', effects: { sanity: 3, romance: 1 },
          result: 'They reply with three heart emojis. No further words are needed.' }
      ]
    },
    {
      id: 'sunday-scaries',
      eyebrow: 'a quiet moment',
      title: 'The Sunday Scaries',
      text: 'It is 7pm on a Sunday. The week ahead looms, vague and enormous. Your chest feels tight in that specific, familiar way.',
      choices: [
        { label: 'Plan Monday morning tonight', hint: 'Control the controllables.', effects: { sanity: 5, career: 2 },
          result: 'You lay out an outfit and a to-do list. Future-you receives the gift gratefully.' },
        { label: 'Call someone who gets it', hint: '', effects: { sanity: 4, romance: 2 },
          result: 'Fifteen minutes on the phone and the dread shrinks to a manageable size.' },
        { label: 'Let yourself feel it, journal it out', hint: '', effects: { sanity: 4 },
          result: 'Two pages later, the tightness in your chest has loosened, at least a little.' }
      ]
    }
  ];

  // Total event pool used for random daily draws (weighted mixing).
  const EVENT_POOLS = {
    daily: DAILY_EVENTS,
    romance: ROMANCE_EVENTS,
    career: CAREER_EVENTS,
    money: MONEY_EVENTS,
    adventure: ADVENTURE_EVENTS,
    reflection: REFLECTION_EVENTS
  };

  // The sequence "type" pulled each day — ensures variety across a playthrough.
  // Adventure (Copenhagen arc) triggers on specific days for narrative continuity.
  const CPH_TRIGGER_DAYS = [6, 12, 18]; // which day index triggers each cph event in order

  const TOTAL_DAYS = 24; // number of days in a full playthrough

  const ENDINGS = [
    {
      id: 'blooming',
      name: 'The Blooming',
      quote: '"You didn\u2019t have it all figured out. You just kept growing anyway."',
      test: (s) => s.sanity >= 65 && s.romance >= 55
    },
    {
      id: 'builder',
      name: 'The Builder',
      quote: '"Nobody saw the scaffolding. They just saw what you built."',
      test: (s) => s.career >= 70
    },
    {
      id: 'romantic',
      name: 'The Romantic',
      quote: '"You believed in the story of it. That was always the point."',
      test: (s) => s.romance >= 70
    },
    {
      id: 'sly-fox',
      name: 'The Sly Fox',
      quote: '"Nobody really knows what you\u2019re doing. Including you. And somehow, it\u2019s working."',
      test: (s) => s.mce >= 60 && s.career >= 50 && s.sanity < 60
    },
    {
      id: 'escapist',
      name: 'The Escapist',
      quote: '"You didn\u2019t run away from your life. You just kept finding more of it."',
      test: (s) => s.adventure >= 70
    },
    {
      id: 'main-character',
      name: 'The Main Character',
      quote: '"You didn\u2019t win the game. You became the person playing it."',
      test: (s) => s.mce >= 70
    }
  ];
  // Fallback ending if no test matches (rare, low-stat playthroughs).
  const FALLBACK_ENDING = {
    id: 'blooming',
    name: 'The Blooming',
    quote: '"You didn\u2019t have it all figured out. You just kept growing anyway."'
  };

  /* ============================================================
     2. STATE
     ============================================================ */

  const STAT_KEYS = ['money', 'career', 'romance', 'sanity', 'adventure', 'mce'];

  const DEFAULT_STATE = () => ({
    name: 'Joana',
    era: null,
    mood: null,
    stats: { money: 50, career: 50, romance: 50, sanity: 50, adventure: 50, mce: 50 },
    day: 1,
    monthIndex: 2, // start in March
    age: 27,
    cphIndex: 0,         // how many Copenhagen arc beats have fired
    usedEventIds: [],    // avoid immediate repeats
    pendingDelta: {},    // stat changes accumulated during "today", shown at end-of-day
    lastEventLog: [],    // events used today, for end-of-day flavor
    started: false,
    finished: false
  });

  let state = DEFAULT_STATE();

  const STORAGE_KEY = 'joana-twenties-save-v1';

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* localStorage may be unavailable; game still works, just won't persist */
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.stats) {
          state = Object.assign(DEFAULT_STATE(), parsed);
          return true;
        }
      }
    } catch (e) { /* ignore corrupted save */ }
    return false;
  }

  function clearState() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    state = DEFAULT_STATE();
  }

  /* ============================================================
     3. DOM REFS
     ============================================================ */

  const $ = (sel) => document.querySelector(sel);
  const $all = (sel) => Array.from(document.querySelectorAll(sel));

  const screens = {
    title: $('#screen-title'),
    create: $('#screen-create'),
    dashboard: $('#screen-dashboard'),
    event: $('#screen-event'),
    endofday: $('#screen-endofday'),
    ending: $('#screen-ending')
  };

  /* ============================================================
     4. UI HELPERS
     ============================================================ */

  function showScreen(name) {
    Object.values(screens).forEach(scr => {
      if (scr.classList.contains('is-active')) {
        scr.classList.remove('is-active');
      }
    });
    const target = screens[name];
    target.classList.add('is-active');
    target.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toast(message) {
    const stack = $('#toastStack');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  function clamp(n, min = 0, max = 100) {
    return Math.max(min, Math.min(max, n));
  }

  // Typewriter effect for the event dialogue text.
  function typewrite(el, text, speed = 18) {
    el.textContent = '';
    el.classList.remove('is-done');
    let i = 0;
    clearInterval(el._twInterval);
    el._twInterval = setInterval(() => {
      el.textContent = text.slice(0, i + 1);
      i++;
      if (i >= text.length) {
        clearInterval(el._twInterval);
        el.classList.add('is-done');
      }
    }, speed);
  }

  // Animate a stat bar + numeric value change.
  function renderStats(animate = true) {
    STAT_KEYS.forEach(key => {
      const val = clamp(Math.round(state.stats[key]));
      const fillEl = document.querySelector(`[data-fill="${key}"]`);
      const valueEl = document.querySelector(`[data-value="${key}"]`);
      if (fillEl) fillEl.style.width = val + '%';
      if (valueEl) {
        const prev = parseInt(valueEl.textContent, 10);
        valueEl.textContent = val;
        if (animate && prev !== val) {
          valueEl.classList.remove('is-bumped');
          void valueEl.offsetWidth; // reflow to restart animation
          valueEl.classList.add('is-bumped');
        }
      }
    });
  }

  function statLabel(key) {
    return {
      money: 'Money', career: 'Career', romance: 'Romance',
      sanity: 'Sanity', adventure: 'Adventure', mce: 'Main Character Energy'
    }[key];
  }

  /* ---- Floating particle field ---- */
  function initParticles() {
    const field = $('#particleField');
    const symbols = ['✦', '✧', '⋆', '·'];
    const count = window.innerWidth < 600 ? 10 : 18;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      p.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      p.style.left = Math.random() * 100 + 'vw';
      p.style.fontSize = (10 + Math.random() * 10) + 'px';
      const duration = 14 + Math.random() * 18;
      p.style.animationDuration = duration + 's';
      p.style.animationDelay = (-Math.random() * duration) + 's';
      field.appendChild(p);
    }
  }

  /* ---- Confetti (lightweight canvas implementation) ---- */
  function fireConfetti() {
    const canvas = $('#confettiCanvas');
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.scale(dpr, dpr);

    const colors = ['#E5D6F2', '#F4DCE1', '#C9A25C', '#C98A93', '#8E7CC3'];
    const pieces = Array.from({ length: 90 }, () => ({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * 200,
      size: 5 + Math.random() * 6,
      speedY: 2 + Math.random() * 3,
      speedX: -1.5 + Math.random() * 3,
      rotation: Math.random() * 360,
      rotSpeed: -6 + Math.random() * 12,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    let frame = 0;
    const maxFrames = 140;

    function draw() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      pieces.forEach(p => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.rotation += p.rotSpeed;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });
      frame++;
      if (frame < maxFrames) {
        requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }
    draw();
  }

  /* ============================================================
     5. CHARACTER CREATION SCREEN LOGIC
     ============================================================ */

  function buildChipGrid(containerId, items, groupName) {
    const container = $(containerId);
    container.innerHTML = '';
    items.forEach((item, idx) => {
      const chip = document.createElement('div');
      chip.className = 'chip';
      chip.setAttribute('role', 'radio');
      chip.setAttribute('tabindex', '0');
      chip.setAttribute('aria-checked', 'false');
      chip.dataset.value = item.id;
      chip.dataset.group = groupName;
      chip.innerHTML = `<span class="chip-title">${item.title}</span><span class="chip-desc">${item.desc}</span>`;

      const select = () => {
        $all(`[data-group="${groupName}"]`).forEach(c => {
          c.classList.remove('is-selected');
          c.setAttribute('aria-checked', 'false');
        });
        chip.classList.add('is-selected');
        chip.setAttribute('aria-checked', 'true');
      };

      chip.addEventListener('click', select);
      chip.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select();
        }
      });

      container.appendChild(chip);
      // default select first item
      if (idx === 0) select();
    });
  }

  function initCharacterCreation() {
    buildChipGrid('#eraGrid', ERAS, 'era');
    buildChipGrid('#moodGrid', MOODS, 'mood');

    $('#createForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = $('#playerName').value.trim();
      const eraChip = $all('[data-group="era"].is-selected')[0];
      const moodChip = $all('[data-group="mood"].is-selected')[0];

      state = DEFAULT_STATE();
      state.name = nameInput || 'Joana';
      state.era = eraChip ? eraChip.dataset.value : ERAS[0].id;
      state.mood = moodChip ? moodChip.dataset.value : MOODS[0].id;

      // Apply era + mood starting bonuses
      const eraBonus = ERA_STAT_BONUS[state.era] || {};
      const moodBonus = MOOD_STAT_BONUS[state.mood] || {};
      Object.keys(eraBonus).forEach(k => state.stats[k] = clamp(state.stats[k] + eraBonus[k]));
      Object.keys(moodBonus).forEach(k => state.stats[k] = clamp(state.stats[k] + moodBonus[k]));

      state.started = true;
      saveState();
      renderDashboard();
      showScreen('dashboard');
      toast(`Welcome to your twenties, ${state.name}.`);
    });
  }

  /* ============================================================
     6. DASHBOARD
     ============================================================ */

  function eraTitle(id) { return (ERAS.find(e => e.id === id) || {}).title || 'Soft Girl'; }
  function moodTitle(id) { return (MOODS.find(m => m.id === id) || {}).title || 'Hopeful'; }

  function renderDashboard() {
    $('#dashEra').textContent = eraTitle(state.era);
    $('#dashName') && ($('#dashName').textContent = state.name);
    $('#dashHeading').textContent = state.name;
    $('#dashMonth').textContent = MONTHS[state.monthIndex % 12];
    $('#dashAge').textContent = `Age ${state.age}`;
    $('#dashMood').textContent = `Feeling: ${moodTitle(state.mood)}`;
    $('#objectiveText').textContent = OBJECTIVES[(state.day - 1) % OBJECTIVES.length];
    $('#dayCounter').textContent = `Day ${state.day} of ${TOTAL_DAYS}`;
    renderStats(false);
  }

  /* ============================================================
     7. EVENT ENGINE
     ============================================================ */

  // Decide which pool to draw from today, ensuring the Copenhagen arc
  // fires on its designated days and other categories rotate for variety.
  function pickEventForToday() {
    const dayIdx = state.day;

    // Copenhagen / adventure storyline beats on fixed days
    const cphSlot = CPH_TRIGGER_DAYS.indexOf(dayIdx);
    if (cphSlot !== -1 && cphSlot === state.cphIndex && state.cphIndex < ADVENTURE_EVENTS.length) {
      const ev = ADVENTURE_EVENTS[state.cphIndex];
      return ev;
    }

    // Reflection events appear roughly every 5th day
    if (dayIdx % 5 === 0) {
      return pickRandomUnused(REFLECTION_EVENTS);
    }

    // Otherwise rotate across daily / romance / career / money pools
    const rotation = ['daily', 'romance', 'career', 'money', 'daily', 'romance'];
    const poolName = rotation[dayIdx % rotation.length];
    return pickRandomUnused(EVENT_POOLS[poolName]);
  }

  function pickRandomUnused(pool) {
    const unused = pool.filter(ev => !state.usedEventIds.includes(ev.id));
    const source = unused.length > 0 ? unused : pool; // allow repeats once pool exhausted
    return source[Math.floor(Math.random() * source.length)];
  }

  let currentEvent = null;

  function presentEvent(event) {
    currentEvent = event;
    $('#eventEyebrow').textContent = event.eyebrow || "today's chapter";
    $('#eventTitle').textContent = event.title;

    const textEl = $('#eventText');
    typewrite(textEl, event.text, 16);

    const choicesWrap = $('#eventChoices');
    choicesWrap.innerHTML = '';
    event.choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-choice';
      btn.innerHTML = `${choice.label}` + (choice.hint ? `<span class="choice-hint">${choice.hint}</span>` : '');
      btn.addEventListener('click', () => resolveChoice(event, choice));
      choicesWrap.appendChild(btn);
    });

    showScreen('event');
  }

  function resolveChoice(event, choice) {
    // Apply effects to state + accumulate pending delta for end-of-day summary
    Object.entries(choice.effects || {}).forEach(([key, delta]) => {
      state.stats[key] = clamp(state.stats[key] + delta);
      state.pendingDelta[key] = (state.pendingDelta[key] || 0) + delta;
    });

    state.usedEventIds.push(event.id);
    if (state.usedEventIds.length > 40) state.usedEventIds.shift(); // keep memory light

    if (event.type !== 'adventure' && ADVENTURE_EVENTS.includes(event)) {
      state.cphIndex++;
    }

    state.lastEventLog.push({ title: event.title, result: choice.result });

    // Big Main Character Energy swings get a confetti moment.
    const mceDelta = choice.effects && choice.effects.mce;
    if (mceDelta && mceDelta >= 6) {
      fireConfetti();
      toast('Main Character Energy: unlocked.');
    }

    saveState();

    // Show a brief result line, then proceed to end-of-day.
    showEventResult(choice.result);
  }

  function showEventResult(resultText) {
    const textEl = $('#eventText');
    $('#eventChoices').innerHTML = '';
    const continueBtn = document.createElement('button');
    continueBtn.type = 'button';
    continueBtn.className = 'btn btn-primary btn-block';
    continueBtn.innerHTML = '<span>Continue</span>';
    continueBtn.addEventListener('click', () => renderEndOfDay());

    typewrite(textEl, resultText, 16);
    $('#eventChoices').appendChild(continueBtn);
  }

  /* ============================================================
     8. END OF DAY
     ============================================================ */

  const EOD_FLAVORS = [
    'You survived. Barely. Elegantly.',
    'The day happened, mostly to you, and you let it.',
    'Another entry for the diary nobody else will read.',
    'You are one day closer to a version of yourself you haven\u2019t met yet.',
    'Character development, allegedly, occurred.',
    'The plot continues, whether or not there is a plan.'
  ];

  function renderEndOfDay() {
    $('#eodDateLabel').textContent = `Day ${state.day} — ${MONTHS[state.monthIndex % 12]}`;
    $('#eodFlavor').textContent = EOD_FLAVORS[state.day % EOD_FLAVORS.length];

    const changesWrap = $('#eodChanges');
    changesWrap.innerHTML = '';

    const deltaEntries = Object.entries(state.pendingDelta).filter(([, v]) => v !== 0);
    if (deltaEntries.length === 0) {
      const row = document.createElement('div');
      row.className = 'eod-row';
      row.innerHTML = `<span class="eod-label">Nothing changed today.</span><span class="eod-delta is-neutral">—</span>`;
      changesWrap.appendChild(row);
    } else {
      deltaEntries.forEach(([key, val], i) => {
        const row = document.createElement('div');
        row.className = 'eod-row';
        row.style.animationDelay = (i * 70) + 'ms';
        const sign = val > 0 ? '+' : '';
        const cls = val > 0 ? 'is-positive' : (val < 0 ? 'is-negative' : 'is-neutral');
        row.innerHTML = `<span class="eod-label">${statLabel(key)}</span><span class="eod-delta ${cls}">${sign}${val}</span>`;
        changesWrap.appendChild(row);
      });
    }

    showScreen('endofday');
  }

  function advanceDay() {
    state.day += 1;
    state.pendingDelta = {};
    state.lastEventLog = [];

    // Roughly one month per ~2 days for narrative pacing across TOTAL_DAYS
    if (state.day % 2 === 0) {
      state.monthIndex += 1;
      if (state.monthIndex % 12 === 0) state.age += 1;
    }

    saveState();

    if (state.day > TOTAL_DAYS) {
      renderEnding();
      return;
    }

    renderDashboard();
    showScreen('dashboard');
  }

  /* ============================================================
     9. ENDING CALCULATION
     ============================================================ */

  function computeEnding() {
    const matches = ENDINGS.filter(e => e.test(state.stats));
    if (matches.length === 0) return FALLBACK_ENDING;
    // If multiple match, pick the one whose primary stat is highest (most "earned").
    return matches.sort((a, b) => {
      const scoreOf = (e) => {
        switch (e.id) {
          case 'builder': return state.stats.career;
          case 'romantic': return state.stats.romance;
          case 'sly-fox': return state.stats.mce;
          case 'escapist': return state.stats.adventure;
          case 'main-character': return state.stats.mce;
          default: return state.stats.sanity;
        }
      };
      return scoreOf(b) - scoreOf(a);
    })[0];
  }

  function renderEnding() {
    state.finished = true;
    saveState();

    const ending = computeEnding();
    $('#endingName').textContent = ending.name;
    $('#endingQuote').textContent = ending.quote;

    const statsWrap = $('#endingStats');
    statsWrap.innerHTML = '';
    STAT_KEYS.forEach(key => {
      const cell = document.createElement('div');
      cell.className = 'ending-stat';
      cell.innerHTML = `<span class="ending-stat-label">${statLabel(key)}</span><span class="ending-stat-value">${clamp(Math.round(state.stats[key]))}</span>`;
      statsWrap.appendChild(cell);
    });

    showScreen('ending');
    fireConfetti();
  }

  /* ============================================================
     10. BOOT / EVENT WIRING
     ============================================================ */

  function wireStaticButtons() {
    $('#btnStart').addEventListener('click', () => {
      showScreen('create');
    });

    $('#btnBeginDay').addEventListener('click', () => {
      const event = pickEventForToday();
      presentEvent(event);
    });

    $('#btnNextDay').addEventListener('click', () => {
      advanceDay();
    });

    $('#btnPlayAgain').addEventListener('click', () => {
      clearState();
      showScreen('title');
    });

    // Keyboard: allow Enter on the whole document to progress typewriter text instantly
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const activeTyping = document.querySelector('.typewriter:not(.is-done)');
        if (activeTyping) {
          clearInterval(activeTyping._twInterval);
          activeTyping.textContent = activeTyping._fullText || activeTyping.textContent;
          activeTyping.classList.add('is-done');
        }
      }
    });
  }

  function init() {
    initParticles();
    initCharacterCreation();
    wireStaticButtons();

    // Resume a saved game if one exists and isn't finished
    const hasSave = loadState();
    if (hasSave && state.started && !state.finished) {
      renderDashboard();
      showScreen('dashboard');
      toast(`Welcome back, ${state.name}.`);
    } else {
      state = DEFAULT_STATE();
      showScreen('title');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
