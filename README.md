# IP Address Tracker

A responsive web application that detects a user's IP address on initial load and allows searching for any IPv4 address, IPv6 address, or domain name to view its geographic location, UTC timezone, ISP, and coordinates on an interactive map.

# Table of Contents

• Features
• Tech Stack
• Project Structure
• Setup & Installation
• Available Scripts
• How It Works
• Additional Notes & Troubleshooting
• Project Reflection


### Features

• Automatic IP Detection: Automatically detects and maps the visitor's current public IP address on initial page load.
• IPv4, IPv6 & Domain Search: Resolves IPv4 addresses (e.g., 8.8.8.8), IPv6 addresses (e.g., 2001:4860:4860::8888), domain names (e.g., github.com), and full URLs.
• Regex-Free Input Validation: Validates IP addresses and domain names using the native URL API, string parsing, and ASCII character code checks before making API calls.
• Interactive Mapping: Uses LeafletJS and OpenStreetMap tiles with a custom SVG location marker and bottom-left zoom controls.
• Responsive Design: Mobile-first layout styled with Tailwind CSS v4, featuring an overlapping details card and smart mobile camera offset so the floating card does not obscure the map pin.
• Accessible UI: Includes semantic HTML5 landmarks, screen-reader labels (sr-only), aria-live status regions for dynamic updates and error alerts, and visible keyboard focus/hover states.

### Tech Stack

• Markup & Styling: Semantic HTML5, Tailwind CSS v4 (@tailwindcss/vite), Google Fonts (Rubik)
• Language: TypeScript (strict mode)
• Build Tool: Vite
• Mapping: LeafletJS & OpenStreetMap
• Geolocation Data: IP Geolocation API by IPify

### Project Structure

ip-address-tracker/
│
├── design/
├── src/
│   ├── images/
│   ├── api.ts
│   ├── main.ts
│   ├── map.ts
│   ├── style.css
│   ├── types.ts
│   └── vite-env.d.ts
│
├── .env          ← ADD YOUR API KEY HERE
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── README.md
├── tsconfig.json
└── vite.config.ts


### Setup & Installation


1. Prerequisites

• Node.js (v18 or higher) and npm installed.
• A free IP Geolocation API Key from geo.ipify.org.

2. Install Dependencies

Navigate to the project directory and install all required packages:
bash
cd ip-address-tracker
npm install
Use code with caution.

3. Configure Environment Variables

Create a .env file in the root directory of the project (next to package.json) and add your IPify API key using the VITE_ prefix:
env
VITE_IPIFY_API_KEY=your_actual_ipify_api_key_here
Use code with caution.
Note: Do not add spaces around = and do not commit .env to version control.

4. Run the Development Server

Start the local Vite server:
bash
npm run dev
Use code with caution.
Open the local URL displayed in your terminal (usually http://localhost:5173/) in your browser.

### Available Scripts


### Command	Description
npm run dev
	Starts the local Vite development server with hot module replacement.
npx tsc
	Runs TypeScript type-checking across src/ without emitting files.
npm run build
	Type-checks the project and generates a static production bundle in dist/.
npm run preview
	Serves the compiled dist/ folder locally to test the production build.


### How It Works

1. Initial Load (src/main.ts -> src/api.ts): When the page finishes loading, handleSearch() calls fetchIpGeolocation() without a query parameter. IPify resolves the caller's public IP address and returns location metadata.
2. Input Parsing & Validation (src/api.ts):
	• extractHostname() normalizes user input by stripping protocols (http://, https://) and paths via the native URL constructor.
	• classifyQuery() checks whether the cleaned hostname is a valid IPv4, IPv6, or domain name using string splitting and ASCII character codes (charCodeAt).
	• Invalid inputs trigger an inline accessible alert message without making an API request.
3. Map & Card Rendering (src/main.ts & src/map.ts):
	• Valid responses populate the four summary fields (IP Address, Location, Timezone, ISP).
	• LocationMap.updateLocation() recenters the Leaflet map to [lat, lng] and moves the custom SVG pin (icon-location.svg). On screens narrower than 768px, the map center shifts slightly upward so the overlapping summary card does not cover the pin.

### Additional Notes & Troubleshooting

• Ad Blockers & Tracking Protection: Browser extensions (uBlock Origin, AdBlock, Privacy Badger) and built-in shields (Brave Shields, Firefox Enhanced Tracking Protection) frequently block requests to geo.ipify.org, causing Failed to fetch errors or leaving the status on "Loading...". Pause ad blockers on localhost while developing.
• Environment Variable Reloading: Vite reads .env only when the dev server starts. If you create or edit .env, restart Vite (r + Enter in the terminal or stop and re-run npm run dev).
• Static & Serverless Architecture: Running npm run build outputs self-contained static files (HTML, CSS, JS, and bundled images) in dist/ that can be hosted on any static hosting provider (such as Netlify, Vercel, or GitHub Pages).
• API Key Security in Production: Because Vite embeds VITE_* variables into client-side bundles at build time, consider routing requests through a lightweight serverless proxy function (e.g., /api/ip on Netlify or Vercel) if you plan to deploy publicly with a paid IPify plan.

# Project Reflection

Building the IP Address Tracker was an intensive exercise in relearning and connecting core front-end technologies—HTML, CSS, Tailwind CSS, JavaScript, and TypeScript—while integrating two external APIs (IPify and LeafletJS). Rebuilding my foundation meant moving from basic static markup and vanilla JavaScript DOM manipulation to a modular, strictly typed Vite workflow with Tailwind CSS v4 utilities. Structuring the project into separate TypeScript modules (api.ts, map.ts, types.ts, and main.ts) helped reinforce clean separation of concerns, while writing regex-free IPv4, IPv6, and domain validators strengthened my command of native JavaScript string parsing and the URL API.
Several technical and deployment challenges stood out during the process. Aligning TypeScript's tsconfig.json ("moduleResolution": "bundler") with Vite's asset bundling and Tailwind v4 configuration required careful debugging. On the UI side, positioning the floating details card across the header and map boundary without covering the Leaflet marker on mobile screens required responsive Tailwind adjustments and a latitude camera offset.
Deploying the project to GitHub Pages and Netlify proved especially challenging. GitHub Pages required configuring a custom Vite base subpath and managing a separate gh-pages build branch, while Netlify initially failed builds because its secrets scanner flagged VITE_IPIFY_API_KEY inside the compiled client bundle. Overcoming these hurdles taught me how static bundlers handle environment variables in production and how to secure API keys behind a serverless proxy function (/api/ip).
For future improvements, I would add loading spinners during API requests, expand unit testing for the input validation functions, and refine keyboard accessibility across the map controls.