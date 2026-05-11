// ignore_for_file: deprecated_member_use

import 'package:flutter/material.dart';
import 'dart:math';
import '../utils/theme.dart';

class DoseHistoryView extends StatefulWidget {
  final List<Map<String, dynamic>> medicationLogs;
  final List<Map<String, dynamic>> visitHistory;
  final int adherence;
  final int currentDay;
  final int totalDays;
  final String patientName;

  const DoseHistoryView({
    super.key,
    required this.medicationLogs,
    required this.visitHistory,
    required this.adherence,
    required this.currentDay,
    required this.totalDays,
    required this.patientName,
  });

  @override
  State<DoseHistoryView> createState() => _DoseHistoryViewState();
}

class _DoseHistoryViewState extends State<DoseHistoryView> {
  late DateTime _displayedMonth;
  late Set<DateTime> _takenDates;
  late Set<DateTime> _missedDates;
  late List<Map<String, dynamic>> _allEntries;

  @override
  void initState() {
    super.initState();
    _displayedMonth = DateTime(DateTime.now().year, DateTime.now().month);
    _processLogs();
  }

  void _processLogs() {
    _takenDates = {};
    _missedDates = {};
    _allEntries = [];

    for (final log in widget.medicationLogs) {
      final dateStr = (log['date'] ?? '').toString();
      final parsed = DateTime.tryParse(dateStr);
      final taken = (log['taken'] ?? true) == true;

      if (parsed != null) {
        final dateOnly = DateTime(parsed.year, parsed.month, parsed.day);
        if (taken) {
          _takenDates.add(dateOnly);
        } else {
          _missedDates.add(dateOnly);
        }
        _allEntries.add({
          'date': parsed,
          'taken': taken,
          'medicine': log['medicine'] ?? 'TB Medication',
          'time': log['time'] ?? '08:00 AM',
          'reasonFiled': log['reasonFiled'] ?? false,
        });
      }
    }

    // If no logs, generate from visit history
    if (_allEntries.isEmpty) {
      for (final visit in widget.visitHistory) {
        final dateStr = (visit['date'] ?? '').toString();
        final parsed = DateTime.tryParse(dateStr);
        if (parsed != null) {
          final dateOnly = DateTime(parsed.year, parsed.month, parsed.day);
          _takenDates.add(dateOnly);
          _allEntries.add({
            'date': parsed,
            'taken': true,
            'medicine': 'TB DOTS Visit',
            'time': '08:00 AM',
            'reasonFiled': false,
          });
        }
      }
    }

    // Sort entries by date descending
    _allEntries.sort((a, b) => (b['date'] as DateTime).compareTo(a['date'] as DateTime));
  }

  int get _missedCount => _missedDates.length;

  int get _streak {
    if (_takenDates.isEmpty) return 0;
    final today = DateTime(DateTime.now().year, DateTime.now().month, DateTime.now().day);
    int streak = 0;
    DateTime checkDate = today;

    while (_takenDates.contains(checkDate)) {
      streak++;
      checkDate = checkDate.subtract(const Duration(days: 1));
    }
    return streak;
  }

  List<Map<String, dynamic>> get _missedEntries {
    return _allEntries.where((e) => (e['taken'] ?? true) != true).toList();
  }

  void _previousMonth() {
    setState(() {
      _displayedMonth = DateTime(_displayedMonth.year, _displayedMonth.month - 1);
    });
  }

  void _nextMonth() {
    setState(() {
      _displayedMonth = DateTime(_displayedMonth.year, _displayedMonth.month + 1);
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      backgroundColor: theme.scaffoldBackgroundColor,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back, color: theme.textTheme.bodyLarge?.color),
          onPressed: () => Navigator.of(context).pop(),
        ),
        title: Text(
          'Dose History',
          style: TextStyle(
            color: theme.textTheme.bodyLarge?.color,
            fontSize: 18,
            fontWeight: FontWeight.w800,
          ),
        ),
        centerTitle: false,
      ),
      body: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.symmetric(horizontal: 20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const SizedBox(height: 8),
            _buildAdherenceCard(context),
            const SizedBox(height: 20),
            _buildStatsRow(context),
            const SizedBox(height: 24),
            _buildCalendarSection(context),
            const SizedBox(height: 24),
            _buildMissedDosesSection(context),
            const SizedBox(height: 32),
          ],
        ),
      ),
    );
  }

  // ========== Adherence Card ==========
  Widget _buildAdherenceCard(BuildContext context) {
    final theme = Theme.of(context);
    final firstName = widget.patientName.split(' ').first;
    final adherence = widget.adherence;

    String message;
    if (adherence >= 90) {
      message = "You're doing great, $firstName! Just a few more doses to reach your goal.";
    } else if (adherence >= 70) {
      message = "Good progress, $firstName! Stay consistent to improve your adherence.";
    } else {
      message = "Keep going, $firstName. Every dose counts towards your recovery.";
    }

    return Container(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [
            AppTheme.primaryBlue.withOpacity(0.08),
            AppTheme.primaryLight.withOpacity(0.04),
          ],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppTheme.primaryBlue.withOpacity(0.12)),
      ),
      padding: const EdgeInsets.all(20),
      child: Row(
        children: [
          // Circular Progress
          SizedBox(
            width: 80,
            height: 80,
            child: CustomPaint(
              painter: _AdherenceRingPainter(
                progress: adherence / 100,
                trackColor: AppTheme.primaryBlue.withOpacity(0.15),
                progressColor: AppTheme.primaryBlue,
              ),
              child: Center(
                child: Text(
                  '$adherence%',
                  style: TextStyle(
                    color: AppTheme.primaryBlue,
                    fontSize: 18,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
            ),
          ),
          const SizedBox(width: 18),
          // Text
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Adherence',
                  style: TextStyle(
                    color: theme.textTheme.bodyLarge?.color,
                    fontSize: 18,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  message,
                  style: TextStyle(
                    color: theme.textTheme.bodyMedium?.color,
                    fontSize: 12,
                    fontWeight: FontWeight.w500,
                    height: 1.4,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // ========== Stats Row ==========
  Widget _buildStatsRow(BuildContext context) {
    final theme = Theme.of(context);

    return Row(
      children: [
        Expanded(
          child: _buildStatBox(
            context,
            label: 'TOTAL\nDOSES',
            value: '${widget.currentDay}/${widget.totalDays}',
            valueColor: theme.textTheme.bodyLarge?.color ?? Colors.black,
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: _buildStatBox(
            context,
            label: 'MISSED',
            value: '$_missedCount',
            valueColor: const Color(0xFFDC2626),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: _buildStatBox(
            context,
            label: 'STREAK',
            value: '$_streak Days',
            valueColor: AppTheme.primaryBlue,
          ),
        ),
      ],
    );
  }

  Widget _buildStatBox(BuildContext context, {required String label, required String value, required Color valueColor}) {
    final theme = Theme.of(context);

    return Container(
      padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 12),
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(
        children: [
          Text(
            label,
            textAlign: TextAlign.center,
            style: TextStyle(
              color: theme.textTheme.bodyMedium?.color,
              fontSize: 9,
              fontWeight: FontWeight.w700,
              letterSpacing: 0.5,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            value,
            style: TextStyle(
              color: valueColor,
              fontSize: 16,
              fontWeight: FontWeight.w800,
            ),
          ),
        ],
      ),
    );
  }

  // ========== Calendar Section ==========
  Widget _buildCalendarSection(BuildContext context) {
    final theme = Theme.of(context);
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    final monthLabel = '${months[_displayedMonth.month - 1]} ${_displayedMonth.year}';
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);

    // Calculate calendar grid
    final firstDayOfMonth = DateTime(_displayedMonth.year, _displayedMonth.month, 1);
    final lastDayOfMonth = DateTime(_displayedMonth.year, _displayedMonth.month + 1, 0);
    final startWeekday = firstDayOfMonth.weekday % 7; // Sunday = 0

    final totalCells = startWeekday + lastDayOfMonth.day;
    final totalRows = (totalCells / 7).ceil();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Month Navigation
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              monthLabel,
              style: TextStyle(
                color: theme.textTheme.bodyLarge?.color,
                fontSize: 16,
                fontWeight: FontWeight.w800,
              ),
            ),
            Row(
              children: [
                GestureDetector(
                  onTap: _previousMonth,
                  child: Container(
                    padding: const EdgeInsets.all(6),
                    decoration: BoxDecoration(
                      color: theme.colorScheme.surface,
                      shape: BoxShape.circle,
                    ),
                    child: Icon(Icons.chevron_left, size: 20, color: theme.textTheme.bodyMedium?.color),
                  ),
                ),
                const SizedBox(width: 8),
                GestureDetector(
                  onTap: _nextMonth,
                  child: Container(
                    padding: const EdgeInsets.all(6),
                    decoration: BoxDecoration(
                      color: theme.colorScheme.surface,
                      shape: BoxShape.circle,
                    ),
                    child: Icon(Icons.chevron_right, size: 20, color: theme.textTheme.bodyMedium?.color),
                  ),
                ),
              ],
            ),
          ],
        ),
        const SizedBox(height: 16),

        // Day of Week Headers
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: ['S', 'M', 'T', 'W', 'T', 'F', 'S']
              .map((d) => SizedBox(
                    width: 40,
                    child: Center(
                      child: Text(
                        d,
                        style: TextStyle(
                          color: theme.textTheme.bodyMedium?.color,
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                  ))
              .toList(),
        ),
        const SizedBox(height: 8),

        // Calendar Grid
        ...List.generate(totalRows, (row) {
          return Padding(
            padding: const EdgeInsets.only(bottom: 6),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: List.generate(7, (col) {
                final cellIndex = row * 7 + col;
                final dayNum = cellIndex - startWeekday + 1;

                if (dayNum < 1 || dayNum > lastDayOfMonth.day) {
                  return const SizedBox(width: 40, height: 40);
                }

                final cellDate = DateTime(_displayedMonth.year, _displayedMonth.month, dayNum);
                final isToday = cellDate == today;
                final isFuture = cellDate.isAfter(today);
                final isTaken = _takenDates.contains(cellDate);
                final isMissed = _missedDates.contains(cellDate);

                Color bgColor;
                Color textColor;
                Widget? indicator;

                if (isToday) {
                  bgColor = AppTheme.primaryBlue;
                  textColor = Colors.white;
                } else if (isTaken) {
                  bgColor = AppTheme.primaryBlue.withOpacity(0.15);
                  textColor = AppTheme.primaryBlue;
                } else if (isMissed) {
                  bgColor = const Color(0xFFDC2626).withOpacity(0.12);
                  textColor = const Color(0xFFDC2626);
                  indicator = Positioned(
                    bottom: 4,
                    child: Container(
                      width: 5,
                      height: 5,
                      decoration: const BoxDecoration(
                        color: Color(0xFFDC2626),
                        shape: BoxShape.circle,
                      ),
                    ),
                  );
                } else if (isFuture) {
                  bgColor = Colors.transparent;
                  textColor = (theme.textTheme.bodyMedium?.color ?? Colors.grey).withOpacity(0.35);
                } else {
                  bgColor = Colors.transparent;
                  textColor = (theme.textTheme.bodyMedium?.color ?? Colors.grey).withOpacity(0.6);
                }

                return SizedBox(
                  width: 40,
                  height: 40,
                  child: Stack(
                    alignment: Alignment.center,
                    children: [
                      Container(
                        width: 36,
                        height: 36,
                        decoration: BoxDecoration(
                          color: bgColor,
                          shape: BoxShape.circle,
                        ),
                        alignment: Alignment.center,
                        child: Text(
                          '$dayNum',
                          style: TextStyle(
                            color: textColor,
                            fontSize: 13,
                            fontWeight: isToday || isTaken ? FontWeight.w700 : FontWeight.w500,
                          ),
                        ),
                      ),
                      ?indicator,
                    ],
                  ),
                );
              }),
            ),
          );
        }),

        const SizedBox(height: 12),

        // Legend
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            _buildLegendItem(context, AppTheme.primaryBlue.withOpacity(0.15), 'Taken'),
            const SizedBox(width: 20),
            _buildLegendItem(context, const Color(0xFFDC2626).withOpacity(0.12), 'Missed'),
            const SizedBox(width: 20),
            _buildLegendItem(context, AppTheme.primaryBlue, 'Today/Upcoming'),
          ],
        ),
      ],
    );
  }

  Widget _buildLegendItem(BuildContext context, Color color, String label) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 10,
          height: 10,
          decoration: BoxDecoration(
            color: color,
            shape: BoxShape.circle,
          ),
        ),
        const SizedBox(width: 4),
        Text(
          label,
          style: TextStyle(
            color: Theme.of(context).textTheme.bodyMedium?.color,
            fontSize: 10,
            fontWeight: FontWeight.w600,
          ),
        ),
      ],
    );
  }

  // ========== Missed Doses Section ==========
  Widget _buildMissedDosesSection(BuildContext context) {
    final theme = Theme.of(context);
    final missed = _missedEntries;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Missed Doses Details',
          style: TextStyle(
            color: theme.textTheme.bodyLarge?.color,
            fontSize: 18,
            fontWeight: FontWeight.w800,
          ),
        ),
        const SizedBox(height: 16),
        if (missed.isEmpty)
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: theme.colorScheme.surface,
              borderRadius: BorderRadius.circular(16),
            ),
            child: Row(
              children: [
                Icon(Icons.check_circle, color: const Color(0xFF16A34A), size: 24),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    'No missed doses! Keep up the great work.',
                    style: TextStyle(
                      color: theme.textTheme.bodyLarge?.color,
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
              ],
            ),
          )
        else
          ...missed.map((entry) {
            final date = entry['date'] as DateTime;
            final reasonFiled = (entry['reasonFiled'] ?? false) == true;
            final dateStr = _formatDate(date);
            final time = (entry['time'] ?? '08:00 AM').toString();

            return Padding(
              padding: const EdgeInsets.only(bottom: 14),
              child: Container(
                decoration: BoxDecoration(
                  color: theme.colorScheme.surface,
                  borderRadius: BorderRadius.circular(16),
                ),
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            dateStr,
                            style: TextStyle(
                              color: const Color(0xFFDC2626),
                              fontSize: 14,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'Scheduled: $time',
                            style: TextStyle(
                              color: theme.textTheme.bodyMedium?.color,
                              fontSize: 12,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ],
                      ),
                    ),
                    if (reasonFiled)
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                        decoration: BoxDecoration(
                          color: AppTheme.primaryBlue.withOpacity(0.08),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Text(
                          'Reason Filed',
                          style: TextStyle(
                            color: AppTheme.primaryBlue,
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      )
                    else
                      OutlinedButton(
                        onPressed: () {
                          _showReportReasonDialog(context, entry);
                        },
                        style: OutlinedButton.styleFrom(
                          foregroundColor: AppTheme.primaryBlue,
                          side: BorderSide(color: AppTheme.primaryBlue, width: 1.5),
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
                          minimumSize: Size.zero,
                          tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                        ),
                        child: const Text(
                          'Report Reason',
                          style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700),
                        ),
                      ),
                  ],
                ),
              ),
            );
          }),
      ],
    );
  }

  void _showReportReasonDialog(BuildContext context, Map<String, dynamic> entry) {
    final controller = TextEditingController();

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: Text(
          'Report Reason',
          style: TextStyle(
            color: Theme.of(context).textTheme.bodyLarge?.color,
            fontWeight: FontWeight.w800,
          ),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Why did you miss your dose on ${_formatDate(entry['date'] as DateTime)}?',
              style: TextStyle(
                color: Theme.of(context).textTheme.bodyMedium?.color,
                fontSize: 13,
              ),
            ),
            const SizedBox(height: 16),
            TextField(
              controller: controller,
              maxLines: 3,
              decoration: InputDecoration(
                hintText: 'Enter your reason...',
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text('Cancel', style: TextStyle(color: Theme.of(context).textTheme.bodyMedium?.color)),
          ),
          ElevatedButton(
            onPressed: () {
              setState(() {
                entry['reasonFiled'] = true;
              });
              Navigator.pop(ctx);
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Reason submitted successfully.'),
                  backgroundColor: Color(0xFF16A34A),
                ),
              );
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: AppTheme.primaryBlue,
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
            child: const Text('Submit'),
          ),
        ],
      ),
    );
  }

  String _formatDate(DateTime date) {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return '${months[date.month - 1]} ${date.day}, ${date.year}';
  }
}

// ========== Custom Painter for Adherence Ring ==========
class _AdherenceRingPainter extends CustomPainter {
  final double progress;
  final Color trackColor;
  final Color progressColor;

  _AdherenceRingPainter({
    required this.progress,
    required this.trackColor,
    required this.progressColor,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = min(size.width, size.height) / 2 - 6;

    // Track
    final trackPaint = Paint()
      ..color = trackColor
      ..style = PaintingStyle.stroke
      ..strokeWidth = 8
      ..strokeCap = StrokeCap.round;
    canvas.drawCircle(center, radius, trackPaint);

    // Progress arc
    final progressPaint = Paint()
      ..color = progressColor
      ..style = PaintingStyle.stroke
      ..strokeWidth = 8
      ..strokeCap = StrokeCap.round;

    final sweepAngle = 2 * pi * progress;
    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius),
      -pi / 2,
      sweepAngle,
      false,
      progressPaint,
    );
  }

  @override
  bool shouldRepaint(covariant _AdherenceRingPainter oldDelegate) {
    return oldDelegate.progress != progress;
  }
}
