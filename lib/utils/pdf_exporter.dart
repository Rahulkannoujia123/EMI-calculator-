import 'dart:io';
import 'package:flutter/material.dart' show BuildContext, ScaffoldMessenger, SnackBar, Colors, Text;
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:path_provider/path_provider.dart';
import 'package:share_plus/share_plus.dart';
import 'package:open_file/open_file.dart';
import 'package:intl/intl.dart';
import '../models/loan_model.dart';

class PdfExporter {
  /// Helper to format currency values in PDF
  static String _format(double amount, String symbol) {
    final formatter = NumberFormat.currency(
      symbol: symbol,
      decimalDigits: 0,
      locale: symbol == '₹' ? 'en_IN' : 'en_US',
    );
    return formatter.format(amount);
  }

  /// Generates the PDF document object containing loan summary and amortization table
  static Future<pw.Document> _generatePdf({
    required CalculationResult result,
    required String currencySymbol,
    required double principal,
    required double rate,
    required int tenure,
  }) async {
    final pdf = pw.Document();

    pdf.addPage(
      pw.MultiPage(
        pageFormat: PdfPageFormat.a4,
        margin: const pw.EdgeInsets.all(32),
        build: (pw.Context context) {
          return [
            // Header Title
            pw.Header(
              level: 0,
              child: pw.Row(
                mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
                children: [
                  pw.Text('PRO EMI CALCULATOR - REPORT', style: pw.TextStyle(fontSize: 22, fontWeight: pw.FontWeight.bold, color: PdfColors.teal)),
                  pw.Text(DateFormat('dd-MMM-yyyy').format(DateTime.now()), style: const pw.TextStyle(fontSize: 10, color: PdfColors.grey)),
                ],
              ),
            ),
            pw.SizedBox(height: 12),

            // Input Configuration Summary Table
            pw.Text('Loan Configuration', style: pw.TextStyle(fontSize: 14, fontWeight: pw.FontWeight.bold, color: PdfColors.teal)),
            pw.SizedBox(height: 6),
            pw.Table(
              border: pw.TableBorder.all(color: PdfColors.grey300, width: 0.5),
              children: [
                pw.TableRow(
                  decoration: const pw.BoxDecoration(color: PdfColors.grey100),
                  children: [
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Principal Amount', style: pw.TextStyle(fontWeight: pw.FontWeight.bold))),
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Interest Rate (% p.a.)', style: pw.TextStyle(fontWeight: pw.FontWeight.bold))),
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Tenure (Months)', style: pw.TextStyle(fontWeight: pw.FontWeight.bold))),
                  ],
                ),
                pw.TableRow(
                  children: [
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text(_format(principal, currencySymbol))),
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('${rate.toStringAsFixed(2)} %')),
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('$tenure months (${(tenure / 12).toStringAsFixed(1)} years)')),
                  ],
                ),
              ],
            ),
            pw.SizedBox(height: 16),

            // Calculation Results
            pw.Text('Loan Summary Results', style: pw.TextStyle(fontSize: 14, fontWeight: pw.FontWeight.bold, color: PdfColors.teal)),
            pw.SizedBox(height: 6),
            pw.Table(
              border: pw.TableBorder.all(color: PdfColors.grey300, width: 0.5),
              children: [
                pw.TableRow(
                  children: [
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Monthly EMI Payment', style: pw.TextStyle(fontWeight: pw.FontWeight.bold))),
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text(_format(result.monthlyEmi, currencySymbol), style: pw.TextStyle(fontWeight: pw.FontWeight.bold, color: PdfColors.teal))),
                  ],
                ),
                pw.TableRow(
                  children: [
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Total Interest Payable')),
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text(_format(result.totalInterest, currencySymbol))),
                  ],
                ),
                pw.TableRow(
                  children: [
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Total Cost of Loan (Principal + Interest)')),
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text(_format(result.totalPayment, currencySymbol))),
                  ],
                ),
                if (result.totalInterestSaved > 0) ...[
                  pw.TableRow(
                    children: [
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Interest Saved due to Prepayments', style: pw.TextStyle(fontWeight: pw.FontWeight.bold, color: PdfColors.green))),
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text(_format(result.totalInterestSaved, currencySymbol), style: pw.TextStyle(fontWeight: pw.FontWeight.bold, color: PdfColors.green))),
                    ],
                  ),
                  pw.TableRow(
                    children: [
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Tenure Saved', style: pw.TextStyle(fontWeight: pw.FontWeight.bold, color: PdfColors.green))),
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('${result.tenureSavedMonths} Months (${(result.tenureSavedMonths / 12).toStringAsFixed(1)} Years)', style: pw.TextStyle(fontWeight: pw.FontWeight.bold, color: PdfColors.green))),
                    ],
                  ),
                ],
              ],
            ),
            pw.SizedBox(height: 24),

            // Amortization Schedule Header
            pw.Text('Yearly Amortization Table', style: pw.TextStyle(fontSize: 14, fontWeight: pw.FontWeight.bold, color: PdfColors.teal)),
            pw.SizedBox(height: 8),

            pw.Table(
              border: pw.TableBorder.all(color: PdfColors.grey300, width: 0.5),
              children: [
                pw.TableRow(
                  decoration: const pw.BoxDecoration(color: PdfColors.grey200),
                  children: [
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Year', style: pw.TextStyle(fontWeight: pw.FontWeight.bold))),
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Opening Balance', style: pw.TextStyle(fontWeight: pw.FontWeight.bold))),
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('EMI Paid', style: pw.TextStyle(fontWeight: pw.FontWeight.bold))),
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Principal Paid', style: pw.TextStyle(fontWeight: pw.FontWeight.bold))),
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Interest Paid', style: pw.TextStyle(fontWeight: pw.FontWeight.bold))),
                    if (result.totalInterestSaved > 0)
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Extra Paid', style: pw.TextStyle(fontWeight: pw.FontWeight.bold))),
                    pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Closing Balance', style: pw.TextStyle(fontWeight: pw.FontWeight.bold))),
                  ],
                ),
                ...result.yearlySchedule.map((yr) {
                  return pw.TableRow(
                    children: [
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text('Year ${yr.yearIndex}')),
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text(_format(yr.openingBalance, currencySymbol))),
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text(_format(yr.totalEmiPaid, currencySymbol))),
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text(_format(yr.totalPrincipalPaid, currencySymbol))),
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text(_format(yr.totalInterestPaid, currencySymbol))),
                      if (result.totalInterestSaved > 0)
                        pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text(_format(yr.totalExtraPaid, currencySymbol))),
                      pw.Padding(padding: const pw.EdgeInsets.all(6), child: pw.Text(_format(yr.closingBalance, currencySymbol), style: pw.TextStyle(fontWeight: pw.FontWeight.bold))),
                    ],
                  );
                }),
              ],
            ),
          ];
        },
      ),
    );

    return pdf;
  }

  /// Writes PDF to dynamic temp directory and shares it
  static Future<void> exportAndShareSchedule({
    required BuildContext context,
    required CalculationResult result,
    required String currencySymbol,
    required double principal,
    required double rate,
    required int tenure,
  }) async {
    try {
      final pdf = await _generatePdf(
        result: result,
        currencySymbol: currencySymbol,
        principal: principal,
        rate: rate,
        tenure: tenure,
      );

      final tempDir = await getTemporaryDirectory();
      final file = File('${tempDir.path}/loan_amortization_schedule.pdf');
      await file.writeAsBytes(await pdf.save());

      await Share.shareXFiles([XFile(file.path)], text: 'Check out my Loan Amortization Schedule!');
    } catch (e) {
      _showError(context, e.toString());
    }
  }

  /// Writes PDF to dynamic temp directory and opens it inside a viewer
  static Future<void> exportAndOpenSchedule({
    required BuildContext context,
    required CalculationResult result,
    required String currencySymbol,
    required double principal,
    required double rate,
    required int tenure,
  }) async {
    try {
      final pdf = await _generatePdf(
        result: result,
        currencySymbol: currencySymbol,
        principal: principal,
        rate: rate,
        tenure: tenure,
      );

      final tempDir = await getTemporaryDirectory();
      final file = File('${tempDir.path}/loan_amortization_schedule.pdf');
      await file.writeAsBytes(await pdf.save());

      await OpenFile.open(file.path);
    } catch (e) {
      _showError(context, e.toString());
    }
  }

  static void _showError(BuildContext context, String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Error: $message'),
        backgroundColor: Colors.redAccent,
      ),
    );
  }
}
