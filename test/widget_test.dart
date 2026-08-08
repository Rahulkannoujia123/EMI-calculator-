import 'package:flutter_test/flutter_test.dart';
import 'package:emi_calculator/main.dart';

void main() {
  testWidgets('EmiCalculatorApp smoke test', (WidgetTester tester) async {
    // Build our app and trigger a frame.
    await tester.pumpWidget(const EmiCalculatorApp());

    // Verify that our app starts with the title 'Pro EMI Calculator'.
    expect(find.text('Pro EMI Calculator'), findsOneWidget);
  });
}
