// health_shared_widgets.dart
// Widget builders reused across two or more health sub-screens.

import 'package:flutter/material.dart';
import '../utils/theme.dart';
import 'health_helpers.dart';

// ── Section title row ────────────────────────────────────────────────────────

Widget buildSectionTitle(BuildContext context, String title, {String? actionText}) {
  return Row(
    mainAxisAlignment: MainAxisAlignment.spaceBetween,
    crossAxisAlignment: CrossAxisAlignment.end,
    children: [
      Text(
        title,
        style: TextStyle(
          color: Theme.of(context).textTheme.bodyLarge?.color,
          fontSize: 16,
          fontWeight: FontWeight.w800,
        ),
      ),
      if (actionText != null)
        Text(
          actionText,
          style: const TextStyle(
            color: AppTheme.primaryBlue,
            fontSize: 12,
            fontWeight: FontWeight.w700,
          ),
        ),
    ],
  );
}

// ── Vitals grid (weight / BP / blood sugar) ──────────────────────────────────

Widget buildVitalsGrid(BuildContext context, Map<String, dynamic>? patientProfile) {
  return Row(
    children: [
      Expanded(child: buildVitalBox(context, Icons.monitor_weight_outlined, 'WEIGHT', (patientProfile?['weight'] ?? 'N/A').toString())),
      const SizedBox(width: 12),
      Expanded(child: buildVitalBox(context, Icons.favorite_border, 'BP', (patientProfile?['bp'] ?? 'N/A').toString())),
      const SizedBox(width: 12),
      Expanded(child: buildVitalBox(context, Icons.water_drop_outlined, 'BLOOD SUGAR', (patientProfile?['bloodSugar'] ?? 'N/A').toString())),
    ],
  );
}

Widget buildVitalBox(BuildContext context, IconData icon, String label, String value) {
  return Container(
    padding: const EdgeInsets.symmetric(vertical: 16),
    decoration: BoxDecoration(
      color: Theme.of(context).colorScheme.surface,
      borderRadius: BorderRadius.circular(16),
    ),
    child: Column(
      children: [
        Icon(icon, color: AppTheme.primaryBlue, size: 24),
        const SizedBox(height: 8),
        Text(label, style: TextStyle(color: Theme.of(context).textTheme.bodyMedium?.color, fontSize: 10, fontWeight: FontWeight.w800)),
        const SizedBox(height: 4),
        Text(value, style: TextStyle(color: Theme.of(context).textTheme.bodyLarge?.color, fontSize: 14, fontWeight: FontWeight.w800)),
      ],
    ),
  );
}

// ── Upcoming visit card (accent-bordered) ────────────────────────────────────

Widget buildUpcomingVisitCard(
  BuildContext context, {
  required String title,
  required String date,
  required String time,
  required String location,
  required Color accent,
}) {
  return Container(
    decoration: BoxDecoration(
      color: Theme.of(context).colorScheme.surface,
      borderRadius: BorderRadius.circular(16),
    ),
    child: IntrinsicHeight(
      child: Row(
        children: [
          Container(
            width: 8,
            decoration: BoxDecoration(
              color: accent,
              borderRadius: const BorderRadius.only(
                topLeft: Radius.circular(16),
                bottomLeft: Radius.circular(16),
              ),
            ),
          ),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: 20.0, horizontal: 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: TextStyle(color: Theme.of(context).textTheme.bodyLarge?.color, fontSize: 14, fontWeight: FontWeight.w800)),
                  const SizedBox(height: 6),
                  Text('$date • $time', style: TextStyle(color: Theme.of(context).textTheme.bodyMedium?.color, fontSize: 11, fontWeight: FontWeight.w500)),
                  const SizedBox(height: 2),
                  Text(location, style: TextStyle(color: Theme.of(context).textTheme.bodyMedium?.color, fontSize: 11, fontWeight: FontWeight.w500)),
                ],
              ),
            ),
          ),
        ],
      ),
    ),
  );
}

// ── Transaction / record card with "More info" dialog ────────────────────────

Widget buildTransactionCard(
  BuildContext context, {
  required String title,
  required String dateStr,
  required String subtitle,
  required Map<String, String> details,
}) {
  final theme = Theme.of(context);
  return Container(
    decoration: BoxDecoration(
      color: theme.colorScheme.surface,
      borderRadius: BorderRadius.circular(16),
    ),
    padding: const EdgeInsets.all(16),
    child: Row(
      children: [
        Container(
          width: 40,
          height: 40,
          decoration: BoxDecoration(
            color: AppTheme.primaryBlue.withOpacity(0.1),
            borderRadius: BorderRadius.circular(12),
          ),
          child: Icon(Icons.receipt_long_outlined, color: AppTheme.primaryBlue, size: 20),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title, style: TextStyle(color: theme.textTheme.bodyLarge?.color, fontSize: 13, fontWeight: FontWeight.w700)),
              const SizedBox(height: 3),
              Text(dateStr, style: TextStyle(color: theme.textTheme.bodyMedium?.color, fontSize: 11, fontWeight: FontWeight.w500)),
              if (subtitle.isNotEmpty) ...[
                const SizedBox(height: 2),
                Text(
                  subtitle,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(color: theme.textTheme.bodyMedium?.color, fontSize: 11, fontWeight: FontWeight.w500),
                ),
              ],
            ],
          ),
        ),
        TextButton(
          onPressed: () => showTransactionDetailsDialog(context, title: title, dateStr: dateStr, details: details),
          child: const Text('More info', style: TextStyle(color: AppTheme.primaryBlue, fontSize: 12, fontWeight: FontWeight.w700)),
        ),
      ],
    ),
  );
}

void showTransactionDetailsDialog(
  BuildContext context, {
  required String title,
  required String dateStr,
  required Map<String, String> details,
}) {
  showDialog(
    context: context,
    builder: (dialogContext) => AlertDialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      title: Text(title, style: const TextStyle(fontWeight: FontWeight.w800)),
      content: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            _buildDetailRow('Date', dateStr),
            const SizedBox(height: 12),
            ...details.entries.map((e) => Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: _buildDetailRow(e.key, e.value),
                )),
          ],
        ),
      ),
      actions: [
        TextButton(onPressed: () => Navigator.pop(dialogContext), child: const Text('Close')),
      ],
    ),
  );
}

Widget _buildDetailRow(String label, String value) {
  return Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Text(label, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: Colors.grey)),
      const SizedBox(height: 4),
      Text(value.isNotEmpty ? value : 'N/A', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
    ],
  );
}

// ── Empty state card ─────────────────────────────────────────────────────────

Widget buildEmptyCard(BuildContext context, String text) {
  return Container(
    padding: const EdgeInsets.all(16),
    decoration: BoxDecoration(
      color: Theme.of(context).colorScheme.surface,
      borderRadius: BorderRadius.circular(16),
    ),
    child: Text(text, style: TextStyle(color: Theme.of(context).textTheme.bodyMedium?.color, fontWeight: FontWeight.w600)),
  );
}

// ── Danger signs button (prenatal only, but exported for reuse) ──────────────

Widget buildDangerSignsButton(BuildContext context) {
  return OutlinedButton(
    style: OutlinedButton.styleFrom(
      foregroundColor: const Color(0xFFDC2626),
      side: const BorderSide(color: Color(0xFFDC2626), width: 1.5),
      backgroundColor: Theme.of(context).colorScheme.surface,
      padding: const EdgeInsets.symmetric(vertical: 16),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
    ),
    onPressed: () {},
    child: Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: const [
        Icon(Icons.warning_amber_rounded, size: 20),
        SizedBox(width: 8),
        Text('Know the Danger Signs', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800)),
      ],
    ),
  );
}
