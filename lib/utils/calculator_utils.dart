import 'dart:math';
import '../models/loan_model.dart';

class CalculatorUtils {
  /// Calculate Standard EMI using: [P * r * (1 + r)^n] / [(1 + r)^n - 1]
  static double calculateEmi(double principal, double annualRate, int tenureMonths) {
    if (principal <= 0 || annualRate <= 0 || tenureMonths <= 0) return 0.0;
    final double monthlyRate = annualRate / 12 / 100;
    final double emi = principal * monthlyRate * pow(1 + monthlyRate, tenureMonths) / (pow(1 + monthlyRate, tenureMonths) - 1);
    return double.parse(emi.toStringAsFixed(2));
  }

  /// Calculates loan summary, generates full monthly and yearly schedule taking any prepayments into account.
  static CalculationResult calculateLoan(
    double principal,
    double annualRate,
    int tenureMonths, {
    List<Prepayment> prepayments = const [],
  }) {
    final double emi = calculateEmi(principal, annualRate, tenureMonths);
    final double monthlyRate = annualRate / 12 / 100;

    // Calculate baseline without prepayments first
    double baselineInterest = 0.0;
    double tempBal = principal;
    for (int i = 0; i < tenureMonths; i++) {
      double interest = tempBal * monthlyRate;
      double principalPaid = emi - interest;
      if (principalPaid > tempBal) {
        principalPaid = tempBal;
      }
      baselineInterest += interest;
      tempBal -= principalPaid;
      if (tempBal <= 0) break;
    }

    final List<AmortizationItem> monthlySchedule = [];
    double currentBalance = principal;
    int monthIndex = 1;
    double actualTotalInterest = 0.0;


    while (currentBalance > 0.01 && monthIndex <= tenureMonths * 2) {
      // Emergency exit for extreme scenarios
      double openingBal = currentBalance;
      double interest = openingBal * monthlyRate;
      if (interest < 0) interest = 0;

      // Adjust EMI if remaining balance is very small
      double baseEmi = emi;
      if (openingBal + interest < baseEmi) {
        baseEmi = openingBal + interest;
      }

      double principalPaid = baseEmi - interest;
      if (principalPaid < 0) {
        principalPaid = 0;
      }

      // Check prepayments for this month
      double extra = 0.0;
      for (var prep in prepayments) {
        if (prep.monthIndex == monthIndex && prep.isOneTime) {
          extra += prep.amount;
        }
        if (prep.isRecurring && monthIndex >= prep.monthIndex) {
          extra += prep.amount;
        }
      }

      // Ensure extra payment does not exceed closing balance
      double remainingBalBeforeExtra = openingBal - principalPaid;
      if (extra > remainingBalBeforeExtra) {
        extra = remainingBalBeforeExtra;
      }
      if (extra < 0) extra = 0;

      double closingBal = openingBal - principalPaid - extra;
      if (closingBal < 0) closingBal = 0;

      int yearIndex = ((monthIndex - 1) / 12).floor() + 1;
      int monthInYear = ((monthIndex - 1) % 12) + 1;

      monthlySchedule.add(AmortizationItem(
        monthIndex: monthIndex,
        yearIndex: yearIndex,
        monthInYear: monthInYear,
        openingBalance: double.parse(openingBal.toStringAsFixed(2)),
        emi: double.parse(baseEmi.toStringAsFixed(2)),
        interestPayment: double.parse(interest.toStringAsFixed(2)),
        principalPayment: double.parse(principalPaid.toStringAsFixed(2)),
        extraPayment: double.parse(extra.toStringAsFixed(2)),
        closingBalance: double.parse(closingBal.toStringAsFixed(2)),
      ));

      actualTotalInterest += interest;

      currentBalance = closingBal;
      monthIndex++;
    }

    final int actualTenure = monthlySchedule.length;
    final int tenureSaved = tenureMonths - actualTenure;
    final double actualTotalPaid = principal + actualTotalInterest;
    final double totalInterestSaved = max(0.0, baselineInterest - actualTotalInterest);

    // Group into yearly schedules
    final List<YearlySummary> yearlySchedule = [];
    int maxYears = (actualTenure / 12).ceil();
    for (int yr = 1; yr <= maxYears; yr++) {
      final List<AmortizationItem> yearItems = monthlySchedule.where((m) => m.yearIndex == yr).toList();
      if (yearItems.isEmpty) continue;

      double yrOpening = yearItems.first.openingBalance;
      double yrClosing = yearItems.last.closingBalance;
      double yrEmi = yearItems.fold(0.0, (sum, item) => sum + item.emi);
      double yrPrincipal = yearItems.fold(0.0, (sum, item) => sum + item.principalPayment);
      double yrInterest = yearItems.fold(0.0, (sum, item) => sum + item.interestPayment);
      double yrExtra = yearItems.fold(0.0, (sum, item) => sum + item.extraPayment);

      yearlySchedule.add(YearlySummary(
        yearIndex: yr,
        openingBalance: double.parse(yrOpening.toStringAsFixed(2)),
        totalEmiPaid: double.parse(yrEmi.toStringAsFixed(2)),
        totalPrincipalPaid: double.parse(yrPrincipal.toStringAsFixed(2)),
        totalInterestPaid: double.parse(yrInterest.toStringAsFixed(2)),
        totalExtraPaid: double.parse(yrExtra.toStringAsFixed(2)),
        closingBalance: double.parse(yrClosing.toStringAsFixed(2)),
        monthlyItems: yearItems,
      ));
    }

    return CalculationResult(
      monthlyEmi: emi,
      totalPrincipal: principal,
      totalInterest: double.parse(actualTotalInterest.toStringAsFixed(2)),
      totalPayment: double.parse(actualTotalPaid.toStringAsFixed(2)),
      originalTenureMonths: tenureMonths,
      actualTenureMonths: actualTenure,
      totalInterestSaved: double.parse(totalInterestSaved.toStringAsFixed(2)),
      tenureSavedMonths: tenureSaved < 0 ? 0 : tenureSaved,
      amortizationSchedule: monthlySchedule,
      yearlySchedule: yearlySchedule,
    );
  }

  /// Calculates Loan Eligibility based on Monthly Income, existing EMI and Interest rate
  static EligibilityResult calculateEligibility(EligibilityInput input) {
    // Max allowable EMI under standard FOIR limit (e.g. 50% of monthly income)
    final double maxFoirEmi = input.monthlyIncome * (input.foirPercentage / 100);
    // Subtract any existing EMIs
    double maxEmi = maxFoirEmi - input.existingEmi;
    if (maxEmi < 0) maxEmi = 0.0;

    // Based on maximum allowable EMI, calculate max possible loan principal
    // Formula: Principal = EMI * [ (1 + r)^n - 1 ] / [ r * (1 + r)^n ]
    double eligiblePrincipal = 0.0;
    if (maxEmi > 0 && input.interestRate > 0 && input.tenureMonths > 0) {
      final double monthlyRate = input.interestRate / 12 / 100;
      eligiblePrincipal = maxEmi * (pow(1 + monthlyRate, input.tenureMonths) - 1) / (monthlyRate * pow(1 + monthlyRate, input.tenureMonths));
    }

    return EligibilityResult(
      maxAllowableEmi: double.parse(maxEmi.toStringAsFixed(2)),
      eligibleLoanAmount: double.parse(eligiblePrincipal.toStringAsFixed(2)),
      foirLimit: double.parse(maxFoirEmi.toStringAsFixed(2)),
    );
  }

  /// Simple side by side comparison helper
  static List<ComparisonResultItem> compareLoans(List<ComparisonInput> inputs) {
    return inputs.map((input) {
      final emi = calculateEmi(input.principal, input.rate, input.tenureMonths);
      final double monthlyRate = input.rate / 12 / 100;
      double totalInterest = 0;
      double tempBal = input.principal;

      for (int i = 0; i < input.tenureMonths; i++) {
        double interest = tempBal * monthlyRate;
        double principalPaid = emi - interest;
        if (principalPaid > tempBal) principalPaid = tempBal;
        totalInterest += interest;
        tempBal -= principalPaid;
        if (tempBal <= 0) break;
      }

      return ComparisonResultItem(
        label: input.label,
        monthlyEmi: emi,
        totalInterest: double.parse(totalInterest.toStringAsFixed(2)),
        totalPayment: double.parse((input.principal + totalInterest).toStringAsFixed(2)),
      );
    }).toList();
  }
}
