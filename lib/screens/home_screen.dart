import 'package:flutter/material.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:intl/intl.dart';
import '../models/loan_model.dart';
import '../utils/calculator_utils.dart';
import '../utils/pdf_exporter.dart';
import 'compare_screen.dart';
import 'eligibility_screen.dart';

class HomeScreen extends StatefulWidget {
  final VoidCallback toggleTheme;
  final bool isDark;

  const HomeScreen({super.key, required this.toggleTheme, required this.isDark});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;

  // Form inputs
  final TextEditingController _principalController = TextEditingController(text: '1000000');
  final TextEditingController _rateController = TextEditingController(text: '8.5');
  final TextEditingController _tenureController = TextEditingController(text: '20');

  double _principal = 1000000;
  double _rate = 8.5;
  int _tenureMonths = 240; // 20 years default
  bool _isTenureYears = true;

  // Prepayments
  final List<Prepayment> _prepayments = [];
  final TextEditingController _prepaymentAmountController = TextEditingController();
  final TextEditingController _prepaymentMonthController = TextEditingController();
  bool _prepaymentIsRecurring = false;

  late CalculationResult _calculationResult;
  String _currencySymbol = '₹';

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    _calculate();

    _principalController.addListener(() {
      final val = double.tryParse(_principalController.text) ?? 0;
      if (val != _principal && val > 0) {
        setState(() {
          _principal = val;
          _calculate();
        });
      }
    });

    _rateController.addListener(() {
      final val = double.tryParse(_rateController.text) ?? 0;
      if (val != _rate && val > 0 && val <= 100) {
        setState(() {
          _rate = val;
          _calculate();
        });
      }
    });

    _tenureController.addListener(() {
      final val = int.tryParse(_tenureController.text) ?? 0;
      final targetMonths = _isTenureYears ? val * 12 : val;
      if (targetMonths != _tenureMonths && targetMonths > 0) {
        setState(() {
          _tenureMonths = targetMonths;
          _calculate();
        });
      }
    });
  }

  void _calculate() {
    _calculationResult = CalculatorUtils.calculateLoan(
      _principal,
      _rate,
      _tenureMonths,
      prepayments: _prepayments,
    );
  }

  void _addPrepayment() {
    final amount = double.tryParse(_prepaymentAmountController.text) ?? 0;
    final month = int.tryParse(_prepaymentMonthController.text) ?? 1;

    if (amount <= 0 || month <= 0 || month > _tenureMonths) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please enter a valid amount and valid month within the tenure.'),
          backgroundColor: Colors.redAccent,
        ),
      );
      return;
    }

    setState(() {
      _prepayments.add(Prepayment(
        monthIndex: month,
        amount: amount,
        isOneTime: !_prepaymentIsRecurring,
        isRecurring: _prepaymentIsRecurring,
      ));
      _prepaymentAmountController.clear();
      _prepaymentMonthController.clear();
      _calculate();
    });

    Navigator.pop(context);
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Prepayment added successfully!'),
        backgroundColor: Colors.green,
      ),
    );
  }

  void _removePrepayment(int index) {
    setState(() {
      _prepayments.removeAt(index);
      _calculate();
    });
  }

  String _formatCurrency(double amount) {
    final formatter = NumberFormat.currency(
      symbol: _currencySymbol,
      decimalDigits: 0,
      locale: _currencySymbol == '₹' ? 'en_IN' : 'en_US',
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
        title: Row(
          children: [
            Icon(Icons.calculate, color: colorScheme.primary, size: 28),
            const SizedBox(width: 8),
            Text(
              'Pro EMI Calculator',
              style: theme.textTheme.titleLarge?.copyWith(
                fontWeight: FontWeight.bold,
                color: colorScheme.onSurface,
              ),
            ),
          ],
        ),
        actions: [
          PopupMenuButton<String>(
            icon: Icon(Icons.currency_exchange, color: colorScheme.primary),
            tooltip: 'Change Currency',
            onSelected: (String symbol) {
              setState(() {
                _currencySymbol = symbol;
              });
            },
            itemBuilder: (BuildContext context) => <PopupMenuEntry<String>>[
              const PopupMenuItem<String>(value: '₹', child: Text('INR (₹)')),
              const PopupMenuItem<String>(value: '\$', child: Text('USD (\$)')),
              const PopupMenuItem<String>(value: '€', child: Text('EUR (€)')),
              const PopupMenuItem<String>(value: '£', child: Text('GBP (£)')),
            ],
          ),
          IconButton(
            icon: Icon(widget.isDark ? Icons.light_mode : Icons.dark_mode, color: colorScheme.primary),
            onPressed: widget.toggleTheme,
            tooltip: 'Toggle Theme',
          ),
        ],
      ),
      body: Row(
        children: [
          // If screen size is wide (like tablet or desktop/web), we could use Row/Column. Let's make it highly responsive.
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 12.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  _buildQuickActionShortcuts(context),
                  const SizedBox(height: 16),
                  _buildInputCard(theme, colorScheme),
                  const SizedBox(height: 16),
                  _buildSummarySection(theme, colorScheme),
                  const SizedBox(height: 16),
                  if (_calculationResult.totalInterestSaved > 0 || _calculationResult.tenureSavedMonths > 0)
                    _buildSavingsAlertCard(theme, colorScheme),
                  const SizedBox(height: 16),
                  _buildChartSection(theme, colorScheme),
                  const SizedBox(height: 16),
                  _buildPrepaymentSection(theme, colorScheme),
                  const SizedBox(height: 16),
                  _buildAmortizationTabs(theme, colorScheme),
                ],
              ),
            ),
          ),
        ],
      ),
      bottomNavigationBar: Container(
        padding: const EdgeInsets.all(12.0),
        decoration: BoxDecoration(
          color: colorScheme.surfaceContainer,
          border: Border(top: BorderSide(color: colorScheme.outlineVariant, width: 0.5)),
        ),
        child: Row(
          children: [
            Expanded(
              child: OutlinedButton.icon(
                onPressed: () async {
                  await PdfExporter.exportAndShareSchedule(
                    context: context,
                    result: _calculationResult,
                    currencySymbol: _currencySymbol,
                    principal: _principal,
                    rate: _rate,
                    tenure: _tenureMonths,
                  );
                },
                icon: const Icon(Icons.share),
                label: const Text('Share PDF Report'),
                style: OutlinedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: ElevatedButton.icon(
                onPressed: () async {
                  await PdfExporter.exportAndOpenSchedule(
                    context: context,
                    result: _calculationResult,
                    currencySymbol: _currencySymbol,
                    principal: _principal,
                    rate: _rate,
                    tenure: _tenureMonths,
                  );
                },
                icon: const Icon(Icons.download),
                label: const Text('Save PDF'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: colorScheme.primary,
                  foregroundColor: colorScheme.onPrimary,
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  elevation: 2,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildQuickActionShortcuts(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    return Row(
      children: [
        Expanded(
          child: _buildShortcutButton(
            context,
            icon: Icons.compare_arrows,
            label: 'Compare Loans',
            subtitle: 'Side-by-side comparison',
            color: colorScheme.primaryContainer,
            onTap: () {
              Navigator.push(
                context,
                MaterialPageRoute(builder: (context) => CompareScreen(currencySymbol: _currencySymbol)),
              );
            },
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: _buildShortcutButton(
            context,
            icon: Icons.verified_user_outlined,
            label: 'Loan Eligibility',
            subtitle: 'Check affordable amount',
            color: colorScheme.tertiaryContainer,
            onTap: () {
              Navigator.push(
                context,
                MaterialPageRoute(builder: (context) => EligibilityScreen(currencySymbol: _currencySymbol)),
              );
            },
          ),
        ),
      ],
    );
  }

  Widget _buildShortcutButton(
    BuildContext context, {
    required IconData icon,
    required String label,
    required String subtitle,
    required Color color,
    required VoidCallback onTap,
  }) {
    final theme = Theme.of(context);
    final onColor = color.computeLuminance() > 0.5 ? Colors.black87 : Colors.white;
    return Material(
      color: color,
      borderRadius: BorderRadius.circular(16),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.all(12.0),
          child: Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: theme.colorScheme.surface.withOpacity(0.5),
                  shape: BoxShape.circle,
                ),
                child: Icon(icon, color: onColor, size: 24),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      label,
                      style: theme.textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                        color: onColor,
                      ),
                    ),
                    Text(
                      subtitle,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: onColor.withOpacity(0.7),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildInputCard(ThemeData theme, ColorScheme colorScheme) {
    return Card(
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
        side: BorderSide(color: colorScheme.outlineVariant, width: 0.8),
      ),
      color: colorScheme.surfaceContainerLow,
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Loan Configuration',
              style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),

            // Principal Input
            _buildSliderAndInputRow(
              title: 'Principal Amount',
              controller: _principalController,
              min: 50000,
              max: 100000000,
              value: _principal,
              step: 50000,
              formatValue: (val) => _formatCurrency(val),
              onChanged: (val) {
                setState(() {
                  _principal = val;
                  _principalController.text = val.toStringAsFixed(0);
                  _calculate();
                });
              },
            ),
            const Divider(height: 32),

            // Interest Rate Input
            _buildSliderAndInputRow(
              title: 'Interest Rate (% p.a.)',
              controller: _rateController,
              min: 1,
              max: 30,
              value: _rate,
              step: 0.1,
              formatValue: (val) => '${val.toStringAsFixed(2)} %',
              onChanged: (val) {
                setState(() {
                  _rate = val;
                  _rateController.text = val.toStringAsFixed(2);
                  _calculate();
                });
              },
            ),
            const Divider(height: 32),

            // Tenure Input
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('Tenure', style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600)),
                    Row(
                      children: [
                        ChoiceChip(
                          label: const Text('Years'),
                          selected: _isTenureYears,
                          onSelected: (selected) {
                            if (selected) {
                              setState(() {
                                _isTenureYears = true;
                                int yrs = (_tenureMonths / 12).round();
                                if (yrs < 1) yrs = 1;
                                _tenureMonths = yrs * 12;
                                _tenureController.text = yrs.toString();
                                _calculate();
                              });
                            }
                          },
                        ),
                        const SizedBox(width: 8),
                        ChoiceChip(
                          label: const Text('Months'),
                          selected: !_isTenureYears,
                          onSelected: (selected) {
                            if (selected) {
                              setState(() {
                                _isTenureYears = false;
                                _tenureController.text = _tenureMonths.toString();
                                _calculate();
                              });
                            }
                          },
                        ),
                      ],
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Expanded(
                      flex: 3,
                      child: Slider(
                        min: _isTenureYears ? 1 : 12,
                        max: _isTenureYears ? 40 : 480,
                        value: _isTenureYears ? (_tenureMonths / 12).clamp(1.0, 40.0) : _tenureMonths.toDouble().clamp(12.0, 480.0),
                        divisions: _isTenureYears ? 39 : 468,
                        onChanged: (val) {
                          setState(() {
                            if (_isTenureYears) {
                              _tenureMonths = (val * 12).round();
                              _tenureController.text = val.round().toString();
                            } else {
                              _tenureMonths = val.round();
                              _tenureController.text = val.round().toString();
                            }
                            _calculate();
                          });
                        },
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      flex: 1,
                      child: TextField(
                        controller: _tenureController,
                        keyboardType: TextInputType.number,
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

  Widget _buildSummarySection(ThemeData theme, ColorScheme colorScheme) {
    return Column(
      children: [
        Row(
          children: [
            Expanded(
              child: _buildMetricCard(
                theme,
                colorScheme,
                title: 'Monthly EMI',
                value: _formatCurrency(_calculationResult.monthlyEmi),
                icon: Icons.payment,
                backgroundColor: colorScheme.primaryContainer,
                textColor: colorScheme.onPrimaryContainer,
              ),
            ),
          ],
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: _buildMetricCard(
                theme,
                colorScheme,
                title: 'Total Interest',
                value: _formatCurrency(_calculationResult.totalInterest),
                icon: Icons.percent,
                backgroundColor: colorScheme.secondaryContainer,
                textColor: colorScheme.onSecondaryContainer,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: _buildMetricCard(
                theme,
                colorScheme,
                title: 'Total Payment',
                value: _formatCurrency(_calculationResult.totalPayment),
                icon: Icons.account_balance_wallet,
                backgroundColor: colorScheme.tertiaryContainer,
                textColor: colorScheme.onTertiaryContainer,
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildMetricCard(
    ThemeData theme,
    ColorScheme colorScheme, {
    required String title,
    required String value,
    required IconData icon,
    required Color backgroundColor,
    required Color textColor,
  }) {
    return Card(
      elevation: 0,
      color: backgroundColor,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Row(
          children: [
            Icon(icon, color: textColor.withOpacity(0.8), size: 30),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: theme.textTheme.labelMedium?.copyWith(
                      color: textColor.withOpacity(0.7),
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    value,
                    style: theme.textTheme.titleLarge?.copyWith(
                      fontWeight: FontWeight.bold,
                      color: textColor,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSavingsAlertCard(ThemeData theme, ColorScheme colorScheme) {
    return Card(
      elevation: 0,
      color: Colors.green.shade50,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(color: Colors.green.shade200, width: 1.5),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Row(
          children: [
            const Icon(Icons.stars, color: Colors.green, size: 36),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Prepayment Savings!',
                    style: theme.textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                      color: Colors.green.shade900,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Total Interest Saved: ${_formatCurrency(_calculationResult.totalInterestSaved)}',
                    style: theme.textTheme.bodyMedium?.copyWith(
                      fontWeight: FontWeight.w600,
                      color: Colors.green.shade800,
                    ),
                  ),
                  Text(
                    'Tenure Reduced by: ${_calculationResult.tenureSavedMonths} months '
                    '(${(_calculationResult.tenureSavedMonths / 12).toStringAsFixed(1)} years)',
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: Colors.green.shade800,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildChartSection(ThemeData theme, ColorScheme colorScheme) {
    final double total = _calculationResult.totalPrincipal + _calculationResult.totalInterest;
    final double principalPct = total > 0 ? (_calculationResult.totalPrincipal / total) * 100 : 0;
    final double interestPct = total > 0 ? (_calculationResult.totalInterest / total) * 100 : 0;

    return Card(
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
        side: BorderSide(color: colorScheme.outlineVariant, width: 0.8),
      ),
      color: colorScheme.surfaceContainerLow,
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Breakdown of Total Amount',
              style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            SizedBox(
              height: 180,
              child: Row(
                children: [
                  Expanded(
                    flex: 1,
                    child: PieChart(
                      PieChartData(
                        sectionsSpace: 4,
                        centerSpaceRadius: 40,
                        sections: [
                          PieChartSectionData(
                            color: colorScheme.primary,
                            value: principalPct,
                            title: '${principalPct.toStringAsFixed(1)}%',
                            radius: 50,
                            titleStyle: theme.textTheme.bodySmall?.copyWith(
                              fontWeight: FontWeight.bold,
                              color: colorScheme.onPrimary,
                            ),
                          ),
                          PieChartSectionData(
                            color: colorScheme.error,
                            value: interestPct,
                            title: '${interestPct.toStringAsFixed(1)}%',
                            radius: 50,
                            titleStyle: theme.textTheme.bodySmall?.copyWith(
                              fontWeight: FontWeight.bold,
                              color: colorScheme.onError,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    flex: 1,
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _buildLegendItem(
                          color: colorScheme.primary,
                          title: 'Principal Amount',
                          value: _formatCurrency(_calculationResult.totalPrincipal),
                        ),
                        const SizedBox(height: 12),
                        _buildLegendItem(
                          color: colorScheme.error,
                          title: 'Total Interest',
                          value: _formatCurrency(_calculationResult.totalInterest),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildLegendItem({required Color color, required String title, required String value}) {
    final theme = Theme.of(context);
    return Row(
      children: [
        Container(
          width: 16,
          height: 16,
          decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(4)),
        ),
        const SizedBox(width: 8),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title, style: theme.textTheme.bodySmall?.copyWith(fontWeight: FontWeight.bold)),
              Text(value, style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildPrepaymentSection(ThemeData theme, ColorScheme colorScheme) {
    return Card(
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
        side: BorderSide(color: colorScheme.outlineVariant, width: 0.8),
      ),
      color: colorScheme.surfaceContainerLow,
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Prepayments / Part Payments',
                      style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold),
                    ),
                    Text(
                      'Accelerate loan payoff',
                      style: theme.textTheme.bodySmall?.copyWith(color: colorScheme.onSurfaceVariant),
                    ),
                  ],
                ),
                IconButton.filledTonal(
                  icon: const Icon(Icons.add),
                  onPressed: _showAddPrepaymentBottomSheet,
                  tooltip: 'Add Prepayment',
                ),
              ],
            ),
            if (_prepayments.isEmpty) ...[
              const SizedBox(height: 16),
              Center(
                child: Padding(
                  padding: const EdgeInsets.symmetric(vertical: 12.0),
                  child: Text(
                    'No prepayments added yet. Click "+" to add one!',
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: colorScheme.onSurfaceVariant,
                      fontStyle: FontStyle.italic,
                    ),
                  ),
                ),
              ),
            ] else ...[
              const SizedBox(height: 12),
              ListView.separated(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: _prepayments.length,
                separatorBuilder: (context, index) => const Divider(),
                itemBuilder: (context, index) {
                  final prep = _prepayments[index];
                  return ListTile(
                    contentPadding: EdgeInsets.zero,
                    leading: CircleAvatar(
                      backgroundColor: colorScheme.primaryContainer,
                      child: Icon(prep.isRecurring ? Icons.cached : Icons.arrow_upward, color: colorScheme.onPrimaryContainer, size: 20),
                    ),
                    title: Text(
                      _formatCurrency(prep.amount),
                      style: theme.textTheme.bodyLarge?.copyWith(fontWeight: FontWeight.bold),
                    ),
                    subtitle: Text(
                      prep.isRecurring
                          ? 'Starting Month ${prep.monthIndex} (Recurring Monthly)'
                          : 'One-time in Month ${prep.monthIndex}',
                      style: theme.textTheme.bodySmall,
                    ),
                    trailing: IconButton(
                      icon: const Icon(Icons.delete_outline, color: Colors.redAccent),
                      onPressed: () => _removePrepayment(index),
                    ),
                  );
                },
              ),
            ],
          ],
        ),
      ),
    );
  }

  void _showAddPrepaymentBottomSheet() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Theme.of(context).colorScheme.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (context) {
        return StatefulBuilder(
          builder: (context, setModalState) {
            final theme = Theme.of(context);
            final colorScheme = theme.colorScheme;
            return Padding(
              padding: EdgeInsets.only(
                left: 20,
                right: 20,
                top: 20,
                bottom: MediaQuery.of(context).viewInsets.bottom + 20,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Add Prepayment',
                        style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.bold),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close),
                        onPressed: () => Navigator.pop(context),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  TextField(
                    controller: _prepaymentAmountController,
                    keyboardType: TextInputType.number,
                    decoration: InputDecoration(
                      labelText: 'Prepayment Amount (${_currencySymbol})',
                      prefixIcon: const Icon(Icons.currency_exchange),
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _prepaymentMonthController,
                    keyboardType: TextInputType.number,
                    decoration: InputDecoration(
                      labelText: 'Month of Prepayment (e.g. 12)',
                      prefixIcon: const Icon(Icons.calendar_month),
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                  ),
                  const SizedBox(height: 16),
                  SwitchListTile(
                    title: const Text('Recurring Monthly Prepayment'),
                    subtitle: const Text('Repeats every month from specified month onwards'),
                    value: _prepaymentIsRecurring,
                    onChanged: (val) {
                      setModalState(() {
                        _prepaymentIsRecurring = val;
                      });
                    },
                  ),
                  const SizedBox(height: 20),
                  ElevatedButton(
                    onPressed: _addPrepayment,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: colorScheme.primary,
                      foregroundColor: colorScheme.onPrimary,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                    child: const Text('Add & Recalculate'),
                  ),
                ],
              ),
            );
          },
        );
      },
    );
  }

  Widget _buildAmortizationTabs(ThemeData theme, ColorScheme colorScheme) {
    return Card(
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
        side: BorderSide(color: colorScheme.outlineVariant, width: 0.8),
      ),
      color: colorScheme.surfaceContainerLow,
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Column(
          children: [
            TabBar(
              controller: _tabController,
              labelColor: colorScheme.primary,
              unselectedLabelColor: colorScheme.onSurfaceVariant,
              indicatorColor: colorScheme.primary,
              tabs: const [
                Tab(text: 'Yearly Schedule'),
                Tab(text: 'Monthly Schedule'),
              ],
            ),
            const SizedBox(height: 12),
            SizedBox(
              height: 400,
              child: TabBarView(
                controller: _tabController,
                children: [
                  _buildYearlyTable(theme, colorScheme),
                  _buildMonthlyTable(theme, colorScheme),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildYearlyTable(ThemeData theme, ColorScheme colorScheme) {
    if (_calculationResult.yearlySchedule.isEmpty) {
      return const Center(child: Text('No yearly breakdown available.'));
    }

    return ListView.builder(
      itemCount: _calculationResult.yearlySchedule.length,
      itemBuilder: (context, index) {
        final yr = _calculationResult.yearlySchedule[index];
        return ExpansionTile(
          title: Text(
            'Year ${yr.yearIndex}',
            style: theme.textTheme.bodyLarge?.copyWith(fontWeight: FontWeight.bold),
          ),
          subtitle: Text(
            'Interest: ${_formatCurrency(yr.totalInterestPaid)} | Principal: ${_formatCurrency(yr.totalPrincipalPaid)}',
            style: theme.textTheme.bodySmall,
          ),
          trailing: Text(
            _formatCurrency(yr.closingBalance),
            style: theme.textTheme.bodyMedium?.copyWith(
              fontWeight: FontWeight.bold,
              color: colorScheme.primary,
            ),
          ),
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
              child: Table(
                columnWidths: const {
                  0: FlexColumnWidth(1),
                  1: FlexColumnWidth(2),
                  2: FlexColumnWidth(2),
                  3: FlexColumnWidth(2),
                },
                children: [
                  TableRow(
                    decoration: BoxDecoration(border: Border(bottom: BorderSide(color: colorScheme.outlineVariant))),
                    children: [
                      _buildTableHeaderCell(theme, 'Month'),
                      _buildTableHeaderCell(theme, 'Principal'),
                      _buildTableHeaderCell(theme, 'Interest'),
                      _buildTableHeaderCell(theme, 'Balance'),
                    ],
                  ),
                  ...yr.monthlyItems.map((item) {
                    return TableRow(
                      children: [
                        _buildTableCell(theme, 'M${item.monthIndex}'),
                        _buildTableCell(theme, _formatCurrency(item.principalPayment)),
                        _buildTableCell(theme, _formatCurrency(item.interestPayment)),
                        _buildTableCell(theme, _formatCurrency(item.closingBalance)),
                      ],
                    );
                  }),
                ],
              ),
            ),
          ],
        );
      },
    );
  }

  Widget _buildMonthlyTable(ThemeData theme, ColorScheme colorScheme) {
    final schedule = _calculationResult.amortizationSchedule;
    if (schedule.isEmpty) {
      return const Center(child: Text('No monthly schedule available.'));
    }

    return ListView.builder(
      itemCount: schedule.length,
      itemBuilder: (context, index) {
        final item = schedule[index];
        return Container(
          decoration: BoxDecoration(
            border: Border(bottom: BorderSide(color: colorScheme.outlineVariant, width: 0.5)),
          ),
          padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 8),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Month ${item.monthIndex} (Year ${item.yearIndex})',
                    style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      Text('Principal: ', style: theme.textTheme.bodySmall),
                      Text(_formatCurrency(item.principalPayment), style: theme.textTheme.bodySmall?.copyWith(fontWeight: FontWeight.w600)),
                      const SizedBox(width: 8),
                      Text('Interest: ', style: theme.textTheme.bodySmall),
                      Text(_formatCurrency(item.interestPayment), style: theme.textTheme.bodySmall?.copyWith(fontWeight: FontWeight.w600)),
                    ],
                  ),
                  if (item.extraPayment > 0) ...[
                    const SizedBox(height: 4),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                      decoration: BoxDecoration(
                        color: Colors.green.shade50,
                        border: Border.all(color: Colors.green.shade200),
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        'Extra: ${_formatCurrency(item.extraPayment)}',
                        style: theme.textTheme.bodySmall?.copyWith(color: Colors.green.shade800, fontWeight: FontWeight.bold),
                      ),
                    ),
                  ],
                ],
              ),
              Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Text(
                    _formatCurrency(item.closingBalance),
                    style: theme.textTheme.bodyLarge?.copyWith(
                      fontWeight: FontWeight.bold,
                      color: colorScheme.primary,
                    ),
                  ),
                  Text(
                    'Closing Balance',
                    style: theme.textTheme.labelSmall?.copyWith(color: colorScheme.onSurfaceVariant),
                  ),
                ],
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildTableHeaderCell(ThemeData theme, String text) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6.0),
      child: Text(
        text,
        textAlign: TextAlign.right,
        style: theme.textTheme.bodySmall?.copyWith(fontWeight: FontWeight.bold, color: theme.colorScheme.onSurfaceVariant),
      ),
    );
  }

  Widget _buildTableCell(ThemeData theme, String text) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6.0),
      child: Text(
        text,
        textAlign: TextAlign.right,
        style: theme.textTheme.bodyMedium,
      ),
    );
  }
}
