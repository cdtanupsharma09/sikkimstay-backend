const { getDatabase } = require('../config/db');

const SIKKIM_KNOWLEDGE = {
  places: {
    gangtok: { desc: 'Capital city of Sikkim, great for culture, shopping at MG Marg, and visiting Rumtek Monastery.', best_for: ['urban', 'luxury'], season: 'March-June, September-December' },
    pelling: { desc: 'Known for panoramic Kanchenjunga views, Pemayangtse Monastery, and Khecheopalri Lake.', best_for: ['rural', 'adventure'], season: 'October-December, March-May' },
    lachung: { desc: 'Gateway to Yumthang Valley and Zero Point. Famous for alpine meadows and Rhododendron blooms.', best_for: ['adventure', 'eco'], season: 'April-June, September-November' },
    yuksom: { desc: 'Historic first capital of Sikkim, base camp for Dzongri and Goecha La treks.', best_for: ['adventure'], season: 'March-May, October-November' },
    ravangla: { desc: 'Home to Buddha Park and Maenam Wildlife Sanctuary. Peaceful and scenic.', best_for: ['eco', 'rural'], season: 'Year-round' },
    namchi: { desc: 'Famous for Char Dham replica and Siddheshwar Dham. Great for spiritual tourism.', best_for: ['rural', 'luxury'], season: 'October-March' },
    rumtek: { desc: 'Location of the famous Rumtek Monastery, the largest monastery in Sikkim.', best_for: ['rural'], season: 'Year-round' },
    singtam: { desc: 'Urban town near Gangtok, perfect for exploring the surrounding valley.', best_for: ['urban'], season: 'Year-round' },
  },
  attractions: [
    'Tsomgo (Changu) Lake - High-altitude lake near Gangtok',
    'Gurudongmar Lake - One of the highest lakes in the world',
    'Nathu La Pass - Historic trade route on India-China border',
    'Rumtek Monastery - Largest monastery in Sikkim',
    'Pemayangtse Monastery - 17th century royal monastery',
    'Khecheopalri Lake - Sacred wish-fulfilling lake',
    'Yumthang Valley - Valley of Flowers in North Sikkim',
    'Zero Point (Yumesamdong) - Last inhabited point in North Sikkim',
    'Tashi Viewpoint - Panoramic mountain views from Gangtok',
    'MG Marg - Gangtok\'s famous pedestrian mall',
  ],
  food: ['Momos (steamed dumplings)', 'Thukpa (noodle soup)', 'Gundruk (fermented greens)', 'Chhurpi (local cheese)', 'Tongba (millet beer)', 'Sel Roti (ring-shaped bread)', 'Phagshapa (pork with radish)', 'Kinema (fermented soybean curry)'],
  activities: ['Trek to Dzongri or Goecha La', 'Yak safari in North Sikkim', 'Rafting on Teesta River', 'Cable car ride in Gangtok', 'Organic farm stay experience', 'Monastery visits', 'Bird watching', 'Cherry blossom viewing (March-April)'],
  budget: {
    budget: 'Budget travel: ₹1,500-2,500/night. Stay in rural or eco homestays. Local transport, street food. Total: ₹3,000-5,000/day.',
    'mid-range': 'Mid-range: ₹2,500-5,000/night. Urban or adventure homestays. Mix of local and restaurant meals. Total: ₹6,000-10,000/day.',
    luxury: 'Luxury: ₹5,000-10,000+/night. Premium homestays with full services. Private guides, gourmet meals. Total: ₹15,000-25,000/day.',
  },
  seasons: {
    spring: 'March-May: Best for rhododendron blooms, pleasant weather. Ideal for trekking and sightseeing.',
    summer: 'June-August: Monsoon season. Lush greenery but some roads may be affected. Fewer tourists.',
    autumn: 'September-November: Clear skies, excellent mountain views. Best overall season.',
    winter: 'December-February: Cold but snow-covered landscapes. Gangtok is accessible but North Sikkim may close.',
  },
};

function generateAIResponse(message) {
  const msg = message.toLowerCase();
  const responses = [];

  if (msg.includes('hello') || msg.includes('hi') || msg.includes('help')) {
    return `Namaste! Welcome to SikkimStay AI Assistant. I can help you with:
• **Places to visit** in Sikkim
• **Best homestay types** for your travel style
• **Itinerary planning** based on your interests and budget
• **Local food and activities**
• **Best time to visit**

What would you like to know? 😊`;
  }

  Object.entries(SIKKIM_KNOWLEDGE.places).forEach(([place, info]) => {
    if (msg.includes(place)) {
      responses.push(`**${place.charAt(0).toUpperCase() + place.slice(1)}**: ${info.desc}\n• Best for: ${info.best_for.join(', ')} stays\n• Best season: ${info.season}`);
    }
  });

  if (msg.includes('food') || msg.includes('eat') || msg.includes('cuisine')) {
    responses.push(`**Sikkimese Cuisine** 🍜\nMust-try dishes:\n${SIKKIM_KNOWLEDGE.food.map(f => `• ${f}`).join('\n')}`);
  }

  if (msg.includes('trek') || msg.includes('trekking') || msg.includes('hike')) {
    responses.push(`**Trekking in Sikkim** 🥾\nTop treks:\n• **Dzongri Trek** (4 days) - Stunning views of Kanchenjunga from Yuksom\n• **Goecha La Trek** (10 days) - Up-close views of Kanchenjunga Base Camp\n• **Green Lake Trek** (8 days) - Remote North Sikkim wilderness\n• **Singalila Ridge** (5 days) - Ridge walk with Everest views\n\nBest season: March-May and October-November`);
  }

  if (msg.includes('budget') || msg.includes('cost') || msg.includes('price') || msg.includes('cheap') || msg.includes('expensive')) {
    responses.push(`**Budget Guide for Sikkim** 💰\n${SIKKIM_KNOWLEDGE.budget.budget}\n\n${SIKKIM_KNOWLEDGE.budget['mid-range']}\n\n${SIKKIM_KNOWLEDGE.budget.luxury}`);
  }

  if (msg.includes('season') || msg.includes('when') || msg.includes('time') || msg.includes('best time') || msg.includes('weather')) {
    const s = SIKKIM_KNOWLEDGE.seasons;
    responses.push(`**Best Time to Visit Sikkim** 🌤️\n• **Spring (Mar-May)**: ${s.spring}\n• **Summer (Jun-Aug)**: ${s.summer}\n• **Autumn (Sep-Nov)**: ${s.autumn}\n• **Winter (Dec-Feb)**: ${s.winter}`);
  }

  if (msg.includes('activities') || msg.includes('activity') || msg.includes('things to do') || msg.includes('do in')) {
    responses.push(`**Activities in Sikkim** 🎯\n${SIKKIM_KNOWLEDGE.activities.map(a => `• ${a}`).join('\n')}`);
  }

  if (msg.includes('lake') || msg.includes('gurudongmar') || msg.includes('tsomgo')) {
    responses.push(`**Famous Lakes of Sikkim** 🏔️\n• **Tsomgo Lake** (12,400 ft) - 35km from Gangtok, accessible year-round\n• **Gurudongmar Lake** (17,100 ft) - Sacred lake near North Sikkim, permit required\n• **Khecheopalri Lake** - Sacred 'Wish-Fulfilling Lake' near Pelling`);
  }

  if (msg.includes('permit') || msg.includes('inner line') || msg.includes('document')) {
    responses.push(`**Permits for Sikkim** 📋\n• **Inner Line Permit (ILP)**: Required for North Sikkim (Lachung, Gurudongmar)\n• Get ILP from: District Collector's office in Gangtok or online\n• **Nathu La Pass Permit**: Separate permit needed\n• Indian nationals need Voter ID or Aadhaar. Foreign nationals need Restricted Area Permit (RAP).`);
  }

  if (msg.includes('monastery') || msg.includes('temple') || msg.includes('spiritual')) {
    responses.push(`**Monasteries & Spiritual Sites** 🙏\n• **Rumtek Monastery** - Largest in Sikkim, near Gangtok\n• **Pemayangtse** - 17th century, near Pelling\n• **Tashiding Monastery** - Holiest in Sikkim\n• **Enchey Monastery** - 200-year-old monastery in Gangtok\n• **Namchi Char Dham** - Replica of India's 4 sacred dhams`);
  }

  if (msg.includes('book') || msg.includes('booking') || msg.includes('reserve') || msg.includes('availability')) {
    responses.push(`**How to Book on SikkimStay** 📱\n1. Browse our verified listings by type and location\n2. Check availability for your dates\n3. Book instantly with secure payment\n4. Receive confirmation from your host\n\nAll our listings are **verified** and **reviewed** by real travelers!`);
  }

  if (msg.includes('itinerary') || msg.includes('plan') || msg.includes('plan my trip') || msg.includes('schedule')) {
    responses.push(`**Trip Planning** 🗺️\nUse our **AI Itinerary Planner** to generate a personalized day-by-day itinerary!\n\nOr try these popular routes:\n• **3 Days**: Gangtok → Tsomgo Lake → Nathu La\n• **5 Days**: Gangtok → Pelling → Yuksom\n• **7 Days**: Gangtok → Lachung → Ravangla → Namchi\n• **10 Days**: Full Sikkim Circuit with trekking`);
  }

  if (responses.length === 0) {
    return `I can help you plan your perfect Sikkim trip! 🏔️\n\nTry asking me about:\n• **Places**: Gangtok, Pelling, Lachung, Yuksom, Ravangla\n• **Activities**: trekking, monasteries, organic farms\n• **Food**: local Sikkimese cuisine\n• **Budget**: travel costs and planning\n• **Best time** to visit\n• **Permits** required\n\nWhat would you like to know?`;
  }

  return responses.join('\n\n---\n\n');
}

function chat(req, res, next) {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required' });
    const response = generateAIResponse(message);
    res.json({ response });
  } catch (err) { next(err); }
}

function generateItinerary(req, res, next) {
  try {
    const { days = 5, budget = 'mid-range', interests = [], start_location = 'Gangtok' } = req.body;
    const db = getDatabase();

    const templates = {
      3: [
        { day: 1, location: 'Gangtok', places: ['MG Marg', 'Enchey Monastery', 'Tashi Viewpoint', 'Local Market'], stay: 'urban' },
        { day: 2, location: 'Tsomgo Lake & Nathu La', places: ['Tsomgo Lake', 'Nathu La Pass', 'Baba Mandir'], stay: 'urban' },
        { day: 3, location: 'Gangtok', places: ['Rumtek Monastery', 'Namgyal Institute of Tibetology', 'Shopping'], stay: 'urban' },
      ],
      5: [
        { day: 1, location: 'Gangtok', places: ['MG Marg', 'Tashi Viewpoint', 'Namgyal Institute'], stay: 'urban' },
        { day: 2, location: 'Tsomgo & Nathu La', places: ['Tsomgo Lake', 'Nathu La', 'Baba Mandir'], stay: 'urban' },
        { day: 3, location: 'Pelling', places: ['Khecheopalri Lake', 'Pemayangtse Monastery'], stay: 'rural' },
        { day: 4, location: 'Pelling', places: ['Rabdentse Ruins', 'Skywalk', 'Singshore Bridge'], stay: 'rural' },
        { day: 5, location: 'Yuksom', places: ['Dubdi Monastery', 'Kathok Lake', 'Old Capital Walk'], stay: 'adventure' },
      ],
      7: [
        { day: 1, location: 'Gangtok', places: ['MG Marg', 'Tashi Viewpoint', 'Local Markets'], stay: 'urban' },
        { day: 2, location: 'North Sikkim', places: ['Lachung Village', 'Hot Springs'], stay: 'adventure' },
        { day: 3, location: 'Yumthang Valley', places: ['Yumthang Valley', 'Zero Point', 'Rhododendron Sanctuary'], stay: 'adventure' },
        { day: 4, location: 'Ravangla', places: ['Buddha Park', 'Maenam Wildlife Sanctuary'], stay: 'eco' },
        { day: 5, location: 'Namchi', places: ['Char Dham', 'Siddheshwar Dham', 'Rock Garden'], stay: 'rural' },
        { day: 6, location: 'Pelling', places: ['Pemayangtse Monastery', 'Skywalk', 'Kanchenjunga Views'], stay: 'rural' },
        { day: 7, location: 'Gangtok', places: ['Rumtek Monastery', 'Shopping at MG Marg', 'Departure'], stay: 'urban' },
      ],
    };

    const dayPlan = templates[days] || templates[5];
    const budgetMultiplier = { 'budget': 1800, 'mid-range': 3000, 'luxury': 7000 };
    const nightlyBudget = budgetMultiplier[budget] || 3000;

    const itineraryDays = dayPlan.map(d => {
      const listings = db.prepare(
        'SELECT id, title, location, price_per_night, type FROM listings WHERE is_verified = 1 AND is_active = 1 AND type = ? AND location LIKE ? LIMIT 2'
      ).all(d.stay, `%${d.location.split(' ')[0]}%`);

      return {
        day: d.day,
        location: d.location,
        places: d.places,
        activities: interests.includes('adventure') && d.stay === 'adventure'
          ? ['Guided nature walk', 'Local village tour']
          : interests.includes('culture') ? ['Cultural program', 'Monastery meditation']
          : ['Scenic photography', 'Local market visit'],
        suggested_stay: listings[0] || null,
        estimated_cost: nightlyBudget,
      };
    });

    const total_cost = itineraryDays.reduce((sum, d) => sum + d.estimated_cost, 0) + (days * 500);

    if (req.user) {
      db.prepare(`
        INSERT INTO itineraries (user_id, title, duration_days, budget, interests, total_cost, itinerary_data)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        req.user.id,
        `${days}-Day Sikkim Adventure`,
        days, budget,
        JSON.stringify(interests),
        total_cost,
        JSON.stringify(itineraryDays)
      );
    }

    res.json({
      title: `Your ${days}-Day Sikkim Itinerary`,
      duration: days,
      budget,
      interests,
      estimated_total: total_cost,
      days: itineraryDays,
      tips: [
        'Book accommodations 2-3 weeks in advance during peak season (Oct-Nov, Mar-May)',
        'Carry warm clothing even in summer — nights can be cold',
        'Inner Line Permit needed for North Sikkim',
        'Carry cash as many rural areas lack ATMs',
        'Respect local customs at monasteries',
      ],
    });
  } catch (err) { next(err); }
}

function getRecommendations(req, res, next) {
  try {
    const { interests = [], budget, location } = req.query;
    const db = getDatabase();
    let query = 'SELECT l.*, (SELECT image_url FROM listing_images WHERE listing_id = l.id AND is_primary = 1 LIMIT 1) as primary_image FROM listings l WHERE l.is_verified = 1 AND l.is_active = 1';
    const params = [];
    if (interests.length > 0) { query += ` AND l.type IN (${interests.map(() => '?').join(',')})`;  params.push(...interests); }
    if (budget === 'budget') { query += ' AND l.price_per_night < 2000'; }
    if (budget === 'mid-range') { query += ' AND l.price_per_night BETWEEN 2000 AND 5000'; }
    if (budget === 'luxury') { query += ' AND l.price_per_night > 5000'; }
    query += ' ORDER BY l.featured DESC, RANDOM() LIMIT 6';
    const listings = db.prepare(query).all(...params);
    res.json(listings);
  } catch (err) { next(err); }
}

module.exports = { chat, generateItinerary, getRecommendations };
