# Spec Delta

## Purpose

Insights editing lets an author write and change articles in TinaCMS on a laptop, including animation blocks, without editing code. The article files in the repository stay the only store.

## ADDED Requirements

### Requirement: Local editing
An author SHALL be able to create and edit articles in TinaCMS on a computer that has the repository. Editing SHALL NOT need an account at an external service.

#### Scenario: Author saves an article
- **WHEN** an author changes an article in TinaCMS and saves
- **THEN** the article's file in `content/insights/` contains the change

### Requirement: Insert a block
The article editor SHALL offer each registered block in its insert menu.

#### Scenario: Author inserts a Scene block
- **WHEN** an author selects `Scene` in the insert menu
- **THEN** the editor adds a `Scene` block at the cursor

### Requirement: Edit block settings
The editor SHALL show a form for the settings of a block. Saving SHALL write the settings into the article file.

#### Scenario: Author changes the animation
- **WHEN** an author changes the animation name of a `Scene` block and saves
- **THEN** the article file contains the new name on that block

### Requirement: Blocks added outside the editor
The editor SHALL keep a registered block that a developer wrote directly in the article file. Opening and saving the article SHALL NOT change that block.

#### Scenario: Round trip
- **WHEN** a developer adds a registered block to an article file
- **AND** an author opens the article in TinaCMS, changes one paragraph and saves
- **THEN** the block and its settings are the same as before

### Requirement: Local preview
An author SHALL be able to see the rendered article on the same computer before a commit.

#### Scenario: Author checks the page
- **WHEN** an author saves an article while the local preview runs
- **THEN** the preview shows the saved article after a page reload

### Requirement: Publish by flag
An author SHALL publish an article by setting its publish date and setting its draft field to off in the editor.

#### Scenario: Author publishes
- **WHEN** an author sets the publish date, sets the draft field to off, saves, and the commit reaches `main`
- **THEN** the article has a page after the next deployment
