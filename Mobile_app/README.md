# mobile_app

A new Flutter project.

## USB Debugging on Real Device

1. Ensure backend is running: `cd admin/backend && npm start`
2. Connect Android device via USB with debugging enabled
3. Run: `adb reverse tcp:5000 tcp:5000`
4. Launch app: `flutter run`

The app connects to `http://localhost:5000/api` which now tunnels through USB to your backend.

## Getting Started

This project is a starting point for a Flutter application.

A few resources to get you started if this is your first Flutter project:

- [Learn Flutter](https://docs.flutter.dev/get-started/learn-flutter)
- [Write your first Flutter app](https://docs.flutter.dev/get-started/codelab)
- [Flutter learning resources](https://docs.flutter.dev/reference/learning-resources)

For help getting started with Flutter development, view the
[online documentation](https://docs.flutter.dev/), which offers tutorials,
samples, guidance on mobile development, and a full API reference.
