// Peninsular Spanish, addressing the reader as tú. Each gloss is the English meaning, not the UK wording.
import type { Market } from './types.ts'

export const es: Market = {
  id: 'es',
  country: 'Spain',
  locales: { number: 'es-ES', date: 'en-GB' },
  currency: 'EUR',
  currencyName: 'euros',
  currencyLabel: '€',
  maxStartCities: 1,
  stages: [
    { name: 'Madrid', inSentence: 'Madrid', description: 'Confirm the districts and towns you actually serve.' },
    {
      name: 'Centro region',
      inSentence: 'the Centro region',
      description: 'Castilla y León, Castilla-La Mancha and Extremadura. Exclude the Madrid area where Meta supports it.',
    },
    {
      name: 'Rest of Spain',
      inSentence: 'the rest of Spain',
      description: 'The remaining regions, only if regional results hold up.',
    },
  ],
  samples: [
    {
      locale: 'es-ES',
      name: 'Spanish (Spain)',
      artwork: [
        { file: 'es-a', alt: 'Catchment ad in Spanish, marked “La IA ayuda, las personas deciden”. Headline: “Empieza por Madrid.” A dot map of Spain on the Iberian peninsula with a magenta boundary around the Madrid region. “Consigue nuevos clientes con un plan claro.” Button: “Reserva una primera llamada”.' },
        { file: 'es-b', alt: 'Catchment ad in Spanish. “Anuncios locales.” then “Decisiones más claras.”, with the letters of “claras” growing from hairline to black. “Te ofrecemos creatividades hechas con ayuda de la IA, segmentación local e informes semanales claros.” Button: “Reserva una primera llamada”.' },
      ],
      copy: {
        ad: {
          headline: 'Empieza por Madrid. Consigue nuevos clientes con un plan claro.',
          body: 'Cuando llevas un negocio en Madrid, apenas queda tiempo para estar probando anuncios. Te ofrecemos creatividades hechas con ayuda de la IA, segmentación local e informes semanales claros de tus campañas en Facebook e Instagram. Reserva una primera llamada y hablamos de tus objetivos y tu presupuesto.',
          tagline: 'Anuncios locales. Decisiones más claras.',
          cta: 'Reservar',
        },
        calendar: {
          'w1-mon': '«Primero, Madrid. Después, tus próximos clientes».',
          'w1-wed': 'De 15 a 25 segundos: gestión de anuncios con ayuda de la IA y revisión humana',
          'w1-fri': '«Del briefing a la llamada reservada»: oferta, creatividades, segmentación, medición y optimización',
          'w1-paid': 'Lanzar dos conceptos con un mismo objetivo de conversión acordado',
          'w2-mon': '«Más clics no significa mejores clientes potenciales».',
          'w2-wed': 'Ejemplo de cómo se revisa una creatividad, identificado como ilustrativo',
          'w2-fri': 'Cinco cosas que comprobar antes de invertir en anuncios locales',
          'w2-paid': 'Revisar el embudo y la calidad de los contactos; probar un gancho inicial',
          'w3-mon': 'Explicar qué te comprometes a contar en el informe semanal',
          'w3-wed': 'Recorrido autorizado por el proceso de trabajo, sin mostrar datos de ninguna cuenta',
          'w3-fri': 'Qué incluye un informe semanal útil',
          'w3-paid': 'Cambiar las creatividades flojas cuando haya datos suficientes; probar un cambio en el formulario o en la página de destino',
          'w4-mon': 'Invitación a una primera llamada, con una oferta comprobada',
          'w4-wed': 'Responder a una objeción real de un cliente',
          'w4-fri': 'De Madrid al resto de España, sin promesas',
          'w4-paid': 'Valorar si toca ampliar; seguir en Madrid mientras las cuentas no salgan',
        },
        carousel: [
          'Empieza por tu mercado local.',
          'Deja clara tu oferta.',
          'Prueba anuncios con imagen y con vídeo.',
          'Haz seguimiento de las consultas cualificadas.',
          'Amplía cuando los resultados lo justifiquen.',
        ],
        video: [
          '«Tienes un negocio en Madrid. ¿Y poco tiempo para los anuncios?».',
          'Mostrar el trabajo de creatividad, segmentación e informes',
          'Ayuda de la IA y revisión humana',
          'Invitación a una primera llamada',
        ],
      },
      gloss: {
        ad: {
          headline: 'Start with Madrid. Win new customers with a clear plan.',
          body: 'When you run a business in Madrid, there is hardly any time left to keep testing ads. We offer creative made with AI help, local targeting and clear weekly reports on your Facebook and Instagram campaigns. Book a first call and we will talk about your goals and your budget.',
          tagline: 'Local ads. Clearer decisions.',
          cta: 'Book',
        },
        calendar: {
          'w1-mon': '“First, Madrid. Then, your next customers.”',
          'w1-wed': '15 to 25 seconds: ad management with AI help and human review',
          'w1-fri': '“From brief to booked call”: offer, creative, targeting, measurement and optimisation',
          'w1-paid': 'Launch two concepts with one agreed conversion goal',
          'w2-mon': '“More clicks does not mean better potential customers.”',
          'w2-wed': 'Example of how a piece of creative is revised, marked as illustrative',
          'w2-fri': 'Five things to check before investing in local ads',
          'w2-paid': 'Review the funnel and the quality of contacts; test an opening hook',
          'w3-mon': 'Explain what you commit to telling people in the weekly report',
          'w3-wed': 'Authorised tour of the working process, showing no data from any account',
          'w3-fri': 'What a useful weekly report includes',
          'w3-paid': 'Change weak creative once there is enough data; test a change to the form or the landing page',
          'w4-mon': 'Invitation to a first call, with a checked offer',
          'w4-wed': 'Answer a real objection from a customer',
          'w4-fri': 'From Madrid to the rest of Spain, without promises',
          'w4-paid': 'Judge whether it is time to widen; stay in Madrid while the numbers do not add up',
        },
        carousel: [
          'Start with your local market.',
          'Make your offer clear.',
          'Test ads with images and with video.',
          'Keep track of qualified enquiries.',
          'Widen when the results justify it.',
        ],
        video: [
          '“You have a business in Madrid. And little time for ads?”',
          'Show the creative, targeting and reporting work',
          'AI help and human review',
          'Invitation to a first call',
        ],
      },
    },
  ],
  example: {
    business: {
      name: 'Example Anuncios Madrid',
      offer: 'Facebook and Instagram campaigns for €450 a month, after a free first call',
      serviceArea: 'Businesses based in Madrid',
      qualifiedLead: 'A Madrid business that asks for a first call and can spend at least €500 a month on ads',
    },
    startCities: [],
    budget: { ceiling: 1100, dailyCap: 40, targetCostPerQualifiedLead: 32, maxAcquisitionCost: 280, mainShare: 80 },
    fee: 450,
    weeks: [
      {
        values: { spend: 240, reach: 11200, impressions: 24600, linkClicks: 258, landingViews: 192, leads: 11, qualifiedLeads: 6, bookedCalls: 4, attendedCalls: 3, sales: 1, revenue: 450 },
        notes: {
          observations: 'Some enquiries came from outside the Madrid area.',
          nextActions: 'Say Madrid in the first line of the ad.',
          decision: 'None this week.',
        },
      },
      {
        values: { spend: 252, reach: 11800, impressions: 25900, linkClicks: 284, landingViews: 215, leads: 14, qualifiedLeads: 9, bookedCalls: 6, attendedCalls: 5, sales: 1, revenue: 450 },
        notes: {
          observations: 'Fewer enquiries from outside Madrid after naming it in the first line.',
          nextActions: 'Try one new opening line against the current ad.',
          decision: 'Keep the daily cap unchanged.',
        },
      },
      {
        values: { spend: 248, reach: 11500, impressions: 25100, linkClicks: 296, landingViews: 224, leads: 15, qualifiedLeads: 9, bookedCalls: 6, attendedCalls: 5, sales: 2, revenue: 900 },
        notes: {
          observations: 'Second week within the target cost.',
          nextActions: 'Check there is time to take more first calls before widening.',
          decision: 'Decide whether to add the Centro region.',
        },
      },
    ],
  },
  legalNotes: [
    {
      topic: 'Tracking and consent',
      text: 'The AEPD’s cookie guide (May 2024) says behavioural advertising cookies need informed consent. Rejecting must be offered in the same layer and at the same level as accepting.',
      sources: [{ name: 'AEPD: Guía sobre el uso de las cookies', url: 'https://www.aepd.es/guias/guia-cookies.pdf' }],
      checked: '2026-12-30',
    },
    {
      topic: 'Language',
      text: 'Before reaching Catalonia: consumers there have the right to receive invitations to buy and other consumer information at least in Catalan. The Catalan Consumer Agency also applies this to websites that actively target them.',
      sources: [
        {
          name: 'Agència Catalana del Consum: Codi de consum, frequent questions',
          url: 'https://consum.gencat.cat/ca/lagencia/codi-de-consum-de-catalunya/preguntes-frequeents/',
        },
        { name: 'BOE: Ley 22/2010, article 128-1', url: 'https://www.boe.es/buscar/pdf/2010/BOE-A-2010-13115-consolidado.pdf' },
      ],
      checked: '2026-12-30',
    },
  ],
}
