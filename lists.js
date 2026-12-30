// All 66 3rd-Grade Spelling Lists
// Each entry can be a string or { word, hint, sentence }
// Lists 1-66 transcribed from the provided PDF.

const RAW_LISTS = {
  1: ["eight", "ate", "afraid", "uncle", "rather", "comfort", "election", "elect", "aboard", "jail"],
  2: ["shed", "refuse", "district", "restrain", "royal", "objection", "object", "pleasure", "measure", "treasure"],
  3: ["navy", "forty", "fourteen", "fourth", "four", "population", "proper", "judge", "weather", "whether"],
  4: ["worth", "contain", "figure", "sudden", "instead", "throw", "threw", "personal", "everything", "rate"],
  5: ["chief", "perfect", "second", "slide", "farther", "duty", "intend", "company", "quite", "quit"],
  6: ["quiet", "none", "knew", "know", "remain", "direction", "direct", "appear", "liberty", "enough"],
  7: ["fact", "board", "September", "station", "attend", "public", "music", "picnic", "friends", "friend"],
  8: ["during", "police", "until", "truly", "true", "whole", "hole", "address", "request", "raise"],
  9: ["August", "struck", "getting", "get", "don't", "Thursday", "Saturday", "admission", "canoe", "captain"],
  10: ["cautious", "caution", "cellar", "covered", "creature", "curtain", "declared", "declare", "distance", "distant"],
  11: ["explain", "floated", "ghost", "holiday", "holy", "knee", "lemon", "lying", "lie", "nails"],
  12: ["needle", "nobody", "oar", "palace", "penny", "regular", "repeats", "sailor", "sentence", "shining", "shine"],
  13: ["surface", "sweeping", "sweeps", "thief", "waist", "waste", "waiting", "weary", "writing", "writer", "write"],
  14: ["spend", "enjoy", "awful", "awe", "usual", "complaint", "auto", "vacation", "beautiful", "beauty"],
  15: ["flight", "travel", "rapid", "repair", "troubling", "trouble", "entrance", "importance", "important"],
  16: ["carried", "carry", "loss", "fortune", "empire", "mayor", "wait", "degree", "prison", "engine"],
  17: ["visit", "guest", "guess", "department", "obtain", "family", "favor", "Mrs.", "Mr.", "Miss"],
  18: ["husband", "amount", "human", "view", "clerk", "though", "o'clock", "support", "does", "do"],
  19: ["regard", "escape", "since", "which", "length", "long", "strength", "strong", "destroy", "newspaper"],
  20: ["daughter", "naughty", "caught", "taught", "answer", "reply", "sail", "sale", "cities", "city"],
  21: ["known", "know", "several", "desire", "nearly", "too", "two", "to", "animal", "basin"],
  22: ["breeze", "button", "cabbage", "careful", "cough", "cousin", "dollars", "excuse (n.)", "excuse (v.)", "island"],
  23: ["grief", "guard", "guilty", "hungry", "language", "laughter", "laugh", "lining", "line", "ocean"],
  24: ["nephew", "nineteen", "noticed", "notice", "passengers", "remained", "retreating", "style", "subtract", "tailor"],
  25: ["thumb", "trial", "voyage", "whisper", "wrong", "sometimes", "engage", "final", "terrible", "surprise"],
  26: ["period", "addition", "employ", "property", "select", "connection", "connect", "firm", "region", "religion"],
  27: ["convict", "private", "command", "debate", "crowd", "factory", "publish", "represent", "term", "section"],
  28: ["relative", "relate", "progress (n.)", "progress (v.)", "entire", "president", "preside", "famous", "fame", "serve", "estate"],
  29: ["remember", "either", "effort", "due", "dew", "include", "allow", "position", "ledge", "claim", "primary"],
  30: ["result", "appoint", "information", "whom", "who", "arrest", "themselves", "self", "calves", "calf", "halves", "half"],
  31: ["special", "present (n.)", "present (v.)", "action", "act", "justice", "just", "gentleman", "gentle", "enclose"],
  32: ["await", "suppose", "wonderful", "forward", "backward", "toward", "although", "prompt", "attempt", "whose", "who"],
  33: ["statement", "state", "perhaps", "their", "they", "imprison", "written", "writ", "arrange"],
  34: ["ankle", "appears", "bracelet", "brace", "breathe", "breath", "calm", "circus", "consented", "continued", "continue"],
  35: ["dangerous", "debt", "dried", "dry", "exhaust", "exercise", "explosion", "grammar", "Indian"],
  36: ["journey", "journal", "courage", "laid", "lay", "package", "pack", "physical", "praise", "properly"],
  37: ["searched", "smooth", "thirteen", "throat", "touch", "towel", "umbrella", "weapon", "lose", "loose"],
  38: ["combination", "combine", "avenue", "neighbor", "weight", "weigh", "wear", "entertain", "salary", "visitor", "visit"],
  39: ["publication", "machine", "toward", "success", "drown", "adopt", "secure", "honor", "promise"],
  40: ["wreck", "prepare", "vessel", "busy", "preference", "prefer", "illustration", "illustrate", "different", "differ"],
  41: ["provision", "provide", "according", "already", "attention", "education", "director", "direct", "purpose", "common"],
  42: ["diamond", "together", "convention", "increase", "manner", "feature", "article", "service", "serve", "injury", "injure"],
  43: ["effect", "distribute", "general", "tomorrow", "consider", "against", "again", "complete", "search", "treasure"],
  44: ["popular", "Christmas", "Christ", "interest", "advice", "advise", "American", "America", "bargain", "beneath"],
  45: ["beyond", "broken", "broke", "break", "cocoa", "collar", "comparison", "compare", "controlled", "control"],
  46: ["debts", "disaster", "eager", "enemy", "example", "excitement", "exciting", "excite", "fierce"],
  47: ["flew", "flies", "fly", "forgotten", "forgot", "gigantic", "giant", "guide", "hurrying", "hurried", "hurry"],
  48: ["knowledge", "know", "lawyer", "paragraph", "patient", "patience", "pianist", "pianos", "piano", "pickles", "pickle"],
  49: ["prisoner", "release", "resign", "reveal", "sleeve", "soldier", "summary", "sum", "sword", "tomatoes", "tomato"],
  50: ["often", "motion", "theater", "improvement", "improve", "century", "cent", "total", "mention"],
  51: ["arrive", "supply", "assist", "difference", "examination", "examine", "particular", "affair", "course", "coarse"],
  52: ["neither", "local", "marriage", "marry", "carriage", "carry", "further", "serious", "doubt", "condition"],
  53: ["government", "govern", "opinion", "onion", "union", "companion", "million", "behavior", "believe", "system"],
  54: ["possibly", "possible", "piece", "peace", "certainly", "certain", "witness", "investigate", "therefore", "before"],
  55: ["pleasant", "ability", "appearance", "atmospheric", "atmosphere", "autumn", "canvas", "ceiling", "celery", "salary"],
  56: ["college", "communities", "community", "creation", "creative", "created", "create", "concert", "decided", "decide"],
  57: ["design", "dictionary", "elephant", "everybody", "frightened", "frighten", "grocery", "group", "health", "listened", "listen"],
  58: ["nickel", "niece", "northern", "southern", "eastern", "western", "poetry", "poetic", "poet", "poem"],
  59: ["potatoes", "potato", "pressure", "produce", "product", "purchased", "purchase", "quarrel", "radio", "recess"],
  60: ["saucer", "secret", "similar", "sleigh", "society", "social", "solution", "source", "speech", "steak"],
  61: ["successful", "tails", "tales", "tear (n.)", "tear (v.)", "telephone", "throughout", "traffic", "United States", "unite", "unit"],
  62: ["valuable", "value", "wore", "worn", "circular", "circle", "argument", "argue", "volume", "organize"],
  63: ["summon", "official", "officer", "office", "victim", "estimate", "accident", "invitation", "invite"],
  64: ["accept", "impossible", "concern", "automobile", "association", "associate", "various", "vary", "very"],
  65: ["decision", "decide", "entitle", "political", "national", "nation", "recent", "business", "busy", "refer"],
  66: ["minute (n.)", "minute (adj)", "ought", "absence", "absent", "conference", "confer", "Wednesday", "really", "real", "celebration"]
};

// Kid-friendly sample sentences for commonly confused / key words
const SAMPLE_SENTENCES = {
  "eight": "I am eight years old.",
  "ate": "We ate pizza for lunch.",
  "afraid": "Don't be afraid of the dark!",
  "uncle": "My uncle taught me how to fish.",
  "rather": "I would rather play outside than watch TV.",
  "comfort": "A warm blanket brings comfort on a cold day.",
  "election": "Our class held an election for line leader.",
  "elect": "We will elect a new class president.",
  "aboard": "All aboard the train!",
  "jail": "In the board game, you might go to jail.",
  "four": "There are four seasons in a year.",
  "fourth": "I am in the fourth row.",
  "fourteen": "My older sister is fourteen.",
  "forty": "My dad is forty years old.",
  "weather": "The weather is sunny and warm today.",
  "whether": "I don't know whether to wear a coat or not.",
  "throw": "Can you throw the ball to me?",
  "threw": "He threw the ball across the yard.",
  "quite": "That puzzle is quite tricky!",
  "quit": "Never quit when something is hard.",
  "quiet": "Please be quiet in the library.",
  "knew": "I knew the answer to the question.",
  "know": "Do you know how to ride a bike?",
  "whole": "I ate the whole apple.",
  "hole": "The dog dug a hole in the backyard.",
  "too": "I want to come too!",
  "two": "I have two pet fish.",
  "to": "We are going to the park.",
  "their": "The kids put on their coats.",
  "they": "They are playing soccer.",
  "lose": "Try not to lose your mittens.",
  "loose": "My front tooth is loose!",
  "piece": "May I have a piece of cake?",
  "peace": "We wish for peace in the world.",
  "sail": "The boat has a big white sail.",
  "sale": "Those shoes are on sale.",
  "waist": "He tied a belt around his waist.",
  "waste": "Please do not waste water.",
  "wait": "Please wait for me at the door.",
  "weight": "What is the weight of that pumpkin?",
  "weigh": "Let's weigh the apples at the store.",
  "wear": "What will you wear to school?",
  "tear (n.)": "A tear rolled down her cheek.",
  "tear (v.)": "Be careful not to tear the paper.",
  "minute (n.)": "Wait just one minute, please.",
  "minute (adj)": "A grain of sand is very minute.",
  "excuse (n.)": "That is a good excuse for being late.",
  "excuse (v.)": "Please excuse me for a moment.",
  "progress (n.)": "You are making great progress in spelling!",
  "progress (v.)": "The students progress to the next level.",
  "present (n.)": "I wrapped a birthday present for my friend.",
  "present (v.)": "I will present my science project today.",
  "Mrs.": "Mrs. Smith is our third-grade teacher.",
  "Mr.": "Mr. Johnson drives the school bus.",
  "Miss": "Miss Davis teaches art class.",
  "o'clock": "School starts at eight o'clock.",
  "don't": "Don't forget your backpack!",
  "Wednesday": "We have music class on Wednesday.",
  "Thursday": "Thursday comes after Wednesday.",
  "Saturday": "We play soccer on Saturday morning.",
  "August": "School starts in August or September.",
  "September": "The leaves start changing in September.",
  "Christmas": "We hang lights for Christmas.",
  "United States": "We live in the United States."
};

function parseWordEntry(raw) {
  let cleanWord = raw;
  let hint = "";
  const match = raw.match(/^(.+?)\s*\(([^)]+)\)$/);
  if (match) {
    cleanWord = match[1].trim();
    const tag = match[2].trim();
    if (tag === "n.") hint = "noun";
    else if (tag === "v.") hint = "verb";
    else if (tag === "adj") hint = "adjective (tiny)";
    else hint = tag;
  }
  const sentence =
    (typeof EXTRA_SENTENCES !== "undefined" && (EXTRA_SENTENCES[raw] || EXTRA_SENTENCES[cleanWord])) ||
    SAMPLE_SENTENCES[raw] ||
    SAMPLE_SENTENCES[cleanWord] ||
    `Can you spell the word "${cleanWord}"?`;
  return {
    raw,
    word: cleanWord,
    hint,
    sentence
  };
}
