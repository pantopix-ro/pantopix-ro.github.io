# Spec Delta

## Purpose

Animation blocks let an article carry motion: a self-contained animation placed in the text, or an effect tied to the scroll position. The capability also sets the rules that keep motion safe for every visitor.

## ADDED Requirements

### Requirement: Blocks in the article body
An article body SHALL accept animation blocks between its paragraphs. A block is written as a named tag with settings.

#### Scenario: Block between paragraphs
- **WHEN** an article contains a `Scene` block between two paragraphs
- **THEN** the page shows the animation between those paragraphs

### Requirement: Scene block
The `Scene` block SHALL show one of the two canvas animations of the site: `stream` or `metro`. The author selects the animation by name.

#### Scenario: Author selects an animation
- **WHEN** an article contains a `Scene` block with the name `metro`
- **THEN** the page shows the metro map animation

#### Scenario: Unknown animation name
- **WHEN** an article contains a `Scene` block with a name that is not `stream` or `metro`
- **THEN** the build fails
- **AND** the message names the article and the name

### Requirement: Reveal block
The `Reveal` block SHALL animate its content into view while the content enters the viewport.

#### Scenario: Content enters the viewport
- **WHEN** a visitor scrolls and the content of a `Reveal` block enters the viewport
- **THEN** the content animates from its start state to its final state

### Requirement: Pinned block
The `Pinned` block SHALL keep one visual in place while a sequence of text steps scrolls past. The visual SHALL change when a new step becomes the active step. The visual of a step SHALL be the image that the author selected for the step, or the number of the step when no image is selected.

#### Scenario: Next step becomes active
- **WHEN** a visitor scrolls and the second step reaches the middle of the viewport
- **THEN** the visual shows the state of the second step

### Requirement: Content without scroll animation support
A block SHALL show its content in the final state when the browser does not support scroll-driven animation.

#### Scenario: Older browser
- **WHEN** a visitor opens an article in a browser without scroll-driven animation
- **THEN** all the content of each block is visible
- **AND** no content stays hidden

### Requirement: Reduced motion
A block SHALL NOT start motion when the visitor's system asks for reduced motion. The block SHALL show a still state that carries the same information.

#### Scenario: Visitor asks for reduced motion
- **WHEN** a visitor with the reduced-motion setting opens an article
- **THEN** each block shows a still state
- **AND** scrolling does not move or fade any content

### Requirement: Pause control
A block that moves for more than 5 seconds without visitor input SHALL have a pause control that a visitor can use with a pointer and with the keyboard.

#### Scenario: Visitor pauses a looping animation
- **WHEN** a visitor activates the pause control of a `Scene` block
- **THEN** the animation stops
- **AND** the control changes to a play control

#### Scenario: Paused animation stays paused
- **WHEN** a visitor pauses a `Scene` block, scrolls the block out of the viewport and scrolls back
- **THEN** the animation is still stopped

### Requirement: Screen reader text
A block that draws on a canvas SHALL carry a text description that a screen reader announces.

#### Scenario: Screen reader reaches a Scene block
- **WHEN** a screen reader reaches a `Scene` block
- **THEN** the screen reader announces the description that the author wrote

### Requirement: Animations start in view
A block SHALL NOT run its animation while the block is outside the viewport.

#### Scenario: Block below the fold
- **WHEN** a page loads and a `Scene` block is below the visible area
- **THEN** the animation does not run until the block enters the viewport

### Requirement: Registered blocks only
The build SHALL fail when an article uses a block name that is not registered, and when a registered block has no editor template or no component.

#### Scenario: Unknown block in an article
- **WHEN** an article contains a block name that is not registered
- **THEN** the build fails
- **AND** the message names the article and the block

#### Scenario: Template without a component
- **WHEN** the editor has a template for a block and no component has that name
- **THEN** the test run fails and names the block
