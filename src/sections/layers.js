export const layers = [
  {
    name: 'Desktop context',
    detail: 'The visible detail that gives a question its meaning, like the date on a return policy.',
    trace: [[-.9, -.5], [.9, -.5], [.9, .45], [-.9, .45], [-.9, -.5]],
  },
  {
    name: 'Audio input',
    detail: 'A question spoken in your own words. In the Windows app, release Alt+X to send it.',
    trace: [[-1.1, 0], [-.7, 0], [-.47, -.3], [-.2, .36], [.1, -.27], [.39, .24], [.65, 0], [1.1, 0]],
  },
  {
    name: 'Interpretation',
    detail: 'The question and the relevant context come together so the answer can address what you meant.',
    trace: [[-.94, -.36], [-.35, -.36], [0, 0], [.37, -.36], [.94, -.36], [.94, .3], [.37, .3], [0, 0], [-.35, .3], [-.94, .3], [-.94, -.36]],
  },
  {
    name: 'Response',
    detail: 'A direct explanation, a few steps, or a comparison can each make a different question easier to understand.',
    trace: [[-1, -.36], [1, -.36], [1, .43], [-.47, .43], [-.9, .59], [-.9, .43], [-1, .43], [-1, -.36]],
  },
  {
    name: 'Visual communication',
    detail: 'A drawing or on-screen highlight can make a spatial idea clearer. These overlays are in development.',
    trace: [[-1, -.25], [0, .42], [1, -.25]],
  },
];
