# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Communication Language

**请使用中文进行交流。** 本项目团队主要使用中文，所有代码审查、讨论和文档都应该用中文进行。

## Project Overview

Earthworm is an English learning application that helps users learn through sentence construction. The project is a monorepo using pnpm workspaces with a NestJS backend and Nuxt 3 frontend.

## Development Commands

### Initial Setup
```bash
# Install dependencies
pnpm install

# Copy environment files
cp ./apps/api/.env.example ./apps/api/.env
cp ./apps/client/.env.example ./apps/client/.env

# Extract Logto database initialization data
unzip logto_db_init_data.zip -d .volumes/

# Start Docker services (Postgres, Redis, Logto)
pnpm docker:start

# Initialize database schema
pnpm db:init

# Seed course data (only on first setup)
pnpm db:upload
```

### Daily Development
```bash
# Start backend API (NestJS on port 3001)
pnpm dev:serve

# Start frontend client (Nuxt on port 3000)
pnpm dev:client

# Build schema package (required before running API)
pnpm schema:build
```

### Database Operations
```bash
# Initialize database schema
pnpm db:init

# Open Drizzle Studio (database GUI)
pnpm db:studio

# Update course data in database
pnpm db:update

# Initialize test database
pnpm db:init:test
```

### Testing
```bash
# Run all tests (both frontend and backend)
pnpm test

# Frontend tests (apps/client)
cd apps/client
pnpm test:unit:run          # Run Vitest unit tests
pnpm test:unit:watch        # Watch mode for development
pnpm test:e2e:run           # Run Cypress E2E tests
cypress:open                # Open Cypress UI

# Backend tests (apps/api)
cd apps/api
pnpm test:unit              # Run Jest unit tests
pnpm test:e2e               # Run Jest E2E tests
pnpm test                   # Run both unit and E2E tests
```

### Code Quality
```bash
# Format code with Prettier
pnpm format

# Check formatting
pnpm format-check
```

### Docker Management
```bash
pnpm docker:start           # Start services
pnpm docker:stop            # Stop services
pnpm docker:delete          # Remove containers
pnpm docker:down            # Remove containers and volumes
```

### Documentation
```bash
# Run documentation site locally
pnpm docs:dev
```

## Architecture Overview

### Monorepo Structure

```
earthworm/
├── apps/
│   ├── api/                 # NestJS backend API
│   └── client/              # Nuxt 3 frontend
└── packages/
    ├── @earthworm/schema    # Drizzle ORM schema definitions
    ├── @earthworm/db        # Database migration tools
    ├── @earthworm/game-data-sdk  # Reusable data access layer
    └── @earthworm/xingrong-courses  # Course content management
```

### Backend Architecture (apps/api)

**Framework**: NestJS with dependency injection pattern

**Key Modules**:
- `GlobalModule`: Database connection and environment config
- `LogtoModule`: Authentication via Logto OAuth/OIDC
- `UserModule`: User profile management
- `CoursePackModule`: Course pack aggregation with access control
- `CourseModule`: Individual course operations
- `UserCourseProgressModule`: Progress tracking
- `MasteredElementsModule`: Vocabulary mastery tracking
- `RankModule`: Leaderboard functionality

**Database Access**:
- PostgreSQL via Drizzle ORM
- Connection injected using `@Inject(DB)` token
- Typed schema from `@earthworm/schema` package
- Relational queries using Drizzle's query API

**Authentication**:
- JWT tokens from Logto validated via JWKS endpoint
- `AuthGuard` protects routes by default
- Use `@UncheckAuth()` decorator to make endpoints public
- User ID extracted from JWT and injected via `@User()` decorator

**Example Service Pattern**:
```typescript
@Injectable()
export class CourseService {
  constructor(@Inject(DB) private db: DbType) {}

  async find(coursePackId: string, courseId: string) {
    return await this.db.query.course.findFirst({
      where: and(eq(course.id, courseId), eq(course.coursePackId, coursePackId)),
      with: { statements: { orderBy: [asc(statement.order)] } },
    });
  }
}
```

### Frontend Architecture (apps/client)

**Framework**: Nuxt 3 with SSR disabled (SPA mode)

**State Management**: Pinia stores
- `courseStore`: Current course and statements
- `gameStore`: Game state machine (not_played → started → paused → level_completed)
- `coursePackStore`: Course pack listing
- `userStore`: User profile and preferences
- `masteredElementsStore`: Mastered vocabulary tracking
- `statementStore`: Statement-level progress with auto-save

**Key Composables** (composables/main/):
- `question.ts`: Core input handling with word-by-word validation
- `game.ts`: Game mode management (Question/Answer toggle)
- `learningTimeTracker.ts`: Track learning duration per session
- `summary.ts`: Course completion statistics

**API Layer**:
- `ofetch` client with automatic Bearer token injection
- Domain-specific modules: `course.ts`, `user.ts`, `rank.ts`, etc.
- Typed responses based on backend DTOs

**Routing**:
- File-based routing in `pages/`
- `middleware/auth.ts` guards protected routes
- Main game at `/game/:coursePackId/:courseId`

### Data Model

**Three-level hierarchy**:
```
CoursePack (课程包)
  ├── Course (课程)
  │   ├── Statement (句子)
  │   ├── Statement
  │   └── ...
  ├── Course
  └── ...
```

**Access Control**:
- `shareLevel`: "public" | "private" | "founder_only"
- `isFree`: Whether membership required
- Enforced in `CoursePackService.findAll()`

**Progress Tracking**:
- `UserCourseProgress`: Tracks `statementIndex` per course
- `MasteredElements`: Tracks completed English sentences
- `CourseHistory`: Records course completions

### Course Data Management

**Data Source**: JSON files in `packages/xingrong-courses/data/courses/`

**Structure**:
```json
{
  "statements": [
    {
      "chinese": "我是中国人",
      "english": "I am Chinese",
      "soundmark": "/aɪ æm ˌtʃaɪˈniːz/"
    }
  ]
}
```

**Workflow**:
1. Create/edit JSON files in `data/courses/`
2. Run `pnpm db:upload` to seed database (or `pnpm db:update` to update)
3. Data accessible via REST API

### Testing Patterns

**Backend (Jest)**:
- Unit tests: `*.spec.ts` co-located with implementation
- E2E tests: `*.e2e-spec.ts` in test directory
- Use PGlite (in-memory Postgres) for tests
- Mock external services (Logto, Redis)
- Clean database between tests with `cleanDB()`

**Frontend (Vitest)**:
- Test composables and stores with Nuxt test utils
- Mock API calls in unit tests
- Use `@pinia/testing` for Pinia stores
- Cypress for E2E tests

**Run tests before committing** to avoid CI failures.

## Frontend Development Guidelines

These guidelines come from the project README:

1. **Do not destructure Pinia stores**
   - Use `store.property` instead of destructuring
   - Destructuring loses reactivity and requires `storeToRefs`

2. **Avoid UI logic in composables**
   - Don't use `toast.info()` in composables
   - Keep router logic out of composables for testability

## Important Notes

- **Node.js version**: >= v20 (use version from `.node-version`)
- **pnpm version**: >= 8 (enable with `corepack enable`)
- **Docker required**: For Postgres, Redis, and Logto services
- **Logto admin**: http://localhost:3011 (admin/WkN7g5-i8ZrJckX)
- Always run `pnpm schema:build` before starting backend if schema changed
- Frontend runs on port 3000, backend on port 3001
