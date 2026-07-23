-- =====================================================
-- TRIGGERS
-- =====================================================

USE war_conflict_relief;

-- Trigger 1: Prevent current_occupancy > capacity in Relief_Camps
-- This trigger runs BEFORE UPDATE to enforce the occupancy constraint
DELIMITER //
CREATE TRIGGER IF NOT EXISTS trg_check_camp_occupancy
BEFORE UPDATE ON Relief_Camps
FOR EACH ROW
BEGIN
  IF NEW.current_occupancy > NEW.capacity THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Error: Current occupancy cannot exceed camp capacity';
  END IF;
END//
DELIMITER ;

-- Also check on INSERT
DELIMITER //
CREATE TRIGGER IF NOT EXISTS trg_check_camp_occupancy_insert
BEFORE INSERT ON Relief_Camps
FOR EACH ROW
BEGIN
  IF NEW.current_occupancy > NEW.capacity THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Error: Current occupancy cannot exceed camp capacity';
  END IF;
END//
DELIMITER ;

-- Trigger 2: Log aid distribution actions to Activity_Logs
DELIMITER //
CREATE TRIGGER IF NOT EXISTS trg_log_aid_distribution
AFTER INSERT ON Aid_Distributions
FOR EACH ROW
BEGIN
  INSERT INTO Activity_Logs (table_name, action, record_id, details)
  VALUES (
    'Aid_Distributions',
    'INSERT',
    NEW.id,
    CONCAT('Aid type: ', NEW.aid_type, ', Quantity: ', NEW.quantity, ', Camp ID: ', NEW.camp_id, ', Distributed by: ', NEW.distributed_by)
  );
END//
DELIMITER ;

-- Trigger 3: Log emergency request updates
DELIMITER //
CREATE TRIGGER IF NOT EXISTS trg_log_emergency_update
AFTER UPDATE ON Emergency_Requests
FOR EACH ROW
BEGIN
  INSERT INTO Activity_Logs (table_name, action, record_id, details)
  VALUES (
    'Emergency_Requests',
    'UPDATE',
    NEW.id,
    CONCAT('Status changed from ', OLD.status, ' to ', NEW.status, ', Urgency: ', NEW.urgency_level)
  );
END//
DELIMITER ;
