// Ocean world · Sunny Beach · level 1. Stage 1: hear a word, find the picture.
// Trouble: Doldol is alone and his friends are playing peekaboo. Solve: find each friend, then say hello together.
// Small friends hide behind things (ears/claws only, peek). The boat hides behind big waves, only its sail shows: "Toot, toot!".
// English bus is always bus-blue (never the Bangbang bus). No word said three times in one line.
// Length (T-034): two short narration lines per scene, a little talk before each question, 3 taps x 3 lines on story scenes.
export default {
  id: 'en-1-1',
  world: 'en',
  region: 'en-1',
  order: 1,
  title: 'Hello, Sea Friends!',
  intro: "Splash! Doldol is alone. Where are my friends? Let's find them!",
  outro: 'Fish, boat, crab. I am not alone now! Thank you for helping me!',
  sticker: 'fish',
  cover: 'fish',
  tags: { subject: 'en', stage: 1, items: ['fish', 'boat', 'crab', 'turtle', 'octopus'] },
  scenes: [
    {
      bg: 'beach',
      props: [
        { pic: 'host', x: 22, y: 64, s: 1.0 },
        { pic: 'ball', x: 56, y: 87, s: 0.5, ground: true, tap: { say: ['A ball! Bounce, bounce!', 'Hop, hop, ball!', 'I want to play with friends.'], anim: 'jump' } },
        { pic: 'shell', x: 80, y: 88, s: 0.5, ground: true, tap: { say: ['A pretty shell!', 'Shh. I hear the sea.', 'Shell, shell, hello!'], anim: 'spin' } },
        { pic: 'sun', x: 84, y: 16, s: 0.7, tap: { say: ['Hello, sun! It is warm.', 'Shine, sun, shine!', 'Sun sees my friends!'], anim: 'spin' } },
      ],
      say: 'Oh no! I am alone. Where are my friends? Maybe they play peekaboo. Come with me!',
      type: 'story',
    },
    {
      bg: 'beach',
      props: [
        { pic: 'host', x: 14, y: 64, s: 0.9 },
        { pic: 'fish', x: 36, y: 66, s: 0.6, hideBehind: 'wave', peek: 0.11, coverS: 1.15, k: 'f1', found: 'A fish! Hi, fish!' },
        { pic: 'fish', x: 64, y: 66, s: 0.6, hideBehind: 'wave', peek: 0.11, coverS: 1.15, k: 'f2', found: 'Two fish! Blub, blub!' },
        { pic: 'fish', x: 88, y: 66, s: 0.6, hideBehind: 'wave', peek: 0.11, coverS: 1.15, k: 'f3', found: 'Three fish! Swim with me!' },
      ],
      say: 'Look at the waves! Blub, blub. Find the fish!',
      type: 'find',
      targets: ['f1', 'f2', 'f3'],
      hint: 'Look at the waves. Blub, blub!',
      praise: 'Yes! You found the fish!',
      onCorrect: { say: 'Splash! Hello, fish! You are my first friends. I am so happy!', also: [{ k: 'host', anim: 'jump' }] },
    },
    {
      bg: 'beach',
      props: [
        { pic: 'host', x: 20, y: 64, s: 1.0 },
        { pic: 'boat', x: 70, y: 64, s: 1.0, hideBehind: 'wave', peek: 0.08, coverS: 1.25 },
      ],
      say: 'Toot, toot! I hear a sound. I see a little flag on the water.',
      type: 'pick',
      ask: 'Where is the boat?',
      answer: 'boat',
      choices: ['boat', 'car', 'bus-blue'],
      hint: 'A boat goes on the water. Toot, toot!',
      praise: 'Good job! A big boat!',
      onCorrect: { anim: 'pop', target: 'boat', say: 'Toot, toot! Hello, boat! Now I have two friends. Fish and boat. Yay! Toot, toot, boat!', also: [{ k: 'host', anim: 'bounce' }] },
    },
    {
      bg: 'under-sea',
      props: [
        { pic: 'host', x: 22, y: 50, s: 1.0 },
        { pic: 'fish', x: 56, y: 36, s: 0.6, tap: { say: ['Fish says blub, blub!', 'Blub, blub! Hello!', 'Swim with me!'], anim: 'wiggle' } },
        { pic: 'octopus', x: 84, y: 58, s: 0.7, tap: { say: ['Octopus waves. Hi!', 'Wiggle, wiggle, wiggle!', 'I have many legs!'], anim: 'wiggle' } },
        { pic: 'shell', x: 58, y: 88, s: 0.5, ground: true, tap: { say: ['Open, close! A happy shell.', 'Click, click!', 'Shell sleeps in the sand.'], anim: 'bounce' } },
      ],
      say: 'Down we go, under the sea. Splash! The water is blue. Who lives here?',
      type: 'story',
    },
    {
      bg: 'under-sea',
      props: [
        { pic: 'host', x: 14, y: 46, s: 0.9 },
        { pic: 'turtle', x: 30, y: 86, s: 0.6, ground: true, hideBehind: 'rock', peek: 0.15, coverS: 1.15, found: 'A turtle! Hello, turtle!' },
        { pic: 'crab', x: 58, y: 86, s: 0.6, ground: true, hideBehind: 'rock', peek: 0.15, coverS: 1.15, found: 'Snip, snip! Hello, crab!' },
        { pic: 'octopus', x: 85, y: 86, s: 0.6, ground: true, hideBehind: 'seaweed', peek: 0.15, coverS: 1.2, found: 'Wiggle! Hello, octopus!' },
      ],
      say: 'Snip, snip! Who is hiding? Find three friends!',
      type: 'find',
      targets: ['turtle', 'crab', 'octopus'],
      hint: 'Look by the rocks and the seaweed.',
      praise: 'Wow! Three new friends!',
      onCorrect: { say: 'Turtle, crab, octopus. Hooray! Now we are all friends. Swim, swim, friends!', also: [{ k: 'host', anim: 'jump' }] },
    },
    {
      bg: 'under-sea',
      props: [
        { pic: 'host', k: 'host', x: 46, y: 50, s: 1.0 },
        { pic: 'fish', x: 22, y: 40, s: 0.6 },
        { pic: 'crab', x: 76, y: 86, s: 0.7, ground: true },
        { pic: 'boat', x: 88, y: 14, s: 0.6 },
      ],
      say: 'My friends are all here! Fish, crab, and boat. Say hello to my friends!',
      type: 'say',
      word: 'Hello!',
      times: 3,
      fx: 'splash',
      praise: 'Big hello! Splash!',
      onCorrect: { anim: 'jump', target: 'host', say: 'Thank you, friends! We play together now. Splash, splash! What a happy day! Bye bye! See you soon!', also: [{ k: 'fish', anim: 'jump' }, { k: 'crab', anim: 'wiggle' }, { k: 'boat', anim: 'bounce' }] },
    },
  ],
};
