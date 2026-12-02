# Log Portal

**A centralized Employee and HR Management System designed to streamline workforce operations and organizational workflows.**

## Overview

Log Portal is a web-based Employee and HR Management platform developed for **Org and Aura**. It provides a centralized environment for managing employee information, organizational activities, project assignments, attendance, leave requests, and recruitment processes.

The platform aims to simplify administrative operations, improve workflow coordination, and provide better visibility into employee and organizational activities.

## Features

- **User & Role Management** – Manage employees, managers, interns, and administrators with role-based access.
- **Task & Project Management** – Create projects, assign tasks and subtasks, and monitor progress.
- **HR Management** – Manage employee attendance, leave requests, and payroll-related operations.
- **Recruitment Management** – Track job openings and organize candidate pipelines.
- **Company Announcements** – Publish organization-wide announcements, updates, and events.
- **Audit Logs** – Maintain records of important administrative activities for accountability and tracking.

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | Frontend framework and application routing |
| React | User interface development |
| TypeScript | Type-safe application development |
| Prisma ORM | Database management and queries |
| SQLite | Database |
| Vanilla CSS / Tailwind CSS | Interface styling |
| Node.js | JavaScript runtime |

## Getting Started

Follow these instructions to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/bargav3005/log-portal.git
```

### 2. Navigate to the Project Directory

```bash
cd log-portal
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure the Database

Initialize and synchronize the database schema using Prisma:

```bash
npx prisma db push
```

### 5. Start the Development Server

```bash
npm run dev
```

### 6. Access the Application

Open your browser and navigate to:

```text
http://localhost:3000
```

## Project Structure

```text
log-portal/
├── prisma/          # Database schema and configuration
├── public/          # Static assets
├── src/             # Application source code
├── package.json     # Dependencies and scripts
├── next.config.ts   # Next.js configuration
└── tsconfig.json    # TypeScript configuration
```

## Project Purpose

Log Portal is being developed as an internal organizational platform for Org and Aura, with the objective of bringing essential employee management and administrative workflows into one centralized application.

## Future Enhancements

- Enhanced analytics and reporting dashboards
- Improved employee performance tracking
- Advanced role-based access controls
- Automated HR workflows
- Enhanced reporting and data visualization

---

**Developed for Org and Aura.**
