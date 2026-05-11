// health_view.dart
// Root health screen. Loads the patient profile and delegates rendering
// to the correct sub-screen based on the patient's category:
//   • TB DOTS    → TbDotsScreen
//   • Prenatal   → PrenatalScreen
//   • (default)  → OrdinaryPatientScreen

import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/api_service.dart';
import '../viewmodels/auth_viewmodel.dart';
import 'prenatal_screen.dart';
import 'tb_dots_screen.dart';
import 'baby_immunization_screen.dart';

class HealthView extends StatefulWidget {
  const HealthView({Key? key}) : super(key: key);

  @override
  State<HealthView> createState() => _HealthViewState();
}

class _HealthViewState extends State<HealthView> {
  final ApiService _apiService = ApiService();
  Map<String, dynamic>? _patientProfile;
  bool _isLoading = true;

  // ── Category detection ──────────────────────────────────────────────────────

  bool get _isTbDots {
    final category = (_patientProfile?['category'] ?? '').toString().toLowerCase().trim();
    return category == 'tb dots' || category == 'tb-dots' || category == 'tbdots';
  }

  bool get _isPrenatal {
    final category = (_patientProfile?['category'] ?? '').toString().toLowerCase().trim();
    return category == 'prenatal' || category == 'pregnant' || category == 'pregnancy';
  }

  bool get _isPediatric {
    final category = (_patientProfile?['category'] ?? '').toString().toLowerCase().trim();
    return category == 'pediatric' || category == 'baby' || category.contains('immun');
  }

  // ── Lifecycle ───────────────────────────────────────────────────────────────

  @override
  void initState() {
    super.initState();
    _loadHealthProfile();
  }

  Future<void> _loadHealthProfile() async {
    Map<String, dynamic>? profile;
    try {
      final authViewModel = Provider.of<AuthViewModel>(context, listen: false);
      profile = await _apiService.fetchPatientProfileForUser(authViewModel.userData);
    } catch (_) {
      profile = null;
    }

    if (!mounted) return;
    setState(() {
      _patientProfile = profile;
      _isLoading = false;
    });
  }

  Future<void> _refreshHealth() async {
    await _loadHealthProfile();
  }

  // ── Build ────────────────────────────────────────────────────────────────────

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Theme.of(context).scaffoldBackgroundColor,
      body: RefreshIndicator(
        onRefresh: _refreshHealth,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          child: Padding(
            padding: const EdgeInsets.all(20.0),
            child: _isLoading
                ? const Padding(
                    padding: EdgeInsets.only(top: 100),
                    child: Center(child: CircularProgressIndicator()),
                  )
                : _buildActiveScreen(),
          ),
        ),
      ),
    );
  }

  /// Returns the correct sub-screen widget based on the patient's category.
  Widget _buildActiveScreen() {
    if (_isTbDots) {
      return TbDotsScreen(patientProfile: _patientProfile);
    }
    if (_isPrenatal) {
      return PrenatalScreen(patientProfile: _patientProfile);
    }
    if (_isPediatric) {
      return BabyImmunizationScreen(patientProfile: _patientProfile);
    }

    return OrdinaryPatientScreen(patientProfile: _patientProfile);
  }
}