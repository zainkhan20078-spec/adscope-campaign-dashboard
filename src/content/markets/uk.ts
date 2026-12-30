import type { Market } from './types.ts'

export const uk: Market = {
  id: 'uk',
  country: 'United Kingdom',
  locales: { number: 'en-GB', date: 'en-GB' },
  currency: 'GBP',
  currencyName: 'pounds',
  currencyLabel: '£',
  maxStartCities: 1,
  stages: [
    { name: 'London', inSentence: 'London', description: 'Confirm the boroughs and the area you actually serve.' },
    {
      name: 'South East',
      inSentence: 'the South East',
      description: 'A proposed second area. Exclude London where Meta supports it.',
    },
    {
      name: 'Rest of the UK',
      inSentence: 'the rest of the UK',
      description: 'Remaining UK markets, only if regional results hold up.',
    },
  ],
  samples: [
    {
      locale: 'en-GB',
      name: 'English (UK)',
      artwork: [
        { file: 'uk-a', alt: 'Catchment ad, marked “AI-assisted, human-led”. Headline: “London first.” A dot map with a magenta boundary around London. “Your next customers start with a clear plan.” Button: “Book a discovery call”.' },
        { file: 'uk-b', alt: 'Catchment ad. “Local ads.” then “Clearer decisions.”, with the letters of “Clearer” growing from hairline to black. “Creative should earn attention. Measurement should earn confidence.” Button: “Let’s discuss your goals”.' },
      ],
      gloss: null,
      copy: {
        ad: {
          headline: 'London first. Your next customers start with a clear plan.',
          body: 'Running a London business leaves little time for constant ad testing. Get AI-assisted creative, local targeting and clear weekly reporting for your Facebook and Instagram campaigns. Book a discovery call to discuss your goals and budget.',
          tagline: 'Local ads. Clearer decisions.',
          cta: 'Book Now',
        },
        calendar: {
          'w1-mon': '“London first. Your next customers next.”',
          'w1-wed': '15 to 25 seconds: AI-assisted ad management with human review',
          'w1-fri': '“From brief to booked call”: offer, creative, targeting, measurement, optimisation',
          'w1-paid': 'Launch two concepts against one agreed conversion goal',
          'w2-mon': '“More clicks aren’t the same as better leads.”',
          'w2-wed': 'Sample creative revision, labelled illustrative',
          'w2-fri': 'Five things to check before spending on local ads',
          'w2-paid': 'Review the funnel and lead quality; test one opening hook',
          'w3-mon': 'Explain the weekly reporting promise',
          'w3-wed': 'Authorised workflow walkthrough, showing no account data',
          'w3-fri': 'What a useful weekly report includes',
          'w3-paid': 'Replace weak creative once there is enough evidence; test a form or landing page change',
          'w4-mon': 'Discovery call invitation with a verified offer',
          'w4-wed': 'Answer one real customer objection',
          'w4-fri': 'From London to the rest of the UK, without promises',
          'w4-paid': 'Assess readiness to widen; stay in London if the economics are not established',
        },
        carousel: [
          'Start with your local market.',
          'Make the offer clear.',
          'Test image and video creative.',
          'Track qualified enquiries.',
          'Expand when results justify it.',
        ],
        video: [
          '“London business. Limited time for ads?”',
          'Show creative, targeting and reporting tasks',
          'AI assistance plus human review',
          'Discovery call invitation',
        ],
      },
    },
  ],
  example: {
    business: {
      name: 'Example Local Ads',
      offer: 'Facebook and Instagram campaigns for £450 a month, after a free discovery call',
      serviceArea: 'Businesses based in London',
      qualifiedLead: 'A London business that asks for a discovery call and can spend at least £500 a month on ads',
    },
    startCities: [],
    budget: { ceiling: 1200, dailyCap: 45, targetCostPerQualifiedLead: 35, maxAcquisitionCost: 300, mainShare: 80 },
    fee: 450,
    weeks: [
      {
        values: { spend: 262, reach: 9800, impressions: 21400, linkClicks: 236, landingViews: 178, leads: 11, qualifiedLeads: 6, bookedCalls: 4, attendedCalls: 3, sales: 1, revenue: 450 },
        notes: {
          observations: 'The opening line about lead quality drew more call requests than the process video.',
          nextActions: 'Say London in the first line of the ad.',
          decision: 'None this week.',
        },
      },
      {
        values: { spend: 281, reach: 10400, impressions: 23100, linkClicks: 279, landingViews: 214, leads: 15, qualifiedLeads: 9, bookedCalls: 6, attendedCalls: 5, sales: 1, revenue: 450 },
        notes: {
          observations: 'Fewer enquiries from outside London after naming it in the first line.',
          nextActions: 'Try one new opening line against the current ad.',
          decision: 'Keep the daily cap unchanged.',
        },
      },
      {
        values: { spend: 274, reach: 10100, impressions: 22800, linkClicks: 291, landingViews: 221, leads: 16, qualifiedLeads: 10, bookedCalls: 7, attendedCalls: 5, sales: 2, revenue: 900 },
        notes: {
          observations: 'Second week within the target cost.',
          nextActions: 'Check there is time to take more discovery calls before widening.',
          decision: 'Decide whether to add the South East.',
        },
      },
    ],
  },
  legalNotes: [
    {
      topic: 'Tracking and consent',
      text: 'The ICO says cookies, tracking pixels and similar technologies used for online advertising need consent under PECR, including for delivering, tracking and measuring ads. Get that consent before the Meta pixel or similar runs.',
      sources: [
        {
          name: 'ICO: storage and access technologies, online advertising',
          url: 'https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/how-do-the-rules-apply-to-online-advertising/',
        },
        {
          name: 'ICO: storage and access technologies, the exceptions',
          url: 'https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-exceptions/',
        },
      ],
      checked: '2026-12-30',
    },
  ],
}
