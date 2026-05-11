// health_helpers.dart
// Pure utility functions shared across all health sub-screens.

Map<String, dynamic> asMap(dynamic value) {
  if (value is Map<String, dynamic>) return value;
  if (value is Map) {
    return value.map((key, val) => MapEntry(key.toString(), val));
  }
  return <String, dynamic>{};
}

List<Map<String, dynamic>> asListOfMap(dynamic value) {
  if (value is! List) return <Map<String, dynamic>>[];
  return value.map(asMap).where((item) => item.isNotEmpty).toList();
}

String? formatDate(dynamic input) {
  if (input == null) return null;
  final parsed = DateTime.tryParse(input.toString());
  if (parsed == null) return null;
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  return '${months[parsed.month - 1]} ${parsed.day}, ${parsed.year}';
}

int calculateWeeksRemaining(dynamic dueDateValue) {
  if (dueDateValue == null) return 0;
  final dateStr = dueDateValue is String
      ? dueDateValue
      : dueDateValue is DateTime
          ? dueDateValue.toIso8601String()
          : dueDateValue.toString();
  if (dateStr.isEmpty || dateStr == 'null') return 0;
  try {
    final dueDate = DateTime.tryParse(dateStr);
    if (dueDate == null) return 0;
    final difference = dueDate.difference(DateTime.now());
    return (difference.inDays / 7).ceil().clamp(0, 40);
  } catch (_) {
    return 0;
  }
}
