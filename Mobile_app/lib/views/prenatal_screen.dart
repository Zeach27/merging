// prenatal_screen.dart
// Shown for patients registered under the Prenatal / Pregnancy program.

import 'package:flutter/material.dart';
import '../utils/theme.dart';
import 'health_helpers.dart';
import 'health_shared_widgets.dart';

class PrenatalScreen extends StatelessWidget {
  final Map<String, dynamic>? patientProfile;

  const PrenatalScreen({Key? key, required this.patientProfile}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final prenatal = asMap(patientProfile?['prenatalData']);
    final dueDateRaw = prenatal['dueDate'];
    final dueDate = formatDate(dueDateRaw) ?? 'TBA';
    final weeksRemaining = calculateWeeksRemaining(dueDateRaw);

    // Gestational week
    int? gestationalWeek;
    final weekRaw = prenatal['gestationalWeek'];
    if (weekRaw is num) {
      gestationalWeek = weekRaw.toInt().clamp(0, 40);
    } else if (weekRaw is String) {
      final p = int.tryParse(weekRaw);
      if (p != null) gestationalWeek = p.clamp(0, 40);
    }
    if (gestationalWeek == null && weeksRemaining > 0) {
      gestationalWeek = (40 - weeksRemaining).clamp(0, 40);
    }
    final week = gestationalWeek?.toString() ?? '--';

    // Trimester
    String trimester;
    final trimesterRaw = (prenatal['trimester'] ?? '').toString().trim();
    if (trimesterRaw.isNotEmpty) {
      trimester = trimesterRaw;
    } else if (gestationalWeek != null) {
      if (gestationalWeek <= 13) {
        trimester = '1st Trimester';
      } else if (gestationalWeek <= 27) {
        trimester = '2nd Trimester';
      } else {
        trimester = '3rd Trimester';
      }
    } else {
      trimester = 'Trimester not set';
    }

    final riskLevel = (prenatal['riskLevel'] ?? 'Low Risk').toString().toUpperCase();

    // Progress
    int progressPercent;
    final progressRaw = prenatal['progressPercent'];
    if (progressRaw is num) {
      progressPercent = progressRaw.toInt().clamp(0, 100);
    } else if (progressRaw is String) {
      progressPercent = (int.tryParse(progressRaw) ?? 0).clamp(0, 100);
    } else if (gestationalWeek != null) {
      progressPercent = ((gestationalWeek / 40) * 100).round().clamp(0, 100);
    } else {
      progressPercent = 0;
    }

    // Visit history with fallback
    var visitHistory = asListOfMap(prenatal['visitHistory']);
    if (visitHistory.isEmpty && patientProfile?['lastVisit'] != null) {
      visitHistory = [
        {'date': patientProfile?['lastVisit'], 'week': week, 'staff': 'BHW', 'notes': 'Last visit'}
      ];
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _buildPregnancyTrackerCard(context, week, trimester, dueDate, riskLevel, progressPercent, weeksRemaining),
        const SizedBox(height: 16),
        _buildInsightCard(context, (prenatal['babyInsight'] ?? '').toString()),
        const SizedBox(height: 16),
        buildVitalsGrid(context, patientProfile),
        const SizedBox(height: 24),
        buildSectionTitle(context, 'Upcoming Visit'),
        const SizedBox(height: 16),
        buildUpcomingVisitCard(
          context,
          title: 'Prenatal Checkup',
          date: formatDate(prenatal['nextVisitDate']) ?? 'TBA',
          time: (prenatal['nextVisitTime'] ?? 'TBA').toString(),
          location: (prenatal['nextVisitLocation'] ?? 'Brgy. Health Center').toString(),
          accent: const Color(0xFFF59E0B),
        ),
        const SizedBox(height: 24),
        buildSectionTitle(context, 'Visit History', actionText: 'See all visits'),
        const SizedBox(height: 16),
        if (visitHistory.isEmpty)
          buildEmptyCard(context, 'No prenatal visit history yet')
        else
          ...visitHistory.take(4).map((visit) => Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: buildTransactionCard(
                  context,
                  title: 'Prenatal Visit',
                  dateStr: formatDate(visit['date']) ?? 'Unknown date',
                  subtitle: '${visit['week'] ?? 'Follow-up'} • ${visit['staff'] ?? 'BHW'}',
                  details: {
                    'Date': formatDate(visit['date']) ?? 'Unknown date',
                    'Week': (visit['week'] ?? 'N/A').toString(),
                    'Staff': (visit['staff'] ?? 'N/A').toString(),
                    'Notes': (visit['notes'] ?? 'No notes').toString(),
                  },
                ),
              )),
        const SizedBox(height: 20),
        buildDangerSignsButton(context),
      ],
    );
  }

  // ── Pregnancy tracker header card ────────────────────────────────────────────

  Widget _buildPregnancyTrackerCard(
    BuildContext context,
    String week,
    String trimester,
    String dueDate,
    String riskLevel,
    int progressPercent,
    int weeksRemaining,
  ) {
    final parsedWeek = int.tryParse(week);
    final monthLabel = parsedWeek != null ? 'MONTH ${(parsedWeek / 4).ceil()}' : 'MONTH --';
    final weeksToGoLabel = weeksRemaining > 0
        ? '$weeksRemaining weeks to go'
        : parsedWeek != null
            ? '${(40 - parsedWeek).clamp(0, 40)} weeks to go'
            : 'Weeks to go unavailable';

    return Container(
      decoration: BoxDecoration(
        gradient: AppTheme.primaryGradient,
        borderRadius: BorderRadius.circular(20),
      ),
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Week $week', style: const TextStyle(color: Colors.white, fontSize: 32, fontWeight: FontWeight.w800)),
          const SizedBox(height: 4),
          Text('$trimester • $weeksToGoLabel', style: const TextStyle(color: Colors.white70, fontSize: 14, fontWeight: FontWeight.w500)),
          const SizedBox(height: 24),
          LinearProgressIndicator(
            value: progressPercent / 100,
            minHeight: 6,
            borderRadius: BorderRadius.circular(3),
            backgroundColor: Colors.white24,
            valueColor: const AlwaysStoppedAnimation(Color(0xFFF59E0B)),
          ),
          const SizedBox(height: 8),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(monthLabel, style: const TextStyle(color: Colors.white70, fontSize: 10, fontWeight: FontWeight.w800)),
              Text('$progressPercent% COMPLETED', style: const TextStyle(color: Colors.white70, fontSize: 10, fontWeight: FontWeight.w800)),
            ],
          ),
          const SizedBox(height: 20),
          const Text('ESTIMATED DUE DATE', style: TextStyle(color: Colors.white70, fontSize: 10, fontWeight: FontWeight.w800)),
          const SizedBox(height: 4),
          Text(dueDate, style: const TextStyle(color: Colors.white, fontSize: 14, fontWeight: FontWeight.w800)),
          const SizedBox(height: 10),
          Text(riskLevel, style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w800)),
        ],
      ),
    );
  }

  // ── Baby insight card ────────────────────────────────────────────────────────

  Widget _buildInsightCard(BuildContext context, String insight) {
    final text = insight.trim().isNotEmpty
        ? insight
        : 'Your baby is now the size of an ear of corn. Continue your prenatal vitamins and hydration.';
    return Container(
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surface,
        borderRadius: BorderRadius.circular(20),
      ),
      padding: const EdgeInsets.all(16),
      child: Text(
        text,
        style: TextStyle(
          color: Theme.of(context).textTheme.bodyLarge?.color,
          fontSize: 13,
          height: 1.4,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}
