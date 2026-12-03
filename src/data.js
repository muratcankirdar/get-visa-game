// All the jokes live here. Edit freely.

export const DOCUMENTS = [
  // Required documents (include these)
  { id: 'passport', emoji: '🛂', title: 'Passport', desc: 'Valid 3+ months after return. Somehow.', required: true },
  { id: 'photo', emoji: '📸', title: 'Biometric photo', desc: '35x45mm. Neutral face. You have not smiled since the last rejection anyway.', required: true },
  { id: 'bank', emoji: '🏦', title: 'Bank statement (last 3 months)', desc: 'Your "savings". The officer will zoom in.', required: true },
  { id: 'flight', emoji: '✈️', title: 'Flight RESERVATION', desc: 'Reservation. Not a ticket. Never buy the ticket.', required: true },
  { id: 'hotel', emoji: '🏨', title: 'Hotel booking', desc: 'Free cancellation. 14 beds in one room. Luxury.', required: true },
  { id: 'insurance', emoji: '🩺', title: 'Travel insurance (€30.000)', desc: 'Covers everything except heartbreak.', required: true },
  { id: 'employer', emoji: '💼', title: 'Employer letter + leave approval', desc: 'Your boss signed it while sighing loudly.', required: true },
  { id: 'form', emoji: '📝', title: 'Application form (signed)', desc: 'You signed page 2 as well, right? RIGHT?', required: true },
  { id: 'sgk', emoji: '🧾', title: 'SGK work record', desc: 'Proof you have been working. Allegedly.', required: true },
  { id: 'itinerary', emoji: '📅', title: 'Day-by-day itinerary', desc: 'Day 1: Rijksmuseum. Day 2: Cry at Schiphol.', required: true },

  // Trap documents (skip these)
  { id: 'dadmoney', emoji: '💸', title: "Dad's bank statement", desc: '4.000.000 TL deposited YESTERDAY. Totally normal.', required: false, flag: 'fake_money', reaction: 'Officer: "Interesting timing."' },
  { id: 'cat', emoji: '🐈', title: 'Photo of your cat', desc: 'He is cute. He is not a financial guarantee.', required: false, flag: 'cat', reaction: 'Officer is a dog person.' },
  { id: 'cay', emoji: '🫖', title: 'A box of Rize çay for the officer', desc: 'This is a bribe. A delicious bribe.', required: false, flag: 'bribe', reaction: 'Officer: "I cannot accept this. ...Is it Rize?"' },
  { id: 'tapu', emoji: '🏠', title: "Grandmother's tapu from 1974", desc: 'A field in Yozgat. Strong ties, apparently.', required: false, flag: 'tapu', reaction: 'Officer: "Is this... a goat pasture?"' },
  { id: 'ticket', emoji: '🎫', title: 'PURCHASED non-refundable ticket', desc: 'You BOUGHT the ticket? Bold.', required: false, flag: 'bought_ticket', reaction: 'Officer: "Confidence. Misplaced, but confidence."' },
  { id: 'letter', emoji: '📜', title: 'Handwritten letter: "I promise I will come back"', desc: 'Signed with tears. Ink is smudged.', required: false, flag: 'begging', reaction: 'Officer: "Please stop."' },
  { id: 'nazar', emoji: '🧿', title: 'Nazar boncuğu', desc: 'Honestly, might help more than the bank statement.', required: false, flag: 'nazar', reaction: 'Officer: "...Can I keep this?"' },
  { id: 'marriage', emoji: '💍', title: 'Marriage certificate photocopy', desc: 'You are single. Whose is this?', required: false, flag: 'weird', reaction: 'Officer: "Whose?"' },
  { id: 'diploma', emoji: '🎓', title: 'High school diploma', desc: 'Nice. Irrelevant.', required: false, flag: 'weird', reaction: 'Officer: "Congratulations. Irrelevant."' },
  { id: 'simit', emoji: '🥯', title: 'A simit (breakfast)', desc: 'You were hungry at 06:00 in the VFS queue.', required: false, flag: 'weird', reaction: 'Officer: "Sesame seeds. In my scanner."' },
]

export const QUESTIONS = [
  {
    q: 'Why do you want to visit the Netherlands?',
    options: [
      { t: 'Tourism. Museums. Tulips. Canals.', score: 10, mood: 5, r: 'Officer: "Acceptable. Boring, but acceptable."' },
      { t: 'My cousin lives in Rotterdam and says there are jobs.', score: -15, mood: -15, flag: 'cousin', r: 'Officer writes IMMIGRATION RISK in red ink.' },
      { t: 'I heard the coffee shops are... interesting.', score: -5, mood: -5, r: 'Officer: "We have Starbucks in Turkey too, sir."' },
      { t: 'I want to see Amsterdam before I die.', score: 2, mood: -2, r: 'Officer: "Are you planning to die there?"' },
    ],
  },
  {
    q: 'How will you fund your trip?',
    options: [
      { t: 'My salary. Here is my 3-month bank statement.', score: 10, mood: 5, r: 'Officer nods. Barely.' },
      { t: 'My father deposited 4 million TL. Yesterday.', score: -10, mood: -10, flag: 'fake_money', r: 'Officer: "Yesterday. Of course."' },
      { t: 'Credit card. 12 installments.', score: 0, mood: 0, r: 'Officer: "Taksit. I have heard of this."' },
      { t: 'I will sell simit at Dam Square.', score: -20, mood: -20, flag: 'cousin', r: 'Security has been called.' },
    ],
  },
  {
    q: 'Do you have strong ties to Turkey?',
    options: [
      { t: 'A job, a family, and a lease I cannot escape.', score: 10, mood: 5, r: 'Officer: "Hmm. Plausible."' },
      { t: 'I have a cat.', score: 3, mood: 2, flag: 'cat', r: 'Officer: "Noted. The cat is not a tie."' },
      { t: 'Ties? Like... neckties?', score: -5, mood: -5, r: 'Officer closes eyes for 4 seconds.' },
      { t: 'I have 3 years left on my phone installment plan.', score: 6, mood: 3, r: 'Officer: "That is... surprisingly convincing."' },
    ],
  },
  {
    q: 'How long will you stay?',
    options: [
      { t: '7 days. Here is my itinerary, hour by hour.', score: 10, mood: 5, r: 'Officer: "Day 3, 14:00: cheese. Okay."' },
      { t: 'Until it stops raining.', score: -5, mood: -3, r: 'Officer: "So, forever."' },
      { t: '90 days in any 180. I read the rules.', score: -3, mood: -5, r: 'Officer: "Too much knowledge. Suspicious."' },
      { t: 'Depends on my cousin.', score: -15, mood: -10, flag: 'cousin', r: 'Officer underlines IMMIGRATION RISK. Twice.' },
    ],
  },
  {
    q: 'Anything else to add?',
    options: [
      { t: 'No. Thank you for your time.', score: 5, mood: 5, r: 'Officer: "Finally, a normal one."' },
      { t: 'I brought çay for you.', score: -5, mood: 3, flag: 'bribe', r: 'Officer: "I cannot accept this. ...Is it Rize?"' },
      { t: 'Please. I beg you. Please.', score: -5, mood: -5, flag: 'begging', r: 'Officer: "Please stop."' },
      { t: 'Hup Holland Hup!', score: 4, mood: 8, r: 'Officer smiles for the first time since 2019.' },
    ],
  },
]

export const TRACKER_STATUS = [
  'Application received at the consulate.',
  'Application under process.',
  'Application under process. (Still.)',
  'Your application is being processed. Do not call us.',
  'Status unchanged. The page took 40 seconds to load for this.',
  'Processing. The officer is on lunch break. Since Tuesday.',
  'Under process. Have you tried refreshing? Ha. Ha.',
  'Error 503. VFS is also waiting for something.',
  'Application under process. Your passport says hi.',
]

export const REFRESH_LINES = [
  'You refreshed. Nothing changed. You will refresh again.',
  'You refreshed. The page loaded in 38 seconds. For nothing.',
  'You refreshed while pretending to work. Your boss noticed.',
  'You refreshed at 03:12. The tracker does not work at night. Neither do you.',
  'You refreshed. Then you refreshed the refresh. Still nothing.',
  'You refreshed. A pop-up asks you to rate your VFS experience. You close it with force.',
]

export const FORUM_STORIES = [
  'Someone with €80.000 in the bank got rejected. Reason: "intention to leave not ascertained".',
  'A user says their passport came back in 3 days. Everybody calls them a liar.',
  'Thread: "Rejected for the 4th time, should I just go to Georgia?" 312 replies.',
  '"Appointment slots open at 03:00 at night", says a user. You set an alarm.',
  "Someone's visa came for exactly 5 days. Their flight was 6 days.",
  'A user got a visa with a 3-month single entry. They cried. From joy. Probably.',
  'Someone wrote a 2000-word rejection story. You read all of it. Twice.',
]

export const CALL_RESULTS = [
  'Busy. You listened to hold music for 47 minutes.',
  '"For visa inquiries, press 1." You pressed 1. The line dropped.',
  'You reached a human! The human said: "Check the tracker."',
  'Busy. The hold music was "Tulpen uit Amsterdam". It is stuck in your head now.',
]

export const SLEEP_RESULTS = [
  'You slept. You dreamed of bicycles.',
  'You slept. You dreamed the officer stamped your forehead.',
  'You slept. You woke up and checked the tracker before opening your other eye.',
]

export const NAZAR_RESULTS = [
  'The nazar glows faintly. Something, somewhere, improved.',
  'Nothing happens. The nazar also looks stressed.',
  'You feel calmer. Your grandmother would be proud.',
]

// Looks like the real Schengen refusal form. Because it is funnier that way.
export const REFUSAL_REASONS = {
  classic: 'Your intention to leave the territory of the Member States before the expiry of the visa could not be ascertained.',
  fake_money: 'The information submitted regarding your means of subsistence was not reliable. (Yesterday. Of course.)',
  cousin: 'Justification for the purpose and conditions of the intended stay was not provided. (Your cousin was mentioned.)',
  bought_ticket: 'You have purchased a non-refundable ticket before the decision. We admire the confidence.',
  missing_docs: 'The application file was incomplete. Page 2 was not signed. It is never signed.',
  bribe: 'An attempt to influence the officer was recorded. The çay was, in fact, Rize. It was still rejected.',
  cat: 'A photo of a cat was included. The officer is a dog person.',
  begging: 'The officer was asked to "please" 14 times. This is not a criterion. But still.',
  tapu: 'A land deed from 1974 was presented. The land could not be located on Google Maps.',
  weird: 'Documents were presented that nobody asked for.',
  koffie: 'The officer had a bad koffie this morning. This reason is not on the official form.',
  anxiety: 'You refreshed the tracker 400 times. The server noticed.',
}

export const APPROVAL_LINES = [
  'Congratulations! You can now be rejected at Schiphol passport control instead.',
  'Visa granted. Valid for exactly the days you asked for, minus one.',
  'Approved. Single entry. Do not leave the Schengen zone to buy cheaper cigarettes.',
  'Approved! The stroopwafels are waiting. The rain is also waiting.',
]
