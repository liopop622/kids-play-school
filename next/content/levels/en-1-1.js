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
  intro: 'Splash! Doldol is alone. Where are my friends? Let us find them!',
  outro: 'Fish, boat, crab. I am not alone now! Thank you for helping me!',
  sticker: 'fish',
  tags: { subject: 'en', stage: 1, items: ['fish', 'boat', 'crab'] },
  scenes: [
    {
      bg: 'beach',
      props: [
        { pic: 'host', x: 22, y: 64, s: 1.0 },
        { pic: 'ball', x: 56, y: 87, s: 0.5, ground: true, tap: { say: ['A ball! Bounce, bounce!', 'Hop, hop, ball!', 'I want to play with friends.'], anim: 'jump' } },
        { pic: 'shell', x: 80, y: 88, s: 0.5, ground: true, tap: { say: ['A pretty shell!', 'Shh. I hear the sea.', 'Shell likes the sand.'], anim: 'spin' } },
        { pic: 'sun', x: 84, y: 16, s: 0.7, tap: { say: ['Hello, sun! It is warm.', 'Shine, sun, shine!', 'Sun sees my friends!'], anim: 'spin' } },
      ],
      say: 'Oh no! I am alone. Where are my friends? Maybe they are playing peekaboo! Let us look for them. Come with me!',
      type: 'story',
    },
    {
      bg: 'beach',
      props: [
        { pic: 'host', x: 20, y: 64, s: 1.0 },
        { pic: 'fish', x: 64, y: 64, s: 0.7, hideBehind: 'wave', peek: 0.2 },
      ],
      say: 'Look at the waves! Something jumps. Blub, blub! Can you see a fin? Let us look.',
      type: 'pick',
      ask: 'Where is the fish?',
      answer: 'fish',
      choices: ['fish', 'crab', 'turtle'],
      hint: 'Look at the waves. Blub, blub!',
      praise: 'Yes! Hi, fish!',
      onCorrect: { anim: 'pop', target: 'fish', say: 'Peekaboo! The fish jumps. Splash! My first friend! Hello, fish! I am happy. Thank you for coming out!', also: [{ k: 'host', anim: 'jump' }] },
    },
    {
      bg: 'beach',
      props: [
        { pic: 'host', x: 20, y: 64, s: 1.0 },
        { pic: 'boat', x: 70, y: 64, s: 1.0, hideBehind: 'wave', peek: 0.3, coverS: 1.2 },
      ],
      say: 'Toot, toot! I see a little flag. Who comes on the water? Listen. Toot, toot! It is a big friend.',
      type: 'pick',
      ask: 'Where is the boat?',
      answer: 'boat',
      choices: ['boat', 'car', 'bus-blue'],
      hint: 'A boat goes on the water. Toot, toot!',
      praise: 'Good job! A big boat!',
      onCorrect: { anim: 'pop', target: 'boat', say: 'Toot, toot! The boat is here! Hello, boat! Now I have two friends. I am not sad now.', also: [{ k: 'host', anim: 'bounce' }] },
    },
    {
      bg: 'under-sea',
      props: [
        { pic: 'host', x: 22, y: 50, s: 1.0 },
        { pic: 'fish', x: 56, y: 36, s: 0.6, tap: { say: ['Fish says blub, blub!', 'Blub, blub! Hello!', 'Swim with me!'], anim: 'wiggle' } },
        { pic: 'octopus', x: 84, y: 58, s: 0.7, tap: { say: ['Octopus waves. Hi!', 'Wiggle, wiggle, wiggle!', 'I have many legs!'], anim: 'wiggle' } },
        { pic: 'shell', x: 58, y: 88, s: 0.5, ground: true, tap: { say: ['Open, close! A happy shell.', 'Click, click!', 'Shell sleeps in the sand.'], anim: 'bounce' } },
      ],
      say: 'Down we go, under the sea. Splash! Look at all the water. Who lives down here?',
      type: 'story',
    },
    {
      bg: 'under-sea',
      props: [
        { pic: 'host', x: 20, y: 50, s: 1.0 },
        { pic: 'crab', x: 66, y: 86, s: 0.7, ground: true, hideBehind: 'rock', peek: 0.2 },
      ],
      say: 'Snip, snip! I see a red claw. Someone is behind the rock. Who is it? Be quiet. Look and listen.',
      type: 'pick',
      ask: 'Where is the crab?',
      answer: 'crab',
      choices: ['crab', 'turtle', 'octopus'],
      hint: 'The crab says snip, snip!',
      praise: 'Wow! Hi, crab!',
      onCorrect: { anim: 'pop', target: 'crab', say: 'Snip! Peekaboo, Doldol! Three friends now. Hello, crab! You have a red claw!', also: [{ k: 'host', anim: 'jump' }] },
    },
    {
      bg: 'under-sea',
      props: [
        { pic: 'host', k: 'host', x: 46, y: 50, s: 1.0 },
        { pic: 'fish', x: 22, y: 40, s: 0.6 },
        { pic: 'crab', x: 76, y: 86, s: 0.7, ground: true },
        { pic: 'boat', x: 88, y: 14, s: 0.6 },
      ],
      say: 'My friends are here! Fish, crab, and the boat on the water. Say hello to my friends! A big hello!',
      type: 'say',
      word: 'Hello!',
      times: 3,
      fx: 'splash',
      praise: 'Big hello! Splash!',
      onCorrect: { anim: 'jump', target: 'host', say: 'Thank you, friends! Now I have friends! We play together. Splash, splash! What a happy day!' },
    },
  ],
};
