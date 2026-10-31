# Getting Started

## API documentation (Swagger UI)

The backend includes Springdoc OpenAPI and Swagger UI. After starting the application, open:

- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`

The spec is generated from all REST controllers and their request/response DTOs. Public discovery, health, registration, and login operations are documented without authentication. To try protected operations, call `POST /api/users/login`, copy its `token` value, select **Authorize** in Swagger UI, and paste the token (do not add the `Bearer ` prefix). Access is still enforced by Spring Security and the existing role/tenant checks.

## Local demo accounts

Demo account seeding runs only when the backend is started with the `dev` Spring profile. The seeder creates accounts only when their email does not already exist, and associates the owner, warden, and student accounts with a demo hostel. It does not reset or overwrite existing accounts. `SUPER_ADMIN` is the sole company-level administrator; owner property requests are reviewed at `/superadmin/owner-applications`.

Start the backend with the `dev` profile to create the demo users. The default local demo password is `HostelHubDemo!2026` for each account; override it with the `HOSTELHUB_DEMO_PASSWORD` environment variable before startup if desired.

| Role | Email |
|---|---|
| Super admin | `superadmin@hostelhub.local` |
| Owner | `owner@hostelhub.local` |
| Warden | `warden@hostelhub.local` |
| Student | `student@hostelhub.local` |

These shared credentials are for local development only. Do not run the `dev` profile or use these passwords in a production environment. Passwords are stored as BCrypt hashes.

### Reference Documentation
For further reference, please consider the following sections:

* [Official Apache Maven documentation](https://maven.apache.org/guides/index.html)
* [Spring Boot Maven Plugin Reference Guide](https://docs.spring.io/spring-boot/4.1.0/maven-plugin)
* [Create an OCI image](https://docs.spring.io/spring-boot/4.1.0/maven-plugin/build-image.html)
* [Spring Web](https://docs.spring.io/spring-boot/4.1.0/reference/web/servlet.html)
* [Spring Data JPA](https://docs.spring.io/spring-boot/4.1.0/reference/data/sql.html#data.sql.jpa-and-spring-data)
* [Validation](https://docs.spring.io/spring-boot/4.1.0/reference/io/validation.html)
* [Spring Boot DevTools](https://docs.spring.io/spring-boot/4.1.0/reference/using/devtools.html)

### Guides
The following guides illustrate how to use some features concretely:

* [Building a RESTful Web Service](https://spring.io/guides/gs/rest-service/)
* [Serving Web Content with Spring MVC](https://spring.io/guides/gs/serving-web-content/)
* [Building REST services with Spring](https://spring.io/guides/tutorials/rest/)
* [Accessing Data with JPA](https://spring.io/guides/gs/accessing-data-jpa/)
* [Validation](https://spring.io/guides/gs/validating-form-input/)

### Maven Parent overrides

Due to Maven's design, elements are inherited from the parent POM to the project POM.
While most of the inheritance is fine, it also inherits unwanted elements like `<license>` and `<developers>` from the parent.
To prevent this, the project POM contains empty overrides for these elements.
If you manually switch to a different parent and actually want the inheritance, you need to remove those overrides.

