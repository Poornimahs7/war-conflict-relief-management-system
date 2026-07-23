# Entity-Relationship Diagram

## Entities and Relationships

```
+----------------+       +-------------------+       +------------------+
|     Users      |       |    Conflicts      |       |   Relief_Camps   |
+----------------+       +-------------------+       +------------------+
| PK id          |       | PK id             |       | PK id            |
| full_name      |       | name              |       | name             |
| email (UNIQUE) |       | region            |       | location         |
| password       |       | country           |       | capacity         |
| role           |       | start_date        |       | current_occupancy|
| created_at     |       | end_date          |       | medical_support  |
+----------------+       | severity          |       | food_supply_status
                         | status            |       | FK conflict_id   |
                         | affected_population       +------------------+
                         | created_at                |       |
                         +-------------------+       |       |
                                | 1                   |       |
                                |                     |       |
                                | N                   |       |
                         +------v---------------------+       |
                         | Relief_Camps (conflict_id) |       |
                         +----------------------------+       |
                                        | 1                  |
                                        |                    |
                                        | N                  | N
                         +--------------v--------+  +-------v-----------+
                         |      Refugees         |  | Aid_Distributions |
                         +-----------------------+  +-------------------+
                         | PK id                 |  | PK id             |
                         | full_name             |  | aid_type          |
                         | age                   |  | quantity          |
                         | gender                |  | distribution_date |
                         | origin_region         |  | distributed_by    |
                         | health_status         |  | FK camp_id        |
                         | FK camp_id            |  +-------------------+
                         +-----------------------+
                                        | 1
                                        |
                                        | N
                         +--------------v--------+
                         | Emergency_Requests    |
                         +-----------------------+
                         | PK id                 |
                         | request_type          |
                         | urgency_level         |
                         | description           |
                         | request_date          |
                         | status                |
                         | FK camp_id            |
                         +-----------------------+

+----------------+       +-------------------+
|  Volunteers    |       |      NGOs         |
+----------------+       +-------------------+
| PK id          |       | PK id             |
| full_name      |       | ngo_name          |
| skills         |       | contact_email     |
| availability_status    | phone             |
| FK assigned_camp       | focus_area        |
+----------------+       +-------------------+
```

## Relationship Cardinalities

1. **Users** → Independent entity (no relationships)
2. **Conflicts** (1) → **Relief_Camps** (N)
   - One conflict can have multiple camps
   - Each camp belongs to exactly one conflict

3. **Relief_Camps** (1) → **Refugees** (N)
   - One camp can house many refugees
   - Each refugee is assigned to exactly one camp

4. **Relief_Camps** (1) → **Aid_Distributions** (N)
   - One camp can receive multiple aid deliveries
   - Each aid distribution goes to exactly one camp

5. **Relief_Camps** (1) → **Emergency_Requests** (N)
   - One camp can have multiple emergency requests
   - Each request belongs to exactly one camp

6. **Relief_Camps** (1) → **Volunteers** (0..N)
   - One camp can have multiple volunteers assigned
   - A volunteer may be unassigned or assigned to one camp

7. **NGOs** → Independent entity (no direct relationships)
   - Referenced by distributed_by in Aid_Distributions

## Key Design Decisions

1. **No many-to-many relationships**: Simplified by using foreign keys
2. **Cascading deletes**: Deleting a conflict removes its camps (and associated refugees/aid/requests)
3. **SET NULL for volunteers**: Deleting a camp unassigns volunteers rather than deleting them
4. **Audit logging**: Activity_Logs table tracks changes via triggers
