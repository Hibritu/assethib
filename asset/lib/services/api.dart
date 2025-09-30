import 'dart:convert';
import 'dart:io';
import 'package:flutter/foundation.dart'; // for kIsWeb
import 'package:asset/models/rentals_model.dart';
import 'package:asset/models/message.dart';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../models/material_model.dart';
import '../config.dart';

class Api {
  // Use your machine IP for Flutter Web, localhost for mobile
  static final String baseUrl = kIsWeb
      ? "http://10.161.168.230:5007/api/" // replace with your PC LAN IP
      : "http://localhost:5007/api/";

  // Common headers
  static const Map<String, String> headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  static Map<String, String> _withAuth(String? token) {
    if (token != null) {
      return {
        ...headers,
        'Authorization': 'Bearer $token',
      };
    }
    return headers;
  }

  static Future<String?> getToken() async {
    SharedPreferences prefs = await SharedPreferences.getInstance();
    return prefs.getString('token');
  }

  // ================== Material APIs ==================
  static Future<void> createMaterial(Map materialData, String token) async {
    try {
      final url = Uri.parse("${baseUrl}materials");
      final response = await http.post(
        url,
        body: jsonEncode(materialData),
        headers: _withAuth(token),
      );

      if (response.statusCode == 200 || response.statusCode == 201) {
        print("Material created successfully!");
      } else {
        print("Server error: ${response.body}");
      }
    } catch (e) {
      print("Error creating material: $e");
    }
  }

  static Future<List<MaterialModel>> getMaterials() async {
    try {
      final url = Uri.parse("${baseUrl}materials");
      final response = await http.get(url, headers: headers);

      if (response.statusCode == 200) {
        final List<dynamic> materialsJson = jsonDecode(response.body);
        return materialsJson
            .map((item) => MaterialModel.fromJson(item))
            .toList();
      } else {
        throw Exception("Failed to load materials");
      }
    } catch (e) {
      print("Error fetching materials: $e");
      return [];
    }
  }

  static Future<bool> deleteMaterial(String id, String token) async {
    try {
      final url = Uri.parse("${baseUrl}materials/$id");
      final response = await http.delete(
        url,
        headers: _withAuth(token),
      );
      return response.statusCode == 200 || response.statusCode == 201;
    } catch (e) {
      print("Error deleting material: $e");
      return false;
    }
  }
static Future<bool> updateRental(
  String rentalId, 
  String token, 
  Map<String, dynamic> updatedData
) async {
  try {
    final response = await http.put(
      Uri.parse('${baseUrl}rentals/$rentalId'),
      headers: _withAuth(token),
      body: jsonEncode(updatedData),
    );

    if (response.statusCode == 200 || response.statusCode == 201) {
      return true;
    } else {
      throw Exception('Failed to update rental: ${response.body}');
    }
  } catch (e) {
    print('Error updating rental: $e');
    rethrow;
  }
}
static Future<bool> deleteRental(String id, String token) async {
  try {
    final url = Uri.parse("${baseUrl}rentals/$id");
    final response = await http.delete(
      url,
      headers: _withAuth(token),
    );
    return response.statusCode == 200 || response.statusCode == 201;
  } catch (e) {
    print("Error deleting rental: $e");
    return false;
  }
}
  static Future<void> updateMaterial(
      String id, String token, Map<String, dynamic> updatedData) async {
    final url = Uri.parse("${baseUrl}materials/$id");
    final response = await http.put(
      url,
      body: jsonEncode(updatedData),
      headers: _withAuth(token),
    );

    if (response.statusCode != 200) {
      throw Exception('Failed to update material: ${response.body}');
    }
  }

  // ================== Rental APIs ==================
  static Future<List<Rental>> getRentals(String token) async {
    final response = await http.get(
      Uri.parse('${baseUrl}rentals'),
      headers: _withAuth(token),
    );

    if (response.statusCode == 200) {
      final jsonData = json.decode(response.body);
      final rentalsJson = (jsonData is List)
          ? jsonData
          : (jsonData['data'] is List ? jsonData['data'] : <dynamic>[]);
      return rentalsJson.map((json) => Rental.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load rentals');
    }
  }

  static Future<bool> createRentalRequest({
    required String materialId,
    required String rentalDuration,
    required int quantity,
    required String notes,
    required String token,
  }) async {
    final response = await http.post(
      Uri.parse('${baseUrl}rentals'),
      headers: _withAuth(token),
      body: jsonEncode({
        'materialId': materialId,
        'rentalDuration': rentalDuration,
        'quantity': quantity,
        'notes': notes,
      }),
    );
    return response.statusCode == 201;
  }

  static Future<bool> approveRental(String rentalId, String token) async {
    final response = await http.patch(
      Uri.parse('${baseUrl}rentals/$rentalId/approve'),
      headers: _withAuth(token),
    );
    return response.statusCode == 200;
  }

  // ================== Chat APIs ==================
  static Future<List<MessageModel>> getMessages({
    required String rentalId,
    required String token,
  }) async {
    final resp = await http.get(
      Uri.parse('${baseUrl}rentals/$rentalId/messages'),
      headers: _withAuth(token),
    );

    if (resp.statusCode == 200) {
      final jsonData = json.decode(resp.body);
      final List data = (jsonData is List)
          ? jsonData
          : (jsonData['data'] is List ? jsonData['data'] : <dynamic>[]);
      return data.map((e) => MessageModel.fromJson(e)).toList();
    } else {
      throw Exception('Failed to load messages (${resp.statusCode})');
    }
  }

  static Future<MessageModel> sendMessage({
    required String rentalId,
    required String content,
    required String token,
  }) async {
    final resp = await http.post(
      Uri.parse('${baseUrl}rentals/$rentalId/messages'),
      headers: _withAuth(token),
      body: json.encode({'content': content}),
    );

    if (resp.statusCode == 201 || resp.statusCode == 200) {
      final jsonData = json.decode(resp.body);
      final data = (jsonData is Map && jsonData['data'] != null)
          ? jsonData['data']
          : jsonData;
      return MessageModel.fromJson(data);
    } else {
      throw Exception('Failed to send message (${resp.statusCode})');
    }
  }
}
