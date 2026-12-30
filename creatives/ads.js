/*
 * The ten 1080 x 1350 ads: wording per market, and the two templates that lay it out.
 * A: a map with a boundary. B: one word coming into focus. Open ad.html?ad=<name> to see one.
 * uk is the approved art. es, us, ca-en (which shares the us wording) and ca-fr take their wording from
 * src/content/markets/, shortened only by leaving out whole phrases.
 * A classic script, so the page works straight from disk.
 */
;(function () {
  // The mark from src/app/Logo.tsx.
  const MARK =
    '<svg width="56" height="56" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="5" fill="#b0125b"/><path d="M12.500 4.200c4 .100 7.200 2.900 7.100 6.500-.100 2-1.500 2.700-1.900 4.500-.6 2.700-2.800 4.600-6 4.500-4.200-.200-7.300-3.200-7.300-7.400 0-4.600 3.600-8.200 8.100-8.100Z" fill="none" stroke="#fff" stroke-width="2"/><circle cx="11.800" cy="12" r="2.800" fill="#fff"/></svg>'

  const ADS = {
    'uk-a': {
      lang: 'en-GB',
      disclosure: 'AI-assisted, human-led',
      headline: ['London first.'],
      map: 'uk',
      support: ['Your next customers', 'start with a clear plan.'],
      cta: 'Book a discovery call',
    },
    'uk-b': {
      lang: 'en-GB',
      title: 'Local ads.',
      lead: 'decisions.',
      focus: 'Clearer',
      support: '<strong>Creative should earn attention.</strong>Measurement should earn confidence.',
      cta: 'Let’s discuss your goals',
    },
    'es-a': {
      lang: 'es-ES',
      disclosure: 'La IA ayuda, las personas deciden',
      headline: ['Empieza', 'por Madrid.'],
      map: 'es',
      support: ['Consigue nuevos', 'clientes con', 'un plan claro.'],
      cta: 'Reserva una primera llamada',
    },
    'es-b': {
      lang: 'es-ES',
      title: 'Anuncios locales.',
      lead: 'Decisiones más',
      focus: 'claras.',
      support:
        'Te ofrecemos creatividades hechas<br>con ayuda de la IA, segmentación local<br>e informes semanales claros.',
      cta: 'Reserva una primera llamada',
    },
    'us-a': {
      lang: 'en',
      disclosure: 'AI-assisted, human-led',
      headline: ['Start close', 'to home.'],
      map: 'us',
      support: ['Your next customers', 'start with a clear plan.'],
      cta: 'Book a discovery call',
    },
    'us-b': {
      lang: 'en',
      title: 'Local ads.',
      lead: 'decisions.',
      focus: 'Clearer',
      support: 'Get AI-assisted creative, local targeting and straightforward weekly reports.',
      cta: 'Book a discovery call',
    },
    'ca-en-a': {
      lang: 'en-CA',
      disclosure: 'AI-assisted, human-led',
      headline: ['Start close', 'to home.'],
      map: 'ca-en',
      support: ['Your next customers', 'start with a clear plan.'],
      cta: 'Book a discovery call',
    },
    'ca-en-b': {
      lang: 'en-CA',
      title: 'Local ads.',
      lead: 'decisions.',
      focus: 'Clearer',
      support: 'Get AI-assisted creative, local targeting and straightforward weekly reports.',
      cta: 'Book a discovery call',
    },
    'ca-fr-a': {
      lang: 'fr-CA',
      disclosure: 'L’IA aide, l’humain décide',
      headline: ['Commencez près', 'de chez vous.'],
      map: 'ca-fr',
      support: ['Un plan clair pour', 'aller chercher vos', 'prochains clients.'],
      cta: 'Réservez un appel découverte',
    },
    'ca-fr-b': {
      lang: 'fr-CA',
      title: 'Publicité locale.',
      lead: 'Décisions plus',
      focus: 'claires.',
      support:
        'Misez sur des visuels créés avec l’aide de l’IA,<br>un ciblage local et des rapports<br>hebdomadaires clairs.',
      cta: 'Réservez un appel découverte',
    },
  }

  const brand = `<p class="brand">${MARK}Catchment</p>`

  function mapAd(ad) {
    return `${brand}
      <p class="disclosure">${ad.disclosure}</p>
      <h1 class="title">${ad.headline.join('<br>')}</h1>
      <div class="sheet"><img src="maps/${ad.map}.svg" alt=""></div>
      <p class="support">${ad.support.join('<br>')}</p>
      <p class="cta">${ad.cta}</p>`
  }

  // The focus word runs from hairline to black, one letter at a time; a full stop stays with the last letter.
  const WEIGHTS = {
    6: [200, 320, 440, 580, 740, 900],
    7: [200, 300, 400, 500, 620, 760, 900],
  }

  function typeAd(ad) {
    const letters = [...ad.focus.replace('.', '')]
    const weights = WEIGHTS[letters.length]
    const stop = ad.focus.endsWith('.') ? '.' : ''
    const focus = letters
      .map((letter, i) => `<i style="font-weight:${weights[i]}">${letter}${i === letters.length - 1 ? stop : ''}</i>`)
      .join('')
    // In English the focus word comes first; in Spanish and French it ends the sentence.
    const sharp = `<span class="sharp" aria-hidden="true">${ad.lead}</span>`
    const word = `<span class="focus" aria-hidden="true">${focus}</span>`
    const english = ad.lang.startsWith('en')
    const label = english ? `${ad.focus} ${ad.lead}` : `${ad.lead} ${ad.focus}`
    return `${brand}
      <p class="title">${ad.title}</p>
      <div class="rule"></div>
      <h1 aria-label="${label}">${english ? word + sharp : sharp + word}</h1>
      <p class="support">${ad.support}</p>
      <p class="cta">${ad.cta}</p>`
  }

  const name = new URLSearchParams(location.search).get('ad') || 'uk-a'
  const ad = ADS[name]
  if (!ad) throw new Error(`No ad called ${name}`)
  window.AD_NAMES = Object.keys(ADS)
  document.documentElement.lang = ad.lang
  document.title = `Catchment ad ${name} (1080 x 1350)`
  const board = document.createElement('main')
  board.className = `artboard ${ad.map ? 'map-ad' : 'type-ad'} ${name}`
  board.innerHTML = ad.map ? mapAd(ad) : typeAd(ad)
  document.body.append(board)
})()
