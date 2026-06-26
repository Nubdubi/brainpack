# BrainPack Compatibility Overview

The BrainPack Compatibility Specification defines how BrainPack components declare and verify version compatibility.

This specification is documentation and validation only. It does not implement runtime behavior, networking, registry behavior, plugin execution changes, SDK changes, or migration tooling.

## Purpose

Compatibility metadata allows maintainers, plugin authors, SDK consumers, and future registry implementations to understand which BrainPack versions can work together.

## Components

The compatibility model covers:

- BrainPack Version
- Reference Engine Version
- SDK Version
- Plugin API Version
- Plugin Runtime Version
- Registry Specification Version
- Official Plugin Version
- Community Plugin Version

## Compatibility Report

A standard compatibility report must contain:

- Component
- Current Version
- Minimum Supported Version
- Maximum Tested Version
- Compatibility Status
- Migration Required
- Certification

## Non-Goals

This specification does not define runtime negotiation, package installation, remote registry checks, cloud validation, or automated migration.
