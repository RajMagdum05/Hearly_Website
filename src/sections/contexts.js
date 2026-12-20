export const contexts = [
  {
    id: 'curiosity', label: 'Everyday curiosity', source: 'A photo from a walk', title: 'Why do puddles reflect the sky?',
    excerpt: 'A patch of water can behave like a mirror when its surface is still.',
    question: 'Why does the reflection disappear when I move?',
    format: 'Visual explanation', answer: 'Light reflects at the same angle it arrives. Step sideways and a different part of the sky reflects toward you.',
    caption: 'Incoming light → water → your eyes', visual: true,
  },
  {
    id: 'documents', label: 'Documents', source: 'An order confirmation', title: 'Your return options',
    excerpt: 'Request a return within 30 days of delivery. Items with opened seals are excluded.',
    question: 'When does the 30-day clock start?',
    format: 'Plain-language summary', answer: 'It starts when the item is delivered. The note also says that breaking the seal makes the item ineligible.',
    caption: 'Key phrase · “of delivery”',
  },
  {
    id: 'creativity', label: 'Creativity', source: 'A draft invitation', title: 'Blue Hour',
    excerpt: 'Join us on Saturday at six for an informal gathering on the rooftop.',
    question: 'How could I make this feel more inviting?',
    format: 'A suggested rewrite', answer: 'Come up to the rooftop this Saturday at six. Bring a layer, stay for the sunset, and make yourself at home.',
    caption: 'Warmer opening · Same time and place',
  },
  {
    id: 'work', label: 'Professional work', source: 'A project overview', title: 'The handoff checklist',
    excerpt: 'Sign-off: Thursday. Files: Friday. Owner for the final export: undecided.',
    question: 'What still needs an owner?',
    format: 'An action to take', answer: 'Assign someone to do the final export. The dates are already set, so that is the one decision still open.',
    caption: 'Open item · Final export',
  },
  {
    id: 'learning', label: 'Learning', source: 'A garden journal', title: 'Seedlings leaning toward the window',
    excerpt: 'The tray was turned yesterday. Today, the stems are already bending toward the glass again.',
    question: 'How does the plant know which way to bend?',
    format: 'Step-by-step explanation', answer: 'The lit side and shaded side grow at different rates. The shaded side lengthens faster, bending the stem toward the light.',
    caption: 'Light direction → Uneven growth → Bend',
  },
  {
    id: 'technical', label: 'Technical questions', source: 'A laptop storage panel', title: 'Why is storage still full?',
    excerpt: 'Available: 3.8 GB. Trash: 14.2 GB. Downloads: 8.6 GB.',
    question: 'Why didn’t deleting those files free up space?',
    format: 'A quick diagnosis', answer: 'Files in the trash can still take up disk space. Review the trash first, then empty it only if you no longer need the files.',
    caption: 'First check · Trash',
  },
];
