/** Core business English phrases, grouped by meeting moment. */
export const BUSINESS_PHRASEBOOK: { title: string; emoji: string; phrases: [string, string][] }[] = [
  {
    title: 'Opening a meeting',
    emoji: '👋',
    phrases: [
      ["Shall we get started?", 'A friendly way to begin.'],
      ["Thanks, everyone, for joining.", 'Polite opener for calls and meetings.'],
      ["The purpose of today's meeting is to…", 'State the goal clearly.'],
      ["Let's go through the agenda.", 'Move to the plan for the meeting.'],
    ],
  },
  {
    title: 'Giving an update',
    emoji: '📊',
    phrases: [
      ["We're on track to finish by Friday.", 'Everything is going to plan.'],
      ["We're slightly behind schedule because…", 'Admit a delay and explain.'],
      ["The main challenge at the moment is…", 'Introduce a problem.'],
      ["The next step is to…", 'Say what happens next.'],
    ],
  },
  {
    title: 'Agreeing',
    emoji: '✅',
    phrases: [
      ["I completely agree.", 'Strong agreement.'],
      ["That's a good point.", 'Acknowledge an idea.'],
      ["I'm on the same page.", 'Informal: we think the same.'],
      ["That works for me.", 'Accept a plan or time.'],
    ],
  },
  {
    title: 'Disagreeing politely',
    emoji: '🤔',
    phrases: [
      ["I see your point, but…", 'Soft disagreement.'],
      ["I'm not sure I agree with that.", 'Polite and clear.'],
      ["Have we considered…?", 'Suggest another view without saying "no".'],
      ["I'd see it slightly differently.", 'Very diplomatic.'],
    ],
  },
  {
    title: 'Interrupting & clarifying',
    emoji: '✋',
    phrases: [
      ['Sorry to interrupt, but…', 'Polite way to jump in.'],
      ['Could I just add something?', 'Ask to speak.'],
      ['Could you clarify what you mean by…?', 'Ask for more detail.'],
      ['Just to make sure I understand, …', 'Check you understood.'],
    ],
  },
  {
    title: 'Suggesting & negotiating',
    emoji: '🤝',
    phrases: [
      ["I'd like to propose…", 'Make a formal suggestion.'],
      ['What if we…?', 'Make an informal suggestion.'],
      ["Would you be open to…?", 'Invite a compromise.'],
      ["That's our best offer.", 'Signal you cannot go further.'],
      ['Can we meet halfway?', 'Suggest a compromise.'],
    ],
  },
  {
    title: 'Delivering bad news',
    emoji: '⏳',
    phrases: [
      ["I'm afraid we have a problem with…", 'Soften bad news.'],
      ['Unfortunately, we won’t be able to…', 'Say what cannot happen.'],
      ['We apologise for the inconvenience.', 'Formal apology.'],
      ["Here's what we're doing to fix it.", 'Move to the solution.'],
    ],
  },
  {
    title: 'Closing & next steps',
    emoji: '🏁',
    phrases: [
      ['To sum up, we agreed that…', 'Summarise decisions.'],
      ["Let's recap the action items.", 'List who does what.'],
      ["I'll follow up with an email.", 'Promise written follow-up.'],
      ["Let me get back to you on that.", 'Buy time for an answer.'],
      ['Thanks, everyone — good meeting.', 'Friendly close.'],
    ],
  },
];
