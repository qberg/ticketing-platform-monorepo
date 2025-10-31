import { db, events, type PricingRules } from './index';

const samplePricingRules: PricingRules = {
  timeBased: {
    enabled: true,
    weight: 0.4,
    rules: [
      { daysBeforeEvent: 30, priceMultiplier: 1.0 },
      { daysBeforeEvent: 7, priceMultiplier: 1.2 },
      { daysBeforeEvent: 1, priceMultiplier: 1.5 },
    ],
  },
  demandBased: {
    enabled: true,
    weight: 0.3,
    rules: [
      { bookingsInLastHours: 10, priceMultiplier: 1.15 },
      { bookingsInLastHours: 20, priceMultiplier: 1.3 },
    ],
  },
  inventoryBased: {
    enabled: true,
    weight: 0.3,
    rules: [
      { remainingPercentage: 20, priceMultiplier: 1.25 },
      { remainingPercentage: 10, priceMultiplier: 1.5 },
    ],
  },
};

 async function seed() {
  console.log('🌱 Seeding database...');

  try {
    // Clear existing data
    await db.delete(events);

    // Insert sample events
    const sampleEvents = [
      {
        name: 'Tech Conference 2025',
        description: 'Annual technology conference featuring the latest innovations',
        venue: 'Convention Center Downtown',
        eventDate: new Date('2025-12-15T09:00:00Z'),
        totalCapacity: 500,
        basePrice: '100.00',
        currentPrice: '100.00',
        priceFloor: '50.00',
        priceCeiling: '300.00',
        pricingRules: samplePricingRules,
      },
      {
        name: 'Music Festival Summer',
        description: 'Three-day outdoor music festival with top artists',
        venue: 'Central Park Amphitheater',
        eventDate: new Date('2026-08-20T18:00:00Z'),
        totalCapacity: 2000,
        basePrice: '150.00',
        currentPrice: '150.00',
        priceFloor: '75.00',
        priceCeiling: '500.00',
        pricingRules: samplePricingRules,
      },
      {
        name: 'Startup Pitch Night',
        description: 'Watch innovative startups pitch their ideas to investors',
        venue: 'Innovation Hub',
        eventDate: new Date('2025-11-30T19:00:00Z'),
        totalCapacity: 200,
        basePrice: '75.00',
        currentPrice: '75.00',
        priceFloor: '25.00',
        priceCeiling: '200.00',
        pricingRules: samplePricingRules,
      },
      {
        name: 'Art Exhibition Opening',
        description: 'Contemporary art exhibition with local and international artists',
        venue: 'Modern Art Gallery',
        eventDate: new Date('2026-10-15T18:30:00Z'),
        totalCapacity: 150,
        basePrice: '60.00',
        currentPrice: '60.00',
        priceFloor: '30.00',
        priceCeiling: '150.00',
        pricingRules: samplePricingRules,
      },
      {
        name: 'Food & Wine Tasting',
        description: 'Culinary experience featuring local chefs and wineries',
        venue: 'Grand Hotel Ballroom',
        eventDate: new Date('2026-09-25T17:00:00Z'),
        totalCapacity: 100,
        basePrice: '120.00',
        currentPrice: '120.00',
        priceFloor: '60.00',
        priceCeiling: '250.00',
        pricingRules: samplePricingRules,
      },
    ];

    const insertedEvents = await db.insert(events).values(sampleEvents).returning();
    
    console.log(`✅ Seeded ${insertedEvents.length} events`);
    console.log('Sample events created:');
    insertedEvents.forEach(event => {
      console.log(`  - ${event.name} (${event.totalCapacity} capacity, $${event.basePrice} base price)`);
    });

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

if (require.main === module) {
  seed()
    .then(() => {
      console.log('🎉 Database seeding completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Database seeding failed:', error);
      process.exit(1);
    });
}

export { seed };
