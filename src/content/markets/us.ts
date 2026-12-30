// American English. The first stage can hold several cities, so no line names one.
import type { Market } from './types.ts'

const usArtwork = [
  { file: 'us-a', alt: 'Catchment ad, marked “AI-assisted, human-led”. Headline: “Start close to home.” A dot map of the contiguous United States, with Canada and Mexico left plain, showing seven separate unnamed city areas, each inside its own magenta boundary. “Your next customers start with a clear plan.” Button: “Book a discovery call”.' },
  { file: 'us-b', alt: 'Catchment ad. “Local ads.” then “Clearer decisions.”, with the letters of “Clearer” growing from hairline to black. “Get AI-assisted creative, local targeting and straightforward weekly reports.” Button: “Book a discovery call”.' },
] as const

export const us: Market = {
  id: 'us',
  country: 'United States',
  locales: { number: 'en-US', date: 'en-US' },
  currency: 'USD',
  currencyName: 'US dollars',
  currencyLabel: 'US$',
  maxStartCities: 12,
  stages: [
    {
      name: 'Your cities',
      inSentence: 'your chosen cities',
      description: 'Confirm the neighborhoods and suburbs you actually serve in each city.',
    },
    {
      name: 'Home states',
      inSentence: 'your cities’ home states',
      description: 'The rest of each chosen city’s state. Exclude the cities where Meta supports it.',
    },
    {
      name: 'Rest of the US',
      inSentence: 'the rest of the US',
      description: 'The other states, only if statewide results hold up.',
    },
  ],
  samples: [
    {
      locale: 'en-US',
      name: 'English (US)',
      artwork: usArtwork,
      gloss: null,
      copy: {
        ad: {
          headline: 'Start close to home. Your next customers start with a clear plan.',
          body: 'Running a business doesn’t leave much time to keep testing ads. Get AI-assisted creative, local targeting and straightforward weekly reports for your Facebook and Instagram campaigns. Book a discovery call to talk through your goals and budget.',
          tagline: 'Local ads. Clearer decisions.',
          cta: 'Book Now',
        },
        calendar: {
          'w1-mon': '“Your city first. Your next customers next.”',
          'w1-wed': '15 to 25 seconds: AI-assisted ad management with human review',
          'w1-fri': '“From brief to booked call”: offer, creative, targeting, measurement, optimization',
          'w1-paid': 'Launch two concepts against one agreed-upon conversion goal',
          'w2-mon': '“More clicks don’t mean better leads.”',
          'w2-wed': 'Sample ad makeover, labeled as an illustration',
          'w2-fri': 'Five things to check before you spend on local ads',
          'w2-paid': 'Review the funnel and lead quality; test one opening hook',
          'w3-mon': 'Explain what your weekly report promises',
          'w3-wed': 'Approved walkthrough of how you work, with no account data on screen',
          'w3-fri': 'What goes into a useful weekly report',
          'w3-paid': 'Swap out weak ads once you have enough data; test a form or landing page change',
          'w4-mon': 'Invite people to a discovery call with a verified offer',
          'w4-wed': 'Answer one real customer objection',
          'w4-fri': 'From your city to the rest of the country, no big promises',
          'w4-paid': 'Decide if you’re ready to expand; stay in your starting cities if the numbers aren’t there yet',
        },
        carousel: [
          'Start with your local market.',
          'Make your offer clear.',
          'Test image and video ads.',
          'Track qualified leads.',
          'Expand when the results back it up.',
        ],
        video: [
          '“Running a local business? No time for ads?”',
          'Show the creative, targeting and reporting work',
          'AI assistance plus human review',
          'Invitation to a discovery call',
        ],
      },
    },
  ],
  example: {
    business: {
      name: 'Example Neighborhood Ads',
      offer: 'Facebook and Instagram campaigns for US$600 a month, after a free discovery call',
      serviceArea: 'Businesses based in New York, Los Angeles and Chicago',
      qualifiedLead:
        'A business in one of those cities that asks for a discovery call and can spend at least US$750 a month on ads',
    },
    startCities: ['new-york', 'los-angeles', 'chicago'],
    budget: { ceiling: 2400, dailyCap: 90, targetCostPerQualifiedLead: 65, maxAcquisitionCost: 550, mainShare: 80 },
    fee: 600,
    weeks: [
      {
        values: { spend: 540, reach: 17500, impressions: 35800, linkClicks: 322, landingViews: 241, leads: 12, qualifiedLeads: 7, bookedCalls: 5, attendedCalls: 4, sales: 1, revenue: 600 },
        notes: {
          observations: 'Some leads came from outside the three cities.',
          nextActions: 'Name the city in the first line of each ad.',
          decision: 'None this week.',
        },
      },
      {
        values: { spend: 565, reach: 18200, impressions: 37400, linkClicks: 371, landingViews: 284, leads: 17, qualifiedLeads: 10, bookedCalls: 7, attendedCalls: 5, sales: 1, revenue: 600 },
        notes: {
          observations: 'Fewer leads from outside the three cities after naming them.',
          nextActions: 'Try one new opening line against the current ad.',
          decision: 'Keep the daily cap unchanged.',
        },
      },
      {
        values: { spend: 552, reach: 17900, impressions: 36900, linkClicks: 388, landingViews: 297, leads: 18, qualifiedLeads: 11, bookedCalls: 8, attendedCalls: 6, sales: 2, revenue: 1200 },
        notes: {
          observations: 'Second week within the target cost.',
          nextActions: 'Check there is time to take more discovery calls before widening.',
          decision: 'Decide whether to add New York State, California and Illinois.',
        },
      },
    ],
  },
  legalNotes: [
    {
      topic: 'Advertising claims',
      text: 'The FTC says ads must be truthful and not deceptive, and that you need proof for your claims before an ad runs, online as anywhere else.',
      sources: [
        {
          name: 'FTC: Advertising FAQ’s, a guide for small business',
          url: 'https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business',
        },
      ],
      checked: '2026-12-30',
    },
    {
      topic: 'Privacy',
      text: 'California: businesses covered by the CCPA (it has size and data thresholds) must let people opt out of the sale or sharing of personal information, including sharing for cross-context behavioral advertising, and must honor the Global Privacy Control browser signal. Check the rules of every other state you target.',
      sources: [{ name: 'California Attorney General: CCPA', url: 'https://oag.ca.gov/privacy/ccpa' }],
      checked: '2026-12-30',
    },
  ],
}
