"""Admin: projects (portfolio)."""

from typing import Annotated

from fastapi import APIRouter, Query, Request
from sqlalchemy import or_, select
from sqlalchemy.orm import selectinload

from app.core.deps import Admin, DbSession, require
from app.core.request_meta import client_ip
from app.models import Category, Industry, Media, Product, Project, Service
from app.models.catalogue import (
    project_categories,
    project_media,
    project_products,
    project_services,
)
from app.models.enums import ContentStatus
from app.schemas.catalogue import ProjectIn, ProjectListItem, ProjectOut
from app.schemas.common import Page
from app.services import audit, jobs
from app.services.admin_crud import (
    commit_or_409,
    ensure_exist,
    flush_or_409,
    get_or_404,
    linked_ids,
    paginate,
    redirect_moved_url,
    replace_links,
    save_seo,
    snapshot,
)

router = APIRouter(prefix="/projects", tags=["admin: projects"])
WRITE = require("projects:write")
FIELDS = (
    "title",
    "slug",
    "location",
    "year",
    "client_name",
    "client_permission",
    "scope",
    "area_sqft",
    "duration",
    "before_image_id",
    "video_id",
    "video_url",
    "industry_id",
    "featured",
    "sort_order",
    "status",
)
DETAIL = (
    selectinload(Project.seo),
    selectinload(Project.gallery),
    selectinload(Project.before_image),
    selectinload(Project.video),
)
LINKS = (
    (project_services, "service_id", "service_ids"),
    (project_products, "product_id", "product_ids"),
    (project_categories, "category_id", "category_ids"),
)


async def _out(db: DbSession, project_id: int) -> ProjectOut:
    db.expire_all()
    project = await get_or_404(db, Project, project_id, *DETAIL)
    extra = {
        field: await linked_ids(db, table, "project_id", project_id, col)
        for table, col, field in LINKS
    }
    return ProjectOut.model_validate(project).model_copy(update=extra)


@router.get("", response_model=Page[ProjectListItem], operation_id="adminListProjects")
async def list_projects(
    _admin: Admin,
    db: DbSession,
    q: str | None = None,
    industry_id: int | None = None,
    status_: Annotated[ContentStatus | None, Query(alias="status")] = None,
    page: int = 1,
    page_size: int = 50,
) -> Page[ProjectListItem]:
    stmt = select(Project).order_by(
        Project.sort_order, Project.year.desc().nulls_last(), Project.title
    )
    if q:
        like = f"%{q}%"
        stmt = stmt.where(
            or_(Project.title.ilike(like), Project.location.ilike(like), Project.slug.ilike(like))
        )
    if industry_id:
        stmt = stmt.where(Project.industry_id == industry_id)
    if status_:
        stmt = stmt.where(Project.status == status_)
    rows, total = await paginate(db, stmt, page, page_size)
    return Page(
        items=[ProjectListItem.model_validate(p) for p in rows],
        total=total,
        page=page,
        page_size=min(max(page_size, 1), 100),
    )


@router.get("/{project_id}", response_model=ProjectOut, operation_id="adminGetProject")
async def get_project(project_id: int, _admin: Admin, db: DbSession) -> ProjectOut:
    return await _out(db, project_id)


async def _validate(db: DbSession, body: ProjectIn) -> None:
    await ensure_exist(db, Industry, [body.industry_id], "industry_id")
    await ensure_exist(
        db,
        Media,
        [body.seo.og_image_id, body.before_image_id, body.video_id, *body.gallery_ids],
        "gallery_ids",
    )
    await ensure_exist(db, Service, body.service_ids, "service_ids")
    await ensure_exist(db, Product, body.product_ids, "product_ids")
    await ensure_exist(db, Category, body.category_ids, "category_ids")


async def _save_links(db: DbSession, project_id: int, body: ProjectIn) -> None:
    await replace_links(db, project_media, "project_id", project_id, "media_id", body.gallery_ids)
    for table, col, field in LINKS:
        await replace_links(db, table, "project_id", project_id, col, getattr(body, field))


@router.post(
    "",
    response_model=ProjectOut,
    status_code=201,
    operation_id="adminCreateProject",
    dependencies=[WRITE],
)
async def create_project(
    body: ProjectIn, admin: Admin, db: DbSession, request: Request
) -> ProjectOut:
    await _validate(db, body)
    project = Project(**body.model_dump(include=set(FIELDS)))
    project.seo_id = await save_seo(db, None, body.seo)
    db.add(project)
    await flush_or_409(db)
    await _save_links(db, project.id, body)
    audit.record(
        db,
        user_id=admin.id,
        action="create",
        entity="project",
        entity_id=project.id,
        changes=audit.diff({}, snapshot(project, FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
    return await _out(db, project.id)


@router.put(
    "/{project_id}",
    response_model=ProjectOut,
    operation_id="adminUpdateProject",
    dependencies=[WRITE],
)
async def update_project(
    project_id: int, body: ProjectIn, admin: Admin, db: DbSession, request: Request
) -> ProjectOut:
    project = await get_or_404(db, Project, project_id)
    await _validate(db, body)
    before = snapshot(project, FIELDS)
    was_published = project.status == ContentStatus.PUBLISHED
    for field, value in body.model_dump(include=set(FIELDS)).items():
        setattr(project, field, value)
    project.seo_id = await save_seo(db, project.seo_id, body.seo)
    await _save_links(db, project_id, body)
    if was_published:
        await redirect_moved_url(db, f"/projects/{before['slug']}", f"/projects/{project.slug}")
    audit.record(
        db,
        user_id=admin.id,
        action="update",
        entity="project",
        entity_id=project_id,
        changes=audit.diff(before, snapshot(project, FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
    return await _out(db, project_id)


@router.delete(
    "/{project_id}", status_code=204, operation_id="adminDeleteProject", dependencies=[WRITE]
)
async def delete_project(project_id: int, admin: Admin, db: DbSession, request: Request) -> None:
    project = await get_or_404(db, Project, project_id)
    await db.delete(project)
    audit.record(
        db,
        user_id=admin.id,
        action="delete",
        entity="project",
        entity_id=project_id,
        changes=audit.diff(snapshot(project, FIELDS), {}),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
