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
├── design/                     # Reference design mockups (desktop & mobile)
├── src/
│   ├── images/                 # App icons and responsive header backgrounds
│   │   ├── favicon-32x32.png
│   │   ├── icon-arrow.svg
│   │   ├── icon-location.svg
│   │   ├── pattern-bg-desktop.png
│   │   └── pattern-bg-mobile.png
│   ├── api.ts                  # Browser client for the lookup endpoint
│   ├── main.ts                 # DOM event listeners & UI state rendering
│   ├── map.ts                  # LeafletJS map initialization & marker updates
│   ├── style.css               # Tailwind CSS v4 import & custom theme tokens
│   ├── types.ts                # TypeScript interfaces for IPify responses
│   └── vite-env.d.ts           # Vite client & static asset type declarations
├── netlify/functions/          # Server-side IPify lookup and validation
├── .env                        # Local environment variables (ignored by Git)
├── .gitignore                  # Ignored files and folders
├── index.html                  # HTML entry point
├── package.json                # Dependencies and npm scripts
├── README.md                   # Project documentation
├── tsconfig.json               # TypeScript compiler options
└── vite.config.ts              # Vite bundler & Tailwind plugin configuration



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

For local development, set `IPIFY_API_KEY` in an untracked `.env` file in the project root. For Netlify deploys, set `IPIFY_API_KEY` as a secret available to Functions in Production and Deploy Previews. Do not prefix it with `VITE_`, which would make it available to browser code.

If you previously used a key committed to this repository, revoke it in IPify and use a new key. Deleting `.env` does not remove it from Git history.

4. Run the Development Server

Run `netlify dev --port 8889` with the Netlify CLI to serve both Vite and the lookup function, then open `http://localhost:8889/`.

### Available Scripts


### Command	Description
npm run dev
	Starts Vite without the lookup function. Use `netlify dev` to test lookups.
npx tsc
	Type-checks the frontend and Netlify Function without emitting files.
npm run build
	Type-checks the project and generates a static production bundle in dist/.
npm run preview
	Serves the compiled dist/ folder locally without the lookup function.


### How It Works

1. Initial Load: The browser calls `/api/ip-geolocation` without a search query. The Netlify Function looks up the visitor IP supplied by Netlify, not the server's IP.
2. Searches: The function normalizes and validates IPv4, IPv6, and domain inputs before calling IPify. Invalid input shows an inline error without sending a request to IPify.
3. Map & Card Rendering (src/main.ts & src/map.ts):
	• Valid responses populate the four summary fields (IP Address, Location, Timezone, ISP).
	• LocationMap.updateLocation() recenters the Leaflet map to [lat, lng] and moves the custom SVG pin (icon-location.svg). On screens narrower than 768px, the map center shifts slightly upward so the overlapping summary card does not cover the pin.

### Additional Notes & Troubleshooting

• If the lookup reports that it is not configured, check that `IPIFY_API_KEY` is available to the function. Restart `netlify dev` after editing `.env` locally.
• Running `npm run build` generates the static assets in `dist/`. The lookup endpoint is deployed separately as a Netlify Function, which keeps the key out of the browser bundle.

# Project Reflection

Building the IP Address Tracker challenged me to integrate two external services—the IPify Geolocation API and LeafletJS—into a responsive, type-safe web application using TypeScript, Vite, and Tailwind CSS. I approached the project by separating concerns into dedicated TypeScript modules (api.ts, map.ts, types.ts, and main.ts) so that network requests, map rendering, and DOM updates remained independent and maintainable.
Several technical challenges emerged during development. First, configuring TypeScript for Vite required aligning tsconfig.json with "moduleResolution": "bundler" and adding custom module declarations in vite-env.d.ts so static SVG and PNG assets could be imported cleanly as ES modules. Second, validating IPv4 addresses, IPv6 addresses, and domain names without relying on complex regular expressions required careful edge-case handling. I solved this by combining the native URL constructor to strip protocols and paths with deterministic string-splitting and ASCII character-code checks (charCodeAt). Finally, browser ad blockers initially blocked requests to geo.ipify.org during local testing, and the overlapping summary card obscured the Leaflet map pin on smaller screens. Diagnosing network requests in DevTools resolved the blocking issue, while adding a slight latitude offset on mobile viewports kept the location marker visible beneath the floating card.
For future improvements, I would add loading indicators during network requests and write unit tests for the input validation helpers.
