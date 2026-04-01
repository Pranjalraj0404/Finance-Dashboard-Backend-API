const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const { User } = require('../models/user.model');
const { FinancialRecord } = require('../models/financialRecord.model');

const CATEGORIES_INCOME = ['Salary', 'Freelance', 'Investment'];
const CATEGORIES_EXPENSE = ['Food', 'Transport', 'Utilities', 'Entertainment', 'Healthcare', 'Education', 'Shopping', 'Rent', 'Other'];

/**
 * Generate a random date between start and end.
 */
const randomDate = (start, end) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

/**
 * Generate random amount within a range.
 */
const randomAmount = (min, max) => {
  return parseFloat((Math.random() * (max - min) + min).toFixed(2));
};

/**
 * Seed the database with sample data.
 */
const seed = async () => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/finance-dashboard';
    console.log(`\n Connecting to MongoDB: ${MONGODB_URI}`);
    await mongoose.connect(MONGODB_URI);
    console.log(' Connected to MongoDB\n');

    // Clear existing data
    await User.deleteMany({});
    await FinancialRecord.deleteMany({});

    // Drop stale indexes that may exist from other projects using the same DB
    try {
      const usersCollection = mongoose.connection.collection('users');
      await usersCollection.dropIndexes();
      console.log(' Dropped stale indexes on users collection');
    } catch (e) {
      // Collection might not exist yet, that's fine
    }
    try {
      const recordsCollection = mongoose.connection.collection('financialrecords');
      await recordsCollection.dropIndexes();
      console.log(' Dropped stale indexes on financialrecords collection');
    } catch (e) {
      // Collection might not exist yet, that's fine
    }

    // Ensure our models' indexes are created fresh
    await User.syncIndexes();
    await FinancialRecord.syncIndexes();

    console.log('  Cleared existing data\n');

    // Create users
    const hashedPassword = await bcrypt.hash('password123', 12);

    const users = await User.create([
      { name: 'Admin User', email: 'admin@finance.com', password: hashedPassword, role: 'ADMIN', status: 'ACTIVE' },
      { name: 'Analyst User', email: 'analyst@finance.com', password: hashedPassword, role: 'ANALYST', status: 'ACTIVE' },
      { name: 'Viewer User', email: 'viewer@finance.com', password: hashedPassword, role: 'VIEWER', status: 'ACTIVE' },
    ]);

    console.log(' Created users:');
    users.forEach((u) => console.log(`   ${u.role.padEnd(8)}  ${u.email} (password: password123)`));
    console.log('');

    // Generate financial records
    const records = [];
    const startDate = new Date('2025-01-01');
    const endDate = new Date('2026-03-31');

    for (let i = 0; i < 60; i++) {
      const isIncome = Math.random() < 0.35; // 35% income, 65% expense
      const type = isIncome ? 'INCOME' : 'EXPENSE';
      const categories = isIncome ? CATEGORIES_INCOME : CATEGORIES_EXPENSE;
      const category = categories[Math.floor(Math.random() * categories.length)];
      const user = users[Math.floor(Math.random() * users.length)];

      const amount = isIncome
        ? randomAmount(1000, 15000)
        : randomAmount(50, 5000);

      const notes = [
        'Monthly payment', 'Quarterly review', 'One-time charge',
        'Subscription renewal', 'Reimbursement', 'Bonus payment',
        'Regular expense', 'Emergency fund', 'Investment return',
        'Client payment', 'Office supplies', 'Team lunch',
      ];

      records.push({
        userId: user._id,
        amount,
        type,
        category,
        date: randomDate(startDate, endDate),
        note: notes[Math.floor(Math.random() * notes.length)],
      });
    }

    await FinancialRecord.insertMany(records);
    console.log(` Created ${records.length} financial records\n`);

    // Show summary
    const incomeCount = records.filter((r) => r.type === 'INCOME').length;
    const expenseCount = records.filter((r) => r.type === 'EXPENSE').length;
    const totalIncome = records.filter((r) => r.type === 'INCOME').reduce((s, r) => s + r.amount, 0);
    const totalExpense = records.filter((r) => r.type === 'EXPENSE').reduce((s, r) => s + r.amount, 0);

    console.log(' Seed Summary:');
    console.log(`   Users:    ${users.length}`);
    console.log(`   Records:  ${records.length} (${incomeCount} income, ${expenseCount} expense)`);
    console.log(`   Income:   $${totalIncome.toFixed(2)}`);
    console.log(`   Expense:  $${totalExpense.toFixed(2)}`);
    console.log(`   Balance:  $${(totalIncome - totalExpense).toFixed(2)}\n`);

    console.log(' Seed completed successfully!\n');
  } catch (error) {
    console.error(' Seed failed:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seed();
