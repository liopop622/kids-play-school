// Ocean world · Sunny Beach · level 3. Stage 1: hear a word, find the picture (vehicles).
// Trouble: the party is today but friends live far away. Solve: call a car, a plane and a bus to bring them. End: all friends are at the party, "Hooray!" x3.
// Every vehicle gives one small clue (a peek behind a rock or cloud) plus a sound. The English bus is bus-blue.
// Length (T-034): two short narration lines per scene, 3 taps x 3 lines on story scenes.
export default {
  id: 'en-1-3',
  world: 'en',
  region: 'en-1',
  order: 3,
  title: 'Beach Party!',
  intro: 'Splash! A party! But my friends are far away. Who can bring them?',
  outro: 'Car, plane, bus. All friends came to the party! Hooray!',
  sticker: 'airplane',
  cover: 'airplane',
  tags: { subject: 'en', stage: 1, items: ['car', 'airplane', 'bus-blue', 'dog', 'cat', 'duck', 'bear'] },
  scenes: [
    {
      bg: 'beach',
      props: [
        { pic: 'host', x: 20, y: 64, s: 1.0 },
        { pic: 'boat', x: 46, y: 64, s: 0.9, tap: { say: ['Toot, toot! My boat!', 'My boat is too slow. Friends are far!', 'A boat can\'t go on sand.'], anim: 'bounce' } },
        { pic: 'ball', x: 58, y: 87, s: 0.5, ground: true, tap: { say: ['Kick the ball! Bounce!', 'Boing, boing!', 'Party time! Who comes first?'], anim: 'jump' } },
        { pic: 'palm', x: 92, y: 74, s: 0.9, ground: true, tap: { say: ['The tree goes swish, swish.', 'Swish, swish, swish!', 'Friends are coming soon!'], anim: 'wiggle' } },
      ],
      say: 'Today is a party! But my friends are far away. A boat is too slow. Who can bring them?',
      type: 'story',
    },
    {
      bg: 'beach',
      props: [
        { pic: 'host', x: 12, y: 64, s: 0.9 },
        { pic: 'ball', x: 34, y: 87, s: 0.5, ground: true, hideBehind: 'bush', peek: 0.15, coverS: 1.2, found: 'A ball! Bounce, bounce!' },
        { pic: 'crab', x: 60, y: 87, s: 0.6, ground: true, hideBehind: 'rock', peek: 0.12, coverS: 1.15, found: 'Snip! A party crab!' },
        { pic: 'car', x: 86, y: 87, s: 0.7, ground: true, hideBehind: 'rock', peek: 0.25, coverS: 1.4, found: 'Beep, beep! A red car!' },
      ],
      say: 'Beep, beep! Who is on the sand? Find them!',
      type: 'find',
      targets: ['ball', 'crab', 'car'],
      hint: 'Look by the bush and the rocks.',
      praise: 'Yes! The car is here!',
      onCorrect: { say: 'Hello, car! Welcome to the party!', also: [{ k: 'host', anim: 'jump' }] },
    },
    {
      bg: 'beach',
      props: [
        { pic: 'host', x: 20, y: 64, s: 1.0 },
        { pic: 'airplane', x: 64, y: 24, s: 1.0, hideBehind: 'cloud', peek: 0.3, coverS: 1.3 },
      ],
      say: 'Zoom! Look up in the sky! I see a tail behind the cloud!',
      type: 'pick',
      ask: 'Where is the plane?',
      answer: 'airplane',
      choices: ['airplane', 'boat', 'bus-blue'],
      hint: 'It flies in the sky. Zoom!',
      praise: 'Great! A big plane!',
      onCorrect: { anim: 'pop', target: 'airplane', say: 'Zoom! Hello, plane! You bring more friends. Wave, wave, wave!', also: [{ k: 'host', anim: 'bounce' }] },
    },
    {
      bg: 'beach',
      props: [
        { pic: 'host', x: 18, y: 64, s: 1.0 },
        { pic: 'car', x: 46, y: 86, s: 0.9, ground: true, tap: { say: ['Beep, beep! Party time!', 'Vroom, vroom!', 'I brought a friend.'], anim: 'go' } },
        { pic: 'airplane', x: 72, y: 22, s: 0.9, tap: { say: ['Zoom! I can fly high.', 'Whee! Look at me!', 'I brought a friend too.'], anim: 'spin' } },
        { pic: 'crab', x: 84, y: 87, s: 0.6, ground: true, tap: { say: ['Snip! I can dance.', 'Snip, snip! Party!', 'Who is next?'], anim: 'wiggle' } },
      ],
      say: 'The car and the plane are here. Hooray! Look at all my friends. Who comes next?',
      type: 'story',
    },
    {
      bg: 'beach',
      props: [],
      say: 'Honk, honk! The bus is here. Who rides the bus?',
      type: 'sort',
      items: [
        { pic: 'dog', to: 'bus', say: 'A dog on the bus!' },
        { pic: 'cat', to: 'bus', say: 'A cat on the bus!' },
        { pic: 'duck', to: 'bus', say: 'A duck on the bus!' },
        { pic: 'bear', to: 'bus', say: 'A bear on the bus!' },
      ],
      bins: [
        { k: 'bus', pic: 'bus-blue', label: 'bus' },
      ],
      hint: 'Put your friends on the blue bus.',
      praise: 'All on the bus!',
      onCorrect: { say: 'Honk! Go, bus, go! To the party! Here we come!' },
    },
    {
      bg: 'beach',
      props: [
        { pic: 'host', x: 14, y: 64, s: 0.9 },
        { pic: 'car', k: 'car', x: 40, y: 86, s: 0.7, ground: true },
        { pic: 'bus-blue', k: 'bus', x: 72, y: 86, s: 0.8, ground: true },
        { pic: 'airplane', k: 'plane', x: 50, y: 24, s: 0.8 },
      ],
      say: "Everyone is here! Car, plane, and bus. Let's shout hooray!",
      type: 'say',
      word: 'Hooray!',
      times: 3,
      fx: 'grow',
      praise: 'Hooray! So much fun!',
      onCorrect: { anim: 'jump', target: 'car', say: 'Party time! Everyone jumps and dances. What a good day! I am so happy!', also: [{ k: 'bus', anim: 'bounce' }, { k: 'plane', anim: 'spin' }] },
    },
  ],
};
