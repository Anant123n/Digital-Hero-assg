/**
 * Seed script — run once to populate default charities and create an admin user.
 * Usage: node seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  const User = require('./models/userModel');
  const Charity = require('./models/charityModel');

  // Create admin user
  const existing = await User.findOne({ email: 'admin@golfcharity.com' });
  if (!existing) {
    const hash = await bcrypt.hash('admin123', 12);
    await User.create({
      name: 'Admin User',
      email: 'admin@golfcharity.com',
      password: hash,
      role: 'admin',
      subscriptionStatus: 'active',
    });
    console.log('✅ Admin created: admin@golfcharity.com / admin123');
  } else {
    console.log('ℹ️  Admin already exists');
  }

  // Seed charities
  const count = await Charity.countDocuments();
  if (count === 0) {
    await Charity.insertMany([
      {
        name: 'Save The Children',
        description: 'Protecting children\'s rights and providing care in the world\'s most deprived communities.',
        website: 'https://www.savethechildren.org',
        category: 'Children',
        active: true,
      },
      {
        name: 'WWF — World Wide Fund for Nature',
        description: 'Conservation of nature, biodiversity, and minimising the impact of human activities on the environment.',
        website: 'https://www.wwf.org',
        category: 'Environment',
        active: true,
      },
      {
        name: 'British Red Cross',
        description: 'Helping people in crisis — from disaster relief to supporting the vulnerable in our communities.',
        website: 'https://www.redcross.org.uk',
        category: 'Humanitarian',
        active: true,
      },
      {
        name: 'Cancer Research UK',
        description: 'The world\'s leading cancer research charity. Funding over 3,000 scientists, doctors and nurses.',
        website: 'https://www.cancerresearchuk.org',
        category: 'Health',
        active: true,
      },
      {
        name: 'Alzheimer\'s Society',
        description: 'Supporting people living with dementia and funding research into the disease.',
        website: 'https://www.alzheimers.org.uk',
        category: 'Health',
        active: true,
      },
      {
        name: 'Médecins Sans Frontières (MSF)',
        description: 'Providing emergency medical care in conflict zones and countries affected by disease outbreaks.',
        website: 'https://www.msf.org',
        category: 'Humanitarian',
        active: true,
      },
    ]);
    console.log('✅ 6 charities seeded');
  } else {
    console.log(`ℹ️  ${count} charities already exist, skipping seed`);
  }

  await mongoose.disconnect();
  console.log('Done! 🎉');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
