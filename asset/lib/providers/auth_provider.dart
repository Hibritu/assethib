import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import '../models/user.dart';
import '../services/auth_service.dart';

class AuthProvider with ChangeNotifier {
  final AuthService _authService;
  UserModel? _user;
  bool _isLoading = false;
  String? _error;
  ThemeMode _themeMode = ThemeMode.system;

  AuthProvider(this._authService);

  // Getters
  UserModel? get user => _user;
  bool get isAuthenticated => _user != null;
  bool get isLoading => _isLoading;
  String? get error => _error;
  ThemeMode get themeMode => _themeMode;
  String? get token => _authService.token;
  
  // Role-based getters
  bool get isAdmin => _user?.role == UserModel.roleAdmin;
  bool get isUser => _user?.role == UserModel.roleUser;

  // Initialize
  Future<void> initialize() async {
    _setLoading(true);
    try {
      await _authService.init();
      _user = _authService.currentUser;
      _error = null;
    } catch (e) {
      _error = e.toString();
      rethrow;
    } finally {
      _setLoading(false);
    }
  }

  // Register
  Future<Map<String, dynamic>> register({
    required String email,
    required String password,
    required String firstName,
    required String lastName,
    String? phone,
  }) async {
    _setLoading(true);
    try {
      final result = await _authService.register(
        email: email,
        password: password,
        firstName: firstName,
        lastName: lastName,
        phone: phone,
      );
      _error = null;
      return result;
    } catch (e) {
      _error = e.toString();
      return {'success': false, 'message': e.toString()};
    } finally {
      _setLoading(false);
    }
  }

  // Verify OTP
  Future<Map<String, dynamic>> verifyOtp(String email, String otp) async {
    _setLoading(true);
    try {
      final result = await _authService.verifyOtp(email, otp);
      if (result['success'] == true) {
        _user = _authService.currentUser;
      }
      _error = result['message'] as String?;
      return result;
    } catch (e) {
      _error = e.toString();
      return {'success': false, 'message': e.toString()};
    } finally {
      _setLoading(false);
    }
  }

  // Login
  Future<Map<String, dynamic>> login(String email, String password) async {
    _setLoading(true);
    try {
      final result = await _authService.login(email, password);
      if (result['success'] == true) {
        _user = _authService.currentUser;
      }
      _error = result['message'] as String?;
      return result;
    } catch (e) {
      _error = e.toString();
      return {'success': false, 'message': e.toString()};
    } finally {
      _setLoading(false);
    }
  }

  // Forgot Password
  Future<Map<String, dynamic>> forgotPassword(String email) async {
    _setLoading(true);
    try {
      final result = await _authService.forgotPassword(email);
      _error = result['message'] as String?;
      return result;
    } catch (e) {
      _error = e.toString();
      return {'success': false, 'message': e.toString()};
    } finally {
      _setLoading(false);
    }
  }

  // Reset Password
  Future<Map<String, dynamic>> resetPassword(String token, String newPassword) async {
    _setLoading(true);
    try {
      final result = await _authService.resetPassword(token, newPassword);
      _error = result['message'] as String?;
      return result;
    } catch (e) {
      _error = e.toString();
      return {'success': false, 'message': e.toString()};
    } finally {
      _setLoading(false);
    }
  }

  // Logout
  Future<void> logout() async {
    await _authService.logout();
    _user = null;
    _error = null;
    notifyListeners();
  }

  // Toggle Theme
  void toggleTheme() {
    _themeMode = _themeMode == ThemeMode.light ? ThemeMode.dark : ThemeMode.light;
    notifyListeners();
  }

  // Clear error
  void clearError() {
    _error = null;
    notifyListeners();
  }

  // Helper method to set loading state
  void _setLoading(bool value) {
    _isLoading = value;
    notifyListeners();
  }
}