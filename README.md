# Log Portal

An Employee and HR Management Portal built with Next.js, Prisma, and SQLite.

## Features

- **User & Role Management**: Manage Employees, Managers, Interns, and Admins.
- **Task Management**: Create projects, assign tasks and subtasks, and track progress.
- **HR Tools**: Handle leave requests, attendances, and payrolls.
- **Recruitment**: Track job openings and manage candidate pipelines.
- **Company Announcements**: Post organization-wide notices and events.
- **Audit Logs**: Maintain a secure history of critical administrative actions.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Database ORM**: [Prisma](https://www.prisma.io/)
- **Database**: SQLite (Local development)
- **Styling**: Vanilla CSS / Tailwind CSS

## Getting Started

First, install the dependencies:

```bash
npm install
```

Set up the database and push the schema:

```bash
npx prisma db push
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
