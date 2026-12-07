/**
 * Lets browsers upload straight to the bucket (presigned PUT) and play videos.
 * Run once per bucket, after setting the S3_* vars:
 *
 *   APP_ORIGINS=https://your-app.vercel.app,http://localhost:3000 npm run storage:cors
 */
import "./env";
import { PutBucketCorsCommand, S3Client } from "@aws-sdk/client-s3";

async function main() {
  const origins = (process.env.APP_ORIGINS ?? "http://localhost:3000")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  const client = new S3Client({
    endpoint: process.env.S3_ENDPOINT || undefined,
    region: process.env.S3_REGION || "auto",
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! },
  });

  await client.send(
    new PutBucketCorsCommand({
      Bucket: process.env.S3_BUCKET!,
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedOrigins: origins,
            AllowedMethods: ["GET", "PUT", "HEAD"],
            AllowedHeaders: ["*"],
            ExposeHeaders: ["ETag"],
            MaxAgeSeconds: 3600,
          },
        ],
      },
    }),
  );
  console.log(`CORS set on ${process.env.S3_BUCKET} for: ${origins.join(", ")}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
