"""Admin: dashboard counts and dropdown options for the edit forms."""

from fastapi import APIRouter
from sqlalchemy import func, select

from app.core.deps import Admin, DbSession
from app.schemas.catalogue import AdminOptions, DashboardOut, GroupOption, OptionWithGroup
from prisma.models import (
    Category,
    Enquiry,
    EnquiryStatus,
    Industry,
    Media,
    Product,
    ProductGroup,
    Project,
    Service,
    ServiceGroup,
)

router = APIRouter(tags=["admin: overview"])


@router.get("/dashboard", response_model=DashboardOut, operation_id="adminDashboard")
async def dashboard(_admin: Admin, db: DbSession) -> DashboardOut:
    async def count(model: type, *where: object) -> int:
        stmt = select(func.count()).select_from(model)
        for clause in where:
            stmt = stmt.where(clause)  # type: ignore[arg-type]
        return (await db.execute(stmt)).scalar_one()

    return DashboardOut(
        categories=await count(Category),
        products=await count(Product),
        services=await count(Service),
        projects=await count(Project),
        industries=await count(Industry),
        media=await count(Media),
        new_enquiries=await count(Enquiry, Enquiry.status == EnquiryStatus.NEW),
    )


@router.get("/options", response_model=AdminOptions, operation_id="adminOptions")
async def options(_admin: Admin, db: DbSession) -> AdminOptions:
    categories = (
        await db.execute(
            select(Category.id, Category.name, Category.group, Category.slug).order_by(
                Category.sort_order
            )
        )
    ).all()
    services = (
        await db.execute(
            select(Service.id, Service.name, Service.group).order_by(Service.sort_order)
        )
    ).all()
    products = (
        await db.execute(
            select(Product.id, Product.name, Category.name)
            .join(Category, Category.id == Product.category_id)
            .order_by(Category.sort_order, Product.sort_order, Product.name)
        )
    ).all()
    industries = (
        await db.execute(
            select(Industry.id, Industry.name, Industry.slug).order_by(
                Industry.sort_order, Industry.name
            )
        )
    ).all()
    projects = (await db.execute(select(Project.id, Project.title).order_by(Project.title))).all()
    return AdminOptions(
        categories=[
            OptionWithGroup(id=i, name=n, group=g.label, slug=s) for i, n, g, s in categories
        ],
        products=[OptionWithGroup(id=i, name=n, group=g) for i, n, g in products],
        services=[OptionWithGroup(id=i, name=n, group=g.label) for i, n, g in services],
        industries=[OptionWithGroup(id=i, name=n, slug=s) for i, n, s in industries],
        projects=[OptionWithGroup(id=i, name=n) for i, n in projects],
        product_groups=[GroupOption(value=g.value, label=g.label) for g in ProductGroup],
        service_groups=[GroupOption(value=g.value, label=g.label) for g in ServiceGroup],
    )
