// In lib/models/user.dart
import 'dart:convert';

class UserModel {
  static const String roleUser = 'user';
  static const String roleAdmin = 'admin';

  final String id;
  final String email;
  final String firstName;
  final String lastName;
  final String? phone;
  final String role;
  final bool isVerified;

  UserModel({
    required this.id,
    required this.email,
    required this.firstName,
    required this.lastName,
    this.phone,
    String? role,
    this.isVerified = false,
  }) : role = (role == roleAdmin) ? roleAdmin : roleUser;

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['id']?.toString() ?? '',
      email: json['email']?.toString() ?? '',
      firstName: (json['first_name'] ?? json['firstName'])?.toString() ?? '',
      lastName: (json['last_name'] ?? json['lastName'])?.toString() ?? '',
      phone: json['phone']?.toString(),
      role: json['role']?.toString(),
      isVerified: json['is_verified'] ?? json['isVerified'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'email': email,
      'first_name': firstName,
      'last_name': lastName,
      if (phone != null) 'phone': phone,
      'role': role,
      'is_verified': isVerified,
    };
  }

  String toJsonString() {
    return jsonEncode(toJson());
  }

  factory UserModel.fromJsonString(String jsonString) {
    final json = jsonDecode(jsonString);
    return UserModel.fromJson(json);
  }

  @override
  String toString() => 'UserModel(${toJson()})';
}