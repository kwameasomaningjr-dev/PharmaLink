import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:firebase_core/firebase_core.dart';
import 'core/app/app.dart';
import 'core/firebase/firebase_options.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  try {
    final options = DefaultFirebaseOptions.currentPlatform;
    if (!options.projectId.startsWith('YOUR_')) {
      await Firebase.initializeApp(options: options);
    }
  } catch (e) {
    debugPrint('Firebase initialization skipped: $e');
  }
  runApp(const ProviderScope(child: PharmaLinkApp()));
}