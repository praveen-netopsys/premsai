import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedMultiServices() {
  console.log('Seeding Seaesta multi-service categories, devotional, events & CMS...');

  // 1. Service Categories
  const categoriesData = [
    {
      name: 'Stays & Resorts',
      slug: 'stays',
      tagline: 'Coastal cliffs, coffee estates & boutique villas',
      description: 'Handpicked luxury resorts, boutique hotels, hill cottages, and verified partner homestays.',
      icon: 'BedDouble',
      coverImageUrl: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80',
      displayOrder: 1,
      isFeatured: true,
    },
    {
      name: 'Holiday Packages',
      slug: 'holiday-packages',
      tagline: 'All-inclusive coastal & valley itineraries',
      description: 'Family holidays, romantic honeymoons, weekend getaways, and corporate retreats across Andhra Pradesh.',
      icon: 'Briefcase',
      coverImageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      displayOrder: 2,
      isFeatured: true,
    },
    {
      name: 'Devotional & Spiritual',
      slug: 'devotional',
      tagline: 'Sacred temple circuits & peaceful pilgrimages',
      description: 'Thoughtfully planned temple journeys with comfortable stays, private cabs, and family-friendly itineraries.',
      icon: 'Sparkles',
      coverImageUrl: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=80',
      displayOrder: 3,
      isFeatured: true,
    },
    {
      name: 'Events & Celebrations',
      slug: 'events',
      tagline: 'Destination weddings, corporate offsites & milestones',
      description: 'Beachfront weddings, anniversary dinners, corporate conferences, and bespoke private celebrations.',
      icon: 'PartyPopper',
      coverImageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80',
      displayOrder: 4,
      isFeatured: true,
    },
    {
      name: 'Transport & Rentals',
      slug: 'transport',
      tagline: 'Airport transfers, SUVs & Tempo Travellers',
      description: 'Chauffeur-driven sedans, hill-special SUVs, and luxury group coaches for seamless travel.',
      icon: 'Car',
      coverImageUrl: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80',
      displayOrder: 5,
      isFeatured: true,
    },
    {
      name: 'Experiences & Activities',
      slug: 'experiences',
      tagline: 'Treks, kayaking, coffee walks & river cruises',
      description: 'Curated local adventures, cultural walks, camping under the stars, and guided sightseeing.',
      icon: 'Compass',
      coverImageUrl: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80',
      displayOrder: 6,
      isFeatured: true,
    },
    {
      name: 'Customized Solutions',
      slug: 'custom-planning',
      tagline: 'Tailor-made multi-service journeys',
      description: 'Combine stays, temple visits, events, transport, and experiences into one seamless Seaesta plan.',
      icon: 'Sliders',
      coverImageUrl: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80',
      displayOrder: 7,
      isFeatured: true,
    },
  ];

  const categories = {};
  for (const c of categoriesData) {
    categories[c.slug] = await prisma.serviceCategory.upsert({
      where: { slug: c.slug },
      create: c,
      update: c,
    });
  }

  // 2. Services & Offerings
  const servicesSeed = [
    {
      categoryId: categories['stays'].id,
      title: 'Coastal & Hill Luxury Stays',
      slug: 'coastal-hill-luxury-stays',
      shortDesc: 'Oceanfront cliffside villas, misty coffee estate cottages, and boutique heritage suites.',
      description: 'Explore Seaesta-owned and verified partner properties across Visakhapatnam, Araku Valley, Lambasingi, Tirupati, and Rajahmundry.',
      coverImageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
      bookingMode: 'DIRECT_BOOKING',
      startingPrice: 3900,
      isFeatured: true,
      offerings: [
        { title: 'Oceanfront Suites & Pool Villas', price: 8900, unitLabel: 'per night' },
        { title: 'Coffee Estate Cottages', price: 6400, unitLabel: 'per night' },
      ],
    },
    {
      categoryId: categories['devotional'].id,
      title: 'Sacred Andhra Temple Circuits',
      slug: 'sacred-andhra-temple-circuits',
      shortDesc: 'Complete pilgrimage travel with Satvik stays, private transport, and local guidance.',
      description: 'Stress-free devotional journeys for families and senior citizens covering Tirupati, Srisailam, Simhachalam, Annavaram, and Vijayawada.',
      coverImageUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80',
      bookingMode: 'HYBRID',
      startingPrice: 7999,
      isFeatured: true,
      offerings: [
        { title: 'Family Pilgrimage Transport & Stay', price: 7999, unitLabel: 'per person' },
        { title: 'Senior-Friendly Tempo Traveller Circuit', price: 11500, unitLabel: 'per person' },
      ],
    },
    {
      categoryId: categories['events'].id,
      title: 'Beachfront Weddings & Corporate Retreats',
      slug: 'beachfront-weddings-corporate-retreats',
      shortDesc: 'End-to-end venue curation, decor, catering, guest stays, and fleet coordination.',
      description: 'From intimate sunset anniversaries in Visakhapatnam to 300-guest destination weddings and executive offsites in Araku.',
      coverImageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
      bookingMode: 'ENQUIRY_ONLY',
      startingPrice: 125000,
      isFeatured: true,
      offerings: [
        { title: 'Intimate Coastal Celebration (Up to 80 Guests)', price: 125000, unitLabel: 'per event' },
        { title: 'Corporate Offsite & Conference Package', price: 4500, unitLabel: 'per delegate' },
      ],
    },
    {
      categoryId: categories['custom-planning'].id,
      title: 'Bespoke Multi-Service Concierge',
      slug: 'bespoke-multi-service-concierge',
      shortDesc: 'Combine temple visits, resort stays, private vehicles, and celebrations in one itinerary.',
      description: 'Tell our travel architects your dates, group size, and vision—we craft a custom quotation within 24 hours.',
      coverImageUrl: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80',
      bookingMode: 'ENQUIRY_ONLY',
      startingPrice: 15000,
      isFeatured: true,
      offerings: [
        { title: 'Custom Family & Group Itinerary Design', price: 15000, unitLabel: 'starting estimate' },
      ],
    },
  ];

  for (const s of servicesSeed) {
    const existing = await prisma.service.findUnique({ where: { slug: s.slug } });
    if (!existing) {
      const { offerings, ...sData } = s;
      await prisma.service.create({
        data: { ...sData, offerings: { create: offerings } },
      });
    }
  }

  // 3. Temple Destinations & Devotional Packages
  const templesSeed = [
    {
      name: 'Tirupati — Tirumala Sri Venkateswara',
      slug: 'tirupati-tirumala',
      deity: 'Sri Venkateswara Swamy',
      location: 'Tirumala & Tirupati, Andhra Pradesh',
      tagline: 'Sacred Seven Hills pilgrimage with peaceful foothill stays',
      description: 'Plan a serene family pilgrimage to Tirumala, Padmavathi Ammavari Temple, and Kapila Theertham with curated stays and local transfers.',
      coverImageUrl: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=80',
      bestTimeToVisit: 'September to March',
      darshanTravelNotes: 'Seaesta arranges accommodation, airport/rail pickups, and local temple transfers. Guests book official darshan slots directly on the TTD portal.',
    },
    {
      name: 'Srisailam Mallikarjuna Jyotirlinga',
      slug: 'srisailam-jyotirlinga',
      deity: 'Sri Mallikarjuna Swamy & Bhramaramba Devi',
      location: 'Nallamala Hills, Nandyal District, AP',
      tagline: 'Sacred Jyotirlinga & Shakti Peetha overlooking the Krishna Gorge',
      description: 'Combine spiritual serenity with scenic Nallamala forest drives, Pathala Ganga ropeway, and comfortable riverside retreats.',
      coverImageUrl: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
      bestTimeToVisit: 'October to March',
      darshanTravelNotes: 'Private SUVs from Hyderabad or Vijayawada with comfortable hotel stays.',
    },
    {
      name: 'Simhachalam Varaha Narasimha',
      slug: 'simhachalam-temple',
      deity: 'Sri Varaha Lakshmi Narasimha Swamy',
      location: 'Simhachalam Hill, Visakhapatnam, AP',
      tagline: 'Ancient 11th-century hilltop shrine overlooking Visakhapatnam',
      description: 'Easily paired with a coastal Vizag stay, featuring Kalinga-style stone architecture and peaceful forest surroundings.',
      coverImageUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80',
      bestTimeToVisit: 'October to March',
      darshanTravelNotes: 'Morning cab transfers from Visakhapatnam resorts and hotels.',
    },
    {
      name: 'Annavaram Sri Satyanarayana Swamy',
      slug: 'annavaram-temple',
      deity: 'Sri Veera Venkata Satyanarayana Swamy',
      location: 'Ratnagiri Hill, Kakinada District, AP',
      tagline: 'Revered hilltop temple on the banks of the Pampa River',
      description: 'Ideal stop on a Coastal Andhra devotional circuit between Visakhapatnam and Rajahmundry.',
      coverImageUrl: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
      bestTimeToVisit: 'October to February',
      darshanTravelNotes: 'Seamless highway transfers from Rajahmundry & Visakhapatnam.',
    },
    {
      name: 'Vijayawada Kanaka Durga Temple',
      slug: 'vijayawada-kanaka-durga',
      deity: 'Sri Kanaka Durga Devi',
      location: 'Indrakeeladri Hill, Vijayawada, AP',
      tagline: 'Iconic Shakti Peetha above the sacred Krishna River',
      description: 'Visit Indrakeeladri Hill, Undavalli Caves, and Mangalagiri in a well-paced family devotional itinerary.',
      coverImageUrl: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80',
      bestTimeToVisit: 'September to March',
      darshanTravelNotes: 'Includes station/airport pickup, hotel stay, and local sightseeing cab.',
    },
  ];

  const temples = {};
  for (const t of templesSeed) {
    temples[t.slug] = await prisma.templeDestination.upsert({
      where: { slug: t.slug },
      create: t,
      update: t,
    });
  }

  const devotionalPkgs = [
    {
      templeId: temples['tirupati-tirumala'].id,
      title: 'Tirupati & Tirumala Family Pilgrimage (3D/2N)',
      slug: 'tirupati-family-pilgrimage-3d2n',
      packageType: 'FAMILY_PILGRIMAGE',
      durationDays: 3,
      durationNights: 2,
      startingPrice: 9499,
      coverImageUrl: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=80',
      highlights: ['Sanctuary Foothill Hotel Stay', 'Tirupati Airport/Rail Pickup', 'Local Temple Circuit Cab'],
      transportIncluded: 'Private AC Sedan / SUV',
      stayIncluded: 'Tirumala Foothills Sanctuary Hotel (Satvik Breakfast)',
      inclusions: ['2 Nights Hotel Accommodation', 'Daily Vegetarian Breakfast', 'Private Cab for Local Temples'],
      exclusions: ['Official TTD Darshan Tickets (booked directly by guest)'],
      itinerary: [
        { day: 1, title: 'Arrival & Padmavathi Temple', detail: 'Pickup from Tirupati station/airport, check-in, evening visit to Tiruchanur.' },
        { day: 2, title: 'Tirumala Hill Visit', detail: 'Morning transfer to Tirumala foothills/top as per your darshan schedule.' },
        { day: 3, title: 'Kapila Theertham & Departure', detail: 'Morning temple visit and drop-off.' },
      ],
    },
    {
      templeId: temples['simhachalam-temple'].id,
      title: 'Coastal Andhra Temple Circuit: Simhachalam & Annavaram',
      slug: 'coastal-andhra-temple-circuit',
      packageType: 'TEMPLE_CIRCUIT',
      durationDays: 4,
      durationNights: 3,
      startingPrice: 12999,
      coverImageUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80',
      highlights: ['Simhachalam Hilltop Shrine', 'Annavaram Ratnagiri Temple', 'Godavari Riverfront Stay'],
      transportIncluded: 'AC Innova / Tempo Traveller',
      stayIncluded: 'Visakhapatnam & Rajahmundry Boutique Stays',
      inclusions: ['3 Nights Stay', 'Daily Breakfast', 'Intercity AC Cab'],
      exclusions: ['Temple special pooja tickets'],
      itinerary: [
        { day: 1, title: 'Visakhapatnam Arrival & Simhachalam', detail: 'Arrive in Vizag and visit Simhachalam Temple.' },
        { day: 2, title: 'Drive to Annavaram & Rajahmundry', detail: 'Morning darshan at Annavaram Satyanarayana Swamy Temple.' },
        { day: 3, title: 'Godavari Ghats & Local Temples', detail: 'Peaceful morning aarti and riverfront walk.' },
        { day: 4, title: 'Return Transfer', detail: 'Drop at Rajahmundry or Visakhapatnam airport.' },
      ],
    },
  ];

  for (const dp of devotionalPkgs) {
    await prisma.devotionalPackage.upsert({
      where: { slug: dp.slug },
      create: dp,
      update: dp,
    });
  }

  // 4. Event Categories, Venues & Packages
  const eventCatsSeed = [
    {
      name: 'Destination Weddings',
      slug: 'destination-weddings',
      tagline: 'Oceanfront vows & misty hill mandaps',
      description: 'Complete wedding hospitality, beachfront mandaps, guest room blocks, and airport fleet coordination.',
      coverImageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
      displayOrder: 1,
    },
    {
      name: 'Corporate Events & Conferences',
      slug: 'corporate-events',
      tagline: 'Executive offsites, leadership summits & team retreats',
      description: 'AV-equipped resort ballrooms, curated team-building treks in Araku, and gala dinners.',
      coverImageUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
      displayOrder: 2,
    },
    {
      name: 'Birthdays & Anniversaries',
      slug: 'birthdays-anniversaries',
      tagline: 'Private candlelit decks & milestone family gatherings',
      description: 'Custom floral decor, live acoustic evenings, and bespoke coastal dining for intimate celebrations.',
      coverImageUrl: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80',
      displayOrder: 3,
    },
    {
      name: 'Cultural & Family Gatherings',
      slug: 'cultural-family-gatherings',
      tagline: 'Reunions, festive retreats & private parties',
      description: 'Reserve entire boutique villas or estate wings for multi-generational family reunions.',
      coverImageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80',
      displayOrder: 4,
    },
  ];

  const eventCats = {};
  for (const ec of eventCatsSeed) {
    eventCats[ec.slug] = await prisma.eventCategory.upsert({
      where: { slug: ec.slug },
      create: ec,
      update: ec,
    });
  }

  const venue = await prisma.eventVenue.upsert({
    where: { slug: 'seaesta-rushikonda-cliffside-lawn' },
    create: {
      name: 'Seaesta Rushikonda Cliffside Lawn',
      slug: 'seaesta-rushikonda-cliffside-lawn',
      location: 'Rushikonda Beach, Visakhapatnam',
      capacityMin: 40,
      capacityMax: 350,
      venueType: 'BEACHFRONT_LAWN',
      description: 'Panoramic Bay of Bengal oceanfront lawn ideal for sunset weddings, receptions, and corporate galas.',
      coverImageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80',
      facilities: ['Oceanfront Stage', 'Valet Parking', 'Bridal Suite', 'In-house Catering', '40+ Guest Rooms'],
      startingPrice: 175000,
    },
    update: {},
  });

  await prisma.eventPackage.upsert({
    where: { slug: 'coastal-sunset-wedding-package' },
    create: {
      categoryId: eventCats['destination-weddings'].id,
      venueId: venue.id,
      title: 'Coastal Sunset Wedding & 2-Night Villa Buyout',
      slug: 'coastal-sunset-wedding-package',
      description: 'Exclusive 2-day celebration with floral mandap decor, coastal & North Indian banquet, and 25 oceanfront rooms.',
      coverImageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
      startingPrice: 450000,
      guestCapacity: 150,
      decorOptions: ['Driftwood & Marigold Mandap', 'Warm Fairy-Light Reception'],
      cateringOptions: ['Coastal Andhra Feast', 'Pan-Indian Gala Buffet'],
    },
    update: {},
  });

  // 5. Dynamic Homepage Sections & Travel Stories
  const sections = [
    { sectionKey: 'hero', title: 'Discover Your Next Escape', subtitle: 'From serene stays to divine journeys, exciting events to unforgettable experiences – all in one place.', displayOrder: 1, isVisible: true },
    { sectionKey: 'services_bar', title: 'Explore Our Services', subtitle: 'Your Complete Travel, Experiences, Devotional & Celebration Partner', displayOrder: 2, isVisible: true },
    { sectionKey: 'destinations', title: 'Popular Destinations', subtitle: 'Explore Breathtaking Destinations Across Andhra Pradesh', displayOrder: 3, isVisible: true },
    { sectionKey: 'solutions_grid', title: 'Complete Travel Solutions', subtitle: 'Discover More. Experience More. Celebrate More.', displayOrder: 4, isVisible: true },
    { sectionKey: 'devotional', title: 'Journeys That Bring You Closer to What Matters.', subtitle: 'Curated temple circuits and serene family pilgrimages', displayOrder: 5, isVisible: true },
    { sectionKey: 'events', title: 'Make Every Occasion Unforgettable.', subtitle: 'Beachfront weddings, corporate offsites, and milestone celebrations', displayOrder: 6, isVisible: true },
    { sectionKey: 'stays', title: 'Featured Stays & Villas', subtitle: 'Handpicked coastal resorts and coffee estate retreats', displayOrder: 7, isVisible: true },
    { sectionKey: 'experiences', title: 'Curated Experiences', subtitle: 'Adventure, culture, and guided local exploration', displayOrder: 8, isVisible: true },
    { sectionKey: 'stories', title: 'Inspiration & Stories', subtitle: 'Travel guides, temple trails, and celebration ideas', displayOrder: 9, isVisible: true },
  ];

  for (const sec of sections) {
    await prisma.websiteSection.upsert({
      where: { sectionKey: sec.sectionKey },
      create: sec,
      update: {},
    });
  }

  await prisma.websiteContent.upsert({
    where: { key: 'travel_stories' },
    create: {
      key: 'travel_stories',
      title: 'Inspiration & Travel Stories',
      content: [
        {
          title: 'A Weekend Guide to Araku Valley Coffee Estates & Borra Caves',
          category: 'Travel Guide',
          imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
          summary: 'Best viewpoints, Vistadome timings, and cozy hillside villas for a 3-day Eastern Ghats retreat.',
        },
        {
          title: 'Planning a Peaceful Family Pilgrimage to Tirupati & Srisailam',
          category: 'Temple Guide',
          imageUrl: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=900&q=80',
          summary: 'How to pace travel for elders, choose foothill stays, and combine sacred circuits comfortably.',
        },
        {
          title: 'Why Rushikonda Beachfront Lawns Are Trending for Intimate Weddings',
          category: 'Event Inspiration',
          imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
          summary: 'Golden-hour vows overlooking the Bay of Bengal with all-in-one guest accommodation.',
        },
      ],
    },
    update: {},
  });

  // 6. Sample Enquiry
  const existingEnq = await prisma.customEnquiry.findFirst();
  if (!existingEnq) {
    await prisma.customEnquiry.create({
      data: {
        enquiryCode: 'ENQ-2612-DEMO1',
        serviceCategory: 'EVENTS',
        customerName: 'Kavya & Siddharth',
        customerEmail: 'kavya.weddings@example.com',
        customerPhone: '+91 98491 77889',
        destination: 'Visakhapatnam',
        travelDate: new Date(Date.now() + 45 * 86400000),
        guestsCount: 120,
        budgetRange: '₹4L – ₹6L',
        selectedModules: ['Event Venue', 'Resort Stay', 'Airport Transfers'],
        requirements: 'Looking for a 2-night coastal anniversary & family reunion at Rushikonda Cliffside Lawn.',
        status: 'NEW',
      },
    });
  }

  console.log('Multi-service seed completed!');
}

if (process.argv[1]?.endsWith('seedServices.js')) {
  seedMultiServices()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(() => prisma.$disconnect());
}
