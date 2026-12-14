/**
 * useTasks.ts
 *
 * LEARNING NOTE – Why this file still exists:
 * All pages import from `../hooks/useTasks`. Rather than updating every import,
 * this file re-exports useTaskContext under the original name.
 * This is the "Adapter" pattern — the interface stays the same, the
 * implementation underneath changed (from local state → shared Context).
 *
 * TO SWITCH TO REAL BACKEND:
 * Change the import inside TaskContext.tsx from mockTaskService to taskService.
 * Nothing else needs to change anywhere.
 */

export { useTaskContext as useTasks } from '../context/TaskContext';
