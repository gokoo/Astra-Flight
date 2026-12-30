-- 灵枢 / 查看明细与名单
-- PostgreSQL. All rows, people and project names in this file are fictional.
-- Execute the whole file in a clean session. Only a transaction-local table is used.
BEGIN;
CREATE TEMP TABLE v_project_member (
  employee_id text NOT NULL,
  name text, unit text, job_grade_now text, project_name text, role_position text,
  total_days integer, year integer
) ON COMMIT DROP;

INSERT INTO v_project_member VALUES
  ('A01','林乔','青岚','T5','订单导入','开发',18,2026),
  ('A01','林乔','青岚','T5','发票核对','开发', 7,2026),
  ('A02','徐川','青岚','T4','订单导入','开发',12,2026),
  ('A03','周然','青岚','T4','发票核对','开发',14,2026),
  ('A04','夏宁','青岚','T4','发票核对','测试', 8,2026),
  ('A05','方禾','青岚','T5','订单导入','开发', 0,2026),
  ('A06','陆遥','青岚','T4','年末盘点','开发',20,2025),
  ('B01','闻溪','云帆','T4','任务调度','开发', 8,2026),
  ('B02','陈澈','云帆','T4','任务调度','开发',17,2026),
  ('B03','余安','云帆','T4','消息投递','开发',16,2026),
  ('B04','许一','云帆','T5','任务调度','开发',12,2026),
  ('B05','叶苏','云帆','T4','消息投递','测试',12,2026),
  ('B06','林简','云帆','T4','任务调度','测试',12,2026),
  ('C01','舒月','白露','T4','工单检索','开发',15,2026),
  ('C02','柯怡','白露','T4','工单检索','开发',10,2026),
  ('C03','简羽','白露','T3','工单检索','测试', 9,2026),
  ('D01','罗清','松林','T4','售后回访','开发', 9,2026),
  ('D02','温林','松林','T5','售后回访','开发',21,2026),
  ('D03','齐勤','松林','T4','售后回访','开发',11,2026),
  ('D04','曹思','松林','T4','售后回访','开发',14,2026),
  ('D05','安平','松林','T4','会员查询','开发',12,2026),
  ('D06','邓晴','松林','T5','会员查询','测试',13,2026),
  ('D07','宋竹','松林','T5','售后回访','测试', 8,2026);

-- [chart] Unit 青岚 has three developers and one tester.
SELECT unit,
       COUNT(DISTINCT employee_id) FILTER (WHERE role_position = '开发') AS dev,
       COUNT(DISTINCT employee_id) FILTER (WHERE role_position = '测试') AS qa
FROM v_project_member
WHERE year = 2026 AND total_days > 0
GROUP BY unit
ORDER BY dev DESC;

-- [rows] Five assignments for this unit. Four developer rows belong to three people.
SELECT employee_id, name, project_name, role_position, total_days
FROM v_project_member
WHERE year = 2026 AND total_days > 0 AND unit = '青岚'
ORDER BY employee_id, project_name;

-- [detail] Plan from build_drill_query, rendered with a literal in place of the bound unit.
-- ORDER BY only fixes the employee. Either project for A01 is legal.
SELECT DISTINCT ON (employee_id)
       employee_id, name, unit, job_grade_now, project_name, role_position, total_days
FROM v_project_member
WHERE (year = 2026 AND total_days > 0)
  AND ((unit)::text = '青岚')
  AND (role_position = '开发')
ORDER BY employee_id;

-- [rollup] Alternative for this example, not the version running in the product.
-- First get one row per ID, then show all its contributing assignments.
SELECT employee_id, array_agg(project_name ORDER BY project_name) AS projects,
       sum(total_days) AS days
FROM v_project_member
WHERE year = 2026 AND total_days > 0 AND unit = '青岚' AND role_position = '开发'
GROUP BY employee_id
ORDER BY employee_id;

-- [add] Record a previously missing allocation. The saved chart still reads three.
UPDATE pg_temp.v_project_member SET total_days = 6 WHERE employee_id = 'A05';
SELECT array_agg(DISTINCT employee_id ORDER BY employee_id) AS now_four
FROM v_project_member
WHERE year = 2026 AND total_days > 0 AND unit = '青岚' AND role_position = '开发';

-- [swap] One out, one in. Row count alone can no longer reveal the change.
UPDATE pg_temp.v_project_member SET total_days = 0 WHERE employee_id = 'A03';
SELECT array_agg(DISTINCT employee_id ORDER BY employee_id) AS now_three
FROM v_project_member
WHERE year = 2026 AND total_days > 0 AND unit = '青岚' AND role_position = '开发';

ROLLBACK;
