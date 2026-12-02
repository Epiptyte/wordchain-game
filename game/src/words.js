// WordChain’s dictionary: everyday English words, written out by hand for this
// game and grouped by length. A word counts only when it is in this list, and
// the how-to-play screen says so, so a player is never guessing at a hidden
// dictionary. 3 to 7 letters; the grid only ever asks for words up to 7 long.
import { LETTER_POINTS } from './config.js';

const W3 = [
  'ace', 'act', 'add', 'age', 'ago', 'aid', 'aim', 'air', 'ale', 'all', 'and', 'ant',
  'ape', 'apt', 'arc', 'are', 'arm', 'art', 'ash', 'ask', 'ate', 'awe', 'axe', 'bad',
  'bag', 'ban', 'bar', 'bat', 'bay', 'bed', 'bee', 'beg', 'bet', 'bib', 'bid', 'big',
  'bin', 'bit', 'bow', 'box', 'boy', 'bud', 'bug', 'bun', 'bus', 'but', 'buy', 'cab',
  'can', 'cap', 'car', 'cat', 'cod', 'cog', 'con', 'cop', 'cow', 'coy', 'cry', 'cub',
  'cue', 'cup', 'cut', 'dab', 'dad', 'dam', 'day', 'den', 'dew', 'did', 'die', 'dig',
  'dim', 'din', 'dip', 'dog', 'dot', 'dry', 'dub', 'due', 'dug', 'ear', 'eat', 'eel',
  'egg', 'ego', 'elf', 'elk', 'elm', 'end', 'era', 'eve', 'eye', 'fan', 'far', 'fat',
  'fee', 'few', 'fig', 'fin', 'fir', 'fit', 'fix', 'flu', 'fly', 'fog', 'for', 'fox',
  'fun', 'fur', 'gag', 'gal', 'gap', 'gas', 'gem', 'get', 'gig', 'gin', 'god', 'got',
  'gum', 'gun', 'gut', 'guy', 'hat', 'hay', 'hen', 'her', 'hey', 'hid', 'him', 'hip',
  'his', 'hit', 'hog', 'hop', 'hot', 'how', 'hub', 'hue', 'hug', 'hum', 'hut', 'ice',
  'ill', 'ink', 'inn', 'ion', 'its', 'jam', 'jar', 'jaw', 'jet', 'job', 'joy', 'jug',
  'jut', 'keg', 'ken', 'key', 'kid', 'kin', 'kit', 'lab', 'lad', 'lag', 'lap', 'law',
  'lay', 'leg', 'let', 'lid', 'lie', 'lip', 'lit', 'log', 'lot', 'low', 'mad', 'man',
  'map', 'mar', 'mat', 'may', 'men', 'met', 'mix', 'mob', 'mom', 'mop', 'mud', 'mug',
  'mum', 'nap', 'net', 'new', 'nil', 'nod', 'nor', 'not', 'now', 'nut', 'oak', 'oar',
  'oat', 'odd', 'off', 'oil', 'old', 'one', 'opt', 'orb', 'ore', 'our', 'out', 'owl',
  'own', 'pad', 'pan', 'par', 'pat', 'paw', 'pay', 'pea', 'pen', 'per', 'pet', 'pie',
  'pig', 'pin', 'pit', 'ply', 'pod', 'pop', 'pot', 'pro', 'pry', 'pug', 'pun', 'pup',
  'put', 'rag', 'ram', 'ran', 'rap', 'rat', 'raw', 'ray', 'red', 'rib', 'rid', 'rig',
  'rim', 'rip', 'rob', 'rod', 'rot', 'row', 'rub', 'rug', 'rum', 'run', 'rut', 'sad',
  'sap', 'sat', 'saw', 'say', 'sea', 'see', 'set', 'sew', 'sex', 'she', 'shy', 'sin',
  'sip', 'sir', 'sit', 'six', 'ski', 'sky', 'sob', 'son', 'sow', 'soy', 'spa', 'spy',
  'sub', 'sue', 'sum', 'sun', 'tab', 'tag', 'tan', 'tap', 'tar', 'tax', 'tea', 'ted',
  'ten', 'the', 'tie', 'tin', 'tip', 'toe', 'ton', 'too', 'top', 'toy', 'try', 'tub',
  'tug', 'two', 'use', 'van', 'vat', 'vet', 'via', 'vow', 'war', 'was', 'wax', 'way',
  'web', 'wed', 'wet', 'who', 'why', 'win', 'wit', 'won', 'yak', 'yam', 'yap', 'yaw',
  'yen', 'yes', 'yet', 'yew', 'you', 'zap', 'zip', 'zoo',
];

const W4 = [
  'able', 'acid', 'aged', 'also', 'area', 'army', 'away', 'baby', 'back', 'bail', 'bait', 'bake',
  'bald', 'ball', 'band', 'bank', 'bare', 'bark', 'barn', 'base', 'bass', 'bath', 'bead', 'beak',
  'beam', 'bean', 'bear', 'beat', 'beef', 'beer', 'bell', 'belt', 'bend', 'bent', 'best', 'beta',
  'bike', 'bill', 'bird', 'bite', 'blow', 'blue', 'boat', 'body', 'boil', 'bold', 'bolt', 'bomb',
  'bond', 'bone', 'book', 'boom', 'boon', 'boot', 'bore', 'born', 'boss', 'both', 'bout', 'bowl',
  'bulk', 'bull', 'bump', 'burn', 'bury', 'bush', 'busy', 'butt', 'buzz', 'cafe', 'cage', 'cake',
  'call', 'calm', 'came', 'camp', 'cane', 'cape', 'card', 'care', 'carp', 'cart', 'case', 'cash',
  'cast', 'cave', 'cell', 'cent', 'chap', 'char', 'chat', 'chef', 'chew', 'chin', 'chip', 'chop',
  'cite', 'city', 'clad', 'clam', 'clan', 'clap', 'claw', 'clay', 'clip', 'club', 'clue', 'coal',
  'coat', 'code', 'coil', 'coin', 'cold', 'colt', 'comb', 'come', 'cone', 'cook', 'cool', 'cope',
  'copy', 'cord', 'core', 'cork', 'corn', 'cost', 'cozy', 'crab', 'crew', 'crib', 'crop', 'crow',
  'cube', 'curb', 'cure', 'curl', 'cute', 'dame', 'damp', 'dare', 'dark', 'dart', 'dash', 'data',
  'date', 'dawn', 'days', 'dead', 'deal', 'dear', 'debt', 'deck', 'deed', 'deem', 'deep', 'deer',
  'demo', 'dent', 'deny', 'desk', 'dial', 'dice', 'died', 'diet', 'dime', 'dine', 'ding', 'dirt',
  'dish', 'dive', 'dock', 'does', 'doll', 'done', 'door', 'dose', 'dove', 'down', 'doze', 'drag',
  'draw', 'drew', 'drip', 'drop', 'drum', 'duck', 'dude', 'duel', 'dull', 'dumb', 'dump', 'dune',
  'dust', 'duty', 'each', 'earl', 'earn', 'ease', 'east', 'easy', 'edge', 'edit', 'else', 'emit',
  'envy', 'epic', 'even', 'ever', 'evil', 'exam', 'exit', 'face', 'fact', 'fade', 'fail', 'fair',
  'fall', 'fame', 'fare', 'farm', 'fast', 'fate', 'fear', 'feed', 'feel', 'feet', 'fell', 'felt',
  'fern', 'file', 'fill', 'film', 'find', 'fine', 'fire', 'firm', 'fish', 'five', 'flag', 'flat',
  'flee', 'flex', 'flow', 'foam', 'fold', 'folk', 'fond', 'food', 'fool', 'foot', 'fork', 'form',
  'fort', 'free', 'frog', 'from', 'fuel', 'full', 'fund', 'gain', 'game', 'gate', 'gave', 'gear',
  'gift', 'girl', 'give', 'glad', 'glee', 'glow', 'glue', 'goal', 'goat', 'gold', 'golf', 'gone',
  'good', 'grab', 'gray', 'grey', 'grid', 'grin', 'grip', 'grow', 'gulf', 'hair', 'half', 'hall',
  'hand', 'hang', 'hard', 'harm', 'hate', 'have', 'hawk', 'head', 'heal', 'hear', 'heat', 'held',
  'hell', 'help', 'hero', 'hers', 'hide', 'high', 'hill', 'hint', 'hire', 'hold', 'hole', 'holy',
  'home', 'hope', 'horn', 'host', 'hour', 'huge', 'hunt', 'hurt', 'icon', 'idea', 'inch', 'info',
  'iron', 'item', 'jail', 'jazz', 'join', 'joke', 'july', 'jump', 'june', 'just', 'keen', 'keep',
  'kick', 'kill', 'kind', 'king', 'kiss', 'knee', 'know', 'lack', 'lady', 'lake', 'lamp', 'land',
  'lane', 'last', 'late', 'lawn', 'lazy', 'lead', 'leaf', 'lean', 'left', 'lend', 'lens', 'less',
  'life', 'lift', 'like', 'limb', 'line', 'link', 'lion', 'list', 'live', 'load', 'loan', 'lock',
  'long', 'look', 'lose', 'loss', 'lost', 'loud', 'love', 'luck', 'lung', 'made', 'mail', 'main',
  'make', 'male', 'mall', 'many', 'mark', 'mask', 'mass', 'mate', 'math', 'meal', 'mean', 'meat',
  'meet', 'melt', 'menu', 'mere', 'mess', 'mild', 'mile', 'milk', 'mill', 'mind', 'mine', 'miss',
  'mode', 'mood', 'moon', 'more', 'most', 'move', 'much', 'must', 'nail', 'name', 'near', 'neat',
  'neck', 'need', 'nest', 'news', 'next', 'nice', 'nine', 'none', 'noon', 'nose', 'note', 'once',
  'only', 'onto', 'open', 'oven', 'over', 'pace', 'pack', 'page', 'pain', 'pair', 'pale', 'park',
  'part', 'pass', 'past', 'path', 'peak', 'pear', 'pick', 'pink', 'pipe', 'pity', 'plan', 'play',
  'plot', 'plus', 'poem', 'poet', 'pole', 'poll', 'pond', 'pool', 'poor', 'port', 'pose', 'post',
  'pour', 'pray', 'pull', 'pump', 'pure', 'push', 'race', 'rail', 'rain', 'rank', 'rare', 'rate',
  'read', 'real', 'rely', 'rent', 'rest', 'rice', 'rich', 'ride', 'ring', 'rise', 'risk', 'road',
  'rock', 'role', 'roll', 'roof', 'room', 'root', 'rope', 'rose', 'rude', 'rule', 'rush', 'safe',
  'sail', 'sale', 'salt', 'same', 'sand', 'save', 'scan', 'seat', 'seed', 'seek', 'seem', 'sell',
  'send', 'sent', 'ship', 'shoe', 'shop', 'shot', 'show', 'shut', 'sick', 'side', 'sign', 'silk',
  'sing', 'sink', 'site', 'size', 'skin', 'slim', 'slip', 'slow', 'snow', 'soap', 'sock', 'soft',
  'soil', 'some', 'song', 'soon', 'sort', 'soul', 'soup', 'spin', 'spot', 'star', 'stay', 'stem',
  'step', 'stir', 'stop', 'such', 'suit', 'sure', 'swim', 'tail', 'take', 'tale', 'talk', 'tall',
  'tank', 'tape', 'task', 'team', 'tear', 'tech', 'tell', 'tend', 'tent', 'term', 'test', 'text',
  'than', 'that', 'them', 'then', 'they', 'thin', 'this', 'thus', 'tide', 'time', 'tiny', 'tire',
  'told', 'tone', 'tool', 'tour', 'town', 'tree', 'trip', 'true', 'tube', 'tune', 'turn', 'twin',
  'type', 'ugly', 'unit', 'upon', 'urge', 'used', 'vast', 'verb', 'very', 'view', 'visa', 'vote',
  'wage', 'wait', 'wake', 'walk', 'wall', 'want', 'warm', 'warn', 'wash', 'wave', 'weak', 'wear',
  'week', 'well', 'west', 'what', 'when', 'wide', 'wife', 'wild', 'will', 'wind', 'wine', 'wing',
  'wipe', 'wire', 'wise', 'wish', 'with', 'wolf', 'wood', 'wool', 'word', 'work', 'wrap', 'yard',
  'year', 'your', 'zero', 'zone',
];

const W5 = [
  'eager', 'eagle', 'earth', 'enemy', 'enjoy', 'enter', 'entry', 'error', 'exact', 'exist', 'faith', 'false',
  'feast', 'fence', 'ferry', 'fetch', 'fever', 'fiber', 'field', 'fifth', 'fifty', 'fight', 'final', 'first',
  'flame', 'flash', 'fleet', 'flesh', 'float', 'flood', 'floor', 'flour', 'focus', 'force', 'forth', 'forum',
  'found', 'frame', 'fresh', 'front', 'frost', 'fruit', 'funny', 'ghost', 'giant', 'glass', 'globe', 'glory',
  'glove', 'goose', 'grace', 'grade', 'grain', 'grand', 'grant', 'grape', 'graph', 'grasp', 'grass', 'grave',
  'great', 'green', 'greet', 'grief', 'group', 'guard', 'guess', 'guest', 'guide', 'guilt', 'habit', 'happy',
  'heart', 'heavy', 'hedge', 'hello', 'hobby', 'honey', 'honor', 'horse', 'hotel', 'house', 'human', 'humor',
  'hurry', 'ideal', 'image', 'index', 'inner', 'input', 'issue', 'jeans', 'jewel', 'joint', 'judge', 'juice',
  'knife', 'knock', 'label', 'labor', 'large', 'later', 'laugh', 'layer', 'learn', 'least', 'leave', 'legal',
  'lemon', 'level', 'light', 'limit', 'local', 'loose', 'lunch', 'magic', 'major', 'march', 'marry', 'match',
  'maybe', 'mayor', 'meant', 'media', 'merit', 'metal', 'meter', 'might', 'minor', 'model', 'money', 'month',
  'moral', 'motor', 'mount', 'mouse', 'mouth', 'movie', 'music', 'nerve', 'never', 'night', 'noble', 'noise',
  'north', 'novel', 'nurse', 'ocean', 'offer', 'often', 'opera', 'order', 'organ', 'other', 'ought', 'outer',
  'owner', 'paint', 'panel', 'panic', 'paper', 'party', 'pause', 'peace', 'peach', 'phone', 'photo', 'piece',
  'pilot', 'pitch', 'place', 'plain', 'plane', 'plant', 'plate', 'point', 'pound', 'power', 'press', 'price',
  'pride', 'prime', 'print', 'prior', 'prize', 'proof', 'proud', 'prove', 'pulse', 'pupil', 'queen', 'quick',
  'quiet', 'quite', 'radio', 'raise', 'range', 'rapid', 'reach', 'react', 'ready', 'refer', 'relax', 'reply',
  'right', 'river', 'rough', 'round', 'route', 'royal', 'rural', 'salad', 'scale', 'scare', 'scene', 'scope',
  'score', 'scout', 'scrap', 'sense', 'serve', 'seven', 'shade', 'shake', 'shall', 'shame', 'shape', 'share',
  'sharp', 'sheep', 'sheet', 'shelf', 'shell', 'shift', 'shine', 'shirt', 'shock', 'shoot', 'shore', 'short',
  'shout', 'sight', 'silly', 'since', 'skill', 'skirt', 'slave', 'sleep', 'slice', 'slide', 'slope', 'small',
  'smart', 'smell', 'smile', 'smoke', 'snake', 'solar', 'solid', 'solve', 'sorry', 'sound', 'south', 'space',
  'spare', 'speak', 'speed', 'spell', 'spend', 'spill', 'spite', 'split', 'spoke', 'spoon', 'sport', 'spray',
  'staff', 'stage', 'stain', 'stair', 'stake', 'stand', 'stare', 'start', 'state', 'steak', 'steal', 'steam',
  'steel', 'steep', 'steer', 'stick', 'still', 'sting', 'stock', 'stone', 'stood', 'store', 'storm', 'story',
  'stove', 'strip', 'study', 'stuff', 'style', 'sugar', 'super', 'swear', 'sweep', 'sweet', 'swing', 'table',
  'taste', 'teach', 'tense', 'thank', 'their', 'theme', 'there', 'these', 'thick', 'thing', 'think', 'third',
  'those', 'three', 'throw', 'thumb', 'tight', 'title', 'toast', 'today', 'tooth', 'topic', 'total', 'touch',
  'tough', 'towel', 'tower', 'trace', 'track', 'trade', 'trail', 'train', 'treat', 'trend', 'trial', 'tribe',
  'trick', 'troop', 'truck', 'trust', 'truth', 'twice', 'uncle', 'under', 'until', 'upper', 'upset', 'urban',
  'usual', 'value', 'video', 'virus', 'visit', 'voice', 'waste', 'watch', 'water', 'weigh', 'whale', 'wheat',
  'wheel', 'where', 'which', 'while', 'white', 'whole', 'woman', 'world', 'worry', 'worth', 'would', 'wound',
  'write', 'wrong', 'yield', 'young', 'youth',
];

const W6 = [
  'fierce', 'finger', 'finish', 'flavor', 'flight', 'flower', 'follow', 'forest', 'forget', 'freeze', 'french', 'friend',
  'galaxy', 'garage', 'garden', 'gather', 'gentle', 'govern', 'ground', 'growth', 'guitar', 'handle', 'happen', 'hazard',
  'health', 'height', 'hidden', 'hollow', 'honest', 'horror', 'impact', 'income', 'indeed', 'indoor', 'infant', 'insect',
  'inside', 'insist', 'insure', 'intend', 'intent', 'invite', 'island', 'itself', 'jacket', 'jungle', 'junior', 'ladder',
  'leader', 'league', 'length', 'lesson', 'letter', 'likely', 'liquid', 'listen', 'little', 'manage', 'manner', 'market',
  'master', 'matter', 'melody', 'member', 'memory', 'mental', 'method', 'middle', 'minute', 'mirror', 'modern', 'moment',
  'mother', 'motion', 'murder', 'museum', 'mutual', 'myself', 'narrow', 'nation', 'native', 'nature', 'nearly', 'needle',
  'normal', 'notice', 'notion', 'number', 'object', 'office', 'oppose', 'option', 'orange', 'origin', 'output', 'palace',
  'parade', 'parent', 'pencil', 'people', 'pepper', 'period', 'person', 'phrase', 'planet', 'player', 'please', 'plenty',
  'pocket', 'police', 'policy', 'polite', 'powder', 'praise', 'prefer', 'pretty', 'priest', 'prison', 'profit', 'prompt',
  'proper', 'public', 'purple', 'rather', 'really', 'reason', 'recall', 'recent', 'recipe', 'record', 'reduce', 'reform',
  'refuse', 'regard', 'region', 'reject', 'relate', 'relief', 'remain', 'remark', 'remind', 'remote', 'remove', 'repair',
  'repeat', 'report', 'rescue', 'resist', 'resort', 'result', 'return', 'reveal', 'review', 'reward', 'sample', 'school',
  'screen', 'script', 'search', 'season', 'second', 'secret', 'secure', 'select', 'senior', 'series', 'settle', 'severe',
  'should', 'shower', 'signal', 'silent', 'silver', 'simple', 'single', 'sister', 'slight', 'smooth', 'social', 'source',
  'speech', 'sphere', 'spirit', 'spread', 'spring', 'square', 'stable', 'steady', 'stream', 'street', 'stress', 'strict',
  'strike', 'string', 'stroke', 'strong', 'submit', 'sudden', 'suffer', 'summer', 'supply', 'survey', 'switch', 'symbol',
  'system', 'tackle', 'target', 'theory', 'though', 'thread', 'threat', 'throat', 'ticket', 'toilet', 'tomato', 'tongue',
  'toward', 'travel', 'twelve', 'twenty', 'useful', 'valley', 'vessel', 'victim', 'violin', 'visual', 'volume', 'wealth',
  'weight', 'window', 'winner', 'winter', 'wisdom', 'within', 'wonder', 'writer', 'yellow',
];

const W7 = [
  'fortune', 'forward', 'general', 'history', 'holiday', 'horizon', 'imagine', 'inspire', 'install', 'instant', 'instead', 'kitchen',
  'leather', 'lecture', 'library', 'machine', 'measure', 'medical', 'mention', 'mistake', 'morning', 'natural', 'neither', 'network',
  'nothing', 'nuclear', 'obvious', 'opinion', 'outcome', 'outside', 'patient', 'pattern', 'perfect', 'perform', 'perhaps', 'picture',
  'plastic', 'popular', 'precise', 'prepare', 'present', 'prevent', 'private', 'problem', 'process', 'produce', 'product', 'profile',
  'program', 'project', 'promise', 'purpose', 'quality', 'quarter', 'receive', 'reflect', 'regular', 'release', 'replace', 'require',
  'reserve', 'resolve', 'respect', 'respond', 'science', 'section', 'session', 'shelter', 'similar', 'situate', 'soldier', 'special',
  'station', 'stomach', 'strange', 'stretch', 'student', 'subject', 'succeed', 'suggest', 'support', 'suppose', 'surface', 'survive',
  'suspect', 'thought', 'through', 'tonight', 'traffic', 'trouble', 'typical', 'various', 'vehicle', 'veteran', 'victory', 'village',
  'virtual', 'weather', 'welcome', 'whisper', 'without', 'witness',
];

/** The dictionary as one set: only 3- to 7-letter lowercase words count. */
export const WORDS = new Set([...W3, ...W4, ...W5, ...W6, ...W7]);

/** How many words the dictionary holds (shown on the title screen). */
export const WORD_COUNT = WORDS.size;

/** True when `word` is a word the game accepts. */
export function isWord(word) {
  return WORDS.has(word);
}

/** Points for one letter, before the word-length bonus and the chain multiplier. */
export function letterPoints(letter) {
  return LETTER_POINTS[letter] ?? 1;
}
