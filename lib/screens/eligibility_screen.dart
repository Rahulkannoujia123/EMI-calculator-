import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../models/loan_model.dart';
import '../utils/calculator_utils.dart';

class EligibilityScreen extends StatefulWidget {
  final String currencySymbol;

  const EligibilityScreen({super.key, required this.currencySymbol});

  @override
  State<EligibilityScreen> createState() => _EligibilityScreenState();
}

class _EligibilityScreenState extends State<EligibilityScreen> {
  final _incomeController = TextEditingController(text: '80000');
  final _existingEmiController = TextEditingController(text: '15000');
  final _rateController = TextEditingController(text: '8.5');
  final _tenureController = TextEditingController(text: '20');

  double _income = 80000;
  double _existingEmi = 15000;
  double _rate = 8.5;
  int _tenureYears = 20;
  double _foirPercentage = 50; // standard 50%

  late EligibilityResult _eligibilityResult;

  @override
  void initState() {
    super.initState();
    _calculateEligibility();

    _incomeController.addListener(() {
      final val = double.tryParse(_incomeController.text) ?? 0;
      if (val != _income && val >= 0) {
        setState(() {
          _income = val;
          _calculateEligibility();
        });
      }
    });

    _existingEmiController.addListener(() {
      final val = double.tryParse(_existingEmiController.text) ?? 0;
      if (val != _existingEmi && val >= 0) {
        setState(() {
          _existingEmi = val;
          _calculateEligibility();
        });
      }
    });

    _rateController.addListener(() {
      final val = double.tryParse(_rateController.text) ?? 0;
      if (val != _rate && val >= 0) {
        setState(() {
          _rate = val;
          _calculateEligibility();
        });
      }
    });

    _tenureController.addListener(() {
      final val = int.tryParse(_tenureController.text) ?? 0;
      if (val != _tenureYears && val >= 0) {
        setState(() {
          _tenureYears = val;
          _calculateEligibility();
        });
      }
    });
  }

  void _calculateEligibility() {
    final input = EligibilityInput(
      monthlyIncome: _income,
      existingEmi: _existingEmi,
      interestRate: _rate,
      tenureMonths: _tenureYears * 12,
      foirPercentage: _foirPercentage,
    );
    setState(() {
      _eligibilityResult = CalculatorUtils.calculateEligibility(input);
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

    return Scaffold(
      backgroundColor: colorScheme.surface,
      appBar: AppBar(
        title: const Text('Check Loan Eligibility'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Header instructions
            Card(
              elevation: 0,
              color: colorScheme.primaryContainer.withOpacity(0.4),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Row(
                  children: [
                    Icon(Icons.info_outline, color: colorScheme.primary, size: 24),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        'Banks usually limit your total EMI payments to a percentage (FOIR) of your income. Adjust inputs below to calculate your maximum eligible loan amount.',
                        style: theme.textTheme.bodyMedium,
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),

            // Inputs card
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
                      'Eligibility Inputs',
                      style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 16),

                    // Income Slider & TextField
                    _buildSliderAndInputRow(
                      title: 'Net Monthly Income',
                      controller: _incomeController,
                      min: 10000,
                      max: 1000000,
                      value: _income,
                      step: 5000,
                      formatValue: (val) => _format(val),
                      onChanged: (val) {
                        setState(() {
                          _income = val;
                          _incomeController.text = val.toStringAsFixed(0);
                          _calculateEligibility();
                        });
                      },
                    ),
                    const Divider(height: 24),

                    // Existing EMI Slider & TextField
                    _buildSliderAndInputRow(
                      title: 'Existing Monthly EMIs',
                      controller: _existingEmiController,
                      min: 0,
                      max: 500000,
                      value: _existingEmi,
                      step: 1000,
                      formatValue: (val) => _format(val),
                      onChanged: (val) {
                        setState(() {
                          _existingEmi = val;
                          _existingEmiController.text = val.toStringAsFixed(0);
                          _calculateEligibility();
                        });
                      },
                    ),
                    const Divider(height: 24),

                    // FOIR Percentage Slider
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('FOIR Percentage Limit', style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600)),
                        Text('${_foirPercentage.toStringAsFixed(0)} %', style: theme.textTheme.bodyLarge?.copyWith(fontWeight: FontWeight.bold, color: colorScheme.primary)),
                      ],
                    ),
                    Slider(
                      min: 10,
                      max: 90,
                      divisions: 16,
                      value: _foirPercentage,
                      onChanged: (val) {
                        setState(() {
                          _foirPercentage = val;
                          _calculateEligibility();
                        });
                      },
                    ),
                    const Divider(height: 24),

                    // Loan details Row
                    Row(
                      children: [
                        Expanded(
                          child: _buildTextField(
                            labelText: 'Rate (% p.a.)',
                            controller: _rateController,
                            icon: Icons.percent,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: _buildTextField(
                            labelText: 'Tenure (Years)',
                            controller: _tenureController,
                            icon: Icons.calendar_month,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),

            // Outputs card
            Card(
              elevation: 4,
              shadowColor: colorScheme.primary.withOpacity(0.2),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(20),
                side: BorderSide(color: colorScheme.primary.withOpacity(0.5), width: 1.5),
              ),
              color: colorScheme.primaryContainer.withOpacity(0.15),
              child: Padding(
                padding: const EdgeInsets.all(20.0),
                child: Column(
                  children: [
                    Icon(Icons.emoji_events, color: colorScheme.primary, size: 48),
                    const SizedBox(height: 12),
                    Text(
                      'Your Eligibility Results',
                      style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold, color: colorScheme.primary),
                    ),
                    const SizedBox(height: 16),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceAround,
                      children: [
                        Column(
                          children: [
                            Text(
                              'Max Eligible Loan',
                              style: theme.textTheme.bodySmall?.copyWith(color: colorScheme.onSurfaceVariant),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              _format(_eligibilityResult.eligibleLoanAmount),
                              style: theme.textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.bold, color: Colors.green.shade700),
                            ),
                          ],
                        ),
                        Column(
                          children: [
                            Text(
                              'Allowed Monthly EMI',
                              style: theme.textTheme.bodySmall?.copyWith(color: colorScheme.onSurfaceVariant),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              _format(_eligibilityResult.maxAllowableEmi),
                              style: theme.textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.bold, color: colorScheme.primary),
                            ),
                          ],
                        ),
                      ],
                    ),
                    const SizedBox(height: 20),
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: colorScheme.surface,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Column(
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text('Total FOIR Limit (${_foirPercentage.toStringAsFixed(0)}%):', style: theme.textTheme.bodySmall),
                              Text(_format(_eligibilityResult.foirLimit), style: theme.textTheme.bodySmall?.copyWith(fontWeight: FontWeight.bold)),
                            ],
                          ),
                          const SizedBox(height: 6),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text('Minus Existing EMIs:', style: theme.textTheme.bodySmall),
                              Text('- ${_format(_existingEmi)}', style: theme.textTheme.bodySmall?.copyWith(color: Colors.redAccent, fontWeight: FontWeight.bold)),
                            ],
                          ),
                        ],
                      ),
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

  Widget _buildSliderAndInputRow({
    required String title,
    required TextEditingController controller,
    required double min,
    required double max,
    required double value,
    required double step,
    required String Function(double) formatValue,
    required ValueChanged<double> onChanged,
  }) {
    final theme = Theme.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(title, style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600)),
            Text(
              formatValue(value),
              style: theme.textTheme.bodyLarge?.copyWith(
                fontWeight: FontWeight.bold,
                color: theme.colorScheme.primary,
              ),
            ),
          ],
        ),
        const SizedBox(height: 8),
        Row(
          children: [
            Expanded(
              flex: 3,
              child: Slider(
                min: min,
                max: max,
                value: value.clamp(min, max),
                onChanged: onChanged,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              flex: 1,
              child: TextField(
                controller: controller,
                keyboardType: const TextInputType.numberWithOptions(decimal: true),
                textAlign: TextAlign.center,
                decoration: InputDecoration(
                  contentPadding: const EdgeInsets.symmetric(vertical: 8),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
                ),
              ),
            ),
          ],
        ),
      ],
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
}
