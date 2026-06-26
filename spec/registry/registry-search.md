# BrainPack Registry Search

The Registry Specification defines searchable metadata schema only.

It does not implement search indexing, ranking, network search, vector search, or marketplace discovery.

## Searchable Fields

Registry package search metadata must support:

- Language
- Framework
- Technology
- Capability
- Author
- Tags
- Certification
- Status

## Matching

Future search implementations may match exact values, prefixes, or normalized tokens.

This specification does not require a search algorithm.

## Determinism

Search metadata must be deterministic and must not require package execution to inspect.

## No Vector Search

Vector search is not part of this specification.
