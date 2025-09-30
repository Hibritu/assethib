// In lib/services/auth_service.dart
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/user.dart';
import '../config.dart';
import 'dart:io' show Platform;
import 'package:flutter/foundation.dart' show kIsWeb, kDebugMode;
class AuthService {
 static String get _baseUrl {
  if (kIsWeb) {
    // Use your LAN IP so web can reach backend
     return 'http://localhost:5007/api/auth';
  } else {
    // Mobile or desktop
     return '${AppConfig.apiBaseUrl}/auth';
  }
}

  static const String _tokenKey = 'auth_token';
  static const String _userKey = 'user_data';
  
  final FlutterSecureStorage _secureStorage;
  final SharedPreferences _prefs;
  UserModel? _currentUser;
  String? _token;

  AuthService(this._prefs) : _secureStorage = const FlutterSecureStorage();

  // Getters
  bool get isAuthenticated => _token != null;
  UserModel? get currentUser => _currentUser;
  String? get token => _token;

  // Initialize
  Future<void> init() async {
    try {
      _token = await _secureStorage.read(key: _tokenKey);
      final userJson = await _secureStorage.read(key: _userKey);
      if (userJson != null) {
        _currentUser = UserModel.fromJsonString(userJson);
      }
    } catch (e) {
      await _clearAuthData();
      rethrow;
    }
  }

Future<Map<String, dynamic>> register({
  required String email,
  required String password,
  required String firstName,
  required String lastName,
  String? phone,
}) async {
  print('Registering user: $email');
  try {
    final url = '$_baseUrl/register';
    print('Making request to: $url');
    print('Request data: ${jsonEncode({
      'email': email,
      'password': '[HIDDEN]', // Don't log actual password
      'firstName': firstName,
      'lastName': lastName,
      'phone': phone,
    })}');
    
    final response = await http.post(
      Uri.parse(url),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'email': email,
        'password': password,
        'firstName': firstName,
        'lastName': lastName,
        'phone': phone,
      }),
    );

    print('Response status: ${response.statusCode}');
    print('Response body: ${response.body}');
    
    final responseData = _handleResponse(response);
    return {
      'success': true,
      'needsVerification': true,
      'userId': responseData['userId'],
      'email': responseData['email'],
    };
  } catch (e) {
    print('Error during registration: $e');
    return {'success': false, 'message': e.toString()};
  }
}
  

  // Verify OTP
  Future<Map<String, dynamic>> verifyOtp(String email, String otp) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl/verify-otp'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'email': email,
          'otp': otp,
        }),
      );

      final responseData = _handleResponse(response);
      await _handleSuccessfulAuth(responseData['token'], responseData['user']);
      return {
        'success': true,
        'message': 'Verification successful',
      };
    } catch (e) {
      return {
        'success': false,
        'message': e.toString(),
      };
    }
  }

  // Login
  Future<Map<String, dynamic>> login(String email, String password) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl/login'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'email': email,
          'password': password,
        }),
      );

      final responseData = _handleResponse(response);
      await _handleSuccessfulAuth(responseData['token'], responseData['user']);
      return {
        'success': true,
        'message': 'Login successful',
      };
    } catch (e) {
      return {
        'success': false,
        'message': e.toString(),
      };
    }
  }

  // Forgot Password
  Future<Map<String, dynamic>> forgotPassword(String email) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl/forgot-password'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'email': email}),
      );

      _handleResponse(response);
      return {
        'success': true,
        'message': 'Password reset link sent to your email',
      };
    } catch (e) {
      return {
        'success': false,
        'message': e.toString(),
      };
    }
  }

  // Reset Password
  Future<Map<String, dynamic>> resetPassword(String token, String newPassword) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl/reset-password'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'token': token,
          'newPassword': newPassword,
        }),
      );

      _handleResponse(response);
      return {
        'success': true,
        'message': 'Password reset successful',
      };
    } catch (e) {
      return {
        'success': false,
        'message': e.toString(),
      };
    }
  }

  // Logout
  Future<void> logout() async {
    await _clearAuthData();
  }

  // Helper methods
  Map<String, dynamic> _handleResponse(http.Response response) {
    final responseData = jsonDecode(response.body);
    if (response.statusCode >= 400) {
      throw Exception(responseData['message'] ?? 'Something went wrong');
    }
    return responseData;
  }

  Future<void> _handleSuccessfulAuth(String token, Map<String, dynamic> userData) async {
    _token = token;
    _currentUser = UserModel.fromJson(userData);
    await _secureStorage.write(key: _tokenKey, value: token);
    await _secureStorage.write(key: _userKey, value: _currentUser?.toJsonString());
  }

  Future<void> _clearAuthData() async {
    _token = null;
    _currentUser = null;
    await Future.wait([
      _secureStorage.delete(key: _tokenKey),
      _secureStorage.delete(key: _userKey),
    ]);
  }
}