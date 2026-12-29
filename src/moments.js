// These are imagined memories, written from the far end of 2027.
const moments = [
  {
    id: 'japan', title: 'Spring in Japan', icon: 'flower', tilt: -2.35,
    image: '@@asset(japan.webp)',
    alt: 'Pink cherry blossoms frame Mount Fuji and a red pagoda.',
    note: 'You tapped my shoulder just as the clouds moved off Mount Fuji. I had the camera ready, but I spent the first few seconds watching you see it. We finally made it to Japan.',
    step: 'Pick a week for Japan together and put it on our calendar.'
  },
  {
    id: 'wedding', title: 'Growing together', icon: 'heart', tilt: 1.35,
    image: '@@asset(wedding.webp)',
    alt: 'Two newlyweds holding hands under marigolds by a lake at sunset.',
    note: 'Remember how tightly we held hands that day? I felt it again tonight when we sat down to talk about the year. My favourite part was hearing what you want to try next and figuring out how I can help.',
    step: 'Take a walk and ask each other, “What do you want more of this year?”'
  },
  {
    id: 'keys', title: 'A home of our own', icon: 'key', tilt: -1.5,
    image: '@@asset(keys.webp)',
    alt: 'A brass key held up to the front door of a sunny house covered in flowers.',
    note: 'We tried both keys, just because we could. The house we bought still echoes, so we sat on the floor and ate dinner out of the boxes. We already know which window gets the best morning light.',
    step: 'Each write down three things that would make a house feel like home. Compare lists.'
  },
  {
    id: 'desk', title: 'Work that matters', icon: 'spark', tilt: 1.75,
    image: '@@asset(desk.webp)',
    alt: 'A laptop and sketchbook in a bright window overlooking the city.',
    note: 'Someone wrote to say the tool I built gave them an hour back every day. I read the message out loud to you twice. Learning new tech by building things for real people brought me back to my career. And now people pay for something I made.',
    step: 'Ask one person what eats up their week. Try a new tool to build a small fix for them.'
  },
  {
    id: 'run', title: 'Stronger together', icon: 'sun', tilt: -1.25,
    image: '@@asset(run.webp)',
    alt: 'A couple jogging along the lake together at sunrise.',
    note: 'We used to turn back at the first bend. This morning we ran all the way round the lake, still talking. Somewhere along the way our short walks became a habit, and I started looking forward to exercise.',
    step: 'Leave our shoes by the door and go for a twenty-minute walk together tomorrow.'
  },
  {
    id: 'bali', title: 'Two tickets to Bali', icon: 'wave', tilt: 2.25,
    image: '@@asset(bali.webp)',
    alt: 'A turquoise bay beneath the green cliffs of Nusa Penida, Bali.',
    note: 'We thought we’d spend an hour on that stretch of coast. Then we found a patch of shade and stayed until the light changed. We’ve got room for two more places on our list. You pick one, I’ll pick one.',
    step: 'Choose one thing each we want to do in Bali and plan a day around both.'
  },
  {
    id: 'free', title: 'Debt free', icon: 'bird', tilt: -1.9,
    image: '@@asset(free.webp)',
    alt: 'Paper cranes rise from a checked ledger and fly out to sea.',
    note: 'I refreshed the page one more time. The balance was still zero. We put the last payment date on the calendar, right beside our wedding anniversary. I want to remember how it felt to let out that breath.',
    step: 'Sit down together and put every balance and due date on one private page.'
  },
  {
    id: 'friends', title: 'A table full of friends', icon: 'stars', tilt: 1.6,
    image: '@@asset(friends.webp)',
    alt: 'Friends share dinner under string lights on a rooftop at dusk.',
    note: 'We ran out of matching chairs again. I’m glad we stopped waiting for a special occasion to invite people over. Tonight an old friend got to meet a new one, and the two of us stayed up laughing about it while we washed up.',
    step: 'Send a dinner invitation with an actual date to a friend we’ve missed.'
  },
  {
    id: 'home', title: 'Room to breathe', icon: 'leaf', tilt: -1.55,
    image: '@@asset(home.webp)',
    alt: 'Two cups of chai on a leafy balcony during a rain shower.',
    note: 'It rained all Sunday. We made chai, took ten minutes to plan the week and left one evening completely empty. I used to carry the whole list in my head. I feel calmer knowing what can wait.',
    step: 'Put a short Sunday planning ritual on the calendar and keep one evening free.'
  }
]
const trainPicture = '@@asset(train.webp)'
const letterText = [
  'Of all the things I hoped for this year, there’s one I could never quite fit into a picture. It’s the way you reach back for my hand when we’re walking through a crowd.',
  'You did it in Japan. You did it on the way to the beach in Bali. You did it in the middle of the grocery shop on an ordinary Tuesday, and that’s the one I keep thinking about.',
  'I found my way back to work I care about. We got stronger, made room for friends and turned a key in a door we own. I hope you felt me making room for your dreams, too.',
  'Two places left to pick. One each. Wherever we go next, I want to grow with you.'
].join('\n\n')
