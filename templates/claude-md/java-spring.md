<!-- CLAUDE.md template: Java / Spring Boot service.
     Copy to the repo root as CLAUDE.md and replace the <placeholders>.
     HTML comments are stripped before Claude reads the file: keep the "why" here. -->

# <service-name>

<!-- One line of purpose: what the service owns and who calls it. -->
<What this service does>. Java 21, Spring Boot 3, Maven, PostgreSQL, Flyway.

## Commands
<!-- Use the wrapper so Claude does not depend on a global Maven/Gradle version. -->
- `./mvnw spotless:apply` - format (CI fails on unformatted code)
- `./mvnw test` - unit tests. One class: `./mvnw test -Dtest=TaskServiceTest`
- `./mvnw verify` - unit + integration tests (Testcontainers, needs Docker)
- `./mvnw spring-boot:run -Dspring-boot.run.profiles=local` - run locally on :8080

## Layout
<!-- Package-by-feature is common; say which one you use so new code lands in the right place. -->
- `src/main/java/<base/package>/<feature>/` - controller, service, repository, dto per feature
- `src/main/resources/db/migration/` - Flyway scripts `V<N>__description.sql`
- `src/test/java/` - mirrors main; `*IT.java` are integration tests

## Conventions
<!-- Spring has many ways to do each thing; pin the ones this codebase uses. -->
- Constructor injection only, no `@Autowired` on fields
- Controllers return DTOs (Java records), never JPA entities
- Validation with `jakarta.validation` annotations + `@Valid` on request bodies
- Errors: throw domain exceptions; `GlobalExceptionHandler` maps them to `ProblemDetail`
- Transactions on service methods (`@Transactional`), not on controllers or repositories
- No Lombok in new code (records instead)

## Database
<!-- Flyway checksums fail startup if an applied script changes. -->
- Never edit an existing `V<N>__*.sql`; add the next version
- Repository methods: derived queries or `@Query` with named parameters; no string-built JPQL

## Testing
- Unit tests: JUnit 5 + AssertJ + Mockito; no Spring context for pure services
- Web layer: `@WebMvcTest` with MockMvc; persistence: `@DataJpaTest` with Testcontainers
- New endpoint = controller test + service test

## Workflow
- Before saying you are done: `./mvnw spotless:apply verify`
- Do not read `application-*.yml` files with real credentials or anything under `secrets/`
- Ask before upgrading Spring Boot or adding a dependency to `pom.xml`
