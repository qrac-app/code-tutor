# Interactive Tutorial MCP Server

This MCP (Model Context Protocol) server provides interactive step-by-step tutorial navigation with session state management.

## Features

- **State Persistence**: Tutorial progress is stored in Convex database, allowing users to resume from where they left off
- **Session Management**: Each user session is tracked independently using OAuth tokens or anonymous session IDs
- **Step-by-Step Navigation**: Users can move through tutorials at their own pace
- **Progress Tracking**: The server tracks which step the user is currently on

## Available Tools

### 1. `list_tutorials`

Lists all available tutorials in the system.

**Input:** None

**Output:**
- Array of tutorials with their metadata (slug, title, description, difficulty, total steps)

**Example:**
```
list tutorials
```

### 2. `start_tutorial`

Starts a new tutorial with the specified slug and displays the first step.

**Input:**
- `slug` (string): The slug of the tutorial to start

**Output:**
- Tutorial information (title, description, difficulty, total steps)
- First step content (title, markdown)

**Example:**
```
Start tutorial with slug "react-basics"
```

### 3. `next_step`

Moves to the next step in the current tutorial.

**Input:** None

**Output:**
- Next step content (title, markdown)
- Completion status (boolean indicating if tutorial is finished)

**Example:**
```
next step
```

### 4. `get_current_step`

Displays the current step in the tutorial again.

**Input:** None

**Output:**
- Tutorial information (title, slug, total steps)
- Current step content (title, markdown)

**Example:**
```
show current step
```

### 5. `reset_tutorial`

Resets the current tutorial back to the first step.

**Input:** None

**Output:**
- Confirmation message
- First step content

**Example:**
```
reset tutorial
```

## User Flow

1. **Discover tutorials**: User calls `list_tutorials` (optional)
   - Server retrieves all tutorials from Convex
   - Returns a formatted list of available tutorials with their metadata

2. **Start a tutorial**: User calls `start_tutorial` with a tutorial slug
   - Server loads the tutorial from Convex
   - Creates a new session in the `tutorialSessions` table
   - Returns the first step

3. **Navigate through steps**: User calls `next_step` repeatedly
   - Server retrieves the current session from Convex
   - Increments the step index
   - Returns the next step content
   - When reaching the end, shows a completion message

4. **Review current step**: User can call `get_current_step` at any time
   - Server retrieves the current session
   - Returns the current step content

5. **Start over**: User can call `reset_tutorial`
   - Server resets the step index to 0
   - Returns the first step content

## Database Schema

### `tutorialSessions` Table

Stores the current state of each tutorial session:

```typescript
{
  sessionId: string;        // OAuth access token or anonymous ID
  tutorialSlug: string;     // Slug of the tutorial being followed
  currentStepIndex: number; // 0-based index of current step
  totalSteps: number;       // Total number of steps in the tutorial
  lastAccessedAt: number;   // Timestamp of last access
}
```

**Indexes:**
- `sessionId`: For fast lookup of user sessions
- `lastAccessedAt`: For cleanup of old sessions

## Session Management

Sessions are identified by:
- **Authenticated users**: OAuth access token from better-auth
- **Anonymous users**: Generated ID in format `anonymous-{timestamp}-{random}`

This allows both authenticated and unauthenticated users to use the tutorial system.

## API Endpoints

The MCP server is available at `/api/mcp` and uses the Model Context Protocol for communication.

### Connecting to the MCP Server

Add this configuration to your MCP client (e.g., Claude Desktop, Cursor):

```json
{
  "code-tutor": {
    "command": "npx",
    "args": [
      "-y",
      "mcp-remote",
      "http://localhost:3000/api/mcp"
    ]
  }
}
```

Or for direct SSE connection (if supported by your client):

```json
{
  "code-tutor": {
    "url": "http://localhost:3000/api/mcp"
  }
}
```

## Error Handling

The server provides clear error messages for common issues:

- **Tutorial not found**: When the specified slug doesn't exist
- **No tutorial in progress**: When trying to navigate without starting a tutorial first
- **Empty tutorial**: When a tutorial has no steps
- **Tutorial completed**: When trying to advance beyond the last step

## Cleanup

Old tutorial sessions can be cleaned up using the `cleanupOldSessions` mutation:

```typescript
await ctx.runMutation(api.mcp.mutations.cleanupOldSessions, {
  olderThanMs: 7 * 24 * 60 * 60 * 1000  // 7 days
});
```

This should be run periodically (e.g., via a cron job) to remove stale sessions.

