-- =====================================================
-- VIEWS
-- =====================================================

USE war_conflict_relief;

-- View 1: Active_Conflicts_View
-- Shows only currently active conflicts with related camp count
CREATE OR REPLACE VIEW Active_Conflicts_View AS
SELECT 
  c.id,
  c.name,
  c.region,
  c.country,
  c.start_date,
  c.severity,
  c.status,
  c.affected_population,
  COUNT(DISTINCT rc.id) as total_camps,
  COUNT(DISTINCT r.id) as total_refugees,
  c.created_at
FROM Conflicts c
LEFT JOIN Relief_Camps rc ON c.id = rc.conflict_id
LEFT JOIN Refugees r ON rc.id = r.camp_id
WHERE c.status = 'Active'
GROUP BY c.id
ORDER BY 
  CASE c.severity 
    WHEN 'Critical' THEN 1 
    WHEN 'High' THEN 2 
    WHEN 'Medium' THEN 3 
    WHEN 'Low' THEN 4 
  END,
  c.start_date DESC;

-- View 2: Camp_Occupancy_View
-- Shows occupancy percentage and remaining capacity for all camps
CREATE OR REPLACE VIEW Camp_Occupancy_View AS
SELECT 
  c.id,
  c.name,
  c.location,
  c.capacity,
  c.current_occupancy,
  (c.capacity - c.current_occupancy) as remaining_capacity,
  ROUND((c.current_occupancy / c.capacity) * 100, 2) as occupancy_percentage,
  CASE 
    WHEN (c.current_occupancy / c.capacity) >= 0.95 THEN 'Critical'
    WHEN (c.current_occupancy / c.capacity) >= 0.80 THEN 'High'
    WHEN (c.current_occupancy / c.capacity) >= 0.60 THEN 'Moderate'
    ELSE 'Low'
  END as occupancy_status,
  c.food_supply_status,
  c.medical_support,
  co.name as conflict_name,
  co.severity as conflict_severity
FROM Relief_Camps c
LEFT JOIN Conflicts co ON c.conflict_id = co.id
ORDER BY occupancy_percentage DESC;

-- View 3: Emergency_HighPriority_View
-- Shows only urgent (Critical and High) emergency requests
CREATE OR REPLACE VIEW Emergency_HighPriority_View AS
SELECT 
  e.id,
  e.request_type,
  e.urgency_level,
  e.description,
  e.request_date,
  e.status,
  e.camp_id,
  c.name as camp_name,
  c.location as camp_location,
  co.name as conflict_name,
  co.region as conflict_region,
  DATEDIFF(CURDATE(), e.request_date) as days_pending,
  e.created_at
FROM Emergency_Requests e
JOIN Relief_Camps c ON e.camp_id = c.id
JOIN Conflicts co ON c.conflict_id = co.id
WHERE e.urgency_level IN ('Critical', 'High')
  AND e.status != 'Resolved'
ORDER BY 
  CASE e.urgency_level 
    WHEN 'Critical' THEN 1 
    WHEN 'High' THEN 2 
  END,
  e.request_date ASC;

-- View 4: Aid_Summary_View (Bonus)
CREATE OR REPLACE VIEW Aid_Summary_View AS
SELECT 
  a.aid_type,
  COUNT(*) as total_distributions,
  SUM(a.quantity) as total_quantity,
  AVG(a.quantity) as avg_quantity,
  c.name as most_recent_camp,
  MAX(a.distribution_date) as last_distribution
FROM Aid_Distributions a
JOIN Relief_Camps c ON a.camp_id = c.id
GROUP BY a.aid_type
ORDER BY total_quantity DESC;
