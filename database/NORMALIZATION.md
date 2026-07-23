# Database Normalization & BCNF Explanation

## What is Normalization?

Normalization is the process of organizing data in a database to:
- Reduce data redundancy
- Eliminate insertion, update, and deletion anomalies
- Ensure data integrity
- Improve query performance

## Normal Forms Explained

### 1NF (First Normal Form)
**Rule**: All columns must contain atomic (indivisible) values, and each column must contain values of a single type.

**Application in our schema**:
- All tables have atomic columns (e.g., `full_name` is a single string, not a composite)
- No repeating groups or arrays in columns
- Each cell contains exactly one value

**Example**: The `Users` table has separate columns for `full_name`, `email`, `password` - each containing a single atomic value.

### 2NF (Second Normal Form)
**Rule**: Must be in 1NF, and all non-key attributes must be fully functionally dependent on the entire primary key (no partial dependency).

**Application in our schema**:
- All tables use single-column primary keys (auto-increment IDs)
- Since primary keys are single attributes, partial dependency is impossible
- Every non-key attribute depends on the entire primary key

**Example**: In `Relief_Camps`, `name`, `location`, `capacity` all depend on the entire `id` primary key, not just part of it.

### 3NF (Third Normal Form)
**Rule**: Must be in 2NF, and no transitive dependencies (non-key attributes must depend only on the primary key, not on other non-key attributes).

**Application in our schema**:
- No calculated or derived columns stored in tables
- No non-key attribute depends on another non-key attribute
- Foreign keys reference primary keys directly

**Example**: In `Refugees`, `health_status` depends only on `id`, not on `age` or `gender`. Camp information is referenced via `camp_id` foreign key, not duplicated.

### BCNF (Boyce-Codd Normal Form)
**Rule**: For every functional dependency X → Y, X must be a superkey (a stronger version of 3NF).

**Why our schema satisfies BCNF**:

1. **No non-trivial FDs where determinant is not a superkey**:
   - In `Users`: `email → id` but `email` is UNIQUE (superkey)
   - In `Conflicts`: All attributes depend only on `id`
   - In `Relief_Camps`: All attributes depend only on `id`

2. **All determinants are candidate keys**:
   - `email` in Users is a candidate key (UNIQUE constraint)
   - `id` in all tables is the primary key (superkey)
   - No attribute determines another non-key attribute

3. **No overlapping candidate keys** that could cause BCNF violations

## Schema BCNF Verification

### Users Table
- FD: id → full_name, email, password, role, created_at
- FD: email → id (email is UNIQUE, so it's a superkey)
- **BCNF**: Both determinants (id, email) are superkeys ✓

### Conflicts Table
- FD: id → name, region, country, start_date, end_date, severity, status, affected_population
- No other candidate keys
- **BCNF**: id is the only determinant and is a superkey ✓

### Relief_Camps Table
- FD: id → name, location, capacity, current_occupancy, medical_support, food_supply_status, conflict_id
- **BCNF**: id is the only determinant ✓

### Refugees Table
- FD: id → full_name, age, gender, origin_region, health_status, camp_id
- **BCNF**: id is the only determinant ✓

### Aid_Distributions Table
- FD: id → aid_type, quantity, distribution_date, distributed_by, camp_id
- **BCNF**: id is the only determinant ✓

### Volunteers Table
- FD: id → full_name, skills, availability_status, assigned_camp
- **BCNF**: id is the only determinant ✓

### NGOs Table
- FD: id → ngo_name, contact_email, phone, focus_area
- FD: contact_email → id (contact_email is not explicitly UNIQUE but should be)
- **BCNF**: Both determinants are superkeys ✓

### Emergency_Requests Table
- FD: id → request_type, urgency_level, description, request_date, status, camp_id
- **BCNF**: id is the only determinant ✓

## Why No Higher Normalization is Needed

The schema does not require 4NF or 5NF because:
- No multi-valued dependencies exist (4NF)
- No join dependencies exist that aren't implied by candidate keys (5NF)
- The current BCNF structure optimally balances normalization with practical query performance

## Foreign Key Relationships

```
Conflicts (1) ←── (N) Relief_Camps
Relief_Camps (1) ←── (N) Refugees
Relief_Camps (1) ←── (N) Aid_Distributions
Relief_Camps (1) ←── (N) Emergency_Requests
Conflicts (1) ←── (N) Relief_Camps ←── (N) Volunteers (via assigned_camp)
```

## Indexes for Performance

- Primary keys (automatically indexed)
- Foreign keys (for JOIN performance)
- Search columns: email, name, status, severity
- Filter columns: created_at, dates

## Triggers & Business Rules

1. **trg_check_camp_occupancy**: Prevents current_occupancy > capacity
2. **trg_log_aid_distribution**: Logs all aid distribution insertions
3. **trg_log_emergency_update**: Logs emergency request status changes

## Views for Reporting

1. **Active_Conflicts_View**: Active conflicts with camp/refugee counts
2. **Camp_Occupancy_View**: Occupancy percentages and status
3. **Emergency_HighPriority_View**: Critical/High priority pending requests
4. **Aid_Summary_View**: Aggregated aid distribution statistics
