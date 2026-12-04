# Blueprint: API / Backend / Automation Service (`api-service`)

Use for REST/GraphQL/RPC services, background workers, webhooks, scrapers, or CLIs with
no primary UI surface (`design-lead` is skipped by default).

## Structural checklist

- **Explicit contract first** — define request/response schemas (OpenAPI, Zod, Protobuf,
  or JSON Schema) and validate every external boundary at runtime.
- **Idempotency & error semantics** — consistent error envelope (code, message, requestId),
  proper HTTP status codes, and idempotency keys for retriable writes/webhooks.
- **Security baseline** — authN/authZ middleware on every non-public route, input bounds
  and rate limits, parameterized DB queries, and zero secrets in logs or responses.
- **Operational readiness** — `/healthz` (liveness) and `/readyz` (dependency check),
  graceful shutdown on `SIGTERM`, timeouts on all outbound network calls, and structured
  JSON logging.
- **Clean layering** — separate transport (HTTP/CLI) from domain logic and storage so
  domain logic tests run in milliseconds without external services.

## Mechanical gate commands (wire into project playbook)

Run in order before Stage 3 audit:

1. Typecheck / static analysis
2. Lint & format check
3. Unit tests (domain logic + schema validation)
4. Integration / contract tests (routes, status codes, error cases)
5. Build / container image sanity check (if applicable)

## Stage 3 verification & `spectra` fit

- **Contract & API journeys:** verify every Stage 0 `AC-1..AC-N` against a running local
  instance (happy path + auth failure + malformed payload + dependency error).
- **Performance / load baseline:** for throughput- or latency-sensitive endpoints, add a
  k6 smoke/load script aligned with the `spectra` performance layer.

## Stage 4 deploy checklist (`infra-ops`)

- Container/runtime config, secret injection mechanism, healthcheck probes, zero-downtime
  rollout + rollback commands, and basic alerting/log retention recommendations.
