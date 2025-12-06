// src/lib/emotionDetection.ts
export type EmotionType = 
  | 'sad' 
  | 'anxious' 
  | 'stressed' 
  | 'angry' 
  | 'lonely' 
  | 'excited' 
  | 'calm' 
  | 'neutral';

export interface EmotionResult {
  emotion: EmotionType;
  confidence: number; // 0-1
  intensity: number; // 0-1
  keywords: string[];
}

const EMOTION_PATTERNS: Record<EmotionType, string[]> = {
  sad: [
    // Core sadness
    'sad', 'depressed', 'depression', 'down', 'unhappy', 'crying', 'cry', 'tears', 'tear', 'weeping', 'sobbing',
    // Heartbreak & loss
    'heartbroken', 'heartbreak', 'grief', 'grieving', 'loss', 'lost', 'miss', 'missing', 'longing', 'yearn',
    'broke up', 'breakup', 'break up', 'left me', 'dumped', 'ended', 'over', 'gone', 'leaving', 'goodbye',
    // Despair
    'blue', 'miserable', 'hopeless', 'helpless', 'devastated', 'crushed', 'broken', 'shattered', 'destroyed',
    'hurt', 'hurting', 'pain', 'painful', 'ache', 'aching', 'sorrow', 'sorrowful', 'melancholy', 'gloomy',
    // Disappointment
    'disappointed', 'disappointment', 'let down', 'failed', 'failure', 'regret', 'remorse',
    // Negative feelings
    'terrible', 'awful', 'horrible', 'worst', 'bad', 'not good', 'not okay', 'not fine',
    'feel bad', 'feel terrible', 'feel awful', 'feeling down', 'feeling low', 'low mood'
  ],
  anxious: [
    // Core anxiety
    'anxious', 'anxiety', 'worried', 'worry', 'worrying', 'nervous', 'nervousness', 'panic', 'panicking', 'panicked',
    'fear', 'fearful', 'scared', 'afraid', 'frightened', 'terrified', 'petrified',
    // Physical symptoms
    'tense', 'tension', 'uneasy', 'restless', 'jittery', 'shaky', 'shaking', 'trembling', 'sweating',
    'on edge', 'freaking out', 'losing it', 'cant breathe', "can't breathe", 'heart racing',
    // Worry patterns
    'concerned', 'apprehensive', 'dread', 'dreading', 'uncertain', 'unsure', 'insecure',
    'what if', 'worried about', 'scared that', 'afraid of', 'nervous about',
    'cant stop thinking', "can't stop thinking", 'overthinking', 'racing thoughts',
    // Specific fears
    'paranoid', 'paranoia', 'catastrophizing', 'doom', 'impending', 'something bad'
  ],
  stressed: [
    // Core stress
    'stressed', 'stress', 'stressful', 'pressure', 'pressured', 'overwhelmed', 'overwhelming',
    'busy', 'swamped', 'overworked', 'overloaded', 'too much', 'so much',
    // Exhaustion
    'exhausted', 'exhausting', 'tired', 'fatigue', 'fatigued', 'drained', 'depleted',
    'worn out', 'burnt out', 'burnout', 'burned out',
    // Breaking point
    'frazzled', 'stretched', 'stretched thin', 'breaking point', 'breaking down', 'falling apart',
    'cant cope', "can't cope", 'cant handle', "can't handle", 'cant take it', "can't take it",
    'burden', 'burdened', 'heavy', 'weight', 'weighed down', 'drowning',
    // Work/life stress
    'deadline', 'deadlines', 'behind', 'catching up', 'juggling', 'multitasking'
  ],
  angry: [
    // Core anger
    'angry', 'anger', 'mad', 'furious', 'fury', 'rage', 'raging', 'enraged',
    'frustrated', 'frustration', 'frustrating', 'annoyed', 'annoying', 'irritated', 'irritating',
    // Intense anger
    'pissed', 'pissed off', 'livid', 'outraged', 'infuriated', 'seething',
    // Resentment
    'resentful', 'resentment', 'bitter', 'bitterness', 'hostile', 'hostility',
    'aggravated', 'aggravating', 'provoked',
    // Fed up
    'fed up', 'sick of', 'sick and tired', 'done with', 'had enough', 'enough',
    'cant stand', "can't stand", 'cant believe', "can't believe", 'unbelievable',
    // Expressions
    'hate', 'hating', 'despise', 'loathe', 'detest', 'disgusted', 'disgust',
    'so annoying', 'drives me crazy', 'makes me mad', 'pisses me off'
  ],
  lonely: [
    // Core loneliness
    'lonely', 'loneliness', 'alone', 'isolated', 'isolation', 'solitary', 'solitude',
    // Abandonment
    'abandoned', 'abandonment', 'left behind', 'forgotten', 'neglected', 'ignored',
    'disconnected', 'detached', 'cut off', 'shut out',
    // Social isolation
    'no one', 'nobody', 'no friends', 'friendless', 'no one cares', 'nobody cares',
    'all alone', 'by myself', 'on my own', 'solo',
    // Rejection
    'unwanted', 'rejected', 'rejection', 'excluded', 'exclusion', 'left out',
    'invisible', 'unseen', 'unheard', 'overlooked',
    // Emptiness
    'empty', 'emptiness', 'void', 'hollow', 'numb', 'nothing'
  ],
  excited: [
    // Core excitement
    'excited', 'exciting', 'excitement', 'happy', 'happiness', 'joy', 'joyful', 'joyous',
    'thrilled', 'thrilling', 'elated', 'ecstatic', 'euphoric', 'overjoyed', 'blissful',
    // Positive emotions
    'great', 'amazing', 'awesome', 'wonderful', 'fantastic', 'fabulous', 'brilliant',
    'excellent', 'outstanding', 'superb', 'magnificent', 'marvelous', 'spectacular',
    'incredible', 'unbelievable', 'phenomenal', 'extraordinary', 'remarkable',
    // Love & romance
    'love', 'loving', 'adore', 'adoring', 'crush', 'smitten', 'infatuated',
    'delighted', 'delightful', 'pleased', 'glad', 'blessed', 'grateful', 'thankful',
    'cheerful', 'cheery', 'upbeat', 'positive', 'optimistic', 'hopeful',
    // Proposals & relationships
    'proposed', 'proposal', 'engaged', 'engagement', 'marry', 'marriage', 'wedding',
    'said yes', 'she said yes', 'he said yes', 'getting married', 'fiance', 'fiancee',
    'boyfriend', 'girlfriend', 'partner', 'dating', 'relationship', 'together',
    // Compliments & praise
    'beautiful', 'handsome', 'gorgeous', 'pretty', 'attractive', 'stunning', 'hot',
    'cute', 'adorable', 'lovely', 'charming', 'good looking', 'looking good',
    'complimented', 'compliment', 'praised', 'admired', 'appreciated',
    'told me', 'said i', 'called me', 'thinks im', 'thinks i am',
    // Achievements
    'won', 'winning', 'victory', 'succeeded', 'success', 'successful', 'accomplished',
    'achievement', 'achieved', 'passed', 'promoted', 'promotion', 'raise', 'bonus',
    'accepted', 'approved', 'hired', 'got the job', 'new job', 'dream job',
    'graduated', 'graduation', 'degree', 'certificate', 'award', 'prize',
    // Milestones
    'birthday', 'anniversary', 'celebration', 'celebrating', 'party',
    'first time', 'finally', 'at last', 'made it', 'did it',
    // Energy & enthusiasm
    'pumped', 'stoked', 'psyched', 'energized', 'energetic', 'enthusiastic', 'eager',
    'cant wait', "can't wait", 'looking forward', 'anticipating', 'excited for',
    'hyped', 'buzzing', 'fired up', 'amped', 'pumped up',
    // Expressions
    'yay', 'woohoo', 'yes', 'yeah', 'woo', 'yippee', 'hooray', 'hurray', 'yesss',
    'omg', 'oh my god', 'wow', 'whoa', 'incredible', 'insane', 'crazy good',
    'best day', 'best ever', 'so good', 'so happy', 'feel great', 'feeling good',
    'feeling amazing', 'on top of the world', 'cloud nine', 'over the moon',
    // Positive surprises
    'surprised', 'surprise', 'shocked', 'unexpected', 'dream come true',
    'cant believe it', "can't believe it", 'unreal', 'surreal', 'pinch me'
  ],
  calm: [
    // Core calmness
    'calm', 'calming', 'peaceful', 'peace', 'relaxed', 'relaxing', 'tranquil', 'tranquility',
    'serene', 'serenity', 'content', 'contentment', 'satisfied',
    // Okay states
    'okay', 'ok', 'fine', 'alright', 'all right', 'good', 'well', 'decent',
    // Chill
    'chill', 'chilling', 'mellow', 'laid back', 'easygoing', 'carefree',
    // Balance
    'composed', 'collected', 'balanced', 'centered', 'grounded', 'stable',
    'at ease', 'at peace', 'comfortable', 'settled', 'rested',
    // Mindful
    'mindful', 'present', 'zen', 'meditative', 'still', 'quiet'
  ],
  neutral: [
    'neutral', 'normal', 'regular', 'usual', 'ordinary', 'average', 'typical',
    'nothing special', 'same old', 'as usual', 'whatever', 'meh', 'so-so'
  ]
};

const INTENSITY_WORDS = {
  high: ['very', 'extremely', 'really', 'so', 'incredibly', 'totally', 'completely'],
  low: ['a bit', 'slightly', 'somewhat', 'kind of', 'sort of', 'little']
};

export function detectEmotion(text: string): EmotionResult {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/);
  
  const scores: Record<EmotionType, number> = {
    sad: 0,
    anxious: 0,
    stressed: 0,
    angry: 0,
    lonely: 0,
    excited: 0,
    calm: 0,
    neutral: 0
  };

  const foundKeywords: string[] = [];

  // Context-aware patterns (phrases that indicate specific emotions)
  const emotionContexts = {
    sad: [
      // Breakup & loss
      /broke\s+up/i, /break\s+up/i, /breaking\s+up/i, /left\s+me/i, /dumped\s+me/i, /dumped/i,
      /relationship\s+ended/i, /we\s+ended/i, /it's\s+over/i, /its\s+over/i, /we're\s+done/i,
      /lost\s+(my|a|the)/i, /passed\s+away/i, /died/i, /death\s+of/i,
      // Feeling bad
      /feel\s+(bad|terrible|awful|horrible|sad|down|depressed)/i,
      /feeling\s+(bad|terrible|awful|horrible|sad|down|depressed|low)/i,
      /not\s+(okay|ok|fine|good|well)/i, /don't\s+feel\s+good/i, /dont\s+feel\s+good/i,
      // Crying
      /want\s+to\s+cry/i, /crying\s+all/i, /can't\s+stop\s+crying/i, /cant\s+stop\s+crying/i,
      // Hopelessness
      /no\s+point/i, /give\s+up/i, /giving\s+up/i, /can't\s+go\s+on/i, /cant\s+go\s+on/i,
      /nothing\s+matters/i, /don't\s+care\s+anymore/i, /dont\s+care\s+anymore/i
    ],
    anxious: [
      // Worry patterns
      /what\s+if/i, /worried\s+(about|that)/i, /worrying\s+about/i,
      /scared\s+(that|of|about)/i, /afraid\s+(of|that)/i, /nervous\s+about/i,
      // Overthinking
      /can't\s+stop\s+thinking/i, /cant\s+stop\s+thinking/i, /overthinking/i,
      /racing\s+thoughts/i, /mind\s+won't\s+stop/i, /mind\s+wont\s+stop/i,
      // Panic
      /panic\s+attack/i, /panicking/i, /freaking\s+out/i, /losing\s+it/i,
      /can't\s+breathe/i, /cant\s+breathe/i, /heart\s+racing/i,
      // Fear
      /so\s+scared/i, /really\s+afraid/i, /terrified\s+of/i, /fear\s+of/i,
      // Uncertainty
      /don't\s+know\s+what/i, /dont\s+know\s+what/i, /not\s+sure\s+(if|what|how)/i,
      /what\s+should\s+i/i, /what\s+do\s+i/i, /how\s+do\s+i/i
    ],
    stressed: [
      // Overwhelm
      /too\s+much/i, /so\s+much/i, /way\s+too\s+much/i, /overwhelmed\s+by/i,
      /can't\s+handle/i, /cant\s+handle/i, /can't\s+cope/i, /cant\s+cope/i,
      /can't\s+take\s+it/i, /cant\s+take\s+it/i, /can't\s+deal/i, /cant\s+deal/i,
      // Workload
      /so\s+much\s+to\s+do/i, /too\s+many\s+things/i, /behind\s+on/i,
      /deadline/i, /running\s+out\s+of\s+time/i, /not\s+enough\s+time/i,
      // Breaking point
      /breaking\s+down/i, /falling\s+apart/i, /losing\s+my\s+mind/i,
      /at\s+my\s+limit/i, /can't\s+do\s+this/i, /cant\s+do\s+this/i,
      // Exhaustion
      /so\s+tired/i, /exhausted/i, /burned\s+out/i, /burnt\s+out/i, /drained/i
    ],
    angry: [
      // Frustration
      /pissed\s+off/i, /pissed/i, /fed\s+up/i, /sick\s+(of|and\s+tired)/i,
      /done\s+with/i, /had\s+enough/i, /can't\s+stand/i, /cant\s+stand/i,
      // Disbelief
      /can't\s+believe/i, /cant\s+believe/i, /unbelievable/i, /ridiculous/i,
      /are\s+you\s+kidding/i, /you've\s+got\s+to\s+be\s+kidding/i,
      // Annoyance
      /so\s+annoying/i, /really\s+annoying/i, /drives\s+me\s+crazy/i,
      /makes\s+me\s+(mad|angry)/i, /pisses\s+me\s+off/i,
      // Hate
      /i\s+hate/i, /hate\s+it\s+when/i, /hate\s+that/i, /can't\s+stand\s+it/i,
      // Unfair
      /not\s+fair/i, /unfair/i, /why\s+me/i, /why\s+always\s+me/i
    ],
    lonely: [
      // Alone
      /no\s+one/i, /nobody/i, /all\s+alone/i, /by\s+myself/i, /on\s+my\s+own/i,
      /feel\s+(so\s+)?alone/i, /feeling\s+(so\s+)?lonely/i,
      // Abandoned
      /no\s+one\s+cares/i, /nobody\s+cares/i, /no\s+one\s+understands/i,
      /left\s+behind/i, /forgotten\s+about/i, /ignored/i,
      // Isolation
      /no\s+friends/i, /don't\s+have\s+anyone/i, /dont\s+have\s+anyone/i,
      /wish\s+i\s+had\s+someone/i, /need\s+someone/i,
      // Emptiness
      /feel\s+empty/i, /feeling\s+empty/i, /so\s+empty/i, /nothing\s+inside/i
    ],
    excited: [
      // Proposals & engagement
      /(she|he|they)\s+proposed/i, /proposed\s+to\s+me/i, /got\s+proposed/i,
      /(she|he)\s+said\s+yes/i, /said\s+yes\s+to/i, /we're\s+engaged/i, /were\s+engaged/i,
      /getting\s+married/i, /gonna\s+marry/i, /going\s+to\s+marry/i,
      /asked\s+me\s+out/i, /(she|he)\s+asked\s+me/i, /said\s+yes\s+to\s+(him|her)/i,
      // New relationships
      /got\s+a\s+(boyfriend|girlfriend|partner)/i, /have\s+a\s+(boyfriend|girlfriend)/i,
      /started\s+dating/i, /we're\s+dating/i, /were\s+dating/i, /in\s+a\s+relationship/i,
      /(she|he)\s+likes\s+me/i, /(she|he)\s+loves\s+me/i, /mutual\s+feelings/i,
      /first\s+(date|kiss)/i, /kissed\s+me/i, /held\s+hands/i,
      // Compliments received
      /said\s+i('m|\s+am)\s+(beautiful|gorgeous|handsome|hot|cute|pretty|attractive)/i,
      /called\s+me\s+(beautiful|gorgeous|handsome|hot|cute|pretty|attractive)/i,
      /told\s+me\s+i('m|\s+am)\s+(beautiful|gorgeous|handsome|hot|cute|pretty)/i,
      /complimented\s+(me|my)/i, /gave\s+me\s+a\s+compliment/i,
      /said\s+i\s+look\s+(good|great|amazing|beautiful|handsome)/i,
      /you('re|\s+are)\s+looking\s+good/i, /looking\s+good/i,
      /thinks\s+i('m|\s+am)\s+(beautiful|gorgeous|handsome|hot|cute|amazing)/i,
      // Achievements
      /got\s+(the\s+)?job/i, /hired/i, /accepted\s+the\s+offer/i, /job\s+offer/i,
      /got\s+(promoted|a\s+promotion|a\s+raise)/i, /promotion/i,
      /passed\s+(the\s+)?(exam|test|interview)/i, /aced\s+(the|my)/i,
      /got\s+(accepted|admitted|in)/i, /acceptance\s+letter/i,
      /won\s+(the|a)/i, /first\s+place/i, /came\s+first/i, /victory/i,
      /graduated/i, /got\s+my\s+degree/i, /finished\s+(school|college|university)/i,
      // Success & accomplishment
      /did\s+it/i, /made\s+it/i, /finally\s+(did|made|got)/i, /succeeded/i, /accomplished/i,
      /nailed\s+it/i, /crushed\s+it/i, /killed\s+it/i, /smashed\s+it/i,
      /dream\s+come\s+true/i, /dreams\s+came\s+true/i, /wish\s+came\s+true/i,
      // Anticipation
      /can't\s+wait/i, /cant\s+wait/i, /so\s+excited/i, /really\s+excited/i,
      /looking\s+forward/i, /excited\s+(for|about)/i, /counting\s+down/i,
      // Happiness
      /so\s+happy/i, /really\s+happy/i, /extremely\s+happy/i, /super\s+happy/i,
      /feel\s+(so\s+)?(great|amazing|wonderful|fantastic)/i,
      /feeling\s+(amazing|incredible|wonderful|fantastic|great)/i,
      /best\s+(day|moment|time|feeling)/i, /amazing\s+day/i, /wonderful\s+day/i,
      /happiest\s+(day|moment|person)/i, /never\s+been\s+happier/i,
      // Love & affection
      /i\s+love/i, /love\s+(it|this|that|him|her|them)/i, /absolutely\s+love/i,
      /in\s+love/i, /fell\s+in\s+love/i, /falling\s+in\s+love/i,
      /(she|he)\s+loves\s+me/i, /told\s+me\s+(she|he)\s+loves/i,
      // Positive surprises
      /can't\s+believe\s+it/i, /cant\s+believe\s+it/i, /unbelievable/i,
      /surprised\s+me/i, /best\s+surprise/i, /amazing\s+surprise/i,
      /never\s+thought/i, /didn't\s+expect/i, /didnt\s+expect/i,
      // Celebrations
      /celebrating/i, /celebration/i, /party/i, /birthday/i, /anniversary/i,
      // Expressions of joy
      /on\s+top\s+of\s+the\s+world/i, /cloud\s+nine/i, /over\s+the\s+moon/i,
      /walking\s+on\s+air/i, /floating/i, /flying\s+high/i,
      /best\s+feeling\s+ever/i, /feels\s+amazing/i, /feels\s+incredible/i
    ],
    calm: [
      // Peaceful
      /feel\s+(calm|peaceful|relaxed)/i, /feeling\s+(calm|peaceful|relaxed)/i,
      /at\s+peace/i, /so\s+calm/i, /really\s+relaxed/i,
      // Okay
      /i'm\s+(okay|ok|fine|good|alright)/i, /im\s+(okay|ok|fine|good|alright)/i,
      /doing\s+(okay|ok|fine|good|well)/i, /feel\s+(okay|ok|fine|good)/i,
      // Content
      /content/i, /satisfied/i, /at\s+ease/i, /comfortable/i
    ]
  };

  // Check for emotion contexts
  for (const [emotion, patterns] of Object.entries(emotionContexts)) {
    for (const pattern of patterns) {
      if (pattern.test(text)) {
        scores[emotion as EmotionType] += 3; // Higher weight for context
        foundKeywords.push('contextual match');
      }
    }
  }

  // Score each emotion
  for (const [emotion, patterns] of Object.entries(EMOTION_PATTERNS)) {
    for (const pattern of patterns) {
      if (lower.includes(pattern)) {
        scores[emotion as EmotionType] += 1;
        foundKeywords.push(pattern);
      }
    }
  }

  // Additional context detection
  // Negative sentiment indicators
  if (/not|don't|dont|never|no|cant|can't|won't|wont/i.test(text)) {
    // Check if it's negating positive words
    if (/not.*good|not.*great|not.*happy|not.*okay|don't.*feel.*good/i.test(text)) {
      scores.sad += 2;
    }
  }

  // Question marks often indicate anxiety/uncertainty
  if (text.includes('?') && /what.*do|how.*can|should.*i|will.*i/i.test(text)) {
    scores.anxious += 1;
  }

  // Exclamation marks can indicate excitement or anger
  const exclamationCount = (text.match(/!/g) || []).length;
  if (exclamationCount > 0) {
    if (scores.excited > 0) scores.excited += exclamationCount;
    if (scores.angry > 0) scores.angry += exclamationCount;
  }

  // Find dominant emotion
  let maxScore = 0;
  let dominantEmotion: EmotionType = 'neutral';
  
  for (const [emotion, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      dominantEmotion = emotion as EmotionType;
    }
  }

  // If no clear emotion detected, try to infer from sentence structure
  if (maxScore === 0) {
    // Short negative responses
    if (/^(no|nope|nah|not really)$/i.test(text.trim())) {
      dominantEmotion = 'sad';
      maxScore = 1;
    }
    // Questions about problems
    else if (/why|what.*wrong|help|problem/i.test(text)) {
      dominantEmotion = 'anxious';
      maxScore = 1;
    }
  }

  // Calculate confidence
  const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);
  const confidence = totalScore > 0 ? Math.min(maxScore / totalScore, 0.95) : 0.3;

  // Calculate intensity
  let intensity = 0.5;
  for (const word of INTENSITY_WORDS.high) {
    if (lower.includes(word)) intensity = Math.min(1, intensity + 0.2);
  }
  for (const word of INTENSITY_WORDS.low) {
    if (lower.includes(word)) intensity = Math.max(0, intensity - 0.2);
  }

  return {
    emotion: dominantEmotion,
    confidence,
    intensity,
    keywords: foundKeywords
  };
}

export function getEmotionColor(emotion: EmotionType): string {
  const colors: Record<EmotionType, string> = {
    sad: '#6B7FD7',
    anxious: '#E07856',
    stressed: '#D97757',
    angry: '#E63946',
    lonely: '#8B7FB8',
    excited: '#FFB703',
    calm: '#06D6A0',
    neutral: '#8D99AE'
  };
  return colors[emotion];
}
