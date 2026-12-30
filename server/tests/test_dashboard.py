from datetime import UTC, datetime, timedelta
from typing import Any

import jwt
import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.core.db import get_db
from app.main import create_app
from app.modules.dashboard.schemas import (
    DashboardCalendarEvent,
    DashboardKpiMetric,
    DashboardOrderPaymentSummary,
    DashboardSnapshotResponse,
    EnquiryStatusSlice,
    RevenueTrendPoint,
)
from app.modules.dashboard.service import (
    DashboardService,
    _resolve_timezone,
    compute_delta_percent,
)
from app.modules.enquiries.models import Enquiry, EnquiryStatus
from app.modules.enquiries.repository import EnquiryRepository
from app.modules.orders.models import Order, OrderStatus
from app.modules.orders.repository import OrderRepository


@pytest.fixture()
def ed25519_keys() -> tuple[str, str]:
    private_key = Ed25519PrivateKey.generate()
    private_pem = private_key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption(),
    ).decode("utf-8")
    public_pem = private_key.public_key().public_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PublicFormat.SubjectPublicKeyInfo,
    ).decode("utf-8")
    return private_pem, public_pem


def _make_token(private_pem: str, role: str, sub: str = "user-1") -> str:
    now = datetime.now(UTC)
    return jwt.encode(
        {
            "sub": sub,
            "role": role,
            "iss": "goplay-client",
            "aud": "goplay-server",
            "iat": int(now.timestamp()),
            "exp": int((now + timedelta(minutes=5)).timestamp()),
        },
        private_pem,
        algorithm="EdDSA",
    )


def _empty_snapshot() -> DashboardSnapshotResponse:
    return DashboardSnapshotResponse(
        kpis=[
            DashboardKpiMetric(id="newEnquiries", value=0, delta_percent=0, format="number"),
            DashboardKpiMetric(id="totalOrders", value=0, delta_percent=0, format="number"),
            DashboardKpiMetric(id="totalSales", value=0, delta_percent=0, format="currency"),
            DashboardKpiMetric(id="pendingPayments", value=0, delta_percent=0, format="number"),
        ],
        trend=[RevenueTrendPoint(date="2026-12-29", sales_paise=0, enquiries=0)],
        trend_by_range={
            "day": [],
            "week": [],
            "month": [],
            "year": [],
        },
        enquiry_breakdown=[
            EnquiryStatusSlice(status=status, count=0) for status in EnquiryStatus
        ],
        order_payment_summary=DashboardOrderPaymentSummary(paid_orders=0, pending_orders=0),
        recent_enquiries=[],
        recent_orders=[],
        calendar_events=[],
    )


@pytest.fixture()
def client(
    monkeypatch: pytest.MonkeyPatch,
    ed25519_keys: tuple[str, str],
) -> TestClient:
    _, public_pem = ed25519_keys
    monkeypatch.setenv("INTERNAL_JWT_PUBLIC_KEY", public_pem)
    get_settings.cache_clear()

    app = create_app()

    async def override_db() -> Any:
        yield object()

    app.dependency_overrides[get_db] = override_db
    return TestClient(app)


def test_health_endpoint(client: TestClient) -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
    assert "X-Request-ID" in response.headers


def test_dashboard_requires_internal_token(client: TestClient) -> None:
    response = client.get("/api/v1/admin/dashboard")
    assert response.status_code == 401
    body = response.json()
    assert body["code"] == "1100"
    assert "message" in body
    assert "fields" in body


def test_dashboard_rejects_invalid_token(client: TestClient) -> None:
    response = client.get(
        "/api/v1/admin/dashboard",
        headers={"Authorization": "Bearer not-a-real-token"},
    )
    assert response.status_code == 401
    assert response.json()["code"] == "1101"


def test_dashboard_rejects_non_admin_role(
    client: TestClient,
    ed25519_keys: tuple[str, str],
) -> None:
    private_pem, _ = ed25519_keys
    token = _make_token(private_pem, role="customer")
    response = client.get(
        "/api/v1/admin/dashboard",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 403
    assert response.json()["code"] == "1102"


def test_dashboard_returns_camel_case_snapshot(
    client: TestClient,
    ed25519_keys: tuple[str, str],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    async def fake_snapshot(self: DashboardService, **_kwargs: Any) -> DashboardSnapshotResponse:
        return _empty_snapshot()

    monkeypatch.setattr(DashboardService, "get_snapshot", fake_snapshot)
    private_pem, _ = ed25519_keys
    token = _make_token(private_pem, role="admin")

    response = client.get(
        "/api/v1/admin/dashboard?range=month&recentLimit=12",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    body = response.json()
    assert "trendByRange" in body
    assert "enquiryBreakdown" in body
    assert "recentEnquiries" in body
    assert "recentOrders" in body
    assert "calendarEvents" in body
    assert len(body["enquiryBreakdown"]) == 6


def test_dashboard_validates_query_params(
    client: TestClient,
    ed25519_keys: tuple[str, str],
) -> None:
    private_pem, _ = ed25519_keys
    token = _make_token(private_pem, role="admin")

    bad_range = client.get(
        "/api/v1/admin/dashboard?range=century",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert bad_range.status_code == 422
    assert bad_range.json()["code"] == "1001"

    bad_month = client.get(
        "/api/v1/admin/dashboard/calendar?month=2026-13",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert bad_month.status_code == 422
    assert bad_month.json()["code"] == "1001"


def test_dashboard_calendar_endpoint(
    client: TestClient,
    ed25519_keys: tuple[str, str],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    async def fake_calendar(
        self: DashboardService, **_kwargs: Any
    ) -> list[DashboardCalendarEvent]:
        return [
            DashboardCalendarEvent(
                id="sv-1",
                date="2026-12-23",
                time="10:30 AM",
                title="Greenfield School — Turf inspection",
                location="Pune",
                type="site_visit",
            )
        ]

    monkeypatch.setattr(DashboardService, "get_calendar_events", fake_calendar)
    private_pem, _ = ed25519_keys
    token = _make_token(private_pem, role="admin")

    response = client.get(
        "/api/v1/admin/dashboard/calendar?month=2026-12",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    assert response.json()[0]["type"] == "site_visit"


def test_compute_delta_percent() -> None:
    assert compute_delta_percent(0, 0) == 0
    assert compute_delta_percent(5, 0) == 100
    assert compute_delta_percent(15, 10) == 50
    assert compute_delta_percent(3, 4) == -25


def test_resolve_timezone_valid_and_invalid() -> None:
    tz, tz_name = _resolve_timezone("Asia/Kolkata")
    assert tz_name == "Asia/Kolkata"
    assert tz.utcoffset(datetime(2026, 12, 30, tzinfo=UTC)) == timedelta(
        hours=5, minutes=30
    )

    with pytest.raises(ValueError, match="Invalid APP_TIMEZONE"):
        _resolve_timezone("Invalid/Timezone_Name")


@pytest.mark.asyncio
async def test_dashboard_trend_windows_match_calendar_ranges(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("APP_TIMEZONE", "Asia/Kolkata")
    get_settings.cache_clear()
    service = DashboardService(session=None)  # type: ignore[arg-type]
    queried_windows: dict[str, tuple[datetime, datetime]] = {}

    async def fake_sales(
        bucket: str,
        start: datetime,
        end: datetime,
        _tz_name: str,
    ) -> dict[datetime, int]:
        queried_windows[f"sales-{bucket}"] = (start, end)
        return {}

    async def fake_enquiries(
        bucket: str,
        start: datetime,
        end: datetime,
        _tz_name: str,
    ) -> dict[datetime, int]:
        queried_windows[f"enquiries-{bucket}"] = (start, end)
        return {}

    monkeypatch.setattr(service._orders, "sum_sales_by_bucket", fake_sales)
    monkeypatch.setattr(service._enquiries, "count_by_bucket", fake_enquiries)
    anchor = datetime(2026, 12, 30).date()

    month = await service.get_trend_series("month", anchor)
    week = await service.get_trend_series("week", anchor)
    day = await service.get_trend_series("day", anchor)

    assert len(month) == 31
    assert month[0].date == "2026-12-01"
    assert len(week) == 7
    assert week[0].date == "2026-12-28"
    assert week[-1].date == "2027-01-03"
    assert len(day) == 12
    assert [point.label for point in day] == [
        "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM",
        "3 PM", "4 PM", "5 PM", "6 PM", "7 PM", "8 PM",
    ]
    assert queried_windows["sales-hour"] == (
        datetime(2026, 12, 30, 3, 30, tzinfo=UTC),
        datetime(2026, 12, 30, 15, 30, tzinfo=UTC),
    )


@pytest.mark.asyncio
async def test_enquiry_created_count_does_not_filter_current_status() -> None:
    captured_sql: list[str] = []

    class _FakeResult:
        def scalar_one(self) -> int:
            return 0

    class _FakeSession:
        async def execute(self, stmt: Any) -> _FakeResult:
            captured_sql.append(str(stmt))
            return _FakeResult()

    repo = EnquiryRepository(_FakeSession())  # type: ignore[arg-type]
    start = datetime(2026, 12, 1, tzinfo=UTC)
    end = datetime(2027, 1, 1, tzinfo=UTC)

    await repo.count_in_window(start, end)

    assert len(captured_sql) == 1
    assert "enquiries.status" not in captured_sql[0]


@pytest.mark.asyncio
async def test_order_status_summary_has_no_creation_window_filter() -> None:
    captured_sql: list[str] = []

    class _FakeResult:
        def scalar_one(self) -> int:
            return 0

        def all(self) -> list[Any]:
            return []

    class _FakeSession:
        async def execute(self, stmt: Any) -> _FakeResult:
            captured_sql.append(str(stmt))
            return _FakeResult()

    repo = OrderRepository(_FakeSession())  # type: ignore[arg-type]

    await repo.count_by_status()

    assert len(captured_sql) == 1
    assert "orders.created_at" not in captured_sql[0]
    assert "GROUP BY orders.status" in captured_sql[0]


@pytest.mark.asyncio
async def test_calendar_events_sort_chronologically(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("APP_TIMEZONE", "Asia/Kolkata")
    get_settings.cache_clear()

    service = DashboardService(session=None)  # type: ignore[arg-type]

    # 2026-12-23 in IST (UTC+05:30):
    # - 12:30 PM IST = 07:00 UTC
    # - 09:30 AM IST = 04:00 UTC
    # - 12:00 AM IST = 2026-12-22 18:30 UTC
    enq_afternoon = Enquiry(
        id="e-1",
        enquiry_no="ENQ-1",
        contact_name="Afternoon",
        location="Pune",
        sport="Turf",
        status=EnquiryStatus.SITE_VISIT,
        site_visit_at=datetime(2026, 12, 23, 7, 0, tzinfo=UTC),
    )
    enq_morning = Enquiry(
        id="e-2",
        enquiry_no="ENQ-2",
        contact_name="Morning",
        location="Mumbai",
        sport="Court",
        status=EnquiryStatus.SITE_VISIT,
        site_visit_at=datetime(2026, 12, 23, 4, 0, tzinfo=UTC),
    )
    order_midnight = Order(
        id="o-1",
        order_no="ORD-1",
        customer_name="Midnight",
        total_paise=10000,
        status=OrderStatus.PAID,
        dispatch_at=datetime(2026, 12, 22, 18, 30, tzinfo=UTC),
    )

    async def fake_enquiries(_start: datetime, _end: datetime) -> list[Enquiry]:
        return [enq_afternoon, enq_morning]

    async def fake_deliveries(_start: datetime, _end: datetime) -> list[Order]:
        return [order_midnight]

    monkeypatch.setattr(service._enquiries, "list_scheduled_in_window", fake_enquiries)
    monkeypatch.setattr(service._orders, "list_deliveries_in_window", fake_deliveries)

    events = await service.get_calendar_events(month="2026-12")
    assert [e.time for e in events] == ["12:00 AM", "09:30 AM", "12:30 PM"]
    assert [e.id for e in events] == ["dl-o-1", "sv-e-2", "sv-e-1"]


@pytest.mark.asyncio
async def test_order_sales_queries_require_paid_at() -> None:
    captured_sql: list[str] = []

    class _FakeResult:
        def scalar_one(self) -> int:
            return 0

        def all(self) -> list[Any]:
            return []

    class _FakeSession:
        async def execute(self, stmt: Any) -> _FakeResult:
            captured_sql.append(str(stmt))
            return _FakeResult()

    repo = OrderRepository(_FakeSession())  # type: ignore[arg-type]
    start = datetime(2026, 12, 1, tzinfo=UTC)
    end = datetime(2027, 1, 1, tzinfo=UTC)

    await repo.sum_paid_sales_paise(start, end)
    await repo.sum_sales_by_bucket("day", start, end, "Asia/Kolkata")

    assert len(captured_sql) == 2
    for sql in captured_sql:
        assert "orders.paid_at IS NOT NULL" in sql
        assert "coalesce(orders.paid_at, orders.created_at)" not in sql


@pytest.mark.asyncio
async def test_order_repository_validates_bucket_and_limit() -> None:
    class _FakeSession:
        async def execute(self, _stmt: Any) -> Any:
            raise AssertionError("DB should not be called on invalid input")

    repo = OrderRepository(_FakeSession())  # type: ignore[arg-type]
    start = datetime(2026, 12, 1, tzinfo=UTC)
    end = datetime(2027, 1, 1, tzinfo=UTC)

    with pytest.raises(ValueError, match="bucket must be one of"):
        await repo.sum_sales_by_bucket("decade", start, end, "Asia/Kolkata")

    for bad_limit in (0, -5, 101):
        with pytest.raises(ValueError, match="limit must be between 1 and"):
            await repo.list_recent(bad_limit)


def test_order_model_has_paid_at_check_constraint() -> None:
    constraint_names = {c.name for c in Order.__table__.constraints}
    assert "ck_orders_paid_status_requires_paid_at" in constraint_names
    assert "ck_orders_dispatched_status_requires_dispatch_at" in constraint_names
    assert "ck_orders_paid_at_after_created_at" in constraint_names
    assert "ck_orders_dispatch_at_after_created_at" in constraint_names
    assert "ck_orders_dispatch_at_after_paid_at" in constraint_names
    assert "ck_orders_refunded_status_requires_paid_at" in constraint_names


def test_order_status_transition_sets_payment_timestamp() -> None:
    created_at = datetime(2026, 12, 30, 10, 0, tzinfo=UTC)
    order = Order(
        id="o-transition",
        order_no="ORD-TRANSITION",
        customer_name="Transition",
        total_paise=10000,
        status=OrderStatus.PENDING_PAYMENT,
        created_at=created_at,
        updated_at=created_at,
    )

    paid_at = datetime(2026, 12, 30, 10, 5, tzinfo=UTC)
    order.transition_status(OrderStatus.PAID, paid_at)

    assert order.status == OrderStatus.PAID
    assert order.paid_at == paid_at
    assert order.updated_at == paid_at


def test_order_status_transition_rejects_invalid_jump() -> None:
    now = datetime(2026, 12, 30, tzinfo=UTC)
    order = Order(
        id="o-invalid",
        order_no="ORD-INVALID",
        customer_name="Invalid",
        total_paise=10000,
        status=OrderStatus.PENDING_PAYMENT,
        created_at=now,
        updated_at=now,
    )

    with pytest.raises(ValueError, match="invalid order status transition"):
        order.transition_status(OrderStatus.DELIVERED, now)


def test_dashboard_snapshot_query_validation() -> None:
    from app.modules.dashboard.validator import DashboardSnapshotQuery

    query = DashboardSnapshotQuery.model_validate(
        {
            "range": "month",
            "anchorDate": "2026-12-30",
            "month": "2026-12",
            "recentLimit": 25,
        }
    )

    assert query.range == "month"
    assert str(query.anchor_date) == "2026-12-30"
    assert query.recent_limit == 25

    with pytest.raises(ValueError):
        DashboardSnapshotQuery.model_validate({"range": "century"})

    with pytest.raises(ValueError):
        DashboardSnapshotQuery.model_validate({"month": "2026-13"})


def test_order_status_request_validation() -> None:
    from app.modules.orders.validator import TransitionOrderStatusRequest

    request = TransitionOrderStatusRequest.model_validate(
        {
            "status": "paid",
            "changedAt": "2026-12-30T10:05:00Z",
        }
    )

    request.validate_transition(OrderStatus.PENDING_PAYMENT)
    with pytest.raises(ValueError, match="invalid order status transition"):
        request.validate_transition(OrderStatus.PACKED)


def test_enquiry_status_request_requires_timezone() -> None:
    from app.modules.enquiries.validator import EnquiryStatusRequest

    request = EnquiryStatusRequest.model_validate(
        {
            "status": "contacted",
            "followUpAt": "2026-12-30T10:05:00Z",
        }
    )
    assert request.follow_up_at is not None

    with pytest.raises(ValueError):
        EnquiryStatusRequest.model_validate(
            {
                "status": "contacted",
                "followUpAt": "2026-12-30T10:05:00",
            }
        )
