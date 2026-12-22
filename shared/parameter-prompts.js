/* The Dynamic, Imagine and Perceive prompts, and the user's saved edits to them.
   Used by parameters.html, and by routine.html for its Notice button. */
const defaultDynamics = [
    'ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff'
];

// Added in version 5
const newStyles = [
    // As if — imagined circumstance
    'As if you had just been given good news',
    'As if the news hasn\'t sunk in yet',
    'As if you were calming a frightened animal',
    'As if you were reading it aloud by torchlight',
    'As if the lights had just gone out',
    'As if everyone already loved it',
    'As if you were showing someone the view',
    'As if it were none of your business',
    'As if you were waving from a departing train',
    'As if you\'d been waiting all day to say it',
    'As if you were trying not to laugh',
    'As if you had found it in an attic',
    'As if you were speaking to someone long gone',
    'As if the walls were listening',
    'As if you were thinking of one particular person',
    'As if you\'d walked for days to get here',
    'As if you were coming home and nobody is in',
    'As if it were being made up on the spot',
    'As if you were letting someone else win',
    'As if you were keeping a promise',
    'As if the floor were ice',
    'As if you were the only one who knows',

    // Voices & characters
    'A grandmother who has seen it all before',
    'A teenager pretending not to care',
    'A magician just before the reveal',
    'A detective noticing something',
    'A king with no kingdom',
    'A night-shift radio host',
    'A fisherman describing the one that got away',
    'A retired dancer hearing the old tune',
    'A ghost who doesn\'t know it yet',
    'A very polite argument',
    'A best man who has lost his notes',
    'Someone humming while they cook',
    'Someone reading their own old diary',
    'Someone speaking a second language beautifully',
    'Someone about to hang up the phone',
    'An apology that is nearly good enough',
    'A crowd going quiet',
    'A wolf at the edge of the firelight',
    'A bird that has got indoors',
    'A whale, unhurried',

    // Places & weather
    'A lighthouse in daylight',
    'A swimming pool at night',
    'An empty fairground',
    'A train platform at 5 a.m.',
    'A library in summer',
    'The last house before the sea',
    'A market packing up',
    'A theatre after everyone has gone',
    'A mountain hut with the stove lit',
    'Desert, just before sunrise',
    'The first drops of rain',
    'Wind through a half-open window',
    'Thunder too far away to worry about',
    'A frozen lake',
    'The hour after a party',
    'A garden gone wild',
    'Harbour bells',
    'A long road with one car on it',

    // Materials & texture
    'Honey off a spoon',
    'Torn paper',
    'Brushed steel',
    'Moss',
    'Smoke',
    'Dust in a beam of light',
    'Warm bread',
    'Chalk on a blackboard',
    'Linen on a washing line',
    'Stained glass',
    'Gold leaf',
    'Black coffee',
    'Driftwood',
    'Loose thread',
    'Sparks',
    'Something mended',

    // Motion & shape
    'A kite finding the wind',
    'A stone skimming across water',
    'A door closing softly',
    'A wave that never breaks',
    'A pendulum',
    'Tiptoeing',
    'Pouring',
    'Orbiting',
    'Drifting off course',
    'Turning to look back',
    'Slipping through a gap',
    'Unfolding a map',
    'Coming into focus',
    'A slow zoom out',
    'Rising like bread',
    'Rolling to a stop',
    'Leaping without looking',

    // Imaginative instructions
    'Give it a colour before you play it',
    'Decide who it is for',
    'Know what happened just before it',
    'Let the last note ask a question',
    'Hear a whole orchestra behind you',
    'Give the phrase a first word',
    'Let it be ugly, if it wants to be',
    'Play the version you\'d want to be remembered by',
    'Play it like a memory that keeps changing',
    'Tell the truth, once',
    'Paint it with one brushstroke',
    'Let something go unsaid',
    'Hear the harmony nobody is playing',
    'Play it to the back row, privately',

    // Genre & idiom transplants
    'Slow waltz in an empty ballroom',
    'New Orleans, walking home',
    'Spaghetti western',
    'Black-and-white film',
    'Silent movie',
    'Tango, at arm\'s length',
    'Last dance of the night',
    'Circus leaving town',
    'Medieval street song',
    'Torch song',
    'Brass band in the park',
    'A national anthem for a very small country',
    'Bedtime story',
    'Ghost story',
    'Fairy tale, the original version',
    'Fanfare for something tiny',
    'Carol heard through a wall',
    'Hold music, but heartbreaking'
];

const defaultStyles = [
    // Articulation & Attack
    'Legato', 'Staccato', 'Marcato', 'Tenuto',
    'Accented', 'Detached', 'Connected', 'Punchy', 'Crisp',
    
    // Emotional/Expressive
    'Lyrical', 'Singing', 'Expressive', 'Passionate', 'Tender',
    'Melancholic', 'Joyful', 'Triumphant', 'Mysterious', 'Playful',
    'Serene', 'Agitated', 'Nostalgic', 'Hopeful', 'Yearning',
    'Defiant', 'Contemplative', 'Exuberant', 'Wistful', 'Urgent',
    
    // Character/Quality
    'Warm', 'Bright', 'Dark', 'Round', 'Focused',
    'Broad', 'Narrow', 'Rich', 'Thin', 'Full',
    'Hollow', 'Brilliant', 'Mellow', 'Edgy', 'Smooth',
    'Rough', 'Silky', 'Velvety', 'Metallic', 'Wooden',
    
    // Movement/Energy
    'Flowing', 'Driving', 'Floating', 'Grounded', 'Suspended',
    'Propulsive', 'Relaxed', 'Tense', 'Released', 'Weighted',
    'Light', 'Heavy', 'Buoyant', 'Dragging', 'Pushing',
    
    // Jazz/Contemporary
    'Swinging', 'Laid-back', 'On top', 'Behind the beat', 'In the pocket',
    'Conversational', 'Bluesy', 'Angular', 'Sparse', 'Dense',
    'Cool', 'Hot', 'Earthy', 'Ethereal', 'Gutsy',

    // As if — imagined circumstance
    'As if telling a secret', 'As if arriving late to something wonderful',
    'As if remembering, not playing', 'As if the room were much larger',
    'As if someone just walked in', 'As if it were the last time',
    'As if you had all the time in the world', 'As if you were slightly out of breath',
    'As if answering a question', 'As if asking one',
    'As if someone were sleeping next door', 'As if trying to convince someone',
    'As if you already knew the ending', 'As if you didn\'t',
    'As if underwater', 'As if suspended mid-air',
    'As if the melody were borrowed from someone else',
    'As if you were being overheard', 'As if nobody could hear you',
    'As if it were folk music from a country that doesn\'t exist',

    // Voices & characters
    'A child explaining something important', 'An old person remembering',
    'A stranger being kind', 'Someone trying not to cry',
    'Someone who has just forgiven', 'A tour guide who loves their city',
    'A liar telling the truth', 'A priest', 'A comedian',
    'A drunk uncle at a wedding', 'A cat deciding whether to move',
    'Someone waking up', 'Someone falling asleep',
    'A letter never sent', 'A eulogy', 'A love note',
    'A rumour spreading', 'A confession', 'A dare',
    'Two people talking over each other', 'One person, thinking aloud',

    // Places & weather
    'Late-night kitchen', 'Empty cathedral', 'Crowded train',
    'First warm day of spring', 'Fog', 'Static electricity before a storm',
    'Rain on a tin roof', 'Snow already fallen', 'Heat haze',
    'Low winter sun', 'Streetlight through curtains', 'Candlelight',
    'A field at dusk', 'A corridor', 'A doorway',
    'Underground', 'From a distance', 'Very close to the ear',

    // Materials & texture
    'Silk over gravel', 'Ink in water', 'Sandpaper',
    'Polished stone', 'Wet clay', 'Frayed rope',
    'Cold glass', 'Old wood', 'Melting wax',
    'Something fragile you are carrying', 'Something heavy you are putting down',
    'Rust', 'Feathers', 'Steam',

    // Motion & shape
    'Downhill', 'Uphill', 'Circling', 'Spiralling inward',
    'Falling and catching itself', 'Always leaning forward',
    'Arriving before it leaves', 'Never quite landing',
    'Gathering', 'Unravelling', 'Blooming', 'Receding',
    'One long exhale', 'Interrupted', 'Insisting',
    'Getting away with something', 'Reluctant', 'Inevitable',

    // Imaginative instructions
    'Play the silence, not the notes', 'Let each note be a decision',
    'Make one note the most important', 'Make no note important',
    'Start in the middle of the story', 'Leave something out',
    'Say it twice, differently', 'Change your mind halfway',
    'Play what you\'d play if you were better', 'Play it as an accompaniment to something unheard',
    'Follow the sound, don\'t lead it', 'Play the shape before the sound',
    'Imagine the sound first, then match it', 'Sing it internally, play second',
    'Play it as if it were already beautiful', 'Play someone else\'s version',
    'Play it too slowly to be nervous', 'Give it more room than it needs',
    'Commit to the first idea', 'Refuse the obvious choice',

    // Genre & idiom transplants
    'Gospel', 'Lullaby', 'Sea shanty', 'Funeral march',
    'Nursery rhyme', 'Hymn', 'Lament', 'Dance nobody knows the steps to',
    'Film score under dialogue', 'Opening credits', 'End credits',
    'Radio jingle', 'Protest song', 'Work song',
    'Something you hum without noticing', 'Something ceremonial',
    'Baroque ornament', 'Field recording', 'Broken music box',
    ...newStyles
];

// Added in version 5. Same rule as below: notice, never instruct.
const newFocusOfAttention = [
    // The sound itself
    'The grain of the sound',
    'The brightest part of the sound',
    'The darkest part of the sound',
    'The lowest thing in the sound',
    'The highest thing in the sound',
    'The size of the sound',
    'How the sound changes while nothing changes',
    'What stays the same from note to note',
    'The colour change between two notes',
    'The moment a note becomes itself',
    'The part of the note you usually miss',
    'The air inside the sound',
    'The shimmer on top of the sound',
    'What is left when the note has gone',

    // Sensation — noticed, not corrected
    'The buzz, wherever you find it',
    'Where the vibration fades out',
    'Your own heartbeat, if it\'s there',
    'Clothing against your skin',
    'The ground, through your shoes',
    'The air on your face',
    'Warmth, wherever it is',
    'The side of you that feels heavier',
    'The stillest part of you',
    'The busiest part of you',
    'A sensation with no name',
    'What changed when the sound began',
    'What is left in your body after the note',

    // Breath, as sensation
    'The coolness of the air coming in',
    'The sound of your own breath',
    'The instant breath becomes sound',
    'What the breath feels like at the end of a phrase',

    // Listening
    'The nearest sound',
    'The furthest sound',
    'The hum of the room',
    'What the room adds',
    'What the room swallows',
    'The sound in your left ear, then your right',
    'What you would hear from across the room',
    'What you would hear from the next room',
    'The sound under the sound',
    'The part of the phrase you heard least',
    'The first note, still in your memory',
    'How much of the last phrase you can still hear',
    'The difference between this time and last time',
    'What you hear when you stop looking for anything',
    'A sound that has been there all along',

    // Spatial / Environmental
    'Where the sound seems to begin',
    'Where the sound seems to end up',
    'The distance between you and the nearest wall',
    'The space above your head',
    'The space behind the sound',
    'Light in the room',
    'The corners of the room',
    'The shape of the room, by ear',

    // Time & pulse
    'The space just before the beat',
    'The space just after the beat',
    'How long a long note feels',
    'How long a rest feels',
    'The beat nobody plays',
    'The slowest pulse you can find',
    'Time in the silence',
    'The moment one phrase becomes the next',

    // Musical shape
    'The lowest note of the phrase',
    'The smallest interval',
    'The widest interval',
    'The note before the important one',
    'The note after the important one',
    'The tension in the phrase, and where it goes',
    'The first and last notes, side by side',
    'A note that wants to move',
    'A note that is happy where it is',
    'The pattern you hadn\'t noticed',

    // What your attention is doing
    'What pulled your attention away',
    'The moment your attention came back',
    'What is loudest in your attention',
    'What is at the edge of your attention',
    'Whether you are hearing now, or remembering',
    'Whether you are hearing now, or predicting',
    'The first thing you wanted to change',
    'Something you have never noticed here before'
];

// Perceive is the *perceptual* channel: awareness of a
// sensation or a sound. Never an instruction to the body and never an
// internal state to achieve — noticing, not doing. Imagined
// circumstances, characters and moods belong in Imagine.
const defaultFocusOfAttention = [
    // Sound Production
    'Pitch center', 'Tone quality', 'Beginning of note', 'End of note',
    'Middle of note', 'Note transitions', 'Release of sound',
    'Resonance', 'Overtones', 'Core of sound', 'Projection',
    'The very first millisecond', 'The moment sound becomes silence',
    'How the note starts moving', 'Where the note stops growing',
    'The edge of the sound', 'The centre of the sound',
    'Consistency between notes', 'The seam between two notes',
    'Where the pitch settles', 'The tail of each note',

    // Sensation — noticed, not corrected
    'Weight of body', 'Points of contact', 'Vibration you can feel',
    'Temperature of the air', 'Temperature of your hands',
    'The weight of the instrument', 'Where your instrument touches you',
    'Where you feel the sound in your body', 'Where your weight is',
    'What is moving and what is still', 'Where the effort actually lives',
    'Effort level, out of ten', 'The first sensation you notice',
    'What your hands are doing without you',
    'Whatever is easiest right now', 'What the air feels like',

    // Breath, as sensation
    'The turn from in to out', 'The pause before the breath',
    'The breath before the first note', 'Recovery between phrases',
    'The moment before you begin',

    // Listening
    'Listening deeply', 'Listening to the room, not yourself',
    'The sound after you stop', 'What the sound does at a distance',
    'Listening as if to a recording', 'Hearing the note before it sounds',
    'The gap between what you heard and what came out',
    'The quietest thing you can hear', 'Sound behind you',
    'Listening without correcting', 'One voice inside the sound',
    'The silence between the notes', 'The stillness before you begin',
    'Sounds that are not you', 'Listening as if you had never heard it',
    'The sound as it arrives, not as you planned it',
    'Whatever you notice first', 'The sound you did not expect',

    // Spatial / Environmental
    'Sound of room', 'Space around you', 'Sound traveling outward',
    'Sound returning', 'Filling the space', 'Intimate projection',
    'The far wall', 'The ceiling', 'The space just past your instrument',
    'Direction of the sound', 'How far away the sound seems',

    // Time & pulse
    'Rhythmic placement', 'Breath rhythm', 'Pulse feeling', 'Groove center',
    'Where the pulse lives in your body', 'The space between beats',
    'Subdivision underneath', 'The beat you are travelling towards',
    'Length of notes, not their starts',
    'The end of the bar', 'Time passing steadily regardless',

    // Musical shape
    'Melodic shape', 'Harmonic color', 'Dynamic contour',
    'Phrase direction', 'Musical line',
    'The highest note of the phrase', 'The destination of the phrase',
    'The one note that matters most', 'Where the phrase turns around',
    'Continuity across the whole line',

    // What your attention is doing
    'Where your attention actually went', 'Attention wide, not narrow',
    'Attention on one thing only', 'Noticing when you left',
    'Staying with it to the very end', 'Nothing else in the room',
    'What you noticed but ignored', 'What you were avoiding hearing',
    ...newFocusOfAttention
];

// Items retired from the defaults and stripped from saved lists on
// migration: instructions to the body, technical/mechanical prompts,
// and internal states to achieve. All of them direct rather than notice.
const retiredDefaults = {
    focusOfAttention: [
        'Softness of eyes', 'Relaxed jaw', 'Open throat',
        'Low shoulders', 'Grounded feet', 'Balanced posture',
        'Free neck', 'Soft hands', 'Breath support',
        'Back expansion', 'Weight in the heels', 'Width across the collarbones',
        'Length through the spine', 'The floor pushing back', 'Softness behind the eyes',
        'Space between the teeth', 'Tongue resting low', 'Unclenched hands',
        'The back of the head floating up', 'Ribs moving sideways', 'Belly free to move',
        'Knees unlocked', 'Where you are gripping unnecessarily', 'The smallest effort that works',
        'Only the muscles doing the work', 'What you can stop doing', 'Speed of the air',
        'Quantity of the air', 'Breathing in the tempo', 'Breath that matches the phrase',
        'Silent inhalation', 'Not holding at the top', 'Pressure, and less of it',
        'Fingers arriving, not landing', 'Fingertips only', 'Sound going down, not out',
        'Not rushing the easy bits', 'Place of ease', 'Center of calm',
        'Inner stillness', 'Letting go', 'Present moment',
        'Non-judgment', 'Curious observation', 'Acceptance',
        'Effortlessness', 'Joy in sound', 'Connection to music'
    ]
};

// Bump when defaults gain new items, so saved lists pick them up
// without losing anything the user added or deliberately kept.
const DEFAULTS_VERSION = 5;
// Lists saved at version 4 only gain what version 5 added, so prompts the user deleted stay deleted.
const addedSinceV4 = { dynamics: [], styles: newStyles, focusOfAttention: newFocusOfAttention };

function loadList(key, defaults) {
    const saved = JSON.parse(localStorage.getItem(key));
    if (!saved) return [...defaults];
    if (Number(localStorage.getItem('defaultsVersion')) >= DEFAULTS_VERSION) return saved;
    if (Number(localStorage.getItem('defaultsVersion')) === 4) defaults = addedSinceV4[key];
    const retired = retiredDefaults[key] || [];
    const kept = saved.filter(item => !retired.includes(item));
    return kept.concat(defaults.filter(item => !kept.includes(item)));
}

// Current active values (load from localStorage or use defaults)
let dynamics = loadList('dynamics', defaultDynamics);
let styles = loadList('styles', defaultStyles);
let focusOfAttention = loadList('focusOfAttention', defaultFocusOfAttention);
// Persist the merge so it survives the version bump below
if (Number(localStorage.getItem('defaultsVersion')) < DEFAULTS_VERSION) {
    if (localStorage.getItem('dynamics')) localStorage.setItem('dynamics', JSON.stringify(dynamics));
    if (localStorage.getItem('styles')) localStorage.setItem('styles', JSON.stringify(styles));
    if (localStorage.getItem('focusOfAttention')) localStorage.setItem('focusOfAttention', JSON.stringify(focusOfAttention));
}
localStorage.setItem('defaultsVersion', DEFAULTS_VERSION);
