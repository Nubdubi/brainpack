# BrainPack Firebase Plugin

Official local-first BrainPack technology plugin for Firebase projects.

## Detection Rules

- Detects `firebase_core`.
- Detects `firebase_auth`.
- Detects `cloud_firestore`.
- Detects `firebase_storage`.
- Detects `firebase_messaging`.
- Detects `firebase_analytics`.
- Detects `firebase_crashlytics`.
- Detects `firebase_remote_config`.

## Knowledge Unit Examples

- Firebase authentication
- Firebase Firestore
- Firebase Storage
- Firebase Messaging
- Firebase Analytics
- Firebase Crash Reporting
- Firebase Remote Config

## Supported Technologies

Firebase JavaScript package and Flutter Firebase packages represented in local dependency files.

## Limitations

The plugin reads local dependency files only. It does not connect to Firebase or inspect remote configuration.

## Testing Guide

Run `pnpm --filter @brainpack/plugin-firebase test`.
