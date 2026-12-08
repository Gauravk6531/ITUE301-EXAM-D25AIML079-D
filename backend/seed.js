const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const hubs = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Anand Regional Hub',
    city: 'Anand',
    pincode: '388001',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: false,
  },
];

const seedHubs = async () => {
  try {
    await connectDB();

    let insertedCount = 0;
    for (const hubData of hubs) {
      const existing = await Hub.findOne({
        name: hubData.name,
        city: hubData.city,
      });

      if (!existing) {
        await Hub.create(hubData);
        insertedCount += 1;
      }
    }

    const totalHubs = await Hub.countDocuments();
    console.log(
      `Seed complete: ${insertedCount} new hub(s) inserted. Total hubs in collection: ${totalHubs}`
    );
  } catch (error) {
    console.error(`Seed error: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedHubs();
