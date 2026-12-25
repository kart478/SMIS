# Frontend experience

## Routes in the current prototype

- `/` is the welcome page, with the coastal-blue SMIS identity, school-focused benefits, Ghanaian education levels, and entry points to the tour and login preview.
- `/onboarding` is a three-step, keyboard-accessible introduction. Progress dots, back/continue, skip, finish, and restart are local interactions.
- `/login` is a UI-only sign-in preview. Browser validation, password visibility, remember-me selection, and the recovery note work locally. Submission explicitly states that no authentication or network request occurs.
- `/app` is a role-based demonstration workspace for the platform administrator, school owner, school administrator, headteacher, teacher, accountant, parent/guardian, and student. It includes distinct dashboard compositions, role-shaped navigation, demo school and academic-period selectors, search, notifications, help, profile controls, and responsive navigation. Student-management routes provide client-only admissions, directory, profiles, placement, progression, lifecycle, import/export, reports, and school-specific record settings. People-management routes provide a school-scoped dashboard, teacher and general-staff registration/directories/profiles, guardian records linked to learners, department management, teacher assignments, employment lifecycle history, verification, search/filter/sort/pagination, bulk selection, and CSV export. Other operational links remain clearly labeled previews.
Academic-management routes provide a school-scoped in-memory workspace for academic-year and three-term configuration, classes and streams, subjects, curriculum structures, existing-teacher assignments, academic calendar events, occupancy, and export-ready overview reports. The module is integrated with the existing student and people stores so class occupancy and teacher names come from their in-memory records. The application shell follows the Navy and Champagne Gold interface direction for academic workflows.

The student- and people-management workflows use realistic synthetic Ghana-focused records and in-memory state. People-management records are scoped to the selected school; guardian contacts are connected to the related learner record, and assignment and employment history changes remain attached to the school employee. These are demonstration workflows only; changes are reset when the page session is lost and are not written to an API or database.

## Component structure

The route pages compose shared branding and navigation with focused experience components under `apps/web/src/components/`. The `EducationArt` component owns the per-scene school illustrations and reduced-motion-aware floating treatment. The root `template.tsx` provides a short route-entry transition; onboarding owns its own step transitions and state. The workspace shell, role-specific dashboards, shared widgets, and student-management module live under `apps/web/src/components/workspace/`; the role/school data and student store are explicitly illustrative.

## Visual system and accessibility

The design tokens are defined in `apps/web/src/app/globals.css` using the requested Ocean, Coastal, Sky, and Mist palette, with neutral text and surface colours. Tailwind CSS utilities are available alongside semantic component classes for the custom visual treatment. Lucide icons are used for interface controls and labels.

Illustrations are local SVGs with layered gradients and shadows, not remotely hosted images or third-party assets. Motion effects are subtle and respect the operating system's reduced-motion preference. The experience uses semantic landmarks and headings, labeled form controls, visible keyboard focus, native input validation, and responsive layouts.

## Integration boundary

The login form does not authenticate, persist credentials, or call the API; the demonstration workspace is client-only and uses in-code sample data. Student and people module school scoping, state transitions, and UI permissions are prototype safeguards, not role-based authorization or tenant isolation. Never enter real children's, employee, or guardian information in the prototype. Selected documents and imported spreadsheets are processed locally in the browser; no file-storage service is connected. Before production, connect routes through typed API contracts, enforce authenticated server-side authorization and tenant scope on every operation, and use secure private file storage with audited access.
