const mongoose = require('mongoose');
const { FinancialRecord } = require('../../models/financialRecord.model');

// Non-admins can only calculate stats on their own data
const baseMatch = (user) => {
  const match = { deletedAt: null };
  if (user.role !== 'ADMIN') {
    match.userId = new mongoose.Types.ObjectId(user._id);
  }
  return match;
};


const getSummary = async (user) => {
  const match = baseMatch(user);

  const [totals, categoryTotals, last5, avgValue] = await Promise.all([
    // Total income and expense
    FinancialRecord.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]),

    // Category-wise totals
    FinancialRecord.aggregate([
      { $match: match },
      {
        $group: {
          _id: { category: '$category', type: '$type' },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]),

    // Last 5 transactions
    FinancialRecord.find(match)
      .populate('userId', 'name email')
      .sort({ date: -1 })
      .limit(5),

    // Average transaction value
    FinancialRecord.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          avgAmount: { $avg: '$amount' },
          totalCount: { $sum: 1 },
        },
      },
    ]),
  ]);

  // Parse totals
  const incomeData = totals.find((t) => t._id === 'INCOME') || { total: 0, count: 0 };
  const expenseData = totals.find((t) => t._id === 'EXPENSE') || { total: 0, count: 0 };
  const totalIncome = incomeData.total;
  const totalExpense = expenseData.total;
  const netBalance = totalIncome - totalExpense;

  // Top spending categories (expenses only, top 5)
  const topSpendingCategories = categoryTotals
    .filter((c) => c._id.type === 'EXPENSE')
    .slice(0, 5)
    .map((c) => ({
      category: c._id.category,
      total: c.total,
      count: c.count,
    }));

  // Format category totals
  const formattedCategoryTotals = categoryTotals.map((c) => ({
    category: c._id.category,
    type: c._id.type,
    total: c.total,
    count: c.count,
  }));

  return {
    totalIncome,
    totalExpense,
    netBalance,
    totalRecords: incomeData.count + expenseData.count,
    averageTransactionValue: avgValue[0]?.avgAmount || 0,
    topSpendingCategories,
    categoryTotals: formattedCategoryTotals,
    last5Transactions: last5,
  };
};


const getTrends = async (user) => {
  const match = baseMatch(user);

  const monthlyData = await FinancialRecord.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type',
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1 },
    },
  ]);

  // Build monthly income vs expense map
  const monthMap = new Map();

  for (const item of monthlyData) {
    const key = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
    if (!monthMap.has(key)) {
      monthMap.set(key, {
        month: key,
        year: item._id.year,
        monthNumber: item._id.month,
        income: 0,
        expense: 0,
        transactionCount: 0,
      });
    }
    const entry = monthMap.get(key);
    if (item._id.type === 'INCOME') {
      entry.income = item.total;
    } else {
      entry.expense = item.total;
    }
    entry.transactionCount += item.count;
  }

  // Convert to sorted array and calculate growth
  const monthlyTrends = Array.from(monthMap.values()).sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    return a.monthNumber - b.monthNumber;
  });

  // Calculate growth percentages
  for (let i = 0; i < monthlyTrends.length; i++) {
    const current = monthlyTrends[i];
    current.netBalance = current.income - current.expense;

    if (i > 0) {
      const prev = monthlyTrends[i - 1];
      current.incomeGrowth =
        prev.income > 0
          ? parseFloat((((current.income - prev.income) / prev.income) * 100).toFixed(2))
          : null;
      current.expenseGrowth =
        prev.expense > 0
          ? parseFloat((((current.expense - prev.expense) / prev.expense) * 100).toFixed(2))
          : null;
      current.netGrowth =
        prev.netBalance !== 0
          ? parseFloat((((current.netBalance - prev.netBalance) / Math.abs(prev.netBalance)) * 100).toFixed(2))
          : null;
    } else {
      current.incomeGrowth = null;
      current.expenseGrowth = null;
      current.netGrowth = null;
    }
  }

  return { monthlyTrends };
};

module.exports = { getSummary, getTrends };
