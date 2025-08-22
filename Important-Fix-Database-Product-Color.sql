-- select "productId", "colorId", "id"
-- from public."ProductColors"
-- order by "productId", "colorId", "id"

delete from public."ProductColors" as "P1"
using public."ProductColors" as "P2"
where "P1"."id" > "P2"."id"
and "P1"."productId" = "P2"."productId"
and "P1"."colorId" = "P2"."colorId"