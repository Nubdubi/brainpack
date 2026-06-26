# BrainPack Terminology

This document defines shared BrainPack terms used across specifications.

## Project

A Project is the top-level boundary for BrainPack knowledge. It may represent a repository, product, workspace, client engagement, team operating context, or long-running body of work.

## Brain

A Brain is the organized knowledge layer for a Project. It is composed of Knowledge Units, relationships, metadata, and compiled context outputs.

## Knowledge Unit

A Knowledge Unit is the smallest reusable unit of project understanding in BrainPack.

Examples include architecture rules, coding rules, business rules, decisions, memories, workflows, capabilities, provider rules, dependencies, security rules, testing rules, prompt rules, and context notes.

## Knowledge Graph

A Knowledge Graph is the structured relationship layer over Knowledge Units. It describes dependencies, related units, shared scope, tags, provider compatibility, version lineage, source lineage, and delta history.

## Context

Context is the selected project knowledge supplied to a provider, agent, tool, or workflow for a task.

## Context Compiler

The Context Compiler transforms project knowledge into task-ready context by selecting, ordering, compressing, and adapting relevant Knowledge Units.

## Efficiency

Efficiency is the degree to which BrainPack provides enough relevant knowledge for a task while minimizing unnecessary context.

## Delta

A Delta is a recorded change in knowledge, such as a new Knowledge Unit, content change, dependency change, confidence change, scope change, or provider compatibility change.

## Cache

A Cache is a stored compiled or intermediate representation of knowledge used to avoid repeated work.

## Provider Adapter

A Provider Adapter converts compiled project context into a provider-specific format while preserving the meaning of Knowledge Units.

## Provider Context

Provider Context is the compiled context output prepared for a specific provider, model, API, tool, or runtime.

## BPS

BPS means BrainPack Schema. BPS files are JSON Schemas for minimum BrainPack data contracts.

## BPI

BPI means BrainPack Interface. BPI files are TypeScript interfaces for minimum BrainPack data contracts.

## BPT

BPT means BrainPack Test. BPT files are conformance test documents for minimum BrainPack contracts.
