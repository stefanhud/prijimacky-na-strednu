/**
 * Prints one task by its id – the code a reviewer sees under each task in the app.
 * Generated tasks are rebuilt from their seed, so "rovnica:mc:404" always shows the same task.
 *
 * Run: npm run task -- rovnica:mc:404
 */
import { findTask } from '../src/content';
import { taskMarkdown } from './format-task';

const id = process.argv[2];
if (!id) {
  console.error('Použitie: npm run task -- <kód úlohy>   (napr. m-ukazka-3 alebo rovnica:mc:404)');
  process.exit(1);
}
const task = findTask(id);
if (task) {
  console.log(taskMarkdown(task));
} else {
  console.error(`Úloha "${id}" neexistuje.`);
  process.exitCode = 1;
}
