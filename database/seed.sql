-- =====================================================
-- SEED DATA
-- Realistic data based on 2026 active conflicts
-- =====================================================

USE war_conflict_relief;

-- Clear existing data (optional - use with caution)
-- SET FOREIGN_KEY_CHECKS = 0;
-- TRUNCATE TABLE Activity_Logs;
-- TRUNCATE TABLE Emergency_Requests;
-- TRUNCATE TABLE Aid_Distributions;
-- TRUNCATE TABLE Refugees;
-- TRUNCATE TABLE Volunteers;
-- TRUNCATE TABLE NGOs;
-- TRUNCATE TABLE Relief_Camps;
-- TRUNCATE TABLE Conflicts;
-- TRUNCATE TABLE Users;
-- SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- USERS
-- =====================================================
INSERT INTO Users (full_name, email, password, role) VALUES
('Admin User', 'admin@relief.org', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyNiAYMyzJ/I1O', 'Admin'),
('Sarah Johnson', 'sarah@redcross.org', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyNiAYMyzJ/I1O', 'NGO Staff'),
('Michael Chen', 'michael@unhcr.org', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyNiAYMyzJ/I1O', 'NGO Staff'),
('Amina Hassan', 'amina@volunteer.org', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyNiAYMyzJ/I1O', 'Volunteer'),
('David Okafor', 'david@relief.org', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyNiAYMyzJ/I1O', 'Volunteer'),
('Emma Rodriguez', 'emma@ngo.org', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyNiAYMyzJ/I1O', 'NGO Staff'),
('James Wilson', 'james@relief.org', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyNiAYMyzJ/I1O', 'Admin');
-- Password for all: "password123"

-- =====================================================
-- CONFLICTS (Based on 2026 active conflicts)
-- =====================================================
INSERT INTO Conflicts (name, region, country, start_date, end_date, severity, status, affected_population) VALUES
('Russia-Ukraine War', 'Eastern Europe', 'Ukraine', '2022-02-24', NULL, 'Critical', 'Active', 12000000),
('Israel-Gaza Conflict', 'Middle East', 'Palestine', '2023-10-07', NULL, 'Critical', 'Active', 2300000),
('Sudan Civil War', 'East Africa', 'Sudan', '2023-04-15', NULL, 'Critical', 'Active', 15000000),
('DRC Eastern Conflict', 'Central Africa', 'Democratic Republic of Congo', '2024-01-01', NULL, 'High', 'Active', 7000000),
('Myanmar Civil War', 'Southeast Asia', 'Myanmar', '2021-02-01', NULL, 'High', 'Active', 16200000),
('Ethiopia Tigray Conflict', 'East Africa', 'Ethiopia', '2020-11-04', '2022-11-02', 'High', 'Contained', 6000000),
('Yemen Civil War', 'Middle East', 'Yemen', '2014-09-01', NULL, 'High', 'Active', 24000000),
('Syria Post-Assad Violence', 'Middle East', 'Syria', '2024-12-08', NULL, 'Medium', 'Active', 16000000),
('Afghanistan Instability', 'South Asia', 'Afghanistan', '2021-08-15', NULL, 'Medium', 'Active', 28000000),
('Burkina Faso Insurgency', 'West Africa', 'Burkina Faso', '2015-01-01', NULL, 'High', 'Active', 5000000),
('Mali Armed Conflict', 'West Africa', 'Mali', '2012-01-01', NULL, 'Medium', 'Active', 8000000),
('South Sudan Clashes', 'East Africa', 'South Sudan', '2013-12-15', NULL, 'Medium', 'Active', 9000000);

-- =====================================================
-- RELIEF CAMPS
-- =====================================================
INSERT INTO Relief_Camps (name, location, capacity, current_occupancy, medical_support, food_supply_status, conflict_id) VALUES
('Lviv Central Shelter', 'Lviv, Ukraine', 5000, 4200, TRUE, 'Low', 1),
('Kharkiv Emergency Camp', 'Kharkiv, Ukraine', 8000, 7500, TRUE, 'Critical', 1),
('Odesa Refugee Center', 'Odesa, Ukraine', 3500, 2800, TRUE, 'Adequate', 1),
('Rafah Emergency Camp', 'Rafah, Gaza', 12000, 11500, FALSE, 'Critical', 2),
('Khan Younis Shelter', 'Khan Younis, Gaza', 8000, 7800, TRUE, 'Low', 2),
('Deir al-Balah Center', 'Deir al-Balah, Gaza', 6000, 5900, TRUE, 'Critical', 2),
('Khartoum Relief Base', 'Khartoum, Sudan', 10000, 9200, TRUE, 'Critical', 3),
('Darfur Emergency Camp', 'Darfur, Sudan', 15000, 14000, FALSE, 'Critical', 3),
('Port Sudan Shelter', 'Port Sudan, Sudan', 7000, 6500, TRUE, 'Low', 3),
('Goma Refugee Camp', 'Goma, DRC', 12000, 10800, TRUE, 'Low', 4),
('Bukavu Emergency Center', 'Bukavu, DRC', 6000, 5400, TRUE, 'Adequate', 4),
('Yangon Relief Camp', 'Yangon, Myanmar', 8000, 7200, TRUE, 'Low', 5),
('Mandalay Shelter', 'Mandalay, Myanmar', 5000, 4500, FALSE, 'Critical', 5),
('Mekelle Refugee Center', 'Mekelle, Ethiopia', 4000, 3200, TRUE, 'Adequate', 6),
('Sanaa Emergency Camp', 'Sanaa, Yemen', 10000, 9500, TRUE, 'Critical', 7),
('Aden Relief Base', 'Aden, Yemen', 6000, 5500, TRUE, 'Low', 7),
('Damascus Shelter', 'Damascus, Syria', 8000, 7000, TRUE, 'Adequate', 8),
('Kabul Emergency Camp', 'Kabul, Afghanistan', 10000, 8800, TRUE, 'Low', 9),
('Ouagadougou Center', 'Ouagadougou, Burkina Faso', 5000, 4600, TRUE, 'Critical', 10),
('Bamako Relief Camp', 'Bamako, Mali', 4000, 3500, TRUE, 'Low', 11);

-- =====================================================
-- REFUGEES
-- =====================================================
INSERT INTO Refugees (full_name, age, gender, origin_region, health_status, camp_id) VALUES
('Olena Petrenko', 34, 'Female', 'Kyiv Oblast', 'Good', 1),
('Andriy Shevchenko', 45, 'Male', 'Donetsk', 'Fair', 1),
('Maria Koval', 12, 'Female', 'Kharkiv', 'Good', 1),
('Ivan Boyko', 67, 'Male', 'Luhansk', 'Poor', 2),
('Natalia Moroz', 29, 'Female', 'Mariupol', 'Good', 2),
('Petro Tkachenko', 8, 'Male', 'Kherson', 'Fair', 2),
('Yulia Hrytsenko', 52, 'Female', 'Odesa', 'Good', 3),
('Ahmed Hassan', 41, 'Male', 'Gaza City', 'Poor', 4),
('Fatima Al-Rashid', 28, 'Female', 'Gaza City', 'Fair', 4),
('Omar Khalil', 6, 'Male', 'Jabalia', 'Critical', 4),
('Layla Mahmoud', 35, 'Female', 'Rafah', 'Good', 4),
('Youssef Ibrahim', 73, 'Male', 'Khan Younis', 'Poor', 5),
('Aisha Mohammed', 19, 'Female', 'Deir al-Balah', 'Fair', 6),
('Khalid Abdullah', 55, 'Male', 'Gaza Strip', 'Good', 5),
('Amira Saeed', 33, 'Female', 'Khartoum', 'Fair', 7),
('Omar Bashir', 42, 'Male', 'Darfur', 'Poor', 8),
('Fatima Ahmed', 15, 'Female', 'Kordofan', 'Good', 8),
('Hassan Ali', 60, 'Male', 'Khartoum', 'Critical', 7),
('Jean-Pierre Mbemba', 38, 'Male', 'North Kivu', 'Fair', 10),
('Marie Kabila', 25, 'Female', 'South Kivu', 'Good', 11),
('Sophie Mwangi', 30, 'Female', 'Goma', 'Good', 10),
('Thiha Aung', 44, 'Male', 'Mandalay', 'Fair', 12),
('Aye Myint', 22, 'Female', 'Yangon', 'Good', 12),
('Hlaing Win', 58, 'Male', 'Rakhine', 'Poor', 13),
('Tigist Haile', 27, 'Female', 'Tigray', 'Good', 14),
('Amanuel Gebre', 36, 'Male', 'Tigray', 'Fair', 14),
('Nadia Al-Hadi', 31, 'Female', 'Sanaa', 'Poor', 15),
('Ali Mohammed', 48, 'Male', 'Aden', 'Good', 16),
('Rana Khalil', 14, 'Female', 'Taiz', 'Fair', 15),
('Bassam Hassan', 39, 'Male', 'Damascus', 'Good', 17),
('Layla Abbas', 26, 'Female', 'Aleppo', 'Fair', 17),
('Ahmad Noori', 51, 'Male', 'Kabul', 'Poor', 18),
('Zahra Ahmadi', 20, 'Female', 'Herat', 'Good', 18),
('Issouf Compaore', 43, 'Male', 'Sahel', 'Fair', 19),
('Mariam Diallo', 17, 'Female', 'Bamako', 'Good', 20);

-- =====================================================
-- AID DISTRIBUTIONS
-- =====================================================
INSERT INTO Aid_Distributions (aid_type, quantity, distribution_date, distributed_by, camp_id) VALUES
('Food Rations', 5000.00, '2026-05-01', 'UN WFP', 1),
('Medical Supplies', 1200.00, '2026-05-02', 'Red Cross', 1),
('Water & Sanitation', 3000.00, '2026-05-03', 'UNICEF', 2),
('Food Rations', 8000.00, '2026-05-01', 'UN WFP', 4),
('Medical Supplies', 2500.00, '2026-05-02', 'WHO', 4),
('Shelter Kits', 1500.00, '2026-05-04', 'UNHCR', 5),
('Food Rations', 10000.00, '2026-05-01', 'WFP Sudan', 7),
('Medical Supplies', 3500.00, '2026-05-03', 'MSF', 7),
('Water & Sanitation', 5000.00, '2026-05-05', 'UNICEF', 8),
('Food Rations', 6000.00, '2026-04-28', 'WFP DRC', 10),
('Medical Supplies', 2000.00, '2026-04-30', 'Red Cross', 10),
('Shelter Kits', 800.00, '2026-05-02', 'UNHCR', 11),
('Food Rations', 4500.00, '2026-05-01', 'WFP Myanmar', 12),
('Medical Supplies', 1800.00, '2026-05-04', 'WHO', 13),
('Food Rations', 3000.00, '2026-04-25', 'WFP Ethiopia', 14),
('Food Rations', 7000.00, '2026-05-01', 'WFP Yemen', 15),
('Medical Supplies', 2800.00, '2026-05-03', 'MSF', 15),
('Water & Sanitation', 4000.00, '2026-05-06', 'UNICEF', 16),
('Food Rations', 5500.00, '2026-05-02', 'WFP Syria', 17),
('Medical Supplies', 2200.00, '2026-05-04', 'Red Cross', 18),
('Food Rations', 3500.00, '2026-05-01', 'WFP Burkina', 19),
('Medical Supplies', 1500.00, '2026-05-03', 'MSF', 20);

-- =====================================================
-- VOLUNTEERS
-- =====================================================
INSERT INTO Volunteers (full_name, skills, availability_status, assigned_camp) VALUES
('John Smith', 'Medical, First Aid, Emergency Response', 'Available', 1),
('Emma Davis', 'Food Distribution, Logistics', 'Available', 2),
('Carlos Mendez', 'Medical, Nursing, Trauma Care', 'Busy', 4),
('Aisha Patel', 'Counseling, Child Protection', 'Available', 5),
('Robert Kim', 'Engineering, Shelter Construction', 'On Leave', 7),
('Lisa Thompson', 'Water & Sanitation, Hygiene', 'Available', 8),
('Ahmed Farouk', 'Medical, Surgery, Emergency Care', 'Available', 10),
('Maria Santos', 'Education, Child Protection', 'Busy', 12),
('David Chen', 'Logistics, Supply Chain', 'Available', 14),
('Fatima Al-Hassan', 'Medical, Nursing, Midwifery', 'Available', 15),
('James Wilson', 'Security, Crowd Management', 'Unavailable', 17),
('Sophie Laurent', 'Food Distribution, Nutrition', 'Available', 19),
('Omar Hassan', 'Translation, Cultural Mediation', 'Available', NULL),
('Nina Petrova', 'Medical, First Aid', 'Available', 3),
('Thomas Brown', 'Logistics, Transportation', 'On Leave', NULL);

-- =====================================================
-- NGOs
-- =====================================================
INSERT INTO NGOs (ngo_name, contact_email, phone, focus_area) VALUES
('International Red Cross', 'contact@redcross.org', '+41-22-734-6000', 'Emergency Medical Aid, Disaster Response'),
('UNHCR', 'info@unhcr.org', '+41-22-739-8111', 'Refugee Protection, Shelter'),
('World Food Programme', 'wfp.info@wfp.org', '+39-06-65131', 'Food Security, Nutrition'),
('Doctors Without Borders', 'contact@msf.org', '+41-22-849-8400', 'Medical Care, Emergency Health'),
('UNICEF', 'info@unicef.org', '+1-212-326-7000', 'Child Protection, Education'),
('Save the Children', 'info@savethechildren.org', '+44-20-7012-6400', 'Child Welfare, Education'),
('Oxfam International', 'info@oxfam.org', '+44-1865-473727', 'Food Security, Water & Sanitation'),
('CARE International', 'info@care.org', '+41-22-795-1000', 'Emergency Response, Women Empowerment'),
('International Rescue Committee', 'info@rescue.org', '+1-212-551-3000', 'Emergency Relief, Resettlement'),
('World Vision', 'info@worldvision.org', '+1-888-511-6548', 'Child Protection, Community Development');

-- =====================================================
-- EMERGENCY REQUESTS
-- =====================================================
INSERT INTO Emergency_Requests (request_type, urgency_level, description, request_date, status, camp_id) VALUES
('Medical Emergency', 'Critical', 'Urgent need for antibiotics and surgical supplies. Multiple trauma cases arriving daily from frontline areas.', '2026-05-10', 'Pending', 2),
('Food Shortage', 'Critical', 'Camp population has exceeded capacity. Food supplies will run out in 3 days. Immediate food delivery needed.', '2026-05-11', 'In Progress', 4),
('Water Contamination', 'High', 'Water sources contaminated due to flooding. Need water purification tablets and temporary water tanks.', '2026-05-09', 'Pending', 5),
('Shelter Damage', 'High', 'Heavy rains damaged 200 tents. Families sleeping in open. Need emergency shelter materials.', '2026-05-12', 'Pending', 7),
('Medical Staff Shortage', 'Medium', 'Only 2 doctors for 10,000 refugees. Need volunteer medical professionals urgently.', '2026-05-08', 'In Progress', 8),
('Security Threat', 'Critical', 'Armed group activity reported near camp perimeter. Need security assessment and evacuation plan.', '2026-05-13', 'Pending', 10),
('Disease Outbreak', 'High', 'Cholera cases detected in camp. Need medical supplies, isolation tents, and sanitation equipment.', '2026-05-11', 'In Progress', 11),
('Food Shortage', 'High', 'Food supply critically low. Children showing signs of malnutrition. Need emergency food delivery.', '2026-05-10', 'Pending', 13),
('Medical Emergency', 'Critical', 'Maternity ward overwhelmed. Need midwives, delivery kits, and neonatal care supplies.', '2026-05-12', 'Pending', 15),
('Power Outage', 'Medium', 'Generator failure at medical facility. Need backup power supply for critical medical equipment.', '2026-05-09', 'Resolved', 1),
('Sanitation Crisis', 'High', 'Insufficient latrines for growing population. Risk of disease outbreak. Need portable toilets.', '2026-05-13', 'Pending', 4),
('Security Threat', 'High', 'Camp overcrowding causing tensions. Need additional security personnel and conflict mediation.', '2026-05-11', 'In Progress', 5),
('Medical Emergency', 'Critical', 'Trauma center running out of blood supplies. Need blood donors and transfusion equipment.', '2026-05-12', 'Pending', 7),
('Education Disruption', 'Low', 'School tents damaged. Children missing education for 2 weeks. Need temporary learning spaces.', '2026-05-08', 'Pending', 12),
('Food Shortage', 'Critical', 'No food deliveries in 5 days. Population of 9,200 at risk of starvation. Immediate intervention needed.', '2026-05-13', 'Pending', 8);

SELECT 'Seed data inserted successfully' as status;
