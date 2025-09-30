// In lib/providers/auth_state.dart
import 'package:flutter/material.dart';
import 'package:asset/services/auth_service.dart';
import '../models/user.dart';
import 'package:shared_preferences/shared_preferences.dart';

enum AuthStatus {
  uninitialized,
  authenticated,
  unauthenticated,
  needsVerification,
  loading,
  error,
}

class AuthState extends ChangeNotifier {
  late final AuthService _authService;
  AuthStatus _status = AuthStatus.uninitialized;
  String? _errorMessage;
  UserModel? _currentUser;
  String? _verificationEmail;

  // Initialize auth service with SharedPreferences
  Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    _authService = AuthService(prefs);
  }

  // Getters
  AuthStatus get status => _status;
  bool get isAuthenticated => _status == AuthStatus.authenticated;
  bool get isVerificationRequired => _status == AuthStatus.needsVerification;
  bool get isLoading => _status == AuthStatus.loading;
  String? get errorMessage => _errorMessage;
  UserModel? get currentUser => _currentUser;
  String? get verificationEmail => _verificationEmail;

  // Initialize auth state
  Future<void> initialize() async {
    await init();
    try {
      await _authService.init();
      if (_authService.isAuthenticated) {
        _currentUser = _authService.currentUser;
        _status = AuthStatus.authenticated;
      } else {
        _status = AuthStatus.unauthenticated;
      }
    } catch (e) {
      _status = AuthStatus.error;
      _errorMessage = 'Failed to initialize authentication';
    }
    notifyListeners();
  }

  // Login with email and password
  Future<void> login(String email, String password) async {
    try {
      _status = AuthStatus.loading;
      _errorMessage = null;
      notifyListeners();

      final response = await _authService.login(email, password);
      
      if (response['needsVerification'] == true) {
        _verificationEmail = email;
        _status = AuthStatus.needsVerification;
      } else if (response['success'] == true) {
        _currentUser = _authService.currentUser;
        _status = AuthStatus.authenticated;
      } else {
        _status = AuthStatus.error;
        _errorMessage = response['message'] ?? 'Login failed';
      }
    } catch (e) {                      
      _status = AuthStatus.error;
      _errorMessage = e.toString().replaceAll('Exception: ', '');
    }
    notifyListeners();
  }

  // Register new user
  Future<void> register({
    required String email,
    required String password,
    required String firstName,
    required String lastName,
    String? phone,
  }) async {
    try {
      _status = AuthStatus.loading;
      _errorMessage = null;
      notifyListeners();

      final response = await _authService.register(
        email: email,
        password: password,
        firstName: firstName,
        lastName: lastName,
        phone: phone,
      );
      
      if (response['needsVerification'] == true) {
        _verificationEmail = email;
        _status = AuthStatus.needsVerification;
      } else if (response['success'] == true) {
        _currentUser = _authService.currentUser;
        _status = AuthStatus.authenticated;
      } else {
        _status = AuthStatus.error;
        _errorMessage = response['message'] ?? 'Registration failed';
      }
    } catch (e) {
      _status = AuthStatus.error;
      _errorMessage = e.toString().replaceAll('Exception: ', '');
    }
    notifyListeners();
  }

  // Verify OTP
  Future<void> verifyOtp(String email, String otp) async {
    try {
      _status = AuthStatus.loading;
      _errorMessage = null;
      notifyListeners();

      final response = await _authService.verifyOtp(email, otp);
      
      if (response['success'] == true) {
        _currentUser = _authService.currentUser;
        _status = AuthStatus.authenticated;
      } else {
        _status = AuthStatus.error;
        _errorMessage = response['message'] ?? 'Verification failed';
      }
    } catch (e) {
      _status = AuthStatus.error;
      _errorMessage = e.toString().replaceAll('Exception: ', '');
    }
    notifyListeners();
  }

  // Resend OTP
  Future<void> resendOtp(String email) async {
    try {
      _status = AuthStatus.loading;
      _errorMessage = null;
      notifyListeners();

      final response = await _authService.forgotPassword(email);
      
      if (response['success'] == true) {
        _verificationEmail = email;
        _status = AuthStatus.needsVerification;
      } else {
        _status = AuthStatus.error;
        _errorMessage = response['message'] ?? 'Failed to resend OTP';
      }
    } catch (e) {
      _status = AuthStatus.error;
      _errorMessage = e.toString().replaceAll('Exception: ', '');
    }
    notifyListeners();
  }

  // Forgot Password
  Future<void> forgotPassword(String email) async {
    try {
      _status = AuthStatus.loading;
      _errorMessage = null;
      notifyListeners();

      final response = await _authService.forgotPassword(email);
      
      if (response['success'] == true) {
        _verificationEmail = email;
        _status = AuthStatus.needsVerification;
      } else {
        _status = AuthStatus.error;
        _errorMessage = response['message'] ?? 'Failed to send password reset email';
      }
    } catch (e) {
      _status = AuthStatus.error;
      _errorMessage = e.toString().replaceAll('Exception: ', '');
    }
    notifyListeners();
  }

  // Reset Password
  Future<void> resetPassword(String token, String newPassword) async {
    try {
      _status = AuthStatus.loading;
      _errorMessage = null;
      notifyListeners();

      final response = await _authService.resetPassword(token, newPassword);
      
      if (response['success'] == true) {
        _status = AuthStatus.unauthenticated;
      } else {
        _status = AuthStatus.error;
        _errorMessage = response['message'] ?? 'Failed to reset password';
      }
    } catch (e) {
      _status = AuthStatus.error;
      _errorMessage = e.toString().replaceAll('Exception: ', '');
    }
    notifyListeners();
  }

  // Logout
  Future<void> logout() async {
    await _authService.logout();
    _status = AuthStatus.unauthenticated;
    _currentUser = null;
    _verificationEmail = null;
    _errorMessage = null;
    notifyListeners();
  }

  // Clear error
  void clearError() {
    if (_status == AuthStatus.error) {
      _status = AuthStatus.unauthenticated;
      _errorMessage = null;
      notifyListeners();
    }
  }
}