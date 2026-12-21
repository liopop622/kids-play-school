// Ocean world · Sunny Beach · level 1. Stage 1: hear a word, find the picture.
// Trouble: Doldol is alone and his friends are playing peekaboo. Solve: find each friend, then say hello together.
// Small friends hide behind things (ears/claws only, peek). The boat is big, so it comes by sound: "Toot, toot!".
// Clues are sounds and things on stage, not hard words. No word said three times in one line.
export default {
  id: 'en-1-1',
  world: 'en',
  region: 'en-1',
  order: 1,
  title: 'Hello, Sea Friends!',
  intro: 'Splash! Doldol is alone. Where are my friends?',
  outro: 'Fish, boat, crab. I am not alone now!',
  sticker: 'fish',
  tags: { subject: 'en', stage: 1, items: ['fish', 'boat', 'crab'] },
  scenes: [
    {
      bg: 'beach',
      props: [
        { pic: 'host', x: 22, y: 64, s: 1.0 },
        { pic: 'ball', x: 56, y: 87, s: 0.5, ground: true, tap: { say: ['A ball! Bounce, bounce!', 'Hop, hop, ball!'], anim: 'jump' } },
        { pic: 'shell', x: 80, y: 88, s: 0.5, ground: true, tap: { say: ['A pretty shell!', 'Shh. I hear the sea.'], anim: 'spin' } },
        { pic: 'sun', x: 84, y: 16, s: 0.7, tap: { say: ['Hello, sun! It is warm.', 'Shine, sun, shine!'], anim: 'spin' } },
      ],
      say: 'Oh no! I am alone. Where are my friends?',
      type: 'story',
    },
    {
      bg: 'beach',
      props: [
        { pic: 'host', x: 20, y: 64, s: 1.0 },
        { pic: 'fish', x: 64, y: 64, s: 0.7, hideBehind: 'wave', peek: 0.2 },
      ],
      say: 'Look! Something jumps in the waves.',
      type: 'pick',
      ask: 'Where is the fish?',
      answer: 'fish',
      choices: ['fish', 'crab', 'turtle'],
      hint: 'Look at the waves. Blub, blub!',
      praise: 'Yes! Hi, fish!',
      onCorrect: { anim: 'pop', target: 'fish', say: 'Peekaboo! The fish jumps. Splash!' },
    },
    {
      bg: 'beach',
      props: [
        { pic: 'host', x: 20, y: 64, s: 1.0 },
        { pic: 'wave', x: 70, y: 66, s: 0.8 },
      ],
      say: 'Toot, toot! Who comes on the water?',
      type: 'pick',
      ask: 'Where is the boat?',
      answer: 'boat',
      choices: ['boat', 'car', 'bus'],
      hint: 'A boat goes on the water. Toot, toot!',
      praise: 'Good job! A big boat!',
      onCorrect: { say: 'Toot, toot! The boat is here!' },
    },
    {
      bg: 'under-sea',
      props: [
        { pic: 'host', x: 22, y: 50, s: 1.0 },
        { pic: 'fish', x: 56, y: 36, s: 0.6, tap: { say: ['Fish says blub, blub!', 'Blub, blub! Hello!'], anim: 'wiggle' } },
        { pic: 'octopus', x: 84, y: 58, s: 0.7, tap: { say: ['Octopus waves. Hi!', 'Wiggle, wiggle, wiggle!'], anim: 'wiggle' } },
        { pic: 'shell', x: 58, y: 88, s: 0.5, ground: true, tap: { say: ['Open, close! A happy shell.', 'Click, click!'], anim: 'bounce' } },
      ],
      say: 'Down we go, under the sea. Splash!',
      type: 'story',
    },
    {
      bg: 'under-sea',
      props: [
        { pic: 'host', x: 20, y: 50, s: 1.0 },
        { pic: 'crab', x: 66, y: 86, s: 0.7, ground: true, hideBehind: 'rock', peek: 0.2 },
      ],
      say: 'Snip, snip! I see a red claw.',
      type: 'pick',
      ask: 'Where is the crab?',
      answer: 'crab',
      choices: ['crab', 'turtle', 'octopus'],
      hint: 'The crab says snip, snip!',
      praise: 'Wow! Hi, crab!',
      onCorrect: { anim: 'pop', target: 'crab', say: 'Snip! Peekaboo, Doldol!' },
    },
    {
      bg: 'under-sea',
      props: [
        { pic: 'host', k: 'host', x: 46, y: 50, s: 1.0 },
        { pic: 'fish', x: 22, y: 40, s: 0.6 },
        { pic: 'crab', x: 76, y: 86, s: 0.7, ground: true },
      ],
      say: 'My friends are here! Say hello!',
      type: 'say',
      word: 'Hello!',
      times: 3,
      fx: 'splash',
      praise: 'Big hello! Splash!',
      onCorrect: { anim: 'jump', target: 'host', say: 'Thank you, friends! No more alone!' },
    },
  ],
};
