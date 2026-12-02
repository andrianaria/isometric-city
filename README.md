# IsoCity & IsoCoaster

## Source-only local edition

This edition can run without the optional image files. Missing sprites are
replaced by the existing geometric canvas renderer, including park buildings.
Artwork galleries, sprite previews and image thumbnails are unavailable in this
mode. Simulation, building placement, example worlds and browser-local saves
remain available.

Use Node.js 22 or newer and npm. Provision dependencies through your configured
npm registry or package mirror before starting the application:

```sh
npm ci
npm run check
npm run build
npm start
```

Open `http://localhost:3000`. `npm run dev` is also available for development.
This edition uses system fonts and bundled translations, with remote translation
requests disabled. Single-player operation does not require service credentials.
Online co-op retains its separate Supabase configuration requirement.

The source archive deliberately excludes installed dependencies, build output,
media, local environment files and editor instructions. It does not include
Node.js or npm packages. Original upstream credits and the MIT license remain
included below.


Open-source isometric city and theme park builder built with NextJS, TypeScript, and HTML5 Canvas.

<table>
<tr>
<td width="50%" align="center"><strong>IsoCity</strong></td>
<td width="50%" align="center"><strong>IsoCoaster</strong></td>
</tr>
<tr>
<td><img src="public/readme-image.png" width="100%"></td>
<td><img src="public/readme-coaster.png" width="100%"></td>
</tr>
<tr>
<td align="center">City builder with trains, planes, cars, and pedestrians<br><a href="https://iso-city.com">iso-city.com</a></td>
<td align="center">Theme park builder with roller coasters, rides, and guests<br><a href="https://iso-coaster.com">iso-coaster.com</a></td>
</tr>
</table>

Made with [Cursor](https://cursor.com).

## Features

-   **Isometric Rendering Engine**: Rendering with HTML5 Canvas (`CanvasIsometricGrid`) capable of handling complex depth sorting, layer management, and both image and canvas sprites.
-   **Dynamic Simulation**:
    -   **Traffic System**: Autonomous vehicles including cars, trains, planes, buses, and seaplanes.
    -   **Trains, bridges, buses, barges, and more**: Vehicles will navigate throughout your city and respect traffic lights.
    -   **Pedestrian System**: Pathfinding and crowd simulation for city inhabitants.
    -   **Economy & Resources**: Resource management, zoning (Residential, Commercial, Industrial), and city growth logic.
-   **Interactive Grid**: Tile-based placement system for buildings, roads, rail, parks, utilities, and more.
-   **State Management**: Save and load functionality for multiple cities.
-   **Responsive Design**: Mobile-friendly interface with touch friendly controls, drawers, and toolbars.

## Tech Stack

-   **Framework**: [Next.js 16](https://nextjs.org/)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **Graphics**: HTML5 Canvas (No external game engine libraries; pure native implementation).
-   **Icons**: Lucide React icons.

## Getting Started

### Prerequisites

-   Node.js (v22 recommended; Next.js requires v20.9 or higher)
-   npm

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/amilich/isometric-city.git
    cd isometric-city
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Run the development server**
    ```bash
    npm run dev
    ```

4.  **Open the game**
    Visit [http://localhost:3000](http://localhost:3000) to play IsoCity. 
    Visit [http://localhost:3000/coaster](http://localhost:3000/coaster) for IsoCoaster.

## Contributing

Contributions, bug reports, and feature requests are welcome.

## License

Distributed under the MIT License. See `LICENSE` for more information.
