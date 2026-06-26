# BrainPack Classifier

The BrainPack Knowledge Classification Engine classifies existing Knowledge Units into canonical BrainPack categories.

It is deterministic and local-only. It does not analyze source code, call AI, access the network, or infer missing information.

## Output

The CLI writes:

```text
.brain/knowledge/classified-knowledge.json
```

Each entry contains:

- Knowledge Unit
- Category
- SubCategory
- Reason
- Confidence
