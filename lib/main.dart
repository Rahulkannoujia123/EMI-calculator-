import 'package:flutter/material.dart';
import 'screens/home_screen.dart';

void main() {
  runApp(const EmiCalculatorApp());
}

class EmiCalculatorApp extends StatefulWidget {
  const EmiCalculatorApp({super.key});

  @override
  State<EmiCalculatorApp> createState() => _EmiCalculatorAppState();
}

class _EmiCalculatorAppState extends State<EmiCalculatorApp> {
  ThemeMode _themeMode = ThemeMode.light;

  void _toggleTheme() {
    setState(() {
      _themeMode = _themeMode == ThemeMode.light ? ThemeMode.dark : ThemeMode.light;
    });
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Pro EMI Calculator',
      debugShowCheckedModeBanner: false,

      // High-end Material 3 light theme definition
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF00796B), // Beautiful Teal
          brightness: Brightness.light,
          primary: const Color(0xFF00796B),
          secondary: const Color(0xFF00897B),
          surface: const Color(0xFFFAFAFA),
        ),
        scaffoldBackgroundColor: const Color(0xFFFAFAFA),
        appBarTheme: const AppBarTheme(
          elevation: 0,
          backgroundColor: Colors.transparent,
          centerTitle: false,
        ),
        sliderTheme: const SliderThemeData(
          showValueIndicator: ShowValueIndicator.always,
          valueIndicatorColor: Color(0xFF00796B),
          valueIndicatorTextStyle: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
        ),
        chipTheme: ChipThemeData(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        ),
      ),

      // High-end Material 3 dark theme definition
      darkTheme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF26A69A), // Light teal for contrast
          brightness: Brightness.dark,
          primary: const Color(0xFF26A69A),
          secondary: const Color(0xFF80CBC4),
          surface: const Color(0xFF121212),
        ),
        scaffoldBackgroundColor: const Color(0xFF121212),
        appBarTheme: const AppBarTheme(
          elevation: 0,
          backgroundColor: Colors.transparent,
          centerTitle: false,
        ),
        sliderTheme: const SliderThemeData(
          showValueIndicator: ShowValueIndicator.always,
          valueIndicatorColor: Color(0xFF26A69A),
          valueIndicatorTextStyle: TextStyle(color: Colors.black, fontWeight: FontWeight.bold),
        ),
        chipTheme: ChipThemeData(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        ),
      ),

      themeMode: _themeMode,
      home: HomeScreen(
        toggleTheme: _toggleTheme,
        isDark: _themeMode == ThemeMode.dark,
      ),
    );
  }
}
