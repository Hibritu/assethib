import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';

class HomeScreen extends StatelessWidget {
  static const routeName = '/';
  
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final authProvider = context.watch<AuthProvider>();
    
    return Scaffold(
      appBar: AppBar(
        title: const Text('Material Rental System'),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () => authProvider.logout(),
          ),
        ],
      ),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Text(
              'Welcome to Material Rental System',
              style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 20),
            if (authProvider.user != null) ...[
              Text('Hello, ${authProvider.user!.firstName} ${authProvider.user!.lastName}!'),
              Text('Email: ${authProvider.user!.email}'),
              Text('Role: ${authProvider.user!.role}'),
              if (authProvider.user!.phone != null) 
                Text('Phone: ${authProvider.user!.phone}'),
              const SizedBox(height: 20),
              if (authProvider.isAdmin)
                const Text(
                  'Admin Dashboard',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                    color: Colors.blue,
                  ),
                ),
            ],
          ],
        ),
      ),
    );
  }
}