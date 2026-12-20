// Authored demonstration content. No live weather, transport or AI services.
export const scenarios = [
  {
    id: 'outside', label: 'A day outside', app: 'Saturday, unhurried', kind: 'Forecast',
    title: 'A little rain.\nStill a good day out.', note: 'Riverside walk · Saturday afternoon',
    focus: '40% chance of rain', detail: '14–17°C · Light breeze · Showers possible',
    question: 'Does 40% mean it rains for 40% of the day?',
    format: 'A clearer explanation', answerTitle: 'It’s a chance, not a duration.',
    answer: 'A 40% chance means rain is possible at a given point in the forecast area during that period. It doesn’t tell you how long it will rain.',
    takeaway: 'Keep the walk. Bring a light raincoat.',
  },
  {
    id: 'dinner', label: 'Something for dinner', app: 'The everyday kitchen', kind: 'Recipe note',
    title: 'Dinner, with\nwhat’s already here.', note: 'Lemon pasta · Serves two',
    focus: 'Emulsify with pasta water', detail: 'Pasta · Lemon · Olive oil · Parmesan',
    question: 'What does emulsify mean here?',
    format: 'A few simple steps', answerTitle: 'Turn oil and water into a sauce.',
    steps: ['Keep a mug of the starchy pasta water.', 'Add a small splash to the oil and lemon.', 'Toss vigorously. Add more water until glossy.'],
    takeaway: 'The starch helps the sauce cling to the pasta.',
  },
  {
    id: 'away', label: 'A weekend away', app: 'A small escape', kind: 'Journey planner',
    title: 'Less rushing.\nMore weekend.', note: 'Two ways to reach the coast',
    focus: 'Direct or one change?', detail: 'Illustrative timetable · Saturday morning',
    question: 'Which train gives me more time there?',
    format: 'A useful comparison', answerTitle: 'The earlier arrival has a trade-off.',
    comparison: [['09:10 direct', 'Arrives 10:42', 'No changes'], ['09:25 connecting', 'Arrives 10:35', 'One change']],
    answer: 'The connection arrives 7 minutes earlier. The direct train is simpler if you would rather avoid changing trains.',
    takeaway: 'A little more time, or a little less rushing.',
  },
];

export const stateCopy = {
  idle: 'A familiar moment. A question worth asking.',
  activating: 'Hold Alt+X to ask.',
  listening: 'Hold while speaking. This question is scripted.',
  processing: 'Release to send. The demo highlights the relevant detail.',
  responding: 'An answer in the form the question needs.',
  completed: 'A little more clarity. Back to your day.',
  interrupted: 'Demo stopped. Start again whenever you like.',
};
