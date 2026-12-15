require('dotenv').config();

const mongoose = require('mongoose');
const WebsiteReview = require('./models/WebsiteReview');

const seedReviews = [
  {
    seedKey: 'landing-stephen',
    name: 'Stephen',
    rating: 4.3,
    comment: 'Ordered a laptop on Sunday and it arrived Tuesday, perfectly packed. The warranty paperwork was already inside the box. Great service.',
    avatar: 'assets/img/testimonials/avatar-1.jpg',
    verified: true,
    createdAt: new Date('2026-11-12T18:40:00+02:00')
  },
  {
    seedKey: 'landing-robert',
    name: 'Robert',
    rating: 5.0,
    comment: 'The staff helped me compare three smartphones and I ended up with the right one for my budget. Easy return policy gave me confidence.',
    avatar: 'assets/img/testimonials/avatar-2.jpg',
    verified: true,
    createdAt: new Date('2026-11-03T14:15:00+02:00')
  },
  {
    seedKey: 'landing-karim',
    name: 'Karim Fouad',
    rating: 3.2,
    comment: 'Good prices on gaming gear and they matched a competitor offer without any fuss. Delivery took one day longer than promised.',
    avatar: 'assets/img/testimonials/avatar-3.jpg',
    verified: true,
    createdAt: new Date('2026-10-27T21:05:00+02:00')
  },
  {
    seedKey: 'landing-nour',
    name: 'Nour El-Sayed',
    rating: 2.8,
    comment: 'My headphones had a defect and the replacement was sent within two days. Support answered on chat at midnight. Impressive.',
    avatar: 'assets/img/testimonials/avatar-4.jpg',
    verified: true,
    createdAt: new Date('2026-10-15T23:30:00+02:00')
  },
  {
    seedKey: 'landing-youssef',
    name: 'Youssef Mahmoud',
    rating: 1.5,
    comment: 'They installed and calibrated my new TV at home. Clean work, friendly technician, and a fair price. Will buy again.',
    avatar: 'assets/img/testimonials/avatar-5.jpg',
    verified: true,
    createdAt: new Date('2026-09-30T16:50:00+02:00')
  }
];

async function seedWebsiteReviews() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    let added = 0;
    let skipped = 0;

    for (const reviewData of seedReviews) {
      const existingReview = await WebsiteReview.findOne({
        seedKey: reviewData.seedKey
      });

      if (existingReview) {
        skipped++;
        continue;
      }

      await WebsiteReview.create(reviewData);
      added++;
    }

    console.log(`Website Reviews Seed completed.`);
    console.log(`Added: ${added}`);
    console.log(`Skipped (already exist): ${skipped}`);
  } catch (error) {
    console.error('Website Reviews Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedWebsiteReviews();
