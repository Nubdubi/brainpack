import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

void main() {
  runApp(MaterialApp(
    routes: {},
    home: const Placeholder(),
  ));
}

final router = GoRouter(routes: []);

void open(BuildContext context) {
  Navigator.of(context).pushNamed('/settings');
}
