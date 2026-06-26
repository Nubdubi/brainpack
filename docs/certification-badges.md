# Certification Badges

BrainPack certification emits deterministic badge metadata.

No image is generated. No remote badge service is used.

## Badge Format

```json
{
  "label": "BrainPack",
  "message": "Enterprise Ready",
  "color": "blue",
  "score": 97,
  "certification": "Enterprise Ready"
}
```

## Colors

| Certification | Color |
| --- | --- |
| Enterprise Ready | blue |
| Certified | brightgreen |
| Gold | yellow |
| Silver | lightgrey |
| Bronze | orange |
| Not Certified | red |

Badge metadata can be consumed by future local tooling, but certification does not implement remote badge publishing.
