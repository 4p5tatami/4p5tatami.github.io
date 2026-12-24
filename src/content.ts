export const intros = [
  '* A Wild 4.5 tatami mat appeared!',
  '* You seem to have been transported to a room with infinite 4.5Tatami mats...',
  "* There's a tatami mat in front of you, but you don't see any galaxies..",
]

// One reply per attempt; the last one repeats forever.
export const fightReplies = [
  [
    'I\'m a "pacifist root", and I am not really interested in any violence,',
    'especially over an anti-portfolio interface..',
  ],
  ["You know you're swinging at a mat here?"],
  [
    "I'll eventually add some kind of easter egg for your repeated \"genocides\" attempt,",
    'but not today.',
  ],
  ['...'],
]

export const itemReply = [
  'I can\'t offer you any useful virtual items',
  'But maybe I can offer you something more precious: conversation',
]

export const mercy = {
  spare: [
    "* You tried to spare the tatami mat, but it doesn't seem to be yellow..",
    '* ...Why would you want to spare a tatami mat anyway?',
  ],
  flee: ['* You fled.'],
  // Shown on the black screen when the browser refuses window.close().
  refused: ["...the browser won't let me", 'kick you out.', '', 'Press Ctrl+W.', 'You know what to do.'],
}

export const check = [
  '* 4.5Tatami - 4.5 ATK, 1948 DEF\nJust when you think you have seen everything, there is an anthropomorphized tatami mat',
  'who works as a software engineer and considers himself a CS and Mathematics aficionado...',
]

export const resumeIntro = [
  '....resume what? was anything paused?',
  '...fine, here you go.',
]

export const achievements = {
  narration: [
    '* You get a feeling this person(ification of a 4.5 tatami mat) does not relish',
    'material achievements nearly as much as his own sense of internal satisfaction...',
  ],
  speech: [
    'One thing I am particularly fond of is my runner-up finish at ICPC Dhaka Regional 2024 Onsite.',
    'Yes, we might have missed the world finals by a hair,',
    'but it was the most riveting contest I have ever attended.',
    'I am particularly proud of my teammates for pulling off an incredible comeback',
    'in the last hours of the contest. Shout-out to kaizer and skb .',
    'Apart from that, I have some onsite accolades,',
    "but I don't really like flaunting those. They're in the resume though.",
  ],
}

export const projects = {
  narration: [
    '* ...you feel a great disturbance in the force,',
    'as if a thousand floodgates of yappucino were opened at once..',
  ],
  speech: [
    "Don't worry. I am very passionate about the things I do, but I will try not to go overboard here.",
    'I was grinding contests for most of my university life',
    'so my history of making independent projects is fairly short.',
    "There isn't much and everything is in progress.",
  ],
  topics: [
    {
      label: 'CP Verified',
      lines: [
        'Possibly the perfect intersection of my existing skills and my overall intellectual interests, and more.',
        "I'm trying to formally verify all the algorithms and data structures",
        'I have used personally throughout all these years of problem solving..',
        "If that doesn't sound super cool to you, maybe you are in the wrong place.",
      ],
    },
    {
      label: 'Cadence',
      lines: [
        'I am an audiophile with a large lossless music collection.',
        'But guess what, I am also a lazy bum who wants to blast music',
        'through speakers and headphones while lying in his bed.',
        'Most of my high-end audio equipment is connected to my PC,',
        'and the lossless files are too chunky to be stored inside puny phone storage.',
        "I didn't find any tool online that lets you control playback of local files on your PC easily,",
        'so I decided to build one myself.',
      ],
    },
    {
      label: 'Dynamic Compensation',
      lines: [
        "If you didn't know, Chaldal (used to be) a large online grocery company",
        'with a large fleet of drivers employed under a fixed monthly wage.',
        'But rewarding drivers simply based on seniority/experience instead of effort is obviously kinda unfair.',
        'So under this system, we calculate driver compensation on the fly',
        'after each delivery based on difficulty and effort.',
        'We also let drivers withdraw from their earnings at any time.',
        'Subject to some practical limitations, of course.',
      ],
    },
    {
      label: 'Others',
      lines: [
        "I've got some other things going on like a parallelization benchmark on a merkle tree,",
        'and a monitoring portal and load tester at my current workplace.',
        'Check out my resume or github to know more.',
      ],
    },
  ],
}

export const skillsNarration = [
  '* You feel as if this personification of a tatami mat would not be particularly interested in discussing his skillset....',
]

export const skillsIntro = [
  'Self-marketing is not my forte. So this is gonna be awkward.',
]

export const skillTopics = [
  {
    label: 'Languages',
    lines: [
      'I have almost a decade of competitive programming experience with C++. It\'s like my second language now.',
      "I've also dabbled a fair bit with Python in my university days.",
      'I worked with F# and C# in production for a year.',
      'I have also been building personal projects with Rust and TypeScript for a while.',
      "I especially love Rust's type system, ownership model and borrow checker.",
      "I've recently picked up theorem proving with Lean 4 and I'm progressing on that too.",
      "And I've picked up a fair bit of Go at my most recent workplace.",
    ],
  },
  {
    label: 'CS Foundations',
    lines: [
      'The most ironic part of my life is that I am not a CS graduate,',
      'but it is the field where most of my foundational skills and intellectual interests reside.',
      'It started with algorithms and data structures over almost a decade of competitive programming.',
      'When I started working, I became super interested in functional programming and type theory.',
      "Since then, I've studied up on core theories of computation, turing machines,",
      'lambda calculus, curry-howard correspondence and more.',
      'I am very fascinated with programming languages theory and formal verification as well.',
    ],
  },
  {
    label: 'Systems & Software',
    lines: [
      'I guess I should be professional about this part, as most of these were acquired at my workplaces.',
      'Most of my software engineering skills were picked up on the fly, at work.',
      "I'm used to working across the stack, but I am more comfortable in the backend.",
      "I like taking ownership of my projects. Becoming a software architect doesn't seem like a bad idea.",
      'I also like dabbling with low level stuff way more than typical CRUD work,',
      "although I can't deny the usefulness of abstractions.",
      "I've also dabbled in machine learning and frameworks like PyTorch and Tensorflow in my university years.",
    ],
  },
]
