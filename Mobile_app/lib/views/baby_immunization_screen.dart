// baby_immunization_screen.dart
// Screen shown for patients registered under the Baby/Immunization program.

import 'package:flutter/material.dart';
import '../utils/theme.dart';
import 'health_helpers.dart';

class BabyImmunizationScreen extends StatelessWidget {
  final Map<String, dynamic>? patientProfile;

  const BabyImmunizationScreen({Key? key, required this.patientProfile}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final prenatal = asMap(patientProfile?['prenatalData']);
    final delivery = asMap(prenatal['deliveryData']);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    final babyName = _text(delivery['babyFullName'], fallback: patientProfile?['name']?.toString() ?? 'Baby');
    final dateOfBirth = formatDate(delivery['babyDateOfBirth']) ?? 'TBA';
    final timeOfBirth = _text(delivery['babyTimeOfBirth'], fallback: 'TBA');
    final sex = _text(delivery['babySex'], fallback: 'TBA');
    final placeOfBirth = _text(delivery['babyPlaceOfBirth'], fallback: 'TBA');
    final birthWeight = _text(delivery['babyBirthWeight'], fallback: 'TBA');
    final birthLength = _text(delivery['babyBirthLength'], fallback: 'TBA');
    final deliveryType = _text(delivery['babyDeliveryType'], fallback: 'TBA');
    final birthOutcome = _text(delivery['babyBirthOutcome'], fallback: 'TBA');
    final complications = _text(delivery['babyComplications'], fallback: 'TBA');
    final complicationsNotes = _text(delivery['babyComplicationsNotes']);
    final vitaminK = _text(delivery['babyVitaminK'], fallback: 'TBA');
    final eyeOintment = _text(delivery['babyEyeOintment'], fallback: 'TBA');
    final breastfeeding = _text(delivery['babyBreastfeeding'], fallback: 'TBA');
    final newbornScreening = _text(delivery['babyNewbornScreening'], fallback: 'TBA');
    final bcgGiven = _text(delivery['babyBcgGiven'], fallback: 'TBA');
    final bcgDate = formatDate(delivery['babyBcgDate']) ?? 'TBA';
    final hepBGiven = _text(delivery['babyHepBGiven'], fallback: 'TBA');
    final hepBDate = formatDate(delivery['babyHepBDate']) ?? 'TBA';
    final firstCheckupDate = formatDate(delivery['babyFirstCheckupDate']) ?? 'TBA';
    final assignedWorker = _text(delivery['babyAssignedWorker'], fallback: 'TBA');
    final remarks = _text(delivery['babyRemarks'], fallback: 'No remarks provided');
    final lastVisitDate = formatDate(patientProfile?['lastVisit']) ?? 'TBA';

    final summaryChips = <Widget>[
      _buildInfoBadge(Icons.person, sex, isDark),
      _buildInfoBadge(Icons.calendar_month, dateOfBirth, isDark),
      _buildInfoBadge(Icons.location_on_outlined, placeOfBirth, isDark),
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Align(
          alignment: Alignment.centerRight,
          child: Icon(Icons.download, color: isDark ? Colors.white : AppTheme.primaryDark),
        ),
        const SizedBox(height: 20),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.surface,
            borderRadius: BorderRadius.circular(20),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.05),
                blurRadius: 10,
                offset: const Offset(0, 4),
              )
            ],
          ),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 80,
                height: 80,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: const Color(0xFF059669).withOpacity(0.12),
                ),
                child: Icon(Icons.child_care, color: const Color(0xFF059669), size: 40),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      babyName,
                      style: TextStyle(
                        color: Theme.of(context).textTheme.displayLarge?.color,
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                        height: 1.2,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: const Color(0xFF059669).withOpacity(0.12),
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        'CHILD CARE',
                        style: TextStyle(
                          color: const Color(0xFF059669),
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: summaryChips,
                    ),
                    const SizedBox(height: 12),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('WEIGHT', style: TextStyle(color: Colors.grey[500], fontSize: 10, fontWeight: FontWeight.bold)),
                            Text(birthWeight, style: TextStyle(color: Theme.of(context).textTheme.bodyLarge?.color, fontWeight: FontWeight.bold)),
                          ],
                        ),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('LENGTH', style: TextStyle(color: Colors.grey[500], fontSize: 10, fontWeight: FontWeight.bold)),
                            Text(birthLength, style: TextStyle(color: Theme.of(context).textTheme.bodyLarge?.color, fontWeight: FontWeight.bold)),
                          ],
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Icon(Icons.calendar_today, size: 12, color: Colors.grey[500]),
                        const SizedBox(width: 4),
                        Text(
                          'Last Checked: $lastVisitDate',
                          style: TextStyle(color: Colors.grey[500], fontSize: 12),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 24),
        _buildSectionTitle('DELIVERY DETAILS', isDark),
        _buildDetailCard(
          context,
          [
            _detailRow('Date of Birth', dateOfBirth),
            _detailRow('Time of Birth', timeOfBirth),
            _detailRow('Sex', sex),
            _detailRow('Place of Birth', placeOfBirth),
            _detailRow('Type of Delivery', deliveryType),
            _detailRow('Birth Outcome', birthOutcome),
            _detailRow('Complications', complications),
            if (complicationsNotes.trim().isNotEmpty) _detailRow('Complications Notes', complicationsNotes),
          ],
        ),
        const SizedBox(height: 20),
        _buildSectionTitle('NEWBORN CARE', isDark),
        _buildDetailCard(
          context,
          [
            _detailRow('Vitamin K', vitaminK),
            _detailRow('Eye Ointment', eyeOintment),
            _detailRow('Breastfeeding', breastfeeding),
            _detailRow('Newborn Screening', newbornScreening),
            _detailRow('BCG Given', bcgGiven),
            _detailRow('BCG Date', bcgDate),
            _detailRow('Hepatitis B Given', hepBGiven),
            _detailRow('Hepatitis B Date', hepBDate),
            _detailRow('First Checkup Date', firstCheckupDate),
            _detailRow('Assigned Worker', assignedWorker),
            _detailRow('Remarks', remarks),
          ],
        ),
        const SizedBox(height: 24),
        _buildSectionTitle('IMMUNIZATION SNAPSHOT', isDark),
        _buildDetailCard(
          context,
          [
            _timelineRow(context, 'BCG', bcgGiven, bcgDate),
            _timelineRow(context, 'Hepatitis B', hepBGiven, hepBDate),
            _timelineRow(context, 'First Checkup', 'Scheduled', firstCheckupDate),
          ],
        ),
        const SizedBox(height: 30),
      ],
    );
  }

  Widget _buildInfoBadge(IconData icon, String text, bool isDark, {Color? color}) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: isDark ? Colors.grey[800] : Colors.grey[200],
        borderRadius: BorderRadius.circular(4),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 12, color: color ?? Colors.grey[600]),
          const SizedBox(width: 4),
          Text(
            text,
            style: TextStyle(
              color: isDark ? Colors.grey[300] : Colors.grey[700],
              fontSize: 12,
              fontWeight: FontWeight.bold,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionTitle(String title, bool isDark) {
    return Padding(
      padding: const EdgeInsets.only(top: 16, bottom: 8),
      child: Text(
        title,
        style: TextStyle(
          color: isDark ? Colors.grey[400] : Colors.grey[600],
          fontSize: 12,
          fontWeight: FontWeight.bold,
          letterSpacing: 1.2,
        ),
      ),
    );
  }

  Widget _buildDetailCard(BuildContext context, List<Widget> children) {
    return Container(
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surface,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.03),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        children: children.asMap().entries.map((entry) {
          final isLast = entry.key == children.length - 1;
          return Column(
            children: [
              Padding(
                padding: const EdgeInsets.all(16),
                child: entry.value,
              ),
              if (!isLast)
                Divider(
                  height: 1,
                  thickness: 1,
                  color: Theme.of(context).brightness == Brightness.dark ? Colors.grey[800] : Colors.grey[200],
                ),
            ],
          );
        }).toList(),
      ),
    );
  }

  Widget _detailRow(String label, String value) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Expanded(
          flex: 4,
          child: Text(
            label,
            style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Color(0xFF64748B)),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          flex: 5,
          child: Text(
            value.isEmpty ? 'TBA' : value,
            textAlign: TextAlign.right,
            style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
          ),
        ),
      ],
    );
  }

  Widget _timelineRow(BuildContext context, String title, String status, String date) {
    final isComplete = status.toLowerCase().trim() == 'yes' || status.toLowerCase().trim() == 'given' || date != 'TBA';
    final accent = isComplete ? const Color(0xFF059669) : const Color(0xFF6B7280);
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title, style: TextStyle(color: Theme.of(context).textTheme.displayLarge?.color, fontSize: 16, fontWeight: FontWeight.bold)),
              const SizedBox(height: 4),
              Text(date, style: TextStyle(color: Colors.grey[600], fontSize: 12)),
            ],
          ),
        ),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
          decoration: BoxDecoration(
            color: accent.withOpacity(0.1),
            borderRadius: BorderRadius.circular(12),
          ),
          child: Text(
            status,
            style: TextStyle(color: accent, fontSize: 10, fontWeight: FontWeight.bold),
          ),
        ),
      ],
    );
  }

  String _text(dynamic value, {String fallback = ''}) {
    final text = value?.toString().trim() ?? '';
    return text.isEmpty || text == 'null' ? fallback : text;
  }
}
