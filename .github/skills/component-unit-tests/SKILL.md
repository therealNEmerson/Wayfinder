---
name: component-unit-tests
description: Write focused, behavior-driven unit tests for React components in this repository.
---

# Component Unit Tests

Use this skill when asked to add, update, or repair unit tests for a component.

## Workflow

1. Inspect the component, its props, nearby tests, package scripts, and test dependencies.
2. Identify the component's observable behavior:
   - Rendered text and accessible roles
   - User interactions
   - State transitions
   - Callback calls
   - Loading, empty, error, and boundary states
   - Native APIs or context providers the component requires
3. Use the repository's existing test framework and conventions. Do not add a second framework without an explicit reason.
4. Add the smallest set of tests that covers the component contract and meaningful edge cases.
5. Run the smallest relevant test command, then the typecheck/build if test setup may affect compilation.

## Expo and React Native Setup

For this Expo app, use Jest with the Expo preset (`jest-expo`) and React Native Testing Library (`@testing-library/react-native`). Keep using the test framework already configured by the project.

If test dependencies are absent, check the installed Expo SDK version and follow its versioned documentation before adding packages. Install SDK-compatible Jest packages with Expo's installer:

```bash
pnpm exec expo install jest-expo jest @types/jest --dev
pnpm add -D @testing-library/react-native
```

Configure Jest with the Expo preset and a test script:

```json
{
  "scripts": {
    "test": "jest --runInBand"
  },
  "jest": {
    "preset": "jest-expo"
  }
}
```

Do not add a DOM environment or web-only testing libraries for native component tests. Use the render utilities, queries, and matchers provided by React Native Testing Library.

## Test Style

- Structure each unit test as exactly these three sections:
  - `// Arrange` for all test preconditions and setup, including variables, mocks, platform state, providers, and rendering
  - `// Act` for the interaction or operation under test
  - `// Assert` for observable outcomes
- Put each section comment on the line immediately preceding the relevant code.
- The `// Arrange` section may contain multiple lines of code; place all setup needed before the operation under test there.
- Keep the `// Act` and `// Assert` sections to one line of code in most cases. Rare cases may require additional setup or assertions.
- Render with public props and providers, not internal state or implementation helpers.
- Query by role and accessible name before text or CSS selectors.
- Use `userEvent` for realistic interactions and `await` asynchronous state changes.
- Assert user-visible outcomes, callback arguments, and persistence side effects.
- Clear or restore mocks and platform storage between tests.
- Mock only external dependencies or APIs; do not mock the component under test.
- Test one behavior per test and give tests names that describe the behavior.
- Include failure and boundary cases that have meaningful behavior.

Example:

```tsx
import { render, screen, userEvent } from "@testing-library/react-native";
import SearchInput from "./SearchInput";

describe("SearchInput", () => {
  it("filters visible results as the user types", async () => {
    // Arrange
    const user = userEvent.setup();
    render(<SearchInput onChange={jest.fn()} />);

    // Act
    await user.type(screen.getByLabelText("Search"), "sofa");

    // Assert
    expect(screen.getByText("Sofa")).toBeTruthy();
  });

  it("calls onChange with an empty value after clearing", async () => {
    // Arrange
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<SearchInput onChange={onChange} />);

    // Act
    await user.clear(screen.getByLabelText("Search"));

    // Assert
    expect(onChange).toHaveBeenCalledWith("");
  });
});
```

## App-Level Component Tests

For a large component such as this repository's `App`, prefer testing its observable user workflow rather than exporting private helpers:

```tsx
import { render, screen, userEvent } from "@testing-library/react-native";
import App from "./App";

describe("App", () => {
  it("renders the app title", () => {
    // Arrange
    render(<App />);

    // Assert
    expect(screen.getByText("Wayfinder")).toBeTruthy();
  });

  it("responds to a destination selection", async () => {
    // Arrange
    const user = userEvent.setup();
    render(<App />);

    const destination = screen.getByLabelText("Destination");

    // Act
    await user.press(destination);

    // Assert
    expect(screen.getByText("Selected destination")).toBeTruthy();
  });
});
```

Adapt accessible names and roles to the actual markup. The app-level example illustrates the testing approach; use controls and outcomes that exist in the actual app rather than copying the sample labels literally. Do not assert guessed labels or duplicate implementation details.

## Avoid

- Snapshot-only tests that do not verify behavior
- Tests tied to internal component or helper names
- Unstable queries such as `container.querySelector(...)`
- Chasing 100% coverage instead of meaningful behavior
- Retesting React or third-party library behavior
- Leaving timers, mocks, event listeners, or persisted test state leaking across tests

## Verification

- Run `pnpm test -- <test-file>` or the matching repository test command.
- Run `pnpm typecheck` if TypeScript or test typings changed.
- Run `pnpm build` for a final integration check when practical.

## Test Coverage Summary

After writing or updating tests, report the test cases added and connect each one to the production code it verifies.

For each production function or component behavior, provide its name followed by a table of test cases. Keep case names short and behavior-focused, such as:

| Test case | Test behavior |
| --- | --- |
| Empty string | Returns invalid below the minimum length |
| Too large | Returns invalid above the maximum length |
| Exactly minimum length | Accepts the boundary value |
| Exactly maximum length | Accepts the boundary value |
| Medium length | Accepts a value within the valid range |

Format the summary as:

```markdown
### `validateNameLength`

| Test case | Test behavior |
| --- | --- |
| Empty string | Rejects a name below the minimum length |
| Too large | Rejects a name above the maximum length |
| Exactly minimum length | Accepts the minimum length |
| Exactly maximum length | Accepts the maximum length |
| Medium length | Accepts a length within the range |
```

For component tests, use the component or handler name and identify the UI behavior or state transition covered. Include one row per meaningful test case, not implementation-only setup steps.
