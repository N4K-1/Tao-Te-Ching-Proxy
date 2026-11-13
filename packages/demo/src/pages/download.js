import fs from 'fs/promises';
import path from 'path';

async function downloadCovers() {
  try {
    const zonesData = await fs.readFile('./zones.json', 'utf8');
    const zones = JSON.parse(zonesData);
    
    const coversDir = path.resolve('./covers');
    await fs.mkdir(coversDir, { recursive: true });

    console.log(`Found ${zones.length} games. Downloading covers via GitHub raw...`);

    for (const game of zones) {
      const id = game.id;
      if (!id) continue;

      const coverUrl = `https://raw.githubusercontent.com/gn-math/covers/main/${id}.png`;
      const localPath = path.join(coversDir, `${id}.png`);

      try {
        const res = await fetch(coverUrl);
        if (res.ok) {
          const buffer = await res.arrayBuffer();
          await fs.writeFile(localPath, Buffer.from(buffer));
          console.log(`[Downloaded Cover] ${id}.png`);
        } else {
          console.warn(`[Missing Cover] ${id}.png (Status: ${res.status})`);
        }
      } catch (err) {
        console.error(`[Error Cover] ${id}:`, err.message);
      }
    }

    console.log("All covers downloaded successfully!");
  } catch (err) {
    console.error("Failed:", err.message);
  }
}

downloadCovers();