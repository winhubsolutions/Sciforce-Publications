
import { S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";

// Initialize S3 Client
const s3Client = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

export const bucketName = process.env.AWS_S3_BUCKET_NAME || "";

/**
 * Uploads a file to S3
 * @param file The file object (from FormData usually)
 * @param key The path/filename in the bucket
 * @returns The public URL of the uploaded file
 */
export async function uploadToS3(file: File, key: string): Promise<string> {
    if (!bucketName) {
        throw new Error("AWS_S3_BUCKET_NAME is not configured");
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const upload = new Upload({
        client: s3Client,
        params: {
            Bucket: bucketName,
            Key: key,
            Body: buffer,
            ContentType: file.type,
            // ACL: "public-read" // Optional: depending on bucket settings
        },
    });

    await upload.done();

    // Construct public URL
    // Default format: https://bucket-name.s3.region.amazonaws.com/key
    const region = process.env.AWS_REGION || "us-east-1";
    return `https://${bucketName}.s3.${region}.amazonaws.com/${key}`;
}

/**
 * Deletes a file from S3
 * @param key The path/filename in the bucket
 */
export async function deleteFromS3(key: string): Promise<void> {
    if (!bucketName) return; // Silent fail if not configured, or throw

    try {
        await s3Client.deleteObject({
            Bucket: bucketName,
            Key: key,
        });
    } catch (error) {
        console.error("Error deleting from S3:", error);
        throw error;
    }
}

/**
 * Extracts the S3 Key from a full URL
 * @param url The full S3 URL
 */
export function getKeyFromUrl(url: string): string | null {
    if (!url.includes("amazonaws.com")) return null;
    try {
        const urlObj = new URL(url);
        // Pathname usually starts with / so slice(1) removes it
        return urlObj.pathname.slice(1);
    } catch (e) {
        return null;
    }
}
