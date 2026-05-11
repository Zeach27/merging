// tb_dots_screen.dart
// Shown for patients registered under the TB DOTS program.

import 'package:flutter/material.dart';
import '../utils/theme.dart';
import 'dose_history_view.dart';
import 'health_helpers.dart';
import 'health_shared_widgets.dart';

class TbDotsScreen extends StatelessWidget {
  final Map<String, dynamic>? patientProfile;

  const TbDotsScreen({Key? key, required this.patientProfile}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final tb = asMap(patientProfile?['tbDotsData']);

    // Adherence
    int adherence;
    final adherenceRaw = tb['adherencePercent'];
    if (adherenceRaw is num) {
      adherence = adherenceRaw.toInt().clamp(0, 100);
    } else if (adherenceRaw is String) {
      adherence = (int.tryParse(adherenceRaw) ?? 0).clamp(0, 100);
    } else {
      adherence = 0;
    }

    final treatmentPhase = (tb['treatmentPhase'] ?? 'Intensive').toString();
    final regimen = (tb['regimen'] ?? 'Daily').toString();
    final medicationLogs = asListOfMap(tb['medicationLogs']);

    // Visit history fallback
    var visitHistory = asListOfMap(tb['visitHistory']);
    if (visitHistory.isEmpty && patientProfile?['lastVisit'] != null) {
      visitHistory = [
        {'date': patientProfile?['lastVisit'], 'week': 'TB DOTS', 'staff': 'BHW', 'notes': 'Last TB DOTS visit'}
      ];
    }

    // Treatment day progress
    final startDateRaw = tb['treatmentStartDate'];
    final totalDays = treatmentPhase.toLowerCase() == 'intensive' ? 56 : 180;
    int currentDay = 1;
    if (startDateRaw != null) {
      final startDate = DateTime.tryParse(startDateRaw.toString());
      if (startDate != null) {
        currentDay = DateTime.now().difference(startDate).inDays.clamp(1, totalDays);
      }
    }
    final overallProgress = ((currentDay / totalDays) * 100).round().clamp(0, 100);

    final phaseDescription = treatmentPhase.toLowerCase() == 'intensive'
        ? "You're doing great! This phase is critical for killing the active TB bacteria. Keep up the consistency."
        : "You're in the continuation phase. Stay consistent with your medication to ensure full recovery.";

    final patientName = (patientProfile?['name'] ?? 'Patient').toString();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _buildTbPhaseHeaderCard(context, treatmentPhase, currentDay, totalDays, overallProgress, phaseDescription),
        const SizedBox(height: 24),
        _buildMedicationChecklistCard(context, medicationLogs, regimen),
        const SizedBox(height: 24),
        _buildDoseHistorySection(context, medicationLogs, adherence, visitHistory, currentDay, totalDays, patientName),
      ],
    );
  }

  // ── Phase header card ────────────────────────────────────────────────────────

  Widget _buildTbPhaseHeaderCard(
    BuildContext context,
    String phase,
    int currentDay,
    int totalDays,
    int overallProgress,
    String description,
  ) {
    return Container(
      decoration: BoxDecoration(
        gradient: AppTheme.primaryGradient,
        borderRadius: BorderRadius.circular(20),
      ),
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                decoration: BoxDecoration(
                  color: Colors.white.withOpacity(0.2),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: Colors.white.withOpacity(0.3)),
                ),
                child: const Text('CURRENT PHASE', style: TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.w800, letterSpacing: 0.8)),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                decoration: BoxDecoration(color: Colors.white.withOpacity(0.15), borderRadius: BorderRadius.circular(12)),
                child: Text('Day $currentDay of $totalDays', style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w700)),
              ),
            ],
          ),
          const SizedBox(height: 18),
          Text('$phase Phase', style: const TextStyle(color: Colors.white, fontSize: 28, fontWeight: FontWeight.w800)),
          const SizedBox(height: 8),
          Text(description, style: TextStyle(color: Colors.white.withOpacity(0.85), fontSize: 12, fontWeight: FontWeight.w500, height: 1.5)),
          const SizedBox(height: 20),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('Overall Progress', style: TextStyle(color: Colors.white.withOpacity(0.8), fontSize: 12, fontWeight: FontWeight.w600)),
              Text('$overallProgress%', style: const TextStyle(color: Colors.white, fontSize: 14, fontWeight: FontWeight.w800)),
            ],
          ),
          const SizedBox(height: 8),
          ClipRRect(
            borderRadius: BorderRadius.circular(4),
            child: LinearProgressIndicator(
              value: overallProgress / 100,
              minHeight: 7,
              backgroundColor: Colors.white.withOpacity(0.2),
              valueColor: const AlwaysStoppedAnimation(Color(0xFFF59E0B)),
            ),
          ),
        ],
      ),
    );
  }

  // ── Medication checklist / calendar strip ────────────────────────────────────

  Widget _buildMedicationChecklistCard(BuildContext context, List<Map<String, dynamic>> logs, String regimen) {
    final now = DateTime.now();
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    final monthYear = '${months[now.month - 1]} ${now.year}';

    final weekday = now.weekday;
    final monday = now.subtract(Duration(days: weekday - 1));
    const dayLabels = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

    final takenDates = <int>{};
    for (final log in logs) {
      final dateStr = (log['date'] ?? '').toString();
      final parsed = DateTime.tryParse(dateStr);
      if (parsed != null && (log['taken'] ?? true) == true) {
        takenDates.add(parsed.day);
      }
    }

    final todayTaken = takenDates.contains(now.day);

    String doseLabel = 'Morning Dose';
    String doseDetail = '4 Tablets • $regimen';
    if (logs.isNotEmpty) {
      final latestLog = logs.first;
      doseLabel = (latestLog['medicine'] ?? 'Morning Dose').toString();
      final time = (latestLog['time'] ?? '').toString();
      doseDetail = time.isNotEmpty ? '4 Tablets • Taken at $time' : '4 Tablets • $regimen';
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          crossAxisAlignment: CrossAxisAlignment.center,
          children: [
            Text('Medication Checklist', style: TextStyle(color: Theme.of(context).textTheme.bodyLarge?.color, fontSize: 18, fontWeight: FontWeight.w800)),
            Row(
              children: [
                Text(monthYear, style: TextStyle(color: Theme.of(context).textTheme.bodyMedium?.color, fontSize: 12, fontWeight: FontWeight.w600)),
                const SizedBox(width: 4),
                Icon(Icons.calendar_today, size: 14, color: Theme.of(context).textTheme.bodyMedium?.color),
              ],
            ),
          ],
        ),
        const SizedBox(height: 16),
        Container(
          decoration: BoxDecoration(color: Theme.of(context).colorScheme.surface, borderRadius: BorderRadius.circular(16)),
          padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 8),
          child: Column(
            children: [
              // Week strip
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceAround,
                children: List.generate(7, (i) {
                  final day = monday.add(Duration(days: i));
                  final isToday = day.day == now.day && day.month == now.month && day.year == now.year;
                  final isFuture = day.isAfter(now);
                  final taken = takenDates.contains(day.day) && !isFuture;

                  return Column(
                    children: [
                      Text(
                        dayLabels[i],
                        style: TextStyle(
                          color: isToday ? AppTheme.primaryBlue : Theme.of(context).textTheme.bodyMedium?.color?.withOpacity(0.6),
                          fontSize: 10,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      const SizedBox(height: 8),
                      if (isFuture)
                        Text('${day.day}', style: TextStyle(color: Theme.of(context).textTheme.bodyMedium?.color?.withOpacity(0.4), fontSize: 13, fontWeight: FontWeight.w600))
                      else if (isToday)
                        Container(
                          width: 32,
                          height: 32,
                          decoration: BoxDecoration(color: AppTheme.primaryBlue, shape: BoxShape.circle),
                          alignment: Alignment.center,
                          child: Text('${day.day}', style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w700)),
                        )
                      else if (taken)
                        Container(
                          width: 32,
                          height: 32,
                          decoration: BoxDecoration(color: AppTheme.primaryBlue.withOpacity(0.15), shape: BoxShape.circle),
                          alignment: Alignment.center,
                          child: Icon(Icons.circle, size: 10, color: AppTheme.primaryBlue),
                        )
                      else
                        Container(
                          width: 32,
                          height: 32,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            border: Border.all(color: Theme.of(context).textTheme.bodyMedium?.color?.withOpacity(0.2) ?? Colors.grey.withOpacity(0.2)),
                          ),
                          alignment: Alignment.center,
                          child: Text('${day.day}', style: TextStyle(color: Theme.of(context).textTheme.bodyMedium?.color?.withOpacity(0.5), fontSize: 13, fontWeight: FontWeight.w600)),
                        ),
                    ],
                  );
                }),
              ),
              const SizedBox(height: 20),
              const Divider(height: 1),
              const SizedBox(height: 16),
              // Morning dose row
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 8.0),
                child: Row(
                  children: [
                    Container(
                      width: 40,
                      height: 40,
                      decoration: BoxDecoration(color: const Color(0xFFF59E0B).withOpacity(0.15), shape: BoxShape.circle),
                      child: const Icon(Icons.medication, color: Color(0xFFF59E0B), size: 20),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(doseLabel, style: TextStyle(color: Theme.of(context).textTheme.bodyLarge?.color, fontSize: 14, fontWeight: FontWeight.w700)),
                          const SizedBox(height: 2),
                          Text(doseDetail, style: TextStyle(color: AppTheme.primaryBlue, fontSize: 11, fontWeight: FontWeight.w500)),
                        ],
                      ),
                    ),
                    if (todayTaken)
                      Container(
                        width: 28,
                        height: 28,
                        decoration: const BoxDecoration(color: Color(0xFF16A34A), shape: BoxShape.circle),
                        child: const Icon(Icons.check, color: Colors.white, size: 16),
                      ),
                  ],
                ),
              ),
              const SizedBox(height: 20),
              // Mark dose button
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 8.0),
                child: SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    onPressed: todayTaken
                        ? null
                        : () {
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(content: Text("Today's dose marked as taken!"), backgroundColor: Color(0xFF16A34A)),
                            );
                          },
                    icon: Icon(todayTaken ? Icons.check_circle : Icons.check_circle_outline, size: 18),
                    label: Text(
                      todayTaken ? 'Dose Already Taken' : "Mark Today's Dose as Taken",
                      style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700),
                    ),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: todayTaken ? Colors.grey : const Color(0xFF16A34A),
                      foregroundColor: Colors.white,
                      elevation: todayTaken ? 0 : 4,
                      shadowColor: const Color(0xFF16A34A).withOpacity(0.3),
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 12),
              TextButton.icon(
                onPressed: () {
                  // TODO: Open reminder settings
                },
                icon: Icon(Icons.access_time, size: 16, color: Theme.of(context).textTheme.bodyMedium?.color),
                label: Text('Set Reminder', style: TextStyle(color: Theme.of(context).textTheme.bodyMedium?.color, fontSize: 13, fontWeight: FontWeight.w600)),
              ),
            ],
          ),
        ),
      ],
    );
  }

  // ── Dose history section ─────────────────────────────────────────────────────

  Widget _buildDoseHistorySection(
    BuildContext context,
    List<Map<String, dynamic>> logs,
    int adherence,
    List<Map<String, dynamic>> visitHistory,
    int currentDay,
    int totalDays,
    String patientName,
  ) {
    final allEntries = <Map<String, dynamic>>[];
    for (final log in logs) {
      allEntries.add({'date': log['date'], 'taken': log['taken'] ?? true, 'medicine': log['medicine'] ?? 'TB Medication'});
    }
    if (allEntries.isEmpty) {
      for (final visit in visitHistory) {
        allEntries.add({'date': visit['date'], 'taken': true, 'medicine': 'TB DOTS Visit'});
      }
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          crossAxisAlignment: CrossAxisAlignment.center,
          children: [
            Row(
              children: [
                Text('Dose History', style: TextStyle(color: Theme.of(context).textTheme.bodyLarge?.color, fontSize: 18, fontWeight: FontWeight.w800)),
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: adherence >= 80 ? const Color(0xFF16A34A).withOpacity(0.1) : const Color(0xFFF59E0B).withOpacity(0.1),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    '$adherence% Adherence',
                    style: TextStyle(color: adherence >= 80 ? const Color(0xFF16A34A) : const Color(0xFFF59E0B), fontSize: 10, fontWeight: FontWeight.w700),
                  ),
                ),
              ],
            ),
            GestureDetector(
              onTap: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (_) => DoseHistoryView(
                      medicationLogs: logs,
                      visitHistory: visitHistory,
                      adherence: adherence,
                      currentDay: currentDay,
                      totalDays: totalDays,
                      patientName: patientName,
                    ),
                  ),
                );
              },
              child: Text('View All →', style: TextStyle(color: AppTheme.primaryBlue, fontSize: 12, fontWeight: FontWeight.w700)),
            ),
          ],
        ),
        const SizedBox(height: 16),
        if (allEntries.isEmpty)
          buildEmptyCard(context, 'No dose history yet')
        else
          ...allEntries.take(5).map((entry) {
            final taken = (entry['taken'] ?? true) == true;
            final dateStr = formatDate(entry['date']) ?? 'Unknown date';
            return Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: Container(
                decoration: BoxDecoration(color: Theme.of(context).colorScheme.surface, borderRadius: BorderRadius.circular(14)),
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                child: Row(
                  children: [
                    Container(
                      width: 28,
                      height: 28,
                      decoration: BoxDecoration(
                        color: taken ? const Color(0xFF16A34A).withOpacity(0.12) : const Color(0xFFDC2626).withOpacity(0.12),
                        shape: BoxShape.circle,
                      ),
                      child: Icon(taken ? Icons.check_circle : Icons.cancel, color: taken ? const Color(0xFF16A34A) : const Color(0xFFDC2626), size: 18),
                    ),
                    const SizedBox(width: 14),
                    Expanded(child: Text(dateStr, style: TextStyle(color: Theme.of(context).textTheme.bodyLarge?.color, fontSize: 14, fontWeight: FontWeight.w700))),
                    Text(taken ? 'Taken' : 'Missed', style: TextStyle(color: taken ? const Color(0xFF16A34A) : const Color(0xFFDC2626), fontSize: 13, fontWeight: FontWeight.w700)),
                  ],
                ),
              ),
            );
          }),
        const SizedBox(height: 16),
      ],
    );
  }
}
