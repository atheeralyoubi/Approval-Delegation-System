from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from datetime import date, datetime
from contextlib import closing
from pathlib import Path
from typing import Optional
import secrets

from database import get_db, init_db

app = FastAPI(title="Approval Delegation")

security = HTTPBasic()

init_db()


# ========================================
# Static files
# ========================================

STATIC_DIR = Path(__file__).parent / "static"

app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/")
def home():
    return FileResponse(STATIC_DIR / "index.html")


# ========================================
# Demo accounts
# ========================================

passwords = {"Ahmed": "ahmed123", "Khalid": "khalid123", "Sara": "sara123"}


# ========================================
# Authentication
# ========================================


def get_user(credentials: HTTPBasicCredentials = Depends(security)):

    expected_password = passwords.get(credentials.username)

    if expected_password is None or not secrets.compare_digest(
        credentials.password.encode("utf-8"), expected_password.encode("utf-8")
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid username or password",
            headers={"WWW-Authenticate": "Basic"},
        )

    with closing(get_db()) as db:

        user = db.execute(
            """
            SELECT *
            FROM Employee
            WHERE name = ?
        """,
            (credentials.username,),
        ).fetchone()

        if user is None:
            raise HTTPException(status_code=401, detail="User not found")

        return dict(user)


# ========================================
# Request models
# ========================================


class DelegationInput(BaseModel):

    delegate_id: int
    start_date: date
    return_date: date


class DecisionInput(BaseModel):

    decision: str


# ========================================
# Current user
# ========================================


@app.get("/api/me")
def get_me(user=Depends(get_user)):

    return user


# ========================================
# Available managers
# ========================================


@app.get("/api/managers")
def get_managers(user=Depends(get_user)):

    if user["role"] != "Manager":
        raise HTTPException(
            status_code=403, detail="Only managers can create delegations"
        )

    with closing(get_db()) as db:

        rows = db.execute(
            """
            SELECT id, name
            FROM Employee
            WHERE role = 'Manager'
            AND id != ?
            ORDER BY name
        """,
            (user["id"],),
        ).fetchall()

        return [dict(row) for row in rows]


# ========================================
# Create delegation
# ========================================


@app.post("/api/delegations", status_code=201)
def create_delegation(data: DelegationInput, user=Depends(get_user)):

    # Only managers can delegate
    if user["role"] != "Manager":

        raise HTTPException(
            status_code=403, detail="Only managers can create delegations"
        )

    # Prevent self-delegation
    if data.delegate_id == user["id"]:

        raise HTTPException(status_code=400, detail="Cannot delegate to yourself")

    # Validate dates
    if data.return_date <= data.start_date:

        raise HTTPException(
            status_code=400, detail="Return date must be after start date"
        )

    with closing(get_db()) as db:

        # Start a transaction to prevent simultaneous overlaps
        db.execute("BEGIN IMMEDIATE")

        # Verify that the selected user is a manager
        delegate = db.execute(
            """
            SELECT id, name, role
            FROM Employee
            WHERE id = ?
            AND role = 'Manager'
        """,
            (data.delegate_id,),
        ).fetchone()

        if delegate is None:

            raise HTTPException(status_code=400, detail="Select another manager")

        # ========================================
        # NEW: Prevent overlapping delegations
        # ========================================

        existing = db.execute(
            """
            SELECT id
            FROM Delegation
            WHERE manager_id = ?
            AND start_date < ?
            AND return_date > ?
        """,
            (user["id"], data.return_date.isoformat(), data.start_date.isoformat()),
        ).fetchone()

        if existing:

            raise HTTPException(
                status_code=409, detail="A delegation already exists for this period"
            )

        # Save delegation
        cursor = db.execute(
            """
            INSERT INTO Delegation (
                manager_id,
                delegate_id,
                start_date,
                return_date
            )
            VALUES (?, ?, ?, ?)
        """,
            (
                user["id"],
                data.delegate_id,
                data.start_date.isoformat(),
                data.return_date.isoformat(),
            ),
        )

        db.commit()

        return {"id": cursor.lastrowid, "message": "Delegation saved successfully"}


# ========================================
# View delegations
# ========================================


@app.get("/api/delegations")
def get_delegations(user=Depends(get_user)):

    with closing(get_db()) as db:

        rows = db.execute(
            """
            SELECT
                d.*,
                m.name AS manager_name,
                e.name AS delegate_name

            FROM Delegation d

            JOIN Employee m
                ON d.manager_id = m.id

            JOIN Employee e
                ON d.delegate_id = e.id

            WHERE d.manager_id = ?
            OR d.delegate_id = ?

            ORDER BY d.id DESC
        """,
            (user["id"], user["id"]),
        ).fetchall()

        return [dict(row) for row in rows]


# ========================================
# Check active delegation
# ========================================


def has_delegation(db, manager_id, delegate_id, today):

    row = db.execute(
        """
        SELECT id
        FROM Delegation
        WHERE manager_id = ?
        AND delegate_id = ?
        AND start_date <= ?
        AND return_date > ?
    """,
        (manager_id, delegate_id, today.isoformat(), today.isoformat()),
    ).fetchone()

    return row is not None


# ========================================
# Server-side authorization
# ========================================


def can_approve(db, user, request, today):

    if user["role"] != "Manager":
        return False

    # Users cannot approve their own leave requests
    if request["employee_id"] == user["id"]:
        return False

    # Direct manager
    if request["manager_id"] == user["id"]:
        return True

    # Active delegated manager
    return has_delegation(db, request["manager_id"], user["id"], today)


# ========================================
# Approvals inbox
# ========================================


@app.get("/api/approvals")
def get_approvals(test_date: Optional[date] = None, user=Depends(get_user)):

    today = test_date or date.today()

    if user["role"] != "Manager":
        return []

    with closing(get_db()) as db:

        rows = db.execute("""
            SELECT
                r.*,
                e.name AS employee_name,
                m.name AS manager_name

            FROM LeaveRequest r

            JOIN Employee e
                ON r.employee_id = e.id

            JOIN Employee m
                ON r.manager_id = m.id

            ORDER BY r.id
        """).fetchall()

        results = []

        for row in rows:

            request = dict(row)

            if not can_approve(db, user, request, today):
                continue

            if request["manager_id"] == user["id"]:

                request["source"] = "Direct"

            else:

                request["source"] = "Delegated"

            request["can_approve"] = request["status"] == "Pending"

            results.append(request)

        return results


# ========================================
# Approve or reject leave requests
# ========================================


@app.post("/api/approvals/{request_id}")
def make_decision(
    request_id: int,
    data: DecisionInput,
    test_date: Optional[date] = None,
    user=Depends(get_user),
):

    today = test_date or date.today()

    if data.decision not in ["Approved", "Rejected"]:

        raise HTTPException(status_code=400, detail="Invalid decision")

    with closing(get_db()) as db:

        db.execute("BEGIN IMMEDIATE")

        request = db.execute(
            """
            SELECT *
            FROM LeaveRequest
            WHERE id = ?
        """,
            (request_id,),
        ).fetchone()

        if request is None:

            raise HTTPException(status_code=404, detail="Leave request not found")

        if not can_approve(db, user, request, today):

            raise HTTPException(
                status_code=403, detail="You are not authorized to perform this action"
            )

        if request["status"] != "Pending":

            raise HTTPException(status_code=400, detail="Request already processed")

        db.execute(
            """
            UPDATE LeaveRequest

            SET status = ?,
                decided_by = ?,
                decided_at = ?

            WHERE id = ?
        """,
            (data.decision, user["id"], datetime.now().isoformat(), request_id),
        )

        db.commit()

        return {"message": "Decision saved successfully", "status": data.decision}


# ========================================
# Employee personal leave requests
# ========================================


@app.get("/api/my-requests")
def my_requests(user=Depends(get_user)):

    with closing(get_db()) as db:

        rows = db.execute(
            """
            SELECT *
            FROM LeaveRequest
            WHERE employee_id = ?
            ORDER BY id
        """,
            (user["id"],),
        ).fetchall()

        return [dict(row) for row in rows]
