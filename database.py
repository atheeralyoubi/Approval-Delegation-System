import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / "approval.db"


# Database connection
def get_db():

    db = sqlite3.connect(DB_PATH)

    db.row_factory = sqlite3.Row

    db.execute("PRAGMA foreign_keys = ON")

    return db


# Initialize database
def init_db():

    db = get_db()

    try:

        # Employee table
        db.execute("""
            CREATE TABLE IF NOT EXISTS Employee (
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                role TEXT NOT NULL,
                manager_id INTEGER,

                FOREIGN KEY (manager_id)
                    REFERENCES Employee(id)
            )
        """)

        # Delegation table
        db.execute("""
            CREATE TABLE IF NOT EXISTS Delegation (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                manager_id INTEGER NOT NULL,
                delegate_id INTEGER NOT NULL,
                start_date TEXT NOT NULL,
                return_date TEXT NOT NULL,

                FOREIGN KEY (manager_id)
                    REFERENCES Employee(id),

                FOREIGN KEY (delegate_id)
                    REFERENCES Employee(id),

                CHECK (manager_id != delegate_id),

                CHECK (return_date > start_date)
            )
        """)

        # Leave request table
        db.execute("""
            CREATE TABLE IF NOT EXISTS LeaveRequest (
                id INTEGER PRIMARY KEY,
                employee_id INTEGER NOT NULL,
                manager_id INTEGER NOT NULL,
                leave_type TEXT NOT NULL,
                start_date TEXT NOT NULL,
                end_date TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Pending',
                decided_by INTEGER,
                decided_at TEXT,

                FOREIGN KEY (employee_id)
                    REFERENCES Employee(id),

                FOREIGN KEY (manager_id)
                    REFERENCES Employee(id),

                FOREIGN KEY (decided_by)
                    REFERENCES Employee(id)
            )
        """)

        # Demo employees and managers
        employees = [
            (1, "Ahmed", "Manager", None),
            (2, "Khalid", "Manager", None),
            (3, "Sara", "Employee", 1),
            (4, "Noura", "Employee", 2),
            (5, "Omar", "Employee", 1),
            (6, "Reem", "Employee", 1),
            (7, "Faisal", "Employee", 1),
            (8, "Abdullah", "Employee", 2),
            (9, "Huda", "Employee", 2),
            (10, "Mohammed", "Employee", 2),
        ]

        db.executemany(
            """
            INSERT OR IGNORE INTO Employee (
                id,
                name,
                role,
                manager_id
            )
            VALUES (?, ?, ?, ?)
        """,
            employees,
        )

        # Demo leave requests
        leave_requests = [
            (1, 3, 1, "Annual", "2027-01-03", "2027-01-07", "Pending"),
            (2, 4, 2, "Sick", "2027-01-04", "2027-01-05", "Pending"),
            (3, 5, 1, "Emergency", "2027-01-06", "2027-01-07", "Pending"),
            (4, 6, 1, "Annual", "2027-01-10", "2027-01-14", "Pending"),
            (5, 7, 1, "Sick", "2027-01-05", "2027-01-06", "Pending"),
            (6, 3, 1, "Emergency", "2027-01-17", "2027-01-18", "Pending"),
            (7, 8, 2, "Annual", "2027-01-10", "2027-01-14", "Pending"),
            (8, 9, 2, "Sick", "2027-01-04", "2027-01-06", "Pending"),
            (9, 10, 2, "Emergency", "2027-01-06", "2027-01-07", "Pending"),
            (10, 4, 2, "Annual", "2027-01-17", "2027-01-21", "Pending"),
        ]

        db.executemany(
            """
            INSERT OR IGNORE INTO LeaveRequest (
                id,
                employee_id,
                manager_id,
                leave_type,
                start_date,
                end_date,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
            leave_requests,
        )

        db.commit()

    finally:

        db.close()


if __name__ == "__main__":

    init_db()

    print("Database initialized successfully.")
    print("Demo employees and leave requests are ready.")
