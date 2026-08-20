import { config } from "dotenv";
import { createReadStream } from "fs";
import { resolve } from "path";
import { createClient } from "@sanity/client";

config({ path: ".env.local" });
config({ path: ".env" });

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!projectId || !token) {
  console.error("Set NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN.");
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: "2025-06-01",
  token,
  useCdn: false,
});

const portraitPath = resolve("public/images/kendall-welch.png");

async function run() {
  const asset = await client.assets.upload("image", createReadStream(portraitPath), {
    filename: "kendall-welch.png",
  });

  await client
    .patch("aboutPage")
    .set({
      image: {
        _type: "image",
        asset: { _type: "reference", _ref: asset._id },
        alt: "Kendall Welch, DPT, founder of Welch Physiotherapy & Wellness",
      },
      imageCaption: "Kendall Welch, DPT",
    })
    .commit();

  await client
    .patch("homePage")
    .set({
      "guide.image": {
        _type: "image",
        asset: { _type: "reference", _ref: asset._id },
        alt: "Portrait of Dr. Kendall Welch, DPT",
      },
      "guide.imageCaption": "Dr. Kendall Welch, DPT",
    })
    .commit();

  console.log(`Uploaded portrait ${asset._id} → aboutPage.image + homePage.guide.image`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
