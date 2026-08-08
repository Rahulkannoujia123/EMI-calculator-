

class Prepayment {
  final int monthIndex; // 1-based index
  final double amount;
  final bool isOneTime;
  final bool isRecurring; // monthly recurring prepayment starting from this month

  Prepayment({
    required this.monthIndex,
    required this.amount,
    this.isOneTime = true,
    this.isRecurring = false,
  });
}

class AmortizationItem {
  final int monthIndex;
  final int yearIndex;
  final int monthInYear; // 1-12
  final double openingBalance;
  final double emi;
  final double interestPayment;
  final double principalPayment;
  final double extraPayment;
  final double closingBalance;

  AmortizationItem({
    required this.monthIndex,
    required this.yearIndex,
    required this.monthInYear,
    required this.openingBalance,
    required this.emi,
    required this.interestPayment,
    required this.principalPayment,
    required this.extraPayment,
    required this.closingBalance,
  });
}

class YearlySummary {
  final int yearIndex;
  final double openingBalance;
  final double totalEmiPaid;
  final double totalPrincipalPaid;
  final double totalInterestPaid;
  final double totalExtraPaid;
  final double closingBalance;
  final List<AmortizationItem> monthlyItems;

  YearlySummary({
    required this.yearIndex,
    required this.openingBalance,
    required this.totalEmiPaid,
    required this.totalPrincipalPaid,
    required this.totalInterestPaid,
    required this.totalExtraPaid,
    required this.closingBalance,
    required this.monthlyItems,
  });
}

class CalculationResult {
  final double monthlyEmi;
  final double totalPrincipal;
  final double totalInterest;
  final double totalPayment;
  final int originalTenureMonths;
  final int actualTenureMonths;
  final double totalInterestSaved;
  final int tenureSavedMonths;
  final List<AmortizationItem> amortizationSchedule;
  final List<YearlySummary> yearlySchedule;

  CalculationResult({
    required this.monthlyEmi,
    required this.totalPrincipal,
    required this.totalInterest,
    required this.totalPayment,
    required this.originalTenureMonths,
    required this.actualTenureMonths,
    required this.totalInterestSaved,
    required this.tenureSavedMonths,
    required this.amortizationSchedule,
    required this.yearlySchedule,
  });
}

class ComparisonInput {
  final String label;
  final double principal;
  final double rate;
  final int tenureMonths;

  ComparisonInput({
    required this.label,
    required this.principal,
    required this.rate,
    required this.tenureMonths,
  });
}

class ComparisonResultItem {
  final String label;
  final double monthlyEmi;
  final double totalInterest;
  final double totalPayment;

  ComparisonResultItem({
    required this.label,
    required this.monthlyEmi,
    required this.totalInterest,
    required this.totalPayment,
  });
}

class EligibilityInput {
  final double monthlyIncome;
  final double existingEmi;
  final double interestRate;
  final int tenureMonths;
  final double foirPercentage; // e.g. 50%

  EligibilityInput({
    required this.monthlyIncome,
    required this.existingEmi,
    required this.interestRate,
    required this.tenureMonths,
    this.foirPercentage = 50.0,
  });
}

class EligibilityResult {
  final double maxAllowableEmi;
  final double eligibleLoanAmount;
  final double foirLimit;

  EligibilityResult({
    required this.maxAllowableEmi,
    required this.eligibleLoanAmount,
    required this.foirLimit,
  });
}
