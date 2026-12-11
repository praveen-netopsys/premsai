import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { seedMultiServices } from './seedServices.js';

dotenv.config();
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Seaesta Stays & Holidays database...');

  // 1. Roles & Permissions
  const rolesData = [
    { code: 'CUSTOMER', name: 'Customer', description: 'Public traveler account' },
    { code: 'SUPER_ADMIN', name: 'Super Admin', description: 'Full platform access' },
    { code: 'ADMIN', name: 'Administrator', description: 'Business & operations management' },
    { code: 'OPERATIONS', name: 'Operations Staff', description: 'Bookings, tasks, transport & support' },
    { code: 'FINANCE', name: 'Finance Staff', description: 'Payments, refunds, ledger & settlements' },
    { code: 'CONTENT_MANAGER', name: 'Content Manager', description: 'Destinations, packages, reviews & CMS' },
    { code: 'PARTNER', name: 'Partner', description: 'Partner-owned properties & reservations' },
  ];

  const roles = {};
  for (const r of rolesData) {
    roles[r.code] = await prisma.role.upsert({
      where: { code: r.code },
      create: r,
      update: { name: r.name, description: r.description },
    });
  }

  const permissionsList = [
    { code: 'bookings:read', module: 'bookings' },
    { code: 'bookings:write', module: 'bookings' },
    { code: 'properties:read', module: 'properties' },
    { code: 'properties:write', module: 'properties' },
    { code: 'finance:read', module: 'finance' },
    { code: 'finance:write', module: 'finance' },
    { code: 'cms:write', module: 'cms' },
    { code: 'admin:settings', module: 'settings' },
  ];

  for (const p of permissionsList) {
    await prisma.permission.upsert({
      where: { code: p.code },
      create: p,
      update: {},
    });
  }

  // 2. Users (Environment-based passwords)
  const adminPassword = process.env.SEED_SUPER_ADMIN_PASSWORD || 'Seaesta@Admin2026';
  const defaultUserPass = process.env.SEED_DEFAULT_USER_PASSWORD || 'Seaesta@Demo2026';
  const adminEmail = process.env.SEED_SUPER_ADMIN_EMAIL || 'superadmin@seaestastays.com';

  const superAdmin = await prisma.user.upsert({
    where: { email: adminEmail },
    create: {
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 10),
      fullName: 'Vikramaditya Rao',
      phone: '+91 98490 11001',
      roleId: roles.SUPER_ADMIN.id,
      staffProfile: {
        create: { employeeCode: 'EMP-001', department: 'Executive', designation: 'Managing Director' },
      },
    },
    update: {},
  });

  const opsUser = await prisma.user.upsert({
    where: { email: 'ops@seaestastays.com' },
    create: {
      email: 'ops@seaestastays.com',
      passwordHash: await bcrypt.hash(defaultUserPass, 10),
      fullName: 'Karthikeya Reddy',
      phone: '+91 98490 22002',
      roleId: roles.OPERATIONS.id,
      staffProfile: {
        create: { employeeCode: 'EMP-002', department: 'Operations', designation: 'Head of Guest Experience' },
      },
    },
    update: {},
  });

  await prisma.user.upsert({
    where: { email: 'finance@seaestastays.com' },
    create: {
      email: 'finance@seaestastays.com',
      passwordHash: await bcrypt.hash(defaultUserPass, 10),
      fullName: 'Meera Nair',
      phone: '+91 98490 33003',
      roleId: roles.FINANCE.id,
      staffProfile: {
        create: { employeeCode: 'EMP-003', department: 'Finance', designation: 'Finance Controller' },
      },
    },
    update: {},
  });

  const customerUser = await prisma.user.upsert({
    where: { email: 'ananya@example.com' },
    create: {
      email: 'ananya@example.com',
      passwordHash: await bcrypt.hash(defaultUserPass, 10),
      fullName: 'Ananya Sharma',
      phone: '+91 99887 76655',
      roleId: roles.CUSTOMER.id,
      customerProfile: {
        create: { city: 'Hyderabad', state: 'Telangana', country: 'India', loyaltyPoints: 450 },
      },
    },
    update: {},
  });

  const partnerUser = await prisma.user.upsert({
    where: { email: 'partner@coastalretreats.in' },
    create: {
      email: 'partner@coastalretreats.in',
      passwordHash: await bcrypt.hash(defaultUserPass, 10),
      fullName: 'Suresh Varma',
      phone: '+91 94401 55667',
      roleId: roles.PARTNER.id,
    },
    update: {},
  });

  const partner = await prisma.partner.upsert({
    where: { userId: partnerUser.id },
    create: {
      userId: partnerUser.id,
      businessName: 'Coastal & Eastern Ghats Retreats Pvt Ltd',
      legalName: 'Coastal & Eastern Ghats Retreats Pvt Ltd',
      partnerType: 'PROPERTY',
      contactName: 'Suresh Varma',
      contactEmail: 'partner@coastalretreats.in',
      contactPhone: '+91 94401 55667',
      gstNumber: '37AABCC1234D1Z5',
      commissionRate: 12.0,
      status: 'VERIFIED',
      agreementSignedAt: new Date(),
    },
    update: {},
  });

  // 3. State & Districts
  const apState = await prisma.state.upsert({
    where: { code: 'AP' },
    create: { name: 'Andhra Pradesh', code: 'AP', country: 'India' },
    update: {},
  });

  const districtNames = [
    'Alluri Sitharama Raju',
    'Visakhapatnam',
    'NTR',
    'Tirupati',
    'Nandyal',
    'East Godavari',
  ];
  const districts = {};
  for (const name of districtNames) {
    districts[name] = await prisma.district.upsert({
      where: { name_stateId: { name, stateId: apState.id } },
      create: { name, stateId: apState.id },
      update: {},
    });
  }

  // 4. Destinations (7 AP Gems)
  const destinationsInput = [
    {
      name: 'Araku Valley',
      slug: 'araku-valley',
      tagline: 'Misty coffee plantations, tribal heritage, and emerald Eastern Ghats',
      description:
        'Nestled at 1,300 meters in the Eastern Ghats, Araku Valley is Andhra Pradesh’s premier hill retreat famed for organic Arabica coffee, Borra Caves, and lush waterfalls.',
      stateId: apState.id,
      districtId: districts['Alluri Sitharama Raju'].id,
      coverImageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=80',
      bestTimeToVisit: 'October to March',
      travelInfo: '3.5 hours scenic drive or Vistadome train from Visakhapatnam.',
      isFeatured: true,
      attractions: [
        { name: 'Borra Caves', description: 'Million-year-old karst limestone caves' },
        { name: 'Araku Coffee Museum', description: 'Single-origin Eastern Ghats brews' },
        { name: 'Katiki Waterfalls', description: 'Cascading falls near Borra' },
      ],
    },
    {
      name: 'Visakhapatnam',
      slug: 'visakhapatnam',
      tagline: 'Golden beaches, submarine museum, and coastal cliffs',
      description:
        'The Jewel of the East Coast blends tranquil Bay of Bengal coves like Rushikonda with vibrant coastal dining, Kailasagiri hilltops, and maritime heritage.',
      stateId: apState.id,
      districtId: districts['Visakhapatnam'].id,
      coverImageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80',
      bestTimeToVisit: 'October to February',
      travelInfo: 'Connected via Visakhapatnam International Airport (VTZ) & rail.',
      isFeatured: true,
      attractions: [
        { name: 'Rushikonda Beach', description: 'Blue Flag golden sand beach' },
        { name: 'Kailasagiri', description: 'Panoramic ocean & city viewpoint' },
        { name: 'INS Kurusura Museum', description: 'Submarine museum on RK Beach' },
      ],
    },
    {
      name: 'Lambasingi',
      slug: 'lambasingi',
      tagline: 'The Kashmir of Andhra Pradesh — frost mornings & pine valleys',
      description:
        'A serene high-altitude hamlet known for winter mists, strawberry farms, and starry hilltop camping.',
      stateId: apState.id,
      districtId: districts['Alluri Sitharama Raju'].id,
      coverImageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=80',
      bestTimeToVisit: 'November to January',
      travelInfo: '100 km southwest of Visakhapatnam via Narsipatnam.',
      isFeatured: true,
      attractions: [
        { name: 'Thajangi Reservoir', description: 'Mirror-still mountain lake' },
        { name: 'Kothapalli Waterfalls', description: 'Forest trek & plunge pools' },
      ],
    },
    {
      name: 'Vijayawada',
      slug: 'vijayawada',
      tagline: 'Sacred Krishna riverbanks, Kanaka Durga temple & heritage caves',
      description:
        'A vibrant cultural and riverside hub anchored by the Indrakeeladri hills, Prakasam Barrage, and Bhavani Island.',
      stateId: apState.id,
      districtId: districts['NTR'].id,
      coverImageUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1400&q=80',
      bestTimeToVisit: 'October to March',
      travelInfo: 'Vijayawada Airport (VGA) and major rail junction.',
      isFeatured: false,
      attractions: [
        { name: 'Kanaka Durga Temple', description: 'Iconic hilltop shrine' },
        { name: 'Undavalli Caves', description: '4th-century monolithic rock-cut caves' },
      ],
    },
    {
      name: 'Tirupati',
      slug: 'tirupati',
      tagline: 'Spiritual capital nestled at the foothills of Tirumala',
      description:
        'Home to the sacred Sri Venkateswara Temple, ancient Talakona waterfalls, and serene Seshachalam forest trails.',
      stateId: apState.id,
      districtId: districts['Tirupati'].id,
      coverImageUrl: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1400&q=80',
      bestTimeToVisit: 'September to March',
      travelInfo: 'Tirupati Airport (TIR) 15 km from city center.',
      isFeatured: true,
      attractions: [
        { name: 'Tirumala Temple', description: 'World-renowned sacred pilgrimage' },
        { name: 'Talakona Waterfalls', description: 'Highest waterfall in Andhra Pradesh' },
      ],
    },
    {
      name: 'Srisailam',
      slug: 'srisailam',
      tagline: 'Jyotirlinga sanctuary amid Nallamala tiger reserve & Krishna gorge',
      description:
        'A dramatic confluence of spirituality and wilderness perched above the winding Krishna River.',
      stateId: apState.id,
      districtId: districts['Nandyal'].id,
      coverImageUrl: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1400&q=80',
      bestTimeToVisit: 'October to March',
      travelInfo: '215 km from Hyderabad through scenic Nallamala forest.',
      isFeatured: false,
      attractions: [
        { name: 'Mallikarjuna Jyotirlinga', description: 'Ancient river-gorge temple' },
        { name: 'Srisailam Dam', description: 'Scenic reservoir & ropeway' },
      ],
    },
    {
      name: 'Rajahmundry',
      slug: 'rajahmundry',
      tagline: 'Gateway to Papikondalu & the majestic Godavari River',
      description:
        'The cultural capital of Andhra Pradesh offering tranquil houseboats, Coringa mangroves, and riverfront heritage.',
      stateId: apState.id,
      districtId: districts['East Godavari'].id,
      coverImageUrl: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=80',
      bestTimeToVisit: 'October to February',
      travelInfo: 'Rajahmundry Airport (RJA) & Godavari rail bridge.',
      isFeatured: true,
      attractions: [
        { name: 'Papikondalu Gorge', description: 'River cruise through emerald hills' },
        { name: 'Dowleswaram Barrage', description: 'Historic Godavari riverfront' },
      ],
    },
  ];

  const destinations = {};
  for (const d of destinationsInput) {
    destinations[d.slug] = await prisma.destination.upsert({
      where: { slug: d.slug },
      create: d,
      update: d,
    });
  }

  // 5. Amenities
  const amenityNames = [
    { name: 'Infinity Pool', icon: 'Waves', category: 'WELLNESS' },
    { name: 'Ocean View', icon: 'Sunrise', category: 'VIEW' },
    { name: 'High-Speed Wi-Fi', icon: 'Wifi', category: 'TECH' },
    { name: 'Breakfast Included', icon: 'Coffee', category: 'DINING' },
    { name: 'Spa & Ayurveda', icon: 'Sparkles', category: 'WELLNESS' },
    { name: 'Bonfire Deck', icon: 'Flame', category: 'OUTDOOR' },
    { name: 'Private Balcony', icon: 'Home', category: 'ROOM' },
    { name: 'Free Parking', icon: 'Car', category: 'FACILITY' },
  ];
  const amenities = [];
  for (const a of amenityNames) {
    amenities.push(
      await prisma.amenity.upsert({ where: { name: a.name }, create: a, update: {} })
    );
  }

  // 6. Properties + RoomTypes + MealPlans + 30-day Inventory
  const propertiesSeed = [
    {
      name: 'Seaesta Cliffside Resort & Spa',
      slug: 'seaesta-cliffside-resort-vizag',
      category: 'RESORT',
      ownershipType: 'SEAESTA_OWNED',
      destinationId: destinations['visakhapatnam'].id,
      shortDescription: 'Luxury oceanfront villas overlooking Rushikonda Bay with private infinity plunge pools.',
      description:
        'Perched above the golden crescent of Rushikonda Beach, Seaesta Cliffside Resort & Spa offers architecture inspired by coastal driftwood, panoramic Bay of Bengal sunrises, and curated coastal Andhra cuisine.',
      address: 'Cliffside Drive, Rushikonda, Visakhapatnam, AP 530045',
      instantBooking: true,
      isFeatured: true,
      basePrice: 8900,
      ratingAvg: 4.85,
      reviewCount: 42,
      images: [
        { imageUrl: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1400&q=80', isPrimary: true },
        { imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=80', isPrimary: false },
      ],
      rooms: [
        { name: 'Oceanfront Deluxe Suite', maxAdults: 2, maxChildren: 1, totalRooms: 8, bedType: 'King Bed', roomSizeSqFt: 480, basePrice: 8900 },
        { name: 'Seaesta Cliffside Pool Villa', maxAdults: 4, maxChildren: 2, totalRooms: 4, bedType: '2 King Beds', roomSizeSqFt: 920, basePrice: 15500 },
      ],
    },
    {
      name: 'Araku Mist Coffee Estate Villas',
      slug: 'araku-mist-coffee-estate-villas',
      category: 'VILLA',
      ownershipType: 'SEAESTA_OWNED',
      destinationId: destinations['araku-valley'].id,
      shortDescription: 'Timber-and-stone hillside villas tucked inside a 40-acre organic Arabica coffee estate.',
      description:
        'Wake up to rolling valley fog and freshly roasted Eastern Ghats coffee. Features private decks, evening bonfire lounges, and guided estate walks.',
      address: 'Padmapuram Estate Road, Araku Valley, AP 531149',
      instantBooking: true,
      isFeatured: true,
      basePrice: 6400,
      ratingAvg: 4.78,
      reviewCount: 31,
      images: [
        { imageUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1400&q=80', isPrimary: true },
        { imageUrl: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1400&q=80', isPrimary: false },
      ],
      rooms: [
        { name: 'Coffee Canopy Cottage', maxAdults: 2, maxChildren: 1, totalRooms: 10, bedType: 'Queen Bed', roomSizeSqFt: 410, basePrice: 6400 },
        { name: 'Estate Family Two-Bedroom Villa', maxAdults: 4, maxChildren: 2, totalRooms: 5, bedType: '2 King Beds', roomSizeSqFt: 850, basePrice: 11200 },
      ],
    },
    {
      name: 'Lambasingi Pine Ridge Homestay',
      slug: 'lambasingi-pine-ridge-homestay',
      category: 'HOMESTAY',
      ownershipType: 'PARTNER_OWNED',
      partnerId: partner.id,
      destinationId: destinations['lambasingi'].id,
      shortDescription: 'Warm alpine-style wooden cabins with valley-view fireplaces and organic breakfast.',
      description:
        'Operated in partnership with local planters, Pine Ridge Homestay offers cozy heated cabins overlooking misty valleys and strawberry orchards.',
      address: 'Thajangi Viewpoint Road, Lambasingi, AP 531116',
      instantBooking: false,
      isFeatured: true,
      basePrice: 4200,
      ratingAvg: 4.65,
      reviewCount: 19,
      images: [
        { imageUrl: 'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1400&q=80', isPrimary: true },
        { imageUrl: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1400&q=80', isPrimary: false },
      ],
      rooms: [
        { name: 'Misty Valley Timber Cabin', maxAdults: 2, maxChildren: 1, totalRooms: 6, bedType: 'King Bed', roomSizeSqFt: 340, basePrice: 4200 },
      ],
    },
    {
      name: 'Godavari Riverfront Heritage Haven',
      slug: 'godavari-riverfront-heritage-haven',
      category: 'LUXURY_STAY',
      ownershipType: 'PARTNER_OWNED',
      partnerId: partner.id,
      destinationId: destinations['rajahmundry'].id,
      shortDescription: 'Boutique riverside suites with private boat jetty for Papikondalu dawn cruises.',
      description:
        'Set along the tranquil banks of the Godavari, this heritage property blends Andhra courtyard architecture with modern luxury.',
      address: 'River Bund Road, Rajahmundry, AP 533101',
      instantBooking: true,
      isFeatured: true,
      basePrice: 5800,
      ratingAvg: 4.72,
      reviewCount: 24,
      images: [
        { imageUrl: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1400&q=80', isPrimary: true },
      ],
      rooms: [
        { name: 'Godavari Balcony Suite', maxAdults: 2, maxChildren: 1, totalRooms: 8, bedType: 'King Bed', roomSizeSqFt: 450, basePrice: 5800 },
      ],
    },
    {
      name: 'Tirumala Foothills Sanctuary Hotel',
      slug: 'tirumala-foothills-sanctuary-hotel',
      category: 'HOTEL',
      ownershipType: 'SEAESTA_OWNED',
      destinationId: destinations['tirupati'].id,
      shortDescription: 'Serene, family-friendly sanctuary 10 minutes from Alipiri with pure vegetarian dining.',
      description:
        'Designed for peaceful family pilgrimages, featuring spacious interconnecting suites, temple transfer concierge, and Satvik dining.',
      address: 'Alipiri Bypass Road, Tirupati, AP 517501',
      instantBooking: true,
      isFeatured: false,
      basePrice: 3900,
      ratingAvg: 4.6,
      reviewCount: 53,
      images: [
        { imageUrl: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1400&q=80', isPrimary: true },
      ],
      rooms: [
        { name: 'Executive Pilgrim Room', maxAdults: 3, maxChildren: 1, totalRooms: 15, bedType: 'Queen + Single', roomSizeSqFt: 360, basePrice: 3900 },
        { name: 'Family Sanctuary Suite', maxAdults: 5, maxChildren: 2, totalRooms: 6, bedType: '2 Queen Beds', roomSizeSqFt: 620, basePrice: 6500 },
      ],
    },
  ];

  const createdProperties = [];
  for (const p of propertiesSeed) {
    const existing = await prisma.property.findUnique({ where: { slug: p.slug } });
    if (existing) {
      createdProperties.push(existing);
      continue;
    }
    const { images, rooms, ...propData } = p;
    const created = await prisma.property.create({
      data: {
        ...propData,
        houseRules: 'Valid government photo ID required at check-in. Quiet hours after 10:30 PM.',
        cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in.',
        images: { create: images.map((img, i) => ({ ...img, sortOrder: i })) },
        amenities: { create: amenities.slice(0, 6).map((a) => ({ amenityId: a.id })) },
        mealPlans: {
          create: [
            { code: 'EP', name: 'Room Only', pricePerDay: 0 },
            { code: 'CP', name: 'Breakfast Included', pricePerDay: 550 },
            { code: 'MAP', name: 'Breakfast & Dinner', pricePerDay: 1250 },
          ],
        },
        roomTypes: { create: rooms },
      },
      include: { roomTypes: true },
    });
    createdProperties.push(created);
  }

  // 7. Holiday Packages
  const packagesSeed = [
    {
      name: 'Araku Valley 3 Days / 2 Nights Misty Escape',
      slug: 'araku-3d-2n-misty-escape',
      destinationId: destinations['araku-valley'].id,
      category: 'WEEKEND',
      durationDays: 3,
      durationNights: 2,
      startingPrice: 9499,
      coverImageUrl: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=80',
      highlights: ['Vistadome Train / Private Cab', 'Borra Caves & Katiki Falls', 'Coffee Estate Stay & Bonfire'],
      inclusions: ['2 Nights Coffee Estate Villa', 'Daily Breakfast & Dinner', 'Private Sightseeing Cab'],
      exclusions: ['Personal expenses', 'Entry tickets at Borra Caves'],
      isFeatured: true,
      itineraries: [
        { dayNumber: 1, title: 'Vizag to Araku Scenic Ascent', description: 'Morning pickup, Borra Caves exploration, evening check-in & bonfire.', meals: 'Dinner', stayInfo: 'Araku Mist Coffee Estate' },
        { dayNumber: 2, title: 'Waterfalls & Tribal Heritage', description: 'Chaparai Waterfalls, Coffee Museum, Padmapuram Gardens.', meals: 'Breakfast & Dinner', stayInfo: 'Araku Mist Coffee Estate' },
        { dayNumber: 3, title: 'Sunrise Valley & Return', description: 'Galikonda viewpoint sunrise and return transfer to Visakhapatnam.', meals: 'Breakfast', stayInfo: 'Checkout' },
      ],
      components: [
        { componentType: 'EXPERIENCE', title: 'Private Coffee Tasting & Roasting Session', unitPrice: 850, isOptional: true },
        { componentType: 'TRANSPORT', title: 'Upgrade to Innova Crysta', unitPrice: 2200, isOptional: true },
      ],
    },
    {
      name: 'Vizag Coastal Luxury Escape',
      slug: 'vizag-coastal-luxury-escape',
      destinationId: destinations['visakhapatnam'].id,
      category: 'HONEYMOON',
      durationDays: 4,
      durationNights: 3,
      startingPrice: 16999,
      coverImageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80',
      highlights: ['Oceanfront Cliffside Resort', 'Sunset Yacht / Coastal Drive', 'Candlelight Seafood Dinner'],
      inclusions: ['3 Nights Seaesta Cliffside Resort', 'Airport Transfers', 'Breakfast & 1 Candlelight Dinner'],
      exclusions: ['Airfare', 'Water sports fees'],
      isFeatured: true,
      itineraries: [
        { dayNumber: 1, title: 'Arrival & Rushikonda Sunset', description: 'Airport pickup, check-in to oceanfront suite, beach walk.', meals: 'Welcome Drink', stayInfo: 'Seaesta Cliffside Resort' },
        { dayNumber: 2, title: 'Coastal Landmarks & Kailasagiri', description: 'Ropeway to Kailasagiri, Submarine Museum, Yarada Beach.', meals: 'Breakfast', stayInfo: 'Seaesta Cliffside Resort' },
        { dayNumber: 3, title: 'Leisure & Spa Afternoon', description: 'Couple spa session and private beachfront dinner.', meals: 'Breakfast & Dinner', stayInfo: 'Seaesta Cliffside Resort' },
        { dayNumber: 4, title: 'Departure', description: 'Morning ocean swim and airport drop.', meals: 'Breakfast', stayInfo: 'Checkout' },
      ],
      components: [
        { componentType: 'EXPERIENCE', title: 'Private Beachfront Candlelight Setup', unitPrice: 3500, isOptional: true },
      ],
    },
    {
      name: 'Sacred Tirupati & Srisailam Temple Trail',
      slug: 'tirupati-srisailam-temple-trail',
      destinationId: destinations['tirupati'].id,
      category: 'TEMPLE_TRAIL',
      durationDays: 4,
      durationNights: 3,
      startingPrice: 11999,
      coverImageUrl: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1400&q=80',
      highlights: ['Tirumala Foothills Stay', 'VIP Darshan Assistance', 'Srisailam Jyotirlinga & Ropeway'],
      inclusions: ['3 Nights Sanctuary Stays', 'Chauffeur-driven AC Sedan', 'Daily Satvik Breakfast'],
      exclusions: ['Darshan Tickets'],
      isFeatured: true,
      itineraries: [
        { dayNumber: 1, title: 'Tirupati Arrival & Kapila Theertham', description: 'Check-in and evening visit to local shrines.', meals: 'Dinner', stayInfo: 'Tirumala Foothills Sanctuary' },
        { dayNumber: 2, title: 'Tirumala Darshan & Padmavathi Temple', description: 'Early morning hill ascent and darshan assistance.', meals: 'Breakfast', stayInfo: 'Tirumala Foothills Sanctuary' },
        { dayNumber: 3, title: 'Drive to Srisailam Nallamala Gorge', description: 'Scenic drive to Srisailam and Mallikarjuna Temple.', meals: 'Breakfast', stayInfo: 'Srisailam Retreat' },
        { dayNumber: 4, title: 'Krishna River Ropeway & Departure', description: 'Morning dam view and return.', meals: 'Breakfast', stayInfo: 'Checkout' },
      ],
      components: [],
    },
  ];

  for (const pkg of packagesSeed) {
    const existing = await prisma.package.findUnique({ where: { slug: pkg.slug } });
    if (!existing) {
      const { itineraries, components, ...pkgData } = pkg;
      await prisma.package.create({
        data: {
          ...pkgData,
          itineraries: { create: itineraries },
          components: { create: components },
        },
      });
    }
  }

  // 8. Transport & Experiences
  const transportSeed = [
    {
      title: 'Visakhapatnam Airport Private Sedan Transfer',
      slug: 'vizag-airport-private-sedan',
      category: 'AIRPORT_TRANSFER',
      destinationId: destinations['visakhapatnam'].id,
      description: 'Punctual meet-and-greet airport pickup in a sanitized AC Dzire/Etios.',
      basePrice: 1100,
      pricePerKm: 16,
      imageUrl: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80',
      vehicles: [{ vehicleName: 'Swift Dzire AC', vehicleNumber: 'AP39TS4401', capacity: 4, driverName: 'Ramesh Babu', driverPhone: '+91 98480 11223' }],
    },
    {
      title: 'Araku Valley Hill-Special Innova Crysta',
      slug: 'araku-hill-innova-crysta',
      category: 'OUTSTATION',
      destinationId: destinations['araku-valley'].id,
      description: 'Spacious 6-seater SUV with experienced ghat-road chauffeur for Araku & Lambasingi.',
      basePrice: 4500,
      pricePerKm: 24,
      imageUrl: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80',
      vehicles: [{ vehicleName: 'Toyota Innova Crysta', vehicleNumber: 'AP39TS8802', capacity: 6, driverName: 'Srinu Naik', driverPhone: '+91 98480 33445' }],
    },
    {
      title: 'Luxury 14-Seater Tempo Traveller (Group Tour)',
      slug: 'luxury-14-seater-tempo-traveller',
      category: 'TEMPO_TRAVELLER',
      destinationId: destinations['tirupati'].id,
      description: 'Pushback recliner seating, ample luggage bay, ideal for family pilgrimages and group retreats.',
      basePrice: 6800,
      pricePerKm: 30,
      imageUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
      vehicles: [{ vehicleName: 'Force Urbania 14S', vehicleNumber: 'AP03TT9011', capacity: 14, driverName: 'Venkatesh G', driverPhone: '+91 98480 55667' }],
    },
  ];

  for (const t of transportSeed) {
    const exists = await prisma.transport.findUnique({ where: { slug: t.slug } });
    if (!exists) {
      const { vehicles, ...tData } = t;
      await prisma.transport.create({ data: { ...tData, vehicles: { create: vehicles } } });
    }
  }

  const experiencesSeed = [
    {
      title: 'Borra Caves & Organic Coffee Plantation Walk',
      slug: 'borra-caves-coffee-walk',
      category: 'GUIDED_TOUR',
      destinationId: destinations['araku-valley'].id,
      description: 'Guided geological walk inside Borra Caves followed by a hands-on Arabica roasting session.',
      durationHours: 4.5,
      pricePerGuest: 1450,
      maxGroupSize: 10,
      coverImageUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80',
      isFeatured: true,
    },
    {
      title: 'Rushikonda Sunrise Kayaking & Coastal Trail',
      slug: 'rushikonda-sunrise-kayaking',
      category: 'ADVENTURE',
      destinationId: destinations['visakhapatnam'].id,
      description: 'Paddle across calm morning waters off Rushikonda Beach with certified safety instructors.',
      durationHours: 2.5,
      pricePerGuest: 1200,
      maxGroupSize: 8,
      coverImageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80',
      isFeatured: true,
    },
    {
      title: 'Lambasingi Starlight Camping & Pine Bonfire',
      slug: 'lambasingi-starlight-camping',
      category: 'CAMPING',
      destinationId: destinations['lambasingi'].id,
      partnerId: partner.id,
      description: 'Overnight alpine tent experience with acoustic bonfire, bamboo chicken dinner, and misty sunrise.',
      durationHours: 14.0,
      pricePerGuest: 2100,
      maxGroupSize: 12,
      coverImageUrl: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80',
      isFeatured: true,
    },
    {
      title: 'Papikondalu Emerald Gorge River Cruise',
      slug: 'papikondalu-river-cruise',
      category: 'SIGHTSEEING',
      destinationId: destinations['rajahmundry'].id,
      description: 'Full-day scenic cruise on the Godavari River with traditional Andhra lunch onboard.',
      durationHours: 8.0,
      pricePerGuest: 1850,
      maxGroupSize: 20,
      coverImageUrl: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
      isFeatured: true,
    },
  ];

  for (const e of experiencesSeed) {
    const exists = await prisma.experience.findUnique({ where: { slug: e.slug } });
    if (!exists) {
      await prisma.experience.create({ data: e });
    }
  }

  // 9. Sample Booking, Payment, Review, Task, CMS Content
  const existingBooking = await prisma.booking.findFirst();
  if (!existingBooking && createdProperties[0]) {
    const firstProp = await prisma.property.findUnique({
      where: { id: createdProperties[0].id },
      include: { roomTypes: true },
    });
    const room = firstProp.roomTypes[0];
    const checkIn = new Date(Date.now() + 7 * 86400000);
    const checkOut = new Date(Date.now() + 9 * 86400000);

    const b1 = await prisma.booking.create({
      data: {
        bookingCode: 'SEA-2612-DEMO1',
        customerId: customerUser.id,
        status: 'CONFIRMED',
        paymentStatus: 'PAID',
        subtotal: 17800,
        taxAmount: 2136,
        totalAmount: 19936,
        guestName: customerUser.fullName,
        guestEmail: customerUser.email,
        guestPhone: customerUser.phone || '+91 99887 76655',
        assignedStaffId: opsUser.id,
        items: {
          create: {
            itemType: 'STAY',
            title: `${firstProp.name} — ${room.name}`,
            roomTypeId: room.id,
            checkInDate: checkIn,
            checkOutDate: checkOut,
            quantity: 1,
            adults: 2,
            mealPlanCode: 'CP',
            unitPrice: 8900,
            totalPrice: 17800,
            status: 'CONFIRMED',
          },
        },
        statusHistory: {
          create: { toStatus: 'CONFIRMED', changedBy: superAdmin.id, reason: 'Instant confirmation' },
        },
        payments: {
          create: {
            paymentCode: 'PAY-DEMO-001',
            amount: 19936,
            channel: 'SEAESTA_GATEWAY',
            gatewayRef: 'SIM_TXN_DEMO001',
            status: 'VERIFIED',
            verifiedBy: 'SYSTEM_GATEWAY',
            verifiedAt: new Date(),
          },
        },
      },
    });

    await prisma.task.create({
      data: {
        title: 'Prepare Oceanfront Welcome Amenity',
        description: 'Arrange coastal welcome drink and check-in readiness for SEA-2612-DEMO1',
        taskType: 'CHECK_IN',
        priority: 'HIGH',
        status: 'OPEN',
        bookingId: b1.id,
        assignedToId: opsUser.id,
        dueDate: checkIn,
      },
    });

    await prisma.review.create({
      data: {
        userId: customerUser.id,
        propertyId: firstProp.id,
        rating: 5,
        title: 'Breathtaking Bay of Bengal sunrises',
        comment: 'Immaculate oceanfront villas, warm Seaesta hospitality, and seamless airport transfer.',
        status: 'APPROVED',
      },
    });
  }

  // 10. CMS Website Content
  const cmsDefaults = [
    {
      key: 'hero_banner',
      title: 'Discover Your Next Escape',
      content: {
        headline: 'Discover Your Next Escape',
        subheadline: 'Handpicked coastal resorts, misty coffee estate villas, and curated holiday trails across Andhra Pradesh & beyond.',
        backgroundImageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=80',
      },
    },
    {
      key: 'contact',
      title: 'Contact Seaesta Stays & Holidays LLP',
      content: {
        email: 'concierge@seaestastays.com',
        phone: '+91 891 255 8899',
        address: 'Beach Road, Pandurangapuram, Visakhapatnam, Andhra Pradesh 530003',
      },
    },
    {
      key: 'testimonials',
      title: 'Guest Stories',
      content: [
        { name: 'Ananya Sharma', location: 'Hyderabad', quote: 'Our Araku Valley coffee estate weekend was effortless from Vistadome pickup to bonfire nights.', rating: 5 },
        { name: 'Rohan & Priya', location: 'Bengaluru', quote: 'Seaesta Cliffside Resort in Vizag felt like a private Mediterranean sanctuary on the Bay of Bengal.', rating: 5 },
        { name: 'Dr. Murali Krishna', location: 'Vijayawada', quote: 'Booked a 4-day Tirupati family trail with Tempo Traveller — zero hassle and transparent pricing.', rating: 5 },
      ],
    },
  ];

  for (const c of cmsDefaults) {
    await prisma.websiteContent.upsert({
      where: { key: c.key },
      create: c,
      update: {},
    });
  }

  console.log('Seaesta seed completed successfully!');
  await seedMultiServices();
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
