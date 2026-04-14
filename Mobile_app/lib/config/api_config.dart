import 'dart:io';

class ApiConfig {
  // Override at runtime when testing on a real device over Wi-Fi:
  // flutter run --dart-define=API_BASE_URL=http://192.168.x.x:5000
  static const String _apiBaseUrlFromEnv = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: '',
  );

  static String get baseUrl {
    if (_apiBaseUrlFromEnv.trim().isNotEmpty) {
      return _normalize(_apiBaseUrlFromEnv.trim());
    }

    if (Platform.isAndroid) {
      return 'http://localhost:5000/api';
    }

    return 'http://localhost:5000/api';
  }

  static String _normalize(String rawBase) {
    final withoutTrailingSlash = rawBase.endsWith('/')
        ? rawBase.substring(0, rawBase.length - 1)
        : rawBase;

    if (withoutTrailingSlash.endsWith('/api')) {
      return withoutTrailingSlash;
    }

    return '$withoutTrailingSlash/api';
  }
}
