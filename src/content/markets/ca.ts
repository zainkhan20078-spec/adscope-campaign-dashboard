// Canadian English and Quebec French (vous). French punctuation follows Quebec usage: a non-breaking
// space before a colon and inside « », and none before ; ? or !.
import type { Market } from './types.ts'

export const ca: Market = {
  id: 'ca',
  country: 'Canada',
  locales: { number: 'en-CA', date: 'en-CA' },
  currency: 'CAD',
  currencyName: 'Canadian dollars',
  currencyLabel: 'CA$',
  maxStartCities: 10,
  stages: [
    {
      name: 'Your cities',
      inSentence: 'your chosen cities',
      description: 'Confirm the neighbourhoods and suburbs you actually serve in each city.',
    },
    {
      name: 'Home provinces',
      inSentence: 'your cities’ home provinces',
      description: 'The rest of each chosen city’s province. Exclude the cities where Meta supports it.',
    },
    {
      name: 'Rest of Canada',
      inSentence: 'the rest of Canada',
      description: 'The other provinces and the territories, only if provincial results hold up.',
    },
  ],
  samples: [
    {
      locale: 'en-CA',
      name: 'English (Canada)',
      artwork: [
        { file: 'ca-en-a', alt: 'Catchment ad, marked “AI-assisted, human-led”. Headline: “Start close to home.” A dot map of Canada from coast to coast, with the United States left plain, showing six separate unnamed city areas, each inside its own magenta boundary. “Your next customers start with a clear plan.” Button: “Book a discovery call”.' },
        { file: 'ca-en-b', alt: 'Catchment ad. “Local ads.” then “Clearer decisions.”, with the letters of “Clearer” growing from hairline to black. “Get AI-assisted creative, local targeting and straightforward weekly reports.” Button: “Book a discovery call”.' },
      ],
      gloss: null,
      copy: {
        ad: {
          headline: 'Start close to home. Your next customers start with a clear plan.',
          body: 'Running a business doesn’t leave much time for constant ad testing. Get AI-assisted creative, local targeting and clear weekly reporting for your Facebook and Instagram campaigns. Book a discovery call to talk about your goals and budget.',
          tagline: 'Local ads. Clearer decisions.',
          cta: 'Book Now',
        },
        calendar: {
          'w1-mon': '“Your city first. Your next customers next.”',
          'w1-wed': '15 to 25 seconds: AI-assisted ad management with human review',
          'w1-fri': '“From brief to booked call”: offer, creative, targeting, measurement, optimization',
          'w1-paid': 'Launch two concepts against one agreed conversion goal',
          'w2-mon': '“More clicks don’t mean better leads.”',
          'w2-wed': 'Sample creative revision, labelled as an illustration',
          'w2-fri': 'Five things to check before spending on local ads',
          'w2-paid': 'Review the funnel and lead quality; test one opening hook',
          'w3-mon': 'Explain what your weekly report promises',
          'w3-wed': 'Authorized walkthrough of how you work, showing no account data',
          'w3-fri': 'What a useful weekly report includes',
          'w3-paid': 'Replace weak creative once there is enough evidence; test a form or landing page change',
          'w4-mon': 'Discovery call invitation with a verified offer',
          'w4-wed': 'Answer one real customer objection',
          'w4-fri': 'From your city to the rest of Canada, without promises',
          'w4-paid': 'Assess whether you’re ready to expand; stay in your starting cities if the numbers aren’t there yet',
        },
        carousel: [
          'Start with your local market.',
          'Make your offer clear.',
          'Test image and video creative.',
          'Track qualified leads.',
          'Expand when the results support it.',
        ],
        video: [
          '“Running a local business? Not much time for ads?”',
          'Show the creative, targeting and reporting work',
          'AI assistance plus human review',
          'Invitation to a discovery call',
        ],
      },
    },
    {
      locale: 'fr-CA',
      name: 'French (Canada)',
      artwork: [
        { file: 'ca-fr-a', alt: 'Catchment ad in French, marked “L’IA aide, l’humain décide”. Headline: “Commencez près de chez vous.” A dot map of southern Quebec and the St Lawrence with six city areas, each inside its own magenta boundary. “Un plan clair pour aller chercher vos prochains clients.” Button: “Réservez un appel découverte”.' },
        { file: 'ca-fr-b', alt: 'Catchment ad in French. “Publicité locale.” then “Décisions plus claires.”, with the letters of “claires” growing from hairline to black. “Misez sur des visuels créés avec l’aide de l’IA, un ciblage local et des rapports hebdomadaires clairs.” Button: “Réservez un appel découverte”.' },
      ],
      copy: {
        ad: {
          headline: 'Commencez près de chez vous. Un plan clair pour aller chercher vos prochains clients.',
          body: 'Quand on dirige une entreprise, on a peu de temps pour tester des publicités sans arrêt. Misez sur des visuels créés avec l’aide de l’IA, un ciblage local et des rapports hebdomadaires clairs pour vos campagnes Facebook et Instagram. Réservez un appel découverte pour parler de vos objectifs et de votre budget.',
          tagline: 'Publicité locale. Décisions plus claires.',
          cta: 'Réserver',
        },
        calendar: {
          'w1-mon': '«\u00a0Votre ville d’abord. Vos prochains clients ensuite.\u00a0»',
          'w1-wed': 'De 15 à 25 secondes\u00a0: gestion publicitaire assistée par l’IA, avec révision humaine',
          'w1-fri': '«\u00a0Du breffage à l’appel réservé\u00a0»\u00a0: offre, visuels, ciblage, mesure et optimisation',
          'w1-paid': 'Lancer deux concepts avec un même objectif de conversion convenu',
          'w2-mon': '«\u00a0Plus de clics ne veut pas dire de meilleurs clients potentiels.\u00a0»',
          'w2-wed': 'Exemple de retouche d’une publicité, présenté à titre d’illustration',
          'w2-fri': 'Cinq points à vérifier avant d’investir en publicité locale',
          'w2-paid': 'Examiner le parcours client et la qualité des demandes; tester une nouvelle accroche',
          'w3-mon': 'Expliquer ce que promet votre rapport hebdomadaire',
          'w3-wed': 'Aperçu autorisé de votre façon de travailler, sans aucune donnée de compte à l’écran',
          'w3-fri': 'Ce que contient un rapport hebdomadaire utile',
          'w3-paid': 'Remplacer les visuels peu performants quand les données suffisent; tester une modification du formulaire ou de la page de destination',
          'w4-mon': 'Invitation à un appel découverte, avec une offre vérifiée',
          'w4-wed': 'Répondre à une vraie objection d’un client',
          'w4-fri': 'De votre ville au reste du Canada, sans rien promettre',
          'w4-paid': 'Évaluer s’il est temps d’élargir; rester dans les villes de départ tant que la rentabilité n’est pas démontrée',
        },
        carousel: [
          'Commencez par votre marché local.',
          'Présentez une offre claire.',
          'Mettez à l’essai des images et des vidéos.',
          'Suivez les demandes qualifiées.',
          'Élargissez quand les résultats le justifient.',
        ],
        video: [
          '«\u00a0Une entreprise à faire rouler, et peu de temps pour la pub?\u00a0»',
          'Montrer le travail de création, de ciblage et de production des rapports',
          'L’aide de l’IA et une révision humaine',
          'Invitation à un appel découverte',
        ],
      },
      gloss: {
        ad: {
          headline: 'Start close to home. A clear plan to go and get your next customers.',
          body: 'When you run a business, you have little time to test ads nonstop. Count on visuals created with AI help, local targeting and clear weekly reports for your Facebook and Instagram campaigns. Book a discovery call to talk about your goals and your budget.',
          tagline: 'Local advertising. Clearer decisions.',
          cta: 'Book',
        },
        calendar: {
          'w1-mon': '“Your city first. Your next customers next.”',
          'w1-wed': '15 to 25 seconds: AI-assisted ad management, with human review',
          'w1-fri': '“From briefing to booked call”: offer, visuals, targeting, measurement and optimization',
          'w1-paid': 'Launch two concepts with one agreed conversion goal',
          'w2-mon': '“More clicks does not mean better potential customers.”',
          'w2-wed': 'Example of an ad being touched up, presented as an illustration',
          'w2-fri': 'Five points to check before investing in local advertising',
          'w2-paid': 'Examine the customer journey and the quality of leads; test a new hook',
          'w3-mon': 'Explain what your weekly report promises',
          'w3-wed': 'Authorized look at the way you work, with no account data on screen',
          'w3-fri': 'What a useful weekly report contains',
          'w3-paid': 'Replace poorly performing visuals when the data is sufficient; test a change to the form or the landing page',
          'w4-mon': 'Invitation to a discovery call, with a verified offer',
          'w4-wed': 'Answer a real objection from a customer',
          'w4-fri': 'From your city to the rest of Canada, without promising anything',
          'w4-paid': 'Assess whether it is time to widen; stay in the starting cities until profitability is shown',
        },
        carousel: [
          'Start with your local market.',
          'Present a clear offer.',
          'Try out images and videos.',
          'Follow qualified leads.',
          'Widen when the results justify it.',
        ],
        video: [
          '“A business to keep running, and little time for ads?”',
          'Show the creative, targeting and report-writing work',
          'AI help and a human review',
          'Invitation to a discovery call',
        ],
      },
    },
  ],
  example: {
    business: {
      name: 'Example Neighbourhood Ads',
      offer: 'Facebook and Instagram campaigns in English and French for CA$600 a month, after a free discovery call',
      serviceArea: 'Businesses based in Toronto and Montréal',
      qualifiedLead:
        'A business in Toronto or Montréal that asks for a discovery call and can spend at least CA$700 a month on ads',
    },
    startCities: ['toronto', 'montreal'],
    budget: { ceiling: 2000, dailyCap: 75, targetCostPerQualifiedLead: 55, maxAcquisitionCost: 450, mainShare: 80 },
    fee: 600,
    weeks: [
      {
        values: { spend: 445, reach: 15200, impressions: 31600, linkClicks: 281, landingViews: 210, leads: 12, qualifiedLeads: 7, bookedCalls: 5, attendedCalls: 4, sales: 1, revenue: 600 },
        notes: {
          observations: 'Some leads came from outside Toronto and Montréal.',
          nextActions: 'Name the city in the first line of each ad, in both languages.',
          decision: 'None this week.',
        },
      },
      {
        values: { spend: 468, reach: 15900, impressions: 33100, linkClicks: 322, landingViews: 246, leads: 16, qualifiedLeads: 10, bookedCalls: 7, attendedCalls: 5, sales: 1, revenue: 600 },
        notes: {
          observations: 'Fewer leads from outside the two cities after naming them.',
          nextActions: 'Try one new opening line against the current ad.',
          decision: 'Keep the daily cap unchanged.',
        },
      },
      {
        values: { spend: 455, reach: 15600, impressions: 32500, linkClicks: 336, landingViews: 258, leads: 17, qualifiedLeads: 10, bookedCalls: 7, attendedCalls: 6, sales: 2, revenue: 1200 },
        notes: {
          observations: 'Second week within the target cost.',
          nextActions: 'Check there is time to take more discovery calls in both languages before widening.',
          decision: 'Decide whether to add the rest of Ontario and Quebec.',
        },
      },
    ],
  },
  legalNotes: [
    {
      topic: 'Tracking and consent',
      text: 'The Privacy Commissioner of Canada says opt-out consent can be reasonable for online behavioural advertising only on conditions, including clear notice at or before collection and an easy opt-out that takes effect at once. Sensitive information needs express consent.',
      sources: [
        {
          name: 'OPC: Guidelines on privacy and online behavioural advertising',
          url: 'https://www.priv.gc.ca/en/privacy-topics/technology/online-privacy-tracking-cookies/tracking-and-ads/gl_ba_1112/',
        },
      ],
      checked: '2026-12-30',
    },
    {
      topic: 'Privacy',
      text: 'Quebec: if a technology can identify, locate or profile people, tell them first and how to turn those functions on. They must not be on by default.',
      sources: [
        {
          name: 'Commission d’accès à l’information: collecting personal information (businesses)',
          url: 'https://www.cai.gouv.qc.ca/protection-renseignements-personnels/information-entreprises-privees/collecte-renseignements-personnels_entreprises',
        },
      ],
      checked: '2026-12-30',
    },
    {
      topic: 'Language',
      text: 'Quebec: a business’s commercial posts about products or services for the Quebec market, including videos and text in images, must be in French. If they also appear in another language, the French version must be at least equivalent and as easy to reach. There are limited exceptions.',
      sources: [
        {
          name: 'Office québécois de la langue française: social media guide (2025)',
          url: 'https://www.oqlf.gouv.qc.ca/francisation/entreprises/Guide_Medias-sociaux_2025.pdf',
        },
      ],
      checked: '2026-12-30',
    },
  ],
}
