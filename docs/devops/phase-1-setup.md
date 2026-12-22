# TCM APPARELS - DevOps Setup

## 1. Project Overview

Project: TCM APPARELS
Role: Member 5 - DevOps, QA and Analytics

Responsibilities:
- Cloud infrastructure
- CI/CD automation
- Quality assurance and testing
- Application monitoring
- Analytics
- Security and backups

## 2. Development Environment

- Node.js: 22 LTS
- Package manager: npm
- Frontend: React 18
- Build tool: Vite
- Styling: Tailwind CSS

Commands:

```bash
nvm use
npm ci
npm run dev
npm run build
```

## 3. API Configuration

Current mode: VITE_USE_MOCK_API=true

Backend integration is pending.
Live API mode should only be enabled after the backend team
provides and verifies the agreed API endpoints.

## 4. Branch Strategy

- member-1-frontend
- member-2-backend
- member-3-payments
- member-4-admin
- member-5-devops-qa

Changes should be integrated through reviewed pull requests.

## 5. CI/CD Pipeline

Platform: GitHub Actions

Current automated checks:
- Dependency installation using npm ci
- Production build using npm run build
- Production build artifact upload

Planned improvements:
- Unit testing
- Integration testing
- Playwright end-to-end testing
- Dependency security checks
- Staging deployment
- Production deployment

Workflow file:
.github/workflows/ci.yml

## 6. Cloud Infrastructure

Provider: Google Cloud Platform

Status: Not configured yet.

Planned services:
- Cloud Run for backend hosting
- Cloud SQL for PostgreSQL
- Cloud Storage for product images
- Secret Manager for backend credentials
- Cloud Monitoring for infrastructure monitoring

Cloud services will be configured after coordination
with the backend and payment teams.

## 7. Quality Assurance

Planned tools:
- Vitest
- React Testing Library
- Playwright
- Lighthouse

Testing will cover application functionality,
user flows, responsiveness and performance.

## 8. Monitoring and Analytics

Planned tools:
- Google Analytics 4
- Microsoft Clarity
- Sentry
- Google Cloud Monitoring

Personal and payment information must not be
sent to analytics or monitoring platforms.

## 9. Security and Backup Rules

- Never commit .env files.
- Never expose backend secrets in frontend code.
- Store production credentials in Secret Manager.
- Enforce HTTPS in production.
- Review dependency vulnerabilities.
- Restrict access to production infrastructure.
- Configure database backups with the backend team.
- Test backup restoration periodically.

## 10. Current Project Status

Completed:
- Repository cloned
- Member 5 branch created
- Node.js 22 LTS configured
- .nvmrc created
- GitHub Actions CI workflow created
- Local production build verified

Pending:
- GitHub Actions execution
- Automated test setup
- Cloud infrastructure
- Deployment pipeline
- Monitoring and analytics integration

