# Study Rooms

This is a study timer app for groups. Everyone in a room shares the same focus and break timer, and the room gets an alert when someone goes off task.

## Set up your computer

You only need to do this once.

1. Install [Node.js](https://nodejs.org) version 24 (the LTS version) and [Git](https://git-scm.com/downloads).
2. Install pnpm, the tool we use to download packages:

   ```bash
   npm install -g pnpm
   ```

3. Download the project and its packages:

   ```bash
   git clone https://github.com/devsoc-unsw/trainee-strawberry-26t3.git
   cd trainee-strawberry-26t3
   pnpm install
   ```

## Run the app

```bash
pnpm dev
```

Open http://localhost:5173. The page updates by itself when you save a file. Press `Ctrl + C` in the terminal to stop.

This starts the frontend and the backend together. The frontend is what you see in the browser, and it's written in React with Tailwind and shadcn/ui. The backend is an Express server at http://localhost:3000 that saves data and answers requests from the frontend.

To check the backend is running, open http://localhost:3000/api/health. You should see `{"status":"ok"}`.

## Find your way around

| Where                                | What's there                                             |
| ------------------------------------ | -------------------------------------------------------- |
| `frontend/src/App.tsx`               | Which page shows at which URL                            |
| `frontend/src/pages/`                | One file per page                                        |
| `frontend/src/components/ui/`        | Ready-made shadcn components, such as buttons            |
| `frontend/src/lib/api.ts`            | Functions that send requests to the backend              |
| `backend/src/app.ts`                 | Connects each group of routes to its URL                 |
| `backend/src/routes/`                | The code that runs for each request                      |
| `backend/src/types.ts`               | The shape of our data, used by both frontend and backend |
| `backend/src/store.ts`               | Reads and saves data                                     |
| `backend/src/services/focusCheck.ts` | Asks the AI model if someone is on task                  |

We don't use a database. Data is saved as JSON files in `backend/data/`, which is created the first time something is saved. These files stay on your computer and aren't uploaded to GitHub.

## Build your first feature

Most of the files are stubs, which means they're there but only say "not implemented" until you write the real code. We suggest working in this order:

1. Look at `backend/src/types.ts` to see what data you'll receive and send back.
2. Write your route in `backend/src/routes/`.
3. Add a function for it in `frontend/src/lib/api.ts`, using `getRooms` as an example.
4. Call that function from your page in `frontend/src/pages/`.

## Share your work

Make a new branch from `main` for each task:

```bash
git switch main
git pull
pnpm install
git switch -c your-name/what-you-are-doing
```

When it works, check for mistakes:

```bash
pnpm typecheck
pnpm lint
```

Then save and upload it:

```bash
git add -A
git commit -m "Add login page"
git push -u origin HEAD
```

Open the repo on GitHub and click **Compare & pull request** to ask for a review.

## Add more components

Browse the [shadcn/ui components](https://ui.shadcn.com/docs/components), then add one from inside the `frontend` folder:

```bash
cd frontend
pnpm dlx shadcn@latest add select
```

Use it in a page like this:

```tsx
import { Button } from "@/components/ui/button"
```

## Set up the AI model

You only need this if you're working on the off-task check.

1. Install [Ollama](https://ollama.com/download), which runs AI models on your own computer.
2. Download the model (about 3 GB):

   ```bash
   ollama pull d3:2b
   ```

There are hints in `backend/src/services/focusCheck.ts`.

## If something goes wrong

If your terminal says `pnpm: command not found`, run `npm install -g pnpm` and open a new terminal.

If you get `Cannot find module` or `Cannot find package`, someone has probably added a new package since you last installed, so run `pnpm install` again.

`EADDRINUSE` means the app is already running in another terminal, and you'll need to stop that one first.

If a message ends in "is not implemented", you've reached a stub that nobody has written yet.

For anything else, send the full error message to the group chat.
