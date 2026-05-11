// default_health_screen.dart
// Shown when a patient is NOT matched to a TB DOTS or Prenatal program,
// or when the matched profile does not belong to this user.

import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../utils/theme.dart';
import '../viewmodels/auth_viewmodel.dart';
import 'health_helpers.dart';
import 'health_shared_widgets.dart';

class DefaultHealthScreen extends StatelessWidget {
  final Map<String, dynamic>? patientProfile;
  final Map<String, dynamic>? nextAppointment;

  const DefaultHealthScreen({
    Key? key,
    required this.patientProfile,
    required this.nextAppointment,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final authViewModel = Provider.of<AuthViewModel>(context, listen: false);
    final userName = (authViewModel.userData?['firstName'] ?? authViewModel.userData?['name'] ?? 'User').toString();

    final bp = (patientProfile?['bp'] ?? patientProfile?['bloodPressure'] ?? '---/--').toString();
    final weight = (patientProfile?['weight'] ?? '--').toString();
    final pulse = (patientProfile?['pulseRate'] ?? patientProfile?['heartRate'] ?? '--').toString();

    final consultations = asListOfMap(patientProfile?['consultations'] ?? patientProfile?['visitHistory'] ?? []);
    final prescriptions = asListOfMap(patientProfile?['prescriptions'] ?? patientProfile?['activeMedications'] ?? []);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _buildVitalsSection(context, bp, weight, pulse),
        const SizedBox(height: 28),
        _buildAppointmentsSection(context),
        const SizedBox(height: 28),
        _buildConsultationsSection(context, consultations),
        const SizedBox(height: 28),
        _buildPrescriptionsSection(context, prescriptions),
        const SizedBox(height: 28),
        _buildDailyRemindersCard(context, userName),
        const SizedBox(height: 20),
      ],
    );
  }

  // ── Vitals Section ───────────────────────────────────────────────────────────

  Widget _buildVitalsSection(BuildContext context, String bp, String weight, String pulse) {
    return Container(
      decoration: BoxDecoration(
        gradient: AppTheme.primaryGradient,
        borderRadius: BorderRadius.circular(20),
      ),
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          _buildVitalRow(context, icon: Icons.monitor_heart_outlined, label: 'Blood Pressure', value: bp, unit: 'mmHg', status: _getBpStatus(bp), statusColor: _getBpStatusColor(bp)),
          Divider(color: Colors.white.withOpacity(0.15), height: 24),
          _buildVitalRow(context, icon: Icons.monitor_weight_outlined, label: 'Current Weight', value: weight, unit: 'kg', status: 'Okay', statusColor: const Color(0xFF34D399)),
          Divider(color: Colors.white.withOpacity(0.15), height: 24),
          _buildVitalRow(context, icon: Icons.favorite_border, label: 'Pulse Rate', value: pulse, unit: 'bpm', status: 'Resting', statusColor: const Color(0xFFA78BFA)),
        ],
      ),
    );
  }

  String _getBpStatus(String bp) {
    if (bp.contains('/')) {
      final systolic = int.tryParse(bp.split('/')[0].trim());
      if (systolic != null) {
        if (systolic < 120) return 'Normal';
        if (systolic < 140) return 'Elevated';
        return 'High';
      }
    }
    return 'Normal';
  }

  Color _getBpStatusColor(String bp) {
    final s = _getBpStatus(bp);
    if (s == 'Normal') return const Color(0xFF34D399);
    if (s == 'Elevated') return const Color(0xFFF59E0B);
    return const Color(0xFFEF4444);
  }

  Widget _buildVitalRow(
    BuildContext context, {
    required IconData icon,
    required String label,
    required String value,
    required String unit,
    required String status,
    required Color statusColor,
  }) {
    return Row(
      children: [
        Container(
          width: 42,
          height: 42,
          decoration: BoxDecoration(color: Colors.white.withOpacity(0.15), borderRadius: BorderRadius.circular(12)),
          child: Icon(icon, color: Colors.white, size: 22),
        ),
        const SizedBox(width: 14),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Text(label, style: TextStyle(color: Colors.white.withOpacity(0.7), fontSize: 11, fontWeight: FontWeight.w600)),
                  const Spacer(),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                    decoration: BoxDecoration(color: statusColor.withOpacity(0.2), borderRadius: BorderRadius.circular(10)),
                    child: Text(status, style: TextStyle(color: statusColor, fontSize: 10, fontWeight: FontWeight.w700)),
                  ),
                ],
              ),
              const SizedBox(height: 4),
              Row(
                crossAxisAlignment: CrossAxisAlignment.baseline,
                textBaseline: TextBaseline.alphabetic,
                children: [
                  Text(value, style: const TextStyle(color: Colors.white, fontSize: 28, fontWeight: FontWeight.w800)),
                  const SizedBox(width: 4),
                  Text(unit, style: TextStyle(color: Colors.white.withOpacity(0.6), fontSize: 12, fontWeight: FontWeight.w600)),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }

  // ── Appointments Section ─────────────────────────────────────────────────────

  Widget _buildAppointmentsSection(BuildContext context) {
    final theme = Theme.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Upcoming Appointments', style: TextStyle(color: theme.textTheme.bodyLarge?.color, fontSize: 18, fontWeight: FontWeight.w800)),
            Text('View All', style: TextStyle(color: AppTheme.primaryBlue, fontSize: 12, fontWeight: FontWeight.w700)),
          ],
        ),
        const SizedBox(height: 14),
        if (nextAppointment == null)
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(color: theme.colorScheme.surface, borderRadius: BorderRadius.circular(16)),
            child: Row(
              children: [
                Icon(Icons.event_available, color: AppTheme.primaryBlue.withOpacity(0.5), size: 28),
                const SizedBox(width: 14),
                Expanded(child: Text('No upcoming appointments scheduled', style: TextStyle(color: theme.textTheme.bodyMedium?.color, fontSize: 13, fontWeight: FontWeight.w600))),
              ],
            ),
          )
        else
          _buildAppointmentCard(context, nextAppointment!),
      ],
    );
  }

  Widget _buildAppointmentCard(BuildContext context, Map<String, dynamic> appointment) {
    final theme = Theme.of(context);
    final dateStr = (appointment['date'] ?? '').toString();
    final parsed = DateTime.tryParse(dateStr);
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    final dayNum = parsed?.day.toString().padLeft(2, '0') ?? '--';
    final monthLabel = parsed != null ? months[parsed.month - 1] : '---';
    final title = (appointment['title'] ?? appointment['type'] ?? 'General Checkup').toString();
    final location = (appointment['location'] ?? 'Brgy. Health Center').toString();
    final time = (appointment['timeSlot'] ?? appointment['time'] ?? 'TBA').toString();

    return Container(
      decoration: BoxDecoration(color: theme.colorScheme.surface, borderRadius: BorderRadius.circular(16)),
      padding: const EdgeInsets.all(14),
      child: Row(
        children: [
          Container(
            width: 52,
            height: 58,
            decoration: BoxDecoration(color: AppTheme.primaryBlue.withOpacity(0.1), borderRadius: BorderRadius.circular(14)),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(dayNum, style: TextStyle(color: AppTheme.primaryBlue, fontSize: 20, fontWeight: FontWeight.w800)),
                Text(monthLabel, style: TextStyle(color: AppTheme.primaryBlue, fontSize: 10, fontWeight: FontWeight.w700)),
              ],
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: TextStyle(color: theme.textTheme.bodyLarge?.color, fontSize: 14, fontWeight: FontWeight.w700)),
                const SizedBox(height: 4),
                Text(location, style: TextStyle(color: theme.textTheme.bodyMedium?.color, fontSize: 11, fontWeight: FontWeight.w500)),
                const SizedBox(height: 2),
                Text(time, style: TextStyle(color: theme.textTheme.bodyMedium?.color, fontSize: 11, fontWeight: FontWeight.w500)),
              ],
            ),
          ),
          Icon(Icons.chevron_right, color: theme.textTheme.bodyMedium?.color, size: 22),
        ],
      ),
    );
  }

  // ── Consultations Section ────────────────────────────────────────────────────

  Widget _buildConsultationsSection(BuildContext context, List<Map<String, dynamic>> consultations) {
    final theme = Theme.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Recent Consultations', style: TextStyle(color: theme.textTheme.bodyLarge?.color, fontSize: 18, fontWeight: FontWeight.w800)),
            Text('Full History', style: TextStyle(color: AppTheme.primaryBlue, fontSize: 12, fontWeight: FontWeight.w700)),
          ],
        ),
        const SizedBox(height: 14),
        if (consultations.isEmpty)
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(color: theme.colorScheme.surface, borderRadius: BorderRadius.circular(16)),
            child: Row(
              children: [
                Icon(Icons.medical_information_outlined, color: AppTheme.primaryBlue.withOpacity(0.5), size: 28),
                const SizedBox(width: 14),
                Expanded(child: Text('No consultation records yet', style: TextStyle(color: theme.textTheme.bodyMedium?.color, fontSize: 13, fontWeight: FontWeight.w600))),
              ],
            ),
          )
        else
          ...consultations.take(3).map((c) {
            final title = (c['title'] ?? c['diagnosis'] ?? 'Consultation').toString();
            final date = formatDate(c['date']) ?? 'Unknown date';
            final notes = (c['notes'] ?? '').toString();
            return Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: buildTransactionCard(
                context,
                title: title,
                dateStr: date,
                subtitle: notes.isNotEmpty ? notes : 'Tap more info to see the full record',
                details: {
                  'Date': date,
                  'Chief Complaint': (c['chiefComplaint'] ?? c['title'] ?? 'N/A').toString(),
                  'Diagnosis': (c['diagnosis'] ?? 'N/A').toString(),
                  'Treatment': (c['treatment'] ?? 'N/A').toString(),
                  'Notes': (c['notes'] ?? 'N/A').toString(),
                  'Blood Pressure': (c['bloodPressure'] ?? 'N/A').toString(),
                  'Temperature': (c['temperature'] ?? 'N/A').toString(),
                  'Weight': (c['weight'] ?? 'N/A').toString(),
                  'FHR': (c['fetalHeartRate'] ?? 'N/A').toString(),
                },
              ),
            );
          }),
      ],
    );
  }

  // ── Prescriptions Section ────────────────────────────────────────────────────

  Widget _buildPrescriptionsSection(BuildContext context, List<Map<String, dynamic>> prescriptions) {
    final theme = Theme.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Active Prescriptions', style: TextStyle(color: theme.textTheme.bodyLarge?.color, fontSize: 18, fontWeight: FontWeight.w800)),
            if (prescriptions.isNotEmpty)
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(color: AppTheme.primaryBlue.withOpacity(0.1), borderRadius: BorderRadius.circular(10)),
                child: Text('${prescriptions.length} Items', style: TextStyle(color: AppTheme.primaryBlue, fontSize: 10, fontWeight: FontWeight.w700)),
              ),
          ],
        ),
        const SizedBox(height: 14),
        if (prescriptions.isEmpty)
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(color: theme.colorScheme.surface, borderRadius: BorderRadius.circular(16)),
            child: Row(
              children: [
                Icon(Icons.medication_outlined, color: AppTheme.primaryBlue.withOpacity(0.5), size: 28),
                const SizedBox(width: 14),
                Expanded(child: Text('No active prescriptions', style: TextStyle(color: theme.textTheme.bodyMedium?.color, fontSize: 13, fontWeight: FontWeight.w600))),
              ],
            ),
          )
        else
          ...prescriptions.take(4).map((rx) {
            final name = (rx['name'] ?? rx['medicine'] ?? 'Medication').toString();
            final dosage = (rx['dosage'] ?? '').toString();
            final daysRemaining = rx['daysRemaining'];
            final status = (rx['status'] ?? '').toString();
            String badge = '';
            Color badgeColor = AppTheme.primaryBlue;
            if (daysRemaining is num) {
              badge = '${daysRemaining.toInt()} Days';
              badgeColor = daysRemaining <= 5 ? const Color(0xFFEF4444) : AppTheme.primaryBlue;
            } else if (status.isNotEmpty) {
              badge = status;
            }
            return Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: Container(
                decoration: BoxDecoration(color: theme.colorScheme.surface, borderRadius: BorderRadius.circular(16)),
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(name, style: TextStyle(color: theme.textTheme.bodyLarge?.color, fontSize: 14, fontWeight: FontWeight.w700)),
                          if (dosage.isNotEmpty) ...[
                            const SizedBox(height: 3),
                            Text(dosage, style: TextStyle(color: theme.textTheme.bodyMedium?.color, fontSize: 11, fontWeight: FontWeight.w500)),
                          ],
                        ],
                      ),
                    ),
                    if (badge.isNotEmpty)
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
                        decoration: BoxDecoration(color: badgeColor.withOpacity(0.1), borderRadius: BorderRadius.circular(10)),
                        child: Text(badge, style: TextStyle(color: badgeColor, fontSize: 11, fontWeight: FontWeight.w700)),
                      ),
                  ],
                ),
              ),
            );
          }),
      ],
    );
  }

  // ── Daily Reminders Card ─────────────────────────────────────────────────────

  Widget _buildDailyRemindersCard(BuildContext context, String userName) {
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
            children: const [
              Icon(Icons.notifications_active, color: Colors.white, size: 22),
              SizedBox(width: 10),
              Text('Daily Reminders', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w800)),
            ],
          ),
          const SizedBox(height: 16),
          _buildReminderItem(icon: Icons.water_drop, title: 'Hydration Goal', subtitle: 'Drink at least 8 glasses of water today.', iconColor: const Color(0xFF60A5FA)),
          const SizedBox(height: 12),
          _buildReminderItem(icon: Icons.medication, title: 'Morning Vitamins', subtitle: 'Take your daily vitamins after breakfast.', iconColor: const Color(0xFFFBBF24)),
          const SizedBox(height: 12),
          _buildReminderItem(icon: Icons.directions_walk, title: 'Afternoon Walk', subtitle: '30 minutes of light exercise recommended.', iconColor: const Color(0xFF34D399)),
          const SizedBox(height: 20),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton(
              onPressed: () {
                // TODO: Navigate to reminder settings
              },
              style: OutlinedButton.styleFrom(
                foregroundColor: Colors.white,
                side: BorderSide(color: Colors.white.withOpacity(0.4), width: 1.5),
                padding: const EdgeInsets.symmetric(vertical: 12),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
              child: const Text('CUSTOMIZE ALERTS', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, letterSpacing: 1)),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildReminderItem({required IconData icon, required String title, required String subtitle, required Color iconColor}) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          width: 32,
          height: 32,
          decoration: BoxDecoration(color: Colors.white.withOpacity(0.15), borderRadius: BorderRadius.circular(8)),
          child: Icon(icon, color: iconColor, size: 16),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title, style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w700)),
              const SizedBox(height: 2),
              Text(subtitle, style: TextStyle(color: Colors.white.withOpacity(0.7), fontSize: 11, fontWeight: FontWeight.w500)),
            ],
          ),
        ),
      ],
    );
  }
}
