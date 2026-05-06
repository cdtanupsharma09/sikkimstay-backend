require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const { getDatabase, initializeDatabase } = require('../src/config/db');

async function seed() {
  initializeDatabase();
  const db = getDatabase();

  console.log('Seeding database...');

  // Clear existing data
  db.exec(`
    DELETE FROM payments; DELETE FROM itineraries; DELETE FROM wishlist;
    DELETE FROM reviews; DELETE FROM bookings; DELETE FROM listing_images;
    DELETE FROM listings; DELETE FROM users;
  `);

  // Users
  const hashedAdmin = bcrypt.hashSync('admin123', 10);
  const hashedPass = bcrypt.hashSync('password123', 10);

  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password, role, phone, bio) VALUES (?, ?, ?, ?, ?, ?)
  `);

  const adminId = insertUser.run('Admin User', 'admin@sikkimstay.com', hashedAdmin, 'admin', '9800000000', 'Platform administrator').lastInsertRowid;
  const host1Id = insertUser.run('Pema Wangchuk', 'pema@sikkimstay.com', hashedPass, 'host', '9832100001', 'Local homestay owner in Gangtok with 10 years of experience welcoming guests.').lastInsertRowid;
  const host2Id = insertUser.run('Dawa Sherpa', 'dawa@sikkimstay.com', hashedPass, 'host', '9832100002', 'Adventure enthusiast and homestay host near trekking trails.').lastInsertRowid;
  const host3Id = insertUser.run('Nima Lama', 'nima@sikkimstay.com', hashedPass, 'host', '9832100003', 'Eco-homestay owner promoting sustainable tourism in Ravangla.').lastInsertRowid;
  const tourist1Id = insertUser.run('Rahul Mehta', 'rahul@example.com', hashedPass, 'tourist', '9810000001', 'Travel enthusiast from Delhi.').lastInsertRowid;
  const tourist2Id = insertUser.run('Priya Singh', 'priya@example.com', hashedPass, 'tourist', '9810000002', 'Backpacker who loves mountains.').lastInsertRowid;

  console.log('Users seeded.');

  // Listings
  const insertListing = db.prepare(`
    INSERT INTO listings (host_id, title, description, type, location, district, address, price_per_night, max_guests, bedrooms, bathrooms, amenities, house_rules, is_verified, featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const listings = [
    {
      host_id: host1Id,
      title: 'Cloud Nine Homestay',
      description: 'Experience breathtaking views of the Kanchenjunga range from our cozy urban homestay in the heart of Gangtok. Enjoy modern amenities while soaking in Sikkimese culture, with easy access to MG Marg, Tsomgo Lake, and local monasteries.',
      type: 'urban',
      location: 'Gangtok',
      district: 'East Sikkim',
      address: 'Near MG Marg, Gangtok, East Sikkim 737101',
      price: 2500,
      guests: 4,
      bedrooms: 2,
      bathrooms: 2,
      amenities: JSON.stringify(['WiFi', 'Hot Water', 'Breakfast Included', 'Mountain View', 'Parking', 'TV']),
      rules: 'No smoking inside. Quiet hours after 10 PM.',
      verified: 1,
      featured: 1,
    },
    {
      host_id: host1Id,
      title: 'Cherry Blossom Cottage',
      description: 'A charming cottage surrounded by cherry blossoms and rhododendrons in Singtam. Perfect for couples and families looking for a peaceful retreat close to the city.',
      type: 'urban',
      location: 'Singtam',
      district: 'East Sikkim',
      address: 'Cherry Lane, Singtam, East Sikkim 737134',
      price: 2200,
      guests: 3,
      bedrooms: 1,
      bathrooms: 1,
      amenities: JSON.stringify(['WiFi', 'Hot Water', 'Garden', 'Breakfast Included', 'TV']),
      rules: 'No pets. Check-in after 2 PM.',
      verified: 1,
      featured: 0,
    },
    {
      host_id: host2Id,
      title: 'Himalayan Heritage Home',
      description: 'Immerse yourself in traditional Sikkimese village life at our rural homestay in Pelling. Wake up to stunning views of the Kanchenjunga, enjoy authentic local cuisine cooked by our family, and explore the ancient Pemayangtse Monastery.',
      type: 'rural',
      location: 'Pelling',
      district: 'West Sikkim',
      address: 'Village Road, Upper Pelling, West Sikkim 737113',
      price: 1800,
      guests: 5,
      bedrooms: 2,
      bathrooms: 1,
      amenities: JSON.stringify(['Homemade Meals', 'Hot Water', 'Mountain View', 'Cultural Programs', 'Farming Activities']),
      rules: 'Respect local customs. Remove shoes at the entrance.',
      verified: 1,
      featured: 1,
    },
    {
      host_id: host2Id,
      title: 'Monastery View Cottage',
      description: 'Wake up to the sound of monastery bells at this rustic rural stay near the famous Rumtek Monastery. Experience authentic Sikkimese Buddhist culture and cuisine in this serene setting.',
      type: 'rural',
      location: 'Rumtek',
      district: 'East Sikkim',
      address: 'Monastery Road, Rumtek, East Sikkim 737135',
      price: 1600,
      guests: 4,
      bedrooms: 2,
      bathrooms: 1,
      amenities: JSON.stringify(['Homemade Meals', 'Hot Water', 'Monastery View', 'Cultural Tours', 'Meditation Space']),
      rules: 'Respect the sacred surroundings. No loud music.',
      verified: 1,
      featured: 0,
    },
    {
      host_id: host2Id,
      title: "Trekker's Den Yuksom",
      description: "The perfect base camp for Dzongri and Goecha La treks. Our adventure homestay provides comfortable accommodation, nutritious meals, and experienced guides. Store your gear, plan your routes, and meet fellow trekkers.",
      type: 'adventure',
      location: 'Yuksom',
      district: 'West Sikkim',
      address: 'Trekkers Colony, Yuksom, West Sikkim 737111',
      price: 1500,
      guests: 6,
      bedrooms: 3,
      bathrooms: 2,
      amenities: JSON.stringify(['Trekking Gear Storage', 'Guide Service', 'Hot Water', 'Packed Lunches', 'First Aid']),
      rules: 'Early checkout available for trekkers. No alcohol.',
      verified: 1,
      featured: 1,
    },
    {
      host_id: host2Id,
      title: 'North Sikkim Alpine Camp',
      description: 'Experience the raw, untouched beauty of North Sikkim at this adventure homestay in Lachung. Gateway to Yumthang Valley and Zero Point, surrounded by alpine meadows, glaciers, and the magnificent Himalayas.',
      type: 'adventure',
      location: 'Lachung',
      district: 'North Sikkim',
      address: 'Main Road, Lachung, North Sikkim 737116',
      price: 2800,
      guests: 4,
      bedrooms: 2,
      bathrooms: 2,
      amenities: JSON.stringify(['Hot Water', 'Bonfire', 'Yak Safari', 'Local Guide', 'Mountain Gear']),
      rules: 'Inner Line Permit required. Book 2 weeks in advance.',
      verified: 1,
      featured: 1,
    },
    {
      host_id: host3Id,
      title: 'Green Earth Eco Lodge',
      description: "Reconnect with nature at Sikkim's premier eco-homestay in Ravangla. Solar-powered, rainwater harvested, and set amidst organic farms. Enjoy farm-to-table meals, nature walks through the Maenam Wildlife Sanctuary, and stunning sunrise views.",
      type: 'eco',
      location: 'Ravangla',
      district: 'South Sikkim',
      address: 'Eco Village, Ravangla, South Sikkim 737139',
      price: 2000,
      guests: 4,
      bedrooms: 2,
      bathrooms: 2,
      amenities: JSON.stringify(['Solar Power', 'Organic Farm', 'Nature Walks', 'Bird Watching', 'Yoga Space', 'Composting']),
      rules: 'Eco-friendly products only. No single-use plastics.',
      verified: 1,
      featured: 1,
    },
    {
      host_id: host3Id,
      title: 'Organic Farm Retreat',
      description: 'Live the farming life in this eco-homestay in Jorethang. Help harvest organic crops, learn traditional Sikkimese farming methods, and enjoy the freshest farm-to-table meals. Perfect for families and those seeking a slow, mindful travel experience.',
      type: 'eco',
      location: 'Jorethang',
      district: 'South Sikkim',
      address: 'Farm Road, Jorethang, South Sikkim 737121',
      price: 1700,
      guests: 5,
      bedrooms: 2,
      bathrooms: 1,
      amenities: JSON.stringify(['Farm Activities', 'Organic Meals', 'Hot Water', 'Nature Trails', 'Cooking Classes']),
      rules: 'Participate in morning farm activities. Quiet after 9 PM.',
      verified: 1,
      featured: 0,
    },
    {
      host_id: host1Id,
      title: 'Royal Kanchenjunga Suite',
      description: "Sikkim's most luxurious homestay experience. Perched on a hilltop in Gangtok with panoramic Kanchenjunga views, this stunning property features premium rooms, a private spa, gourmet Sikkimese cuisine, and personalized butler service.",
      type: 'luxury',
      location: 'Gangtok',
      district: 'East Sikkim',
      address: 'Hilltop Estate, Upper Tadong, Gangtok 737102',
      price: 8500,
      guests: 2,
      bedrooms: 1,
      bathrooms: 2,
      amenities: JSON.stringify(['Private Spa', 'Butler Service', 'Gourmet Meals', 'Mountain View', 'WiFi', 'Private Terrace', 'Airport Transfer', 'Helipad Nearby']),
      rules: 'Adults only. 48-hour cancellation policy.',
      verified: 1,
      featured: 1,
    },
    {
      host_id: host1Id,
      title: 'Kanchenjunga Family Bungalow',
      description: 'Spacious luxury bungalow perfect for families and groups. Set in a private estate with manicured gardens, a dedicated cook, and stunning valley views. Ideal for family reunions, anniversaries, and special celebrations.',
      type: 'luxury',
      location: 'Namchi',
      district: 'South Sikkim',
      address: 'Estate Road, Namchi, South Sikkim 737126',
      price: 6500,
      guests: 8,
      bedrooms: 4,
      bathrooms: 3,
      amenities: JSON.stringify(['Private Garden', 'Chef on Demand', 'WiFi', 'Mountain View', 'Games Room', 'Bonfire Area', 'Caretaker']),
      rules: 'Prior booking required. No outside guests without permission.',
      verified: 1,
      featured: 0,
    },
  ];

  const insertImage = db.prepare(`INSERT INTO listing_images (listing_id, image_url, is_primary) VALUES (?, ?, ?)`);

  const imagesBySeed = [
    ['https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800', 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800'],
    ['https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800'],
    ['https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800', 'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800'],
    ['https://images.unsplash.com/photo-1587131782738-de30ea91a542?w=800', 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800'],
    ['https://images.unsplash.com/photo-1551632811-561732d1e306?w=800', 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800'],
    ['https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'],
    ['https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=800', 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800'],
    ['https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800', 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800'],
    ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'],
    ['https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800', 'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=800'],
  ];

  listings.forEach((l, i) => {
    const lid = insertListing.run(
      l.host_id, l.title, l.description, l.type, l.location,
      l.district, l.address, l.price, l.guests, l.bedrooms,
      l.bathrooms, l.amenities, l.rules, l.verified, l.featured
    ).lastInsertRowid;
    insertImage.run(lid, imagesBySeed[i][0], 1);
    insertImage.run(lid, imagesBySeed[i][1], 0);
  });

  console.log('Listings seeded.');

  // Reviews
  const insertReview = db.prepare(`INSERT INTO reviews (listing_id, user_id, rating, comment) VALUES (?, ?, ?, ?)`);
  const reviewData = [
    [1, tourist1Id, 5, 'Absolutely amazing stay! The views of Kanchenjunga were breathtaking. Pema was an incredible host.'],
    [1, tourist2Id, 4, 'Great location and comfortable rooms. Breakfast was delicious. Will definitely return!'],
    [3, tourist1Id, 5, 'This place is a hidden gem! The traditional food and cultural programs were unforgettable.'],
    [5, tourist2Id, 5, 'Perfect base for the Dzongri trek. The guides were experienced and the food was great.'],
    [7, tourist1Id, 4, 'Loved the eco-friendly approach. The organic farm meals were the freshest food I\'ve ever tasted.'],
    [9, tourist2Id, 5, 'Pure luxury in the mountains! Worth every rupee. The butler service was exceptional.'],
    [6, tourist1Id, 5, 'Magical experience near Lachung. The yak safari was incredible and the stargazing was unforgettable.'],
    [4, tourist2Id, 4, 'Peaceful and serene. The monastery bells in the morning were a beautiful way to wake up.'],
  ];
  reviewData.forEach(r => insertReview.run(...r));

  console.log('Reviews seeded.');

  // Sample bookings
  const insertBooking = db.prepare(`
    INSERT INTO bookings (listing_id, guest_id, check_in, check_out, guests, total_price, status, payment_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertBooking.run(1, tourist1Id, '2026-05-10', '2026-05-13', 2, 7500, 'confirmed', 'paid');
  insertBooking.run(3, tourist2Id, '2026-05-15', '2026-05-18', 3, 5400, 'confirmed', 'paid');
  insertBooking.run(5, tourist1Id, '2026-06-01', '2026-06-05', 2, 6000, 'pending', 'pending');
  insertBooking.run(9, tourist2Id, '2026-06-10', '2026-06-13', 2, 25500, 'confirmed', 'paid');

  console.log('Bookings seeded.');
  console.log('\nSeed complete! Login credentials:');
  console.log('  Admin:   admin@sikkimstay.com / admin123');
  console.log('  Host:    pema@sikkimstay.com / password123');
  console.log('  Tourist: rahul@example.com / password123');
}

seed().catch(console.error);
