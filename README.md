# PMCI GradeSmart

## Development Guidelines

### Database Changes

For making changes to the database schema, always use migrations instead of automatic table alterations. This ensures:

1. Better control over database changes
2. Version control for schema modifications
3. Ability to roll back changes if needed
4. Prevention of issues like key limits or data loss

#### Making Database Changes

Instead of using `sequelize.sync({ alter: true })`, follow these steps:

1. Create a new migration:
```bash
npx sequelize-cli migration:generate --name your-migration-name
```

2. Implement the migration in the generated file under `migrations/`
3. Run the migration:
```bash
npx sequelize-cli db:migrate
```

4. To undo the last migration if needed:
```bash
npx sequelize-cli db:migrate:undo
```

The app is configured to use `sequelize.authenticate()` on startup which only verifies the database connection without attempting to alter tables.