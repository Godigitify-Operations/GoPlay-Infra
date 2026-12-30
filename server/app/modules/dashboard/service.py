from calendar import monthrange
from datetime import UTC, date, datetime, time, timedelta, timezone, tzinfo
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.modules.dashboard.schemas import (
    DashboardCalendarEvent,
    DashboardKpiMetric,
    DashboardOrderPaymentSummary,
    DashboardSnapshotResponse,
    EnquiryStatusSlice,
    RecentEnquiryItem,
    RecentOrderItem,
    RevenueTrendPoint,
    TrendRange,
)
from app.modules.enquiries.service import EnquiryService, EnquiryStatus
from app.modules.orders.service import PAID_ORDER_STATUSES, OrderService, OrderStatus


def compute_delta_percent(current: int, previous: int) -> int:
    if previous == 0:
        return 0 if current == 0 else 100
    return round(((current - previous) / previous) * 100)


def _resolve_timezone(tz_name: str) -> tuple[tzinfo, str]:
    try:
        return ZoneInfo(tz_name), tz_name
    except ZoneInfoNotFoundError as exc:
        if tz_name == "Asia/Kolkata":
            # India observes fixed UTC+05:30 with no daylight saving time.
            return timezone(timedelta(hours=5, minutes=30), name="IST"), "Asia/Kolkata"
        raise ValueError(f"Invalid APP_TIMEZONE: {tz_name!r}") from exc


def _format_local_time(dt_utc: datetime, tz: tzinfo) -> str:
    local_dt = dt_utc.astimezone(tz)
    return local_dt.strftime("%I:%M %p")


def _hour_label(hour: int) -> str:
    if hour == 0:
        return "12 AM"
    if hour < 12:
        return f"{hour} AM"
    if hour == 12:
        return "12 PM"
    return f"{hour - 12} PM"


class DashboardService:
    def __init__(self, session: AsyncSession) -> None:
        self._settings = get_settings()
        self._tz, self._tz_name = _resolve_timezone(self._settings.app_timezone)
        self._enquiries = EnquiryService(session)
        self._orders = OrderService(session)

    def _to_utc_bounds(
        self, start_local: datetime, end_local: datetime
    ) -> tuple[datetime, datetime]:
        return (
            start_local.replace(tzinfo=self._tz).astimezone(UTC),
            end_local.replace(tzinfo=self._tz).astimezone(UTC),
        )

    def _resolve_anchor_date(self, anchor_date: date | None) -> date:
        if anchor_date is not None:
            return anchor_date
        return datetime.now(self._tz).date()

    def _resolve_month_bounds(self, month_str: str | None, fallback: date) -> tuple[int, int]:
        if month_str:
            year_s, mon_s = month_str.split("-")
            return int(year_s), int(mon_s)
        return fallback.year, fallback.month

    async def get_trend_series(
        self,
        trend_range: TrendRange,
        anchor_date: date | None = None,
    ) -> list[RevenueTrendPoint]:
        anchor = self._resolve_anchor_date(anchor_date)

        if trend_range == "day":
            start_local = datetime.combine(anchor, time(9, 0))
            end_local = datetime.combine(anchor, time(21, 0))
            start_utc, end_utc = self._to_utc_bounds(start_local, end_local)
            sales_map = await self._orders.sum_sales_by_bucket(
                "hour", start_utc, end_utc, self._tz_name
            )
            enq_map = await self._enquiries.count_by_bucket(
                "hour", start_utc, end_utc, self._tz_name
            )
            points: list[RevenueTrendPoint] = []
            for hour in range(9, 21):
                key = datetime.combine(anchor, time(hour, 0))
                points.append(
                    RevenueTrendPoint(
                        date=key.replace(tzinfo=self._tz).astimezone(UTC).isoformat(),
                        label=_hour_label(hour),
                        sales_paise=sales_map.get(key, 0),
                        enquiries=enq_map.get(key, 0),
                    )
                )
            return points

        if trend_range in ("week", "month"):
            if trend_range == "week":
                start_day = anchor - timedelta(days=anchor.weekday())
                days = 7
            else:
                start_day = anchor.replace(day=1)
                days = monthrange(anchor.year, anchor.month)[1]
            start_local = datetime.combine(start_day, time.min)
            end_local = datetime.combine(start_day + timedelta(days=days), time.min)
            start_utc, end_utc = self._to_utc_bounds(start_local, end_local)
            sales_map = await self._orders.sum_sales_by_bucket(
                "day", start_utc, end_utc, self._tz_name
            )
            enq_map = await self._enquiries.count_by_bucket(
                "day", start_utc, end_utc, self._tz_name
            )
            points = []
            for offset in range(days):
                d = start_day + timedelta(days=offset)
                key = datetime.combine(d, time.min)
                points.append(
                    RevenueTrendPoint(
                        date=d.isoformat(),
                        sales_paise=sales_map.get(key, 0),
                        enquiries=enq_map.get(key, 0),
                    )
                )
            return points

        # trend_range == "year"
        year = anchor.year
        start_local = datetime(year, 1, 1)
        end_local = datetime(year + 1, 1, 1)
        start_utc, end_utc = self._to_utc_bounds(start_local, end_local)
        sales_map = await self._orders.sum_sales_by_bucket(
            "month", start_utc, end_utc, self._tz_name
        )
        enq_map = await self._enquiries.count_by_bucket(
            "month", start_utc, end_utc, self._tz_name
        )
        points = []
        for month in range(1, 13):
            key = datetime(year, month, 1)
            points.append(
                RevenueTrendPoint(
                    date=key.date().isoformat(),
                    label=key.strftime("%b"),
                    sales_paise=sales_map.get(key, 0),
                    enquiries=enq_map.get(key, 0),
                )
            )
        return points

    async def get_calendar_events(
        self,
        month: str | None = None,
        anchor_date: date | None = None,
    ) -> list[DashboardCalendarEvent]:
        anchor = self._resolve_anchor_date(anchor_date)
        year, mon = self._resolve_month_bounds(month, anchor)
        last_day = monthrange(year, mon)[1]
        start_local = datetime(year, mon, 1)
        end_local = datetime(year, mon, last_day) + timedelta(days=1)
        start_utc, end_utc = self._to_utc_bounds(start_local, end_local)

        scheduled_enquiries = await self._enquiries.list_scheduled_in_window(start_utc, end_utc)
        deliveries = await self._orders.list_deliveries_in_window(start_utc, end_utc)

        scheduled_events: list[tuple[datetime, DashboardCalendarEvent]] = []
        for enq in scheduled_enquiries:
            if enq.site_visit_at is not None and start_utc <= enq.site_visit_at < end_utc:
                local_dt = enq.site_visit_at.astimezone(self._tz)
                scheduled_events.append(
                    (
                        local_dt,
                        DashboardCalendarEvent(
                            id=f"sv-{enq.id}",
                            date=local_dt.date().isoformat(),
                            time=_format_local_time(enq.site_visit_at, self._tz),
                            title=f"{enq.contact_name} — {enq.sport or 'Site visit'}",
                            location=enq.location or enq.enquiry_no,
                            type="site_visit",
                        ),
                    )
                )
            if enq.follow_up_at is not None and start_utc <= enq.follow_up_at < end_utc:
                local_dt = enq.follow_up_at.astimezone(self._tz)
                scheduled_events.append(
                    (
                        local_dt,
                        DashboardCalendarEvent(
                            id=f"fu-{enq.id}",
                            date=local_dt.date().isoformat(),
                            time=_format_local_time(enq.follow_up_at, self._tz),
                            title=f"{enq.contact_name} — Follow-up",
                            location=enq.location or enq.enquiry_no,
                            type="follow_up",
                        ),
                    )
                )

        for order in deliveries:
            if order.dispatch_at is not None and start_utc <= order.dispatch_at < end_utc:
                local_dt = order.dispatch_at.astimezone(self._tz)
                scheduled_events.append(
                    (
                        local_dt,
                        DashboardCalendarEvent(
                            id=f"dl-{order.id}",
                            date=local_dt.date().isoformat(),
                            time=_format_local_time(order.dispatch_at, self._tz),
                            title=f"{order.customer_name} — Order dispatch",
                            location=order.order_no,
                            type="delivery",
                        ),
                    )
                )

        scheduled_events.sort(key=lambda item: (item[0], item[1].id))
        return [event for _, event in scheduled_events]

    async def get_snapshot(
        self,
        trend_range: TrendRange = "month",
        anchor_date: date | None = None,
        month: str | None = None,
        recent_limit: int = 12,
    ) -> DashboardSnapshotResponse:
        anchor = self._resolve_anchor_date(anchor_date)
        curr_start_local = datetime(anchor.year, anchor.month, 1)
        next_month_date = (curr_start_local.date() + timedelta(days=32)).replace(day=1)
        curr_end_local = datetime.combine(next_month_date, time.min)
        prev_start_date = (curr_start_local.date() - timedelta(days=1)).replace(day=1)
        prev_start_local = datetime.combine(prev_start_date, time.min)

        curr_start_utc, curr_end_utc = self._to_utc_bounds(curr_start_local, curr_end_local)
        prev_start_utc, prev_end_utc = self._to_utc_bounds(prev_start_local, curr_start_local)

        new_enq_curr = await self._enquiries.count_created_in_window(curr_start_utc, curr_end_utc)
        new_enq_prev = await self._enquiries.count_created_in_window(prev_start_utc, prev_end_utc)

        orders_curr = await self._orders.count_in_window(curr_start_utc, curr_end_utc)
        orders_prev = await self._orders.count_in_window(prev_start_utc, prev_end_utc)

        sales_curr = await self._orders.sum_paid_sales_paise(curr_start_utc, curr_end_utc)
        sales_prev = await self._orders.sum_paid_sales_paise(prev_start_utc, prev_end_utc)

        order_status_counts = await self._orders.count_by_status()
        pending_curr = order_status_counts.get(OrderStatus.PENDING_PAYMENT, 0)

        kpis = [
            DashboardKpiMetric(
                id="newEnquiries",
                value=new_enq_curr,
                delta_percent=compute_delta_percent(new_enq_curr, new_enq_prev),
                format="number",
            ),
            DashboardKpiMetric(
                id="totalOrders",
                value=orders_curr,
                delta_percent=compute_delta_percent(orders_curr, orders_prev),
                format="number",
            ),
            DashboardKpiMetric(
                id="totalSales",
                value=sales_curr,
                delta_percent=compute_delta_percent(sales_curr, sales_prev),
                format="currency",
            ),
            DashboardKpiMetric(
                id="pendingPayments",
                value=pending_curr,
                delta_percent=None,
                format="number",
            ),
        ]

        trend_day = await self.get_trend_series("day", anchor)
        trend_week = await self.get_trend_series("week", anchor)
        trend_month = await self.get_trend_series("month", anchor)
        trend_year = await self.get_trend_series("year", anchor)
        trend_by_range: dict[TrendRange, list[RevenueTrendPoint]] = {
            "day": trend_day,
            "week": trend_week,
            "month": trend_month,
            "year": trend_year,
        }

        status_counts = await self._enquiries.count_by_status()
        enquiry_breakdown = [
            EnquiryStatusSlice(status=status, count=status_counts.get(status, 0))
            for status in EnquiryStatus
        ]

        order_payment_summary = DashboardOrderPaymentSummary(
            paid_orders=sum(
                order_status_counts.get(status, 0)
                for status in (*PAID_ORDER_STATUSES, OrderStatus.RETURN_REQUESTED)
            ),
            pending_orders=order_status_counts.get(OrderStatus.PENDING_PAYMENT, 0),
        )

        recent_enquiries = [
            RecentEnquiryItem(
                id=str(item.id),
                enquiry_no=item.enquiry_no,
                contact_name=item.contact_name,
                location=item.location,
                sport=item.sport,
                status=item.status,
                created_at=item.created_at,
            )
            for item in await self._enquiries.list_recent(recent_limit)
        ]

        recent_orders = [
            RecentOrderItem(
                id=str(item.id),
                order_no=item.order_no,
                customer_name=item.customer_name,
                total_paise=item.total_paise,
                status=item.status,
                created_at=item.created_at,
            )
            for item in await self._orders.list_recent(recent_limit)
        ]

        calendar_events = await self.get_calendar_events(month=month, anchor_date=anchor)

        return DashboardSnapshotResponse(
            kpis=kpis,
            trend=trend_by_range[trend_range],
            trend_by_range=trend_by_range,
            enquiry_breakdown=enquiry_breakdown,
            order_payment_summary=order_payment_summary,
            recent_enquiries=recent_enquiries,
            recent_orders=recent_orders,
            calendar_events=calendar_events,
        )
