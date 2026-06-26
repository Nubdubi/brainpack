# Intent Matching

`brainpack ask` uses deterministic keyword matching.

There is no AI inference, embedding search, network call, or provider API call.

## Matching Steps

1. Normalize the question.
2. Match question text against known keyword groups.
3. Expand the matched groups with deterministic synonyms.
4. Score Knowledge Units by matching expanded keywords against title, summary, content, source, tags, and classification metadata.
5. Select the highest-scoring units.
6. Write `.brain/context/ask-context.json`.

## Keyword Groups

Authentication:

```text
auth, authentication, login, sign in, signup, session, jwt, rls, policy,
membership, role, permission, profile, supabase auth, edge function, trigger,
인증, 로그인, 회원가입, 세션, 권한, 역할, 정책, 멤버십
```

Backend:

```text
supabase, firebase, api, database, storage, realtime, edge function,
migration, backend, 서버, 백엔드, 데이터베이스, 마이그레이션
```

Routing:

```text
route, router, navigation, go_router, navigator, page, screen,
라우팅, 화면, 페이지, 이동
```

State:

```text
state, provider, riverpod, bloc, getx, zustand, redux, 상태관리, 상태
```

Testing:

```text
test, testing, unit test, widget test, integration test, 테스트
```

Security:

```text
security, rls, policy, permission, secret, env, token, 보안, 권한, 정책
```

## Low Match

If very few Knowledge Units match, BrainPack still writes the context file and warns:

```text
Low context match.
The generated context may be incomplete.
```

Suggested next commands:

```bash
brainpack analyze
brainpack explain
brainpack context --intent general
```

