from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

from app.modules.enquiries.service import EnquiryStatus
from app.modules.orders.service import OrderStatus

TrendRange = Literal["day", "week", "month", "year"]
CalendarEventType = Literal["site_visit", "follow_up", "delivery"]
KpiId = Literal["newEnquiries", "totalOrders", "totalSales", "pendingPayments"]
KpiFormat = Literal["number", "currency"]


class CamelModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
    )


class DashboardKpiMetric(CamelModel):
    id: KpiId
    value: int
    delta_percent: int | None
    format: KpiFormat


class RevenueTrendPoint(CamelModel):
    date: str
    label: str | None = None
    sales_paise: int
    enquiries: int


class EnquiryStatusSlice(CamelModel):
    status: EnquiryStatus
    count: int


class DashboardOrderPaymentSummary(CamelModel):
    paid_orders: int
    pending_orders: int


class RecentEnquiryItem(CamelModel):
    id: str
    enquiry_no: str
    contact_name: str
    location: str
    sport: str
    status: EnquiryStatus
    created_at: datetime


class RecentOrderItem(CamelModel):
    id: str
    order_no: str
    customer_name: str
    total_paise: int
    status: OrderStatus
    created_at: datetime


class DashboardCalendarEvent(CamelModel):
    id: str
    date: str  # YYYY-MM-DD
    time: str
    title: str
    location: str
    type: CalendarEventType


class DashboardSnapshotResponse(CamelModel):
    kpis: list[DashboardKpiMetric]
    trend: list[RevenueTrendPoint]
    trend_by_range: dict[TrendRange, list[RevenueTrendPoint]]
    enquiry_breakdown: list[EnquiryStatusSlice]
    order_payment_summary: DashboardOrderPaymentSummary
    recent_enquiries: list[RecentEnquiryItem]
    recent_orders: list[RecentOrderItem]
    calendar_events: list[DashboardCalendarEvent]
