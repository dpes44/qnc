/**
 * Checks the storage settings: can we reach the bucket, and does its CORS
 * allow browser uploads? Prints no secrets.
 *
 *   npm run storage:check
 */
import "./env";
import { GetBucketCorsCommand, HeadBucketCommand, S3Client } from "@aws-sdk/client-s3";

async function main() {
  const client = new S3Client({
    endpoint: process.env.S3_ENDPOINT || undefined,
    region: process.env.S3_REGION || "auto",
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! },
  });
  const Bucket = process.env.S3_BUCKET!;
  console.log(`endpoint=${process.env.S3_ENDPOINT} region=${process.env.S3_REGION} bucket=${Bucket}`);

  try {
    await client.send(new HeadBucketCommand({ Bucket }));
    console.log("✓ bucket reachable with these keys");
  } catch (e) {
    const err = e as { name?: string; $metadata?: { httpStatusCode?: number } };
    console.log(`✗ bucket NOT reachable: ${err.name} (HTTP ${err.$metadata?.httpStatusCode})`);
  }

  try {
    const res = await client.send(new GetBucketCorsCommand({ Bucket }));
    console.log("CORS rules:");
    for (const r of res.CORSRules ?? []) {
      console.log(`  origins=${r.AllowedOrigins?.join(",")} methods=${r.AllowedMethods?.join(",")} headers=${r.AllowedHeaders?.join(",")}`);
    }
  } catch (e) {
    const err = e as { name?: string };
    console.log(`✗ no CORS rules (${err.name}). Browser uploads will fail until you run: npm run storage:cors`);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
