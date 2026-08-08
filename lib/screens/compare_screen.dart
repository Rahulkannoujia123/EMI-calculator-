import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../models/loan_model.dart';
import '../utils/calculator_utils.dart';

class CompareScreen extends StatefulWidget {
  final String currencySymbol;

  const CompareScreen({super.key, required this.currencySymbol});

  @override
  State<CompareScreen> createState() => _CompareScreenState();
}

class _CompareScreenState extends State<CompareScreen> {
  // Loan A Controllers
  final _pAController = TextEditingController(text: '1000000');
  final _rAController = TextEditingController(text: '8.5');
  final _tAController = TextEditingController(text: '20');

  // Loan B Controllers
  final _pBController = TextEditingController(text: '1000000');
  final _rBController = TextEditingController(text: '9.2');
  final _tBController = TextEditingController(text: '15');

  late ComparisonResultItem _resultA;
  late ComparisonResultItem _resultB;

  @override
  void initState() {
    super.initState();
    _compare();
  }

  void _compare() {
    final pA = double.tryParse(_pAController.text) ?? 0.0;
    final rA = double.tryParse(_rAController.text) ?? 0.0;
    final tA = int.tryParse(_tAController.text) ?? 0;

    final pB = double.tryParse(_pBController.text) ?? 0.0;
    final rB = double.tryParse(_rBController.text) ?? 0.0;
    final tB = int.tryParse(_tBController.text) ?? 0;

    final comparisonResults = CalculatorUtils.compareLoans([
      ComparisonInput(label: 'Loan A', principal: pA, rate: rA, tenureMonths: tA * 12),
      ComparisonInput(label: 'Loan B', principal: pB, rate: rB, tenureMonths: tB * 12),
    ]);

    setState(() {
      _resultA = comparisonResults[0];
      _resultB = comparisonResults[1];
    });
  }

  String _format(double amount) {
    final formatter = NumberFormat.currency(
      symbol: widget.currencySymbol,
      decimalDigits: 0,
      locale: widget.currencySymbol == '₹' ? 'en_IN' : 'en_US',
    );
    return formatter.format(amount);
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    final emiDiff = (_resultA.monthlyEmi - _resultB.monthlyEmi).abs();
    final interestDiff = (_resultA.totalInterest - _resultB.totalInterest).abs();
    final paymentDiff = (_resultA.totalPayment - _resultB.totalPayment).abs();

    final emiFavorsA = _resultA.monthlyEmi < _resultB.monthlyEmi;
    final interestFavorsA = _resultA.totalInterest < _resultB.totalInterest;
    final paymentFavorsA = _resultA.totalPayment < _resultB.totalPayment;

    return Scaffold(
      backgroundColor: colorScheme.surface,
      appBar: AppBar(
        title: const Text('Compare Side-by-Side'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Side by Side Input Cards
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: _buildLoanInputCard(
                    theme,
                    colorScheme,
                    title: 'Loan A Config',
                    principalController: _pAController,
                    rateController: _rAController,
                    tenureController: _tAController,
                    color: colorScheme.primaryContainer,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _buildLoanInputCard(
                    theme,
                    colorScheme,
                    title: 'Loan B Config',
                    principalController: _pBController,
                    rateController: _rBController,
                    tenureController: _tBController,
                    color: colorScheme.tertiaryContainer,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            ElevatedButton.icon(
              onPressed: _compare,
              icon: const Icon(Icons.compare),
              label: const Text('Calculate Comparison'),
              style: ElevatedButton.styleFrom(
                backgroundColor: colorScheme.primary,
                foregroundColor: colorScheme.onPrimary,
                padding: const EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
            ),
            const SizedBox(height: 24),

            // Comparison Summary Table Card
            Card(
              elevation: 0,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(16),
                side: BorderSide(color: colorScheme.outlineVariant, width: 0.8),
              ),
              color: colorScheme.surfaceContainerLow,
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Side-by-Side Comparison',
                      style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 16),
                    Table(
                      columnWidths: const {
                        0: FlexColumnWidth(1.2),
                        1: FlexColumnWidth(1.4),
                        2: FlexColumnWidth(1.4),
                      },
                      border: TableBorder.symmetric(inside: BorderSide(color: colorScheme.outlineVariant, width: 0.5)),
                      children: [
                        TableRow(
                          decoration: BoxDecoration(color: colorScheme.surfaceContainer),
                          children: [
                            _buildTableCell(theme, 'Metric', isHeader: true),
                            _buildTableCell(theme, 'Loan A', isHeader: true),
                            _buildTableCell(theme, 'Loan B', isHeader: true),
                          ],
                        ),
                        TableRow(
                          children: [
                            _buildTableCell(theme, 'Monthly EMI'),
                            _buildTableCell(theme, _format(_resultA.monthlyEmi), highlight: emiFavorsA, highlightColor: Colors.green),
                            _buildTableCell(theme, _format(_resultB.monthlyEmi), highlight: !emiFavorsA, highlightColor: Colors.green),
                          ],
                        ),
                        TableRow(
                          children: [
                            _buildTableCell(theme, 'Total Interest'),
                            _buildTableCell(theme, _format(_resultA.totalInterest), highlight: interestFavorsA, highlightColor: Colors.green),
                            _buildTableCell(theme, _format(_resultB.totalInterest), highlight: !interestFavorsA, highlightColor: Colors.green),
                          ],
                        ),
                        TableRow(
                          children: [
                            _buildTableCell(theme, 'Total Cost'),
                            _buildTableCell(theme, _format(_resultA.totalPayment), highlight: paymentFavorsA, highlightColor: Colors.green),
                            _buildTableCell(theme, _format(_resultB.totalPayment), highlight: !paymentFavorsA, highlightColor: Colors.green),
                          ],
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),

            // Analysis details
            Card(
              elevation: 0,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(16),
                side: BorderSide(color: colorScheme.outlineVariant, width: 0.8),
              ),
              color: colorScheme.surfaceContainerLow,
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Analysis Summary',
                      style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 12),
                    _buildAnalysisRow(
                      context,
                      title: 'EMI difference:',
                      subtitle: emiFavorsA
                          ? 'Loan A is cheaper by ${_format(emiDiff)} / month'
                          : 'Loan B is cheaper by ${_format(emiDiff)} / month',
                      icon: Icons.payments,
                      isPositive: true,
                    ),
                    const Divider(height: 24),
                    _buildAnalysisRow(
                      context,
                      title: 'Interest difference:',
                      subtitle: interestFavorsA
                          ? 'Loan A saves you ${_format(interestDiff)} in interest'
                          : 'Loan B saves you ${_format(interestDiff)} in interest',
                      icon: Icons.percent,
                      isPositive: true,
                    ),
                    const Divider(height: 24),
                    _buildAnalysisRow(
                      context,
                      title: 'Total Savings:',
                      subtitle: paymentFavorsA
                          ? 'Loan A will cost you ${_format(paymentDiff)} less in total'
                          : 'Loan B will cost you ${_format(paymentDiff)} less in total',
                      icon: Icons.savings,
                      isPositive: true,
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildLoanInputCard(
    ThemeData theme,
    ColorScheme colorScheme, {
    required String title,
    required TextEditingController principalController,
    required TextEditingController rateController,
    required TextEditingController tenureController,
    required Color color,
  }) {
    final onColor = color.computeLuminance() > 0.5 ? Colors.black87 : Colors.white;

    return Card(
      elevation: 0,
      color: colorScheme.surfaceContainerHigh,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(
                color: color,
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(
                title,
                style: theme.textTheme.bodySmall?.copyWith(
                  fontWeight: FontWeight.bold,
                  color: onColor,
                ),
              ),
            ),
            const SizedBox(height: 12),
            _buildTextField(
              labelText: 'Principal Amount',
              controller: principalController,
              icon: Icons.currency_exchange,
            ),
            const SizedBox(height: 10),
            _buildTextField(
              labelText: 'Interest Rate (% p.a.)',
              controller: rateController,
              icon: Icons.percent,
            ),
            const SizedBox(height: 10),
            _buildTextField(
              labelText: 'Tenure (Years)',
              controller: tenureController,
              icon: Icons.calendar_month,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildTextField({
    required String labelText,
    required TextEditingController controller,
    required IconData icon,
  }) {
    return TextField(
      controller: controller,
      keyboardType: const TextInputType.numberWithOptions(decimal: true),
      decoration: InputDecoration(
        labelText: labelText,
        prefixIcon: Icon(icon, size: 18),
        contentPadding: const EdgeInsets.symmetric(vertical: 10, horizontal: 10),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
      ),
    );
  }

  Widget _buildTableCell(
    ThemeData theme,
    String text, {
    bool isHeader = false,
    bool highlight = false,
    Color? highlightColor,
  }) {
    return Padding(
      padding: const EdgeInsets.all(10.0),
      child: Text(
        text,
        textAlign: isHeader ? TextAlign.left : TextAlign.right,
        style: theme.textTheme.bodyMedium?.copyWith(
          fontWeight: isHeader || highlight ? FontWeight.bold : FontWeight.normal,
          color: highlight ? highlightColor : null,
        ),
      ),
    );
  }

  Widget _buildAnalysisRow(
    BuildContext context, {
    required String title,
    required String subtitle,
    required IconData icon,
    required bool isPositive,
  }) {
    final theme = Theme.of(context);
    return Row(
      children: [
        CircleAvatar(
          backgroundColor: Colors.green.withOpacity(0.1),
          child: Icon(icon, color: Colors.green, size: 20),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.bold),
              ),
              Text(
                subtitle,
                style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
