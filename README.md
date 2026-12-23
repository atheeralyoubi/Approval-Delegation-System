# Approval Delegation System

## Project Overview

A bilingual full-stack web application that allows managers
to delegate their leave approval responsibilities to another
manager during a specified period of absence.

The application was developed as an MVP for the Taibah Valley
technical assessment.

## Features

- Manager and employee authentication.
- Role-based dashboards and permissions.
- Create delegations with start and return dates.
- Prevent self-delegation.
- Validate delegation dates.
- Prevent duplicate and overlapping delegations.
- Automatically activate and expire delegations.
- View direct and delegated leave requests.
- Approve or reject authorized leave requests.
- Server-side authorization.
- Persistent data storage using SQLite.
- Arabic and English interfaces with RTL support.
- English date picker.
- Test date setting for reviewing delegation behavior.
- Employees can view their personal leave requests.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, FastAPI |
| Database | SQLite |
| API Documentation | Swagger UI |
| Authentication | HTTP Basic Authentication |
| Date Picker | Flatpickr |

## Project Structure

```text
ApprovalSystem/
├── main.py
├── database.py
├── requirements.txt
├── README.md
└── static/
    ├── index.html
    ├── style.css
    └── script.js
```

## Installation and Setup

1. Open the project folder in a terminal.

2. Install the required dependencies:

```bash
python -m pip install -r requirements.txt
```

3. Initialize the database:

```bash
python database.py
```

4. Start the application:

```bash
python -m uvicorn main:app --reload
```

5. Open the application:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

## Demo Accounts

| Username | Password | Role |
|---|---|---|
| Ahmed | ahmed123 | Manager |
| Khalid | khalid123 | Manager |
| Sara | sara123 | Employee |

## Demo Data

The database is automatically initialized with fictional data:

- 2 managers.
- 8 employees.
- 10 leave requests.
- Annual, sick, and emergency leave types.

## How to Test Delegation

1. Sign in as Ahmed.
2. Select Khalid as the delegate manager.
3. Set the start date to 2027-01-03.
4. Set the return date to 2027-01-07.
5. Save the delegation.
6. Sign out and sign in as Khalid.
7. Change the test date and click Apply.

If the same delegation already exists, use the existing record.

| Test Date | Expected Delegated Requests |
|---|---|
| 2027-01-02 | 0 - Before delegation |
| 2027-01-03 | 5 - Start date |
| 2027-01-04 | 5 - Active delegation |
| 2027-01-06 | 5 - Last active day |
| 2027-01-07 | 0 - Return date |

The delegation is active from the start date until the day
before the return date.

## Validation and Authorization

The application implements the following business rules:

- The return date must be after the start date.
- Managers cannot delegate approvals to themselves.
- Delegation periods cannot overlap for the same manager.
- Only authorized managers can approve or reject requests.
- Delegated permissions expire automatically on the return date.
- Employees cannot perform approval actions.
- Processed requests cannot be approved or rejected again.

Authorization is enforced on the backend, not only through
the user interface.

## Testing

The following scenarios were manually tested:

- Creating a delegation.
- Preventing self-delegation.
- Preventing overlapping delegations.
- Viewing delegated requests.
- Expiration of delegation permissions in the interface.
- Approving and rejecting leave requests.
- Persistence of decisions after reopening the application.
- Arabic and English interface switching.
- Unauthorized employee approval through the API,
  returning HTTP 403 Forbidden.

## Design

The interface uses a responsive dashboard design with
role-based navigation, request statistics, status indicators,
and bilingual labels.

The color palette is inspired by Taibah Valley's visual style.

## Limitations

This application is a demonstration MVP, not a production system.

- Authentication uses predefined demo accounts.
- The test date setting simulates delegation periods.
- All employee information is fictional.
- External fonts and the date picker use CDN resources.
- Production deployment would require stronger authentication
  and removal of the unrestricted test date setting.

## Developer

Atheer Alyoubi

Computer Science Graduate