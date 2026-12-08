# Attendly — Attendance Calculator

A React + Vite version of the original Streamlit attendance calculator, ready for Netlify.

## Run locally on macOS

1. Install Node.js LTS from https://nodejs.org/ if it is not already installed.
2. Open Terminal and move into this folder:

   ```bash
   cd ~/Downloads/attendance-calculator-netlify
   ```

   Adjust the path if you extracted the project somewhere else.

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL printed in Terminal (usually http://localhost:5173).

## Deploy to Netlify using GitHub

1. Create a new GitHub repository, for example `attendance-calculator`.
2. Upload the contents of this folder to the repository. `package.json`, `index.html`, `netlify.toml`, and `src/` must be at the repository root as shown below.
3. In Netlify, choose **Add new project → Import an existing project**.
4. Connect GitHub and select the repository.
5. Netlify should read `netlify.toml`. Confirm these settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Click **Deploy**. Netlify will build and publish the site.

## Deploy from the Mac terminal (alternative)

After installing the Netlify CLI and logging in:

```bash
npm install
npm run build
npx netlify-cli login
npx netlify-cli deploy --prod --dir=dist
```

On the first CLI deploy, Netlify may ask you to create or link a site. Follow its prompts.

## Project structure

```text
attendance-calculator-netlify/
├── index.html
├── netlify.toml
├── package.json
├── README.md
└── src/
    ├── App.jsx
    ├── main.jsx
    └── styles.css
```

## Notes

- The project is a frontend-only calculator; it does not need a database or environment variables.
- The original two calculator modes and attendance formulas are retained, including the 75% immediate forecaster threshold and the configurable final-semester target in the planner.
- The original Python file is not used by the Netlify build. Keep it separately as your source/reference if you want it.
